import { EntityManager } from "typeorm";
import { ATURAN } from "../../aturan";
import { AppDataSource } from "../../data-source";
import { AppError } from "../../errors";
import { DaftarLibur, hitungBatasAmbil, tanggalWIB } from "../../kalender";
import { DaftarSayaDto } from "./reservasi.dto";

type BarisReservasi = {
  id: number;
  buku_id: number;
  judul: string;
  status: string;
  dibuat_pada: Date;
  batas_ambil: Date | null;
  dibatalkan_oleh: string | null;
  alasan_batal: string | null;
  eksemplar_kode: string | null;
  rak: string | null;
  posisi_antrean: number | null;
};

const SELECT_RESERVASI = `
  SELECT r.id, r.buku_id, b.judul, r.status, r.dibuat_pada, r.batas_ambil,
         r.dibatalkan_oleh, r.alasan_batal, e.kode AS eksemplar_kode, rk.kode AS rak,
         CASE WHEN r.status = 'MENUNGGU' THEN
           (SELECT count(*)::int FROM reservasi r2
             WHERE r2.buku_id = r.buku_id AND r2.status = 'MENUNGGU'
               AND (r2.dibuat_pada, r2.id) <= (r.dibuat_pada, r.id))
         END AS posisi_antrean
  FROM reservasi r
  JOIN buku b ON b.id = r.buku_id
  LEFT JOIN eksemplar e ON e.id = r.eksemplar_id
  LEFT JOIN rak rk ON rk.id = e.rak_id`;

function petakan(r: BarisReservasi) {
  return {
    id: r.id,
    buku: { id: r.buku_id, judul: r.judul },
    status: r.status,
    dibuat_pada: r.dibuat_pada,
    batas_ambil: r.batas_ambil,
    posisi_antrean: r.posisi_antrean,
    eksemplar: r.eksemplar_kode ? { kode: r.eksemplar_kode, rak: r.rak } : null,
    dibatalkan_oleh: r.dibatalkan_oleh,
    alasan_batal: r.alasan_batal,
  };
}

async function ambilSatu(m: EntityManager, id: number) {
  const baris: BarisReservasi[] = await m.query(`${SELECT_RESERVASI} WHERE r.id = $1`, [id]);
  return petakan(baris[0]);
}

async function muatLibur(m: EntityManager): Promise<DaftarLibur> {
  const baris: { tanggal: string }[] = await m.query(`SELECT to_char(tanggal, 'YYYY-MM-DD') AS tanggal FROM hari_libur`);
  return new Set(baris.map((b) => b.tanggal));
}

async function ada(m: EntityManager, sql: string, param: unknown[]): Promise<boolean> {
  const hasil: { ada: boolean }[] = await m.query(sql, param);
  return hasil[0].ada;
}

const adaDendaBelumLunas = (m: EntityManager, userId: number) =>
  ada(
    m,
    `SELECT EXISTS (SELECT 1 FROM denda d JOIN peminjaman p ON p.id = d.peminjaman_id
                    WHERE p.user_id = $1 AND d.status = 'BELUM_LUNAS') AS ada`,
    [userId],
  );

const adaBukuTerlambat = (m: EntityManager, userId: number, hariIni: string) =>
  ada(
    m,
    `SELECT EXISTS (SELECT 1 FROM peminjaman
                    WHERE user_id = $1 AND status = 'DIPINJAM' AND jatuh_tempo < $2::date) AS ada`,
    [userId, hariIni],
  );

const judulSudahAktif = (m: EntityManager, userId: number, bukuId: number) =>
  ada(
    m,
    `SELECT EXISTS (
       SELECT 1 FROM reservasi
        WHERE user_id = $1 AND buku_id = $2 AND status IN ('MENUNGGU', 'SIAP_DIAMBIL')
       UNION ALL
       SELECT 1 FROM peminjaman p JOIN eksemplar e ON e.id = p.eksemplar_id
        WHERE p.user_id = $1 AND p.status = 'DIPINJAM' AND e.buku_id = $2
     ) AS ada`,
    [userId, bukuId],
  );

async function jumlahBukuAktif(m: EntityManager, userId: number): Promise<number> {
  const hasil: { jumlah: number }[] = await m.query(
    `SELECT ((SELECT count(*) FROM reservasi WHERE user_id = $1 AND status IN ('MENUNGGU', 'SIAP_DIAMBIL'))
           + (SELECT count(*) FROM peminjaman WHERE user_id = $1 AND status = 'DIPINJAM'))::int AS jumlah`,
    [userId],
  );
  return hasil[0].jumlah;
}

export async function buatReservasi(userId: number, bukuId: number) {
  return AppDataSource.transaction(async (m) => {
    // Kunci baris siswa: permintaan siswa yang sama diproses berurutan,
    // jadi batas buku dan judul ganda tidak bisa dilewati dengan klik ganda.
    await m.query(`SELECT id FROM users WHERE id = $1 FOR UPDATE`, [userId]);

    const buku: { id: number }[] = await m.query(`SELECT id FROM buku WHERE id = $1`, [bukuId]);
    if (!buku[0]) throw new AppError(404, "BUKU_TIDAK_DITEMUKAN", "Buku tidak ditemukan");

    const sekarang = new Date();
    const hariIni = tanggalWIB(sekarang);

    if (await adaDendaBelumLunas(m, userId)) {
      throw new AppError(409, "DENDA_BELUM_LUNAS", "Lunasi denda terlebih dahulu sebelum mereservasi");
    }
    if (await adaBukuTerlambat(m, userId, hariIni)) {
      throw new AppError(409, "BUKU_TERLAMBAT", "Kembalikan buku yang terlambat terlebih dahulu");
    }
    if (await judulSudahAktif(m, userId, bukuId)) {
      throw new AppError(409, "JUDUL_SUDAH_AKTIF", "Anda sudah mereservasi atau meminjam judul ini");
    }
    if ((await jumlahBukuAktif(m, userId)) >= ATURAN.maksBukuAktif) {
      throw new AppError(409, "BATAS_BUKU", `Batas ${ATURAN.maksBukuAktif} buku aktif sudah tercapai`);
    }

    // Kunci satu eksemplar tersedia. Baris yang sedang dikunci transaksi lain
    // dilewati (bukan ditunggu), jadi eksemplar terakhir hanya didapat satu orang.
    const eks: { id: number }[] = await m.query(
      `SELECT id FROM eksemplar
        WHERE buku_id = $1 AND status = 'TERSEDIA'
        ORDER BY id LIMIT 1
        FOR UPDATE SKIP LOCKED`,
      [bukuId],
    );

    let idBaru: number;
    if (eks[0]) {
      const batas = hitungBatasAmbil(sekarang, await muatLibur(m));
      await m.query(`UPDATE eksemplar SET status = 'DIRESERVASI' WHERE id = $1`, [eks[0].id]);
      const sisip: { id: number }[] = await m.query(
        `INSERT INTO reservasi (user_id, buku_id, eksemplar_id, status, dibuat_pada, batas_ambil)
         VALUES ($1, $2, $3, 'SIAP_DIAMBIL', $4, $5) RETURNING id`,
        [userId, bukuId, eks[0].id, sekarang, batas],
      );
      idBaru = sisip[0].id;
    } else {
      const sisip: { id: number }[] = await m.query(
        `INSERT INTO reservasi (user_id, buku_id, status, dibuat_pada)
         VALUES ($1, $2, 'MENUNGGU', $3) RETURNING id`,
        [userId, bukuId, sekarang],
      );
      idBaru = sisip[0].id;
    }

    return ambilSatu(m, idBaru);
  });
}

export async function daftarSaya(userId: number, dto: DaftarSayaDto) {
  const hitung: { total: number }[] = await AppDataSource.query(`SELECT count(*)::int AS total FROM reservasi WHERE user_id = $1`, [userId]);
  const baris: BarisReservasi[] = await AppDataSource.query(
    `${SELECT_RESERVASI}
      WHERE r.user_id = $1
      ORDER BY r.dibuat_pada DESC, r.id DESC
      LIMIT $2 OFFSET $3`,
    [userId, dto.ukuran, (dto.halaman - 1) * dto.ukuran],
  );
  const total = hitung[0].total;
  return {
    data: baris.map(petakan),
    halaman: dto.halaman,
    ukuran: dto.ukuran,
    total,
    total_halaman: Math.max(1, Math.ceil(total / dto.ukuran)),
    diambil_pada: new Date().toISOString(),
  };
}

async function alasanTidakMemenuhi(m: EntityManager, userId: number, hariIni: string): Promise<string | null> {
  if (await adaDendaBelumLunas(m, userId)) return "Siswa memiliki denda yang belum lunas";
  if (await adaBukuTerlambat(m, userId, hariIni)) return "Siswa memiliki buku yang terlambat dikembalikan";
  return null;
}

/**
 * Dipanggil setiap kali sebuah eksemplar kembali tersedia (batal, kedaluwarsa, pengembalian).
 * Reservasi MENUNGGU paling awal dimajukan jadi SIAP_DIAMBIL. Siswa yang tidak lagi
 * memenuhi syarat dibatalkan sistem dengan alasan tercatat, lalu lanjut ke berikutnya.
 */
export async function majukanAntrean(m: EntityManager, bukuId: number): Promise<void> {
  const sekarang = new Date();
  const hariIni = tanggalWIB(sekarang);
  const libur = await muatLibur(m);

  for (;;) {
    const eks: { id: number }[] = await m.query(
      `SELECT id FROM eksemplar WHERE buku_id = $1 AND status = 'TERSEDIA'
        ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED`,
      [bukuId],
    );
    if (!eks[0]) return;

    const antre: { id: number; user_id: number }[] = await m.query(
      `SELECT id, user_id FROM reservasi WHERE buku_id = $1 AND status = 'MENUNGGU'
        ORDER BY dibuat_pada, id LIMIT 1 FOR UPDATE SKIP LOCKED`,
      [bukuId],
    );
    if (!antre[0]) return;

    const alasan = await alasanTidakMemenuhi(m, antre[0].user_id, hariIni);
    if (alasan) {
      await m.query(`UPDATE reservasi SET status = 'DIBATALKAN', dibatalkan_oleh = 'SISTEM', alasan_batal = $2 WHERE id = $1`, [antre[0].id, alasan]);
      continue; // TODO Minggu 3: kirim notifikasi RESERVASI_DIBATALKAN ke siswa
    }

    await m.query(`UPDATE eksemplar SET status = 'DIRESERVASI' WHERE id = $1`, [eks[0].id]);
    await m.query(`UPDATE reservasi SET status = 'SIAP_DIAMBIL', eksemplar_id = $2, batas_ambil = $3 WHERE id = $1`, [antre[0].id, eks[0].id, hitungBatasAmbil(sekarang, libur)]);
    return; // TODO Minggu 3: kirim push "siap diambil" ke siswa ini
  }
}

export async function batalkan(userId: number, id: number) {
  return AppDataSource.transaction(async (m) => {
    const cari: { user_id: number; buku_id: number; eksemplar_id: number | null; status: string }[] = await m.query(`SELECT user_id, buku_id, eksemplar_id, status FROM reservasi WHERE id = $1 FOR UPDATE`, [id]);
    const r = cari[0];
    // Reservasi milik orang lain dijawab sama dengan "tidak ada", supaya tidak bisa ditebak
    if (!r || r.user_id !== userId) {
      throw new AppError(404, "RESERVASI_TIDAK_DITEMUKAN", "Reservasi tidak ditemukan");
    }
    if (r.status !== "MENUNGGU" && r.status !== "SIAP_DIAMBIL") {
      throw new AppError(409, "TIDAK_BISA_DIBATALKAN", `Reservasi berstatus ${r.status} tidak dapat dibatalkan`);
    }

    await m.query(`UPDATE reservasi SET status = 'DIBATALKAN', dibatalkan_oleh = 'SISWA' WHERE id = $1`, [id]);

    if (r.status === "SIAP_DIAMBIL" && r.eksemplar_id) {
      await m.query(`UPDATE eksemplar SET status = 'TERSEDIA' WHERE id = $1`, [r.eksemplar_id]);
      await majukanAntrean(m, r.buku_id);
    }
    return ambilSatu(m, id);
  });
}
