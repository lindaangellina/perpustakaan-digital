import { EntityManager } from "typeorm";
import { AppDataSource } from "../../data-source";
import { hitungDenda, hitungJatuhTempo } from "../../denda";
import { StatusDenda, StatusPeminjaman, StatusReservasi } from "../../entities/enums";
import { AppError } from "../../errors";
import { DaftarLibur, tanggalWIB } from "../../kalender";
import { bolehDenda, bolehPeminjaman, bolehReservasi } from "../../status";
import { majukanAntrean } from "../reservasi/reservasi.service";
import { UbahDendaDto } from "./peminjaman.dto";

async function muatLibur(m: EntityManager): Promise<DaftarLibur> {
  const baris: { tanggal: string }[] = await m.query(
    `SELECT to_char(tanggal, 'YYYY-MM-DD') AS tanggal FROM hari_libur`,
  );
  return new Set(baris.map((b) => b.tanggal));
}

// ---------- Bentuk data keluaran ----------

const SELECT_PEMINJAMAN = `
  SELECT p.id, p.status, p.tgl_pinjam, to_char(p.jatuh_tempo, 'YYYY-MM-DD') AS jatuh_tempo, p.tgl_kembali,
         u.id AS siswa_id, u.nomor_induk, u.nama, u.kelas,
         b.id AS buku_id, b.judul, e.kode AS eksemplar_kode,
         d.id AS denda_id, d.hari_terlambat, d.tarif_per_hari, d.nominal, d.status AS denda_status
    FROM peminjaman p
    JOIN users u ON u.id = p.user_id
    JOIN eksemplar e ON e.id = p.eksemplar_id
    JOIN buku b ON b.id = e.buku_id
    LEFT JOIN denda d ON d.peminjaman_id = p.id`;

function petakanPeminjaman(r: any) {
  return {
    id: r.id,
    status: r.status,
    // "terlambat" dihitung saat dibaca, tidak disimpan di database
    terlambat: r.status === "DIPINJAM" && r.jatuh_tempo < tanggalWIB(new Date()),
    tgl_pinjam: r.tgl_pinjam,
    jatuh_tempo: r.jatuh_tempo,
    tgl_kembali: r.tgl_kembali,
    siswa: { id: r.siswa_id, nomor_induk: r.nomor_induk, nama: r.nama, kelas: r.kelas },
    buku: { id: r.buku_id, judul: r.judul },
    eksemplar: { kode: r.eksemplar_kode },
    denda: r.denda_id
      ? {
          id: r.denda_id,
          hari_terlambat: r.hari_terlambat,
          tarif_per_hari: r.tarif_per_hari,
          nominal: r.nominal,
          status: r.denda_status,
        }
      : null,
  };
}

async function ambilPeminjaman(m: EntityManager, id: number) {
  const baris = await m.query(`${SELECT_PEMINJAMAN} WHERE p.id = $1`, [id]);
  return petakanPeminjaman(baris[0]);
}

const SELECT_DENDA = `
  SELECT d.id, d.peminjaman_id, d.hari_terlambat, d.tarif_per_hari, d.nominal, d.status, d.dibuat_pada,
         d.lunas_pada, u.id AS siswa_id, u.nomor_induk, u.nama, u.kelas, b.judul,
         pb.alasan AS alasan_pembebasan, pb.waktu AS waktu_pembebasan
    FROM denda d
    JOIN peminjaman p ON p.id = d.peminjaman_id
    JOIN users u ON u.id = p.user_id
    JOIN eksemplar e ON e.id = p.eksemplar_id
    JOIN buku b ON b.id = e.buku_id
    LEFT JOIN pembebasan_denda pb ON pb.denda_id = d.id`;

function petakanDenda(r: any) {
  return {
    id: r.id,
    peminjaman_id: r.peminjaman_id,
    siswa: { id: r.siswa_id, nomor_induk: r.nomor_induk, nama: r.nama, kelas: r.kelas },
    buku: { judul: r.judul },
    hari_terlambat: r.hari_terlambat,
    tarif_per_hari: r.tarif_per_hari,
    nominal: r.nominal,
    status: r.status,
    dibuat_pada: r.dibuat_pada,
    lunas_pada: r.lunas_pada,
    pembebasan: r.alasan_pembebasan ? { alasan: r.alasan_pembebasan, waktu: r.waktu_pembebasan } : null,
  };
}

async function halamankan<T>(
  select: string,
  syarat: [string, unknown][],
  urut: string,
  dto: { halaman: number; ukuran: number },
  petakan: (r: any) => T,
) {
  const param = syarat.map(([, nilai]) => nilai);
  const where = syarat.length ? `WHERE ${syarat.map(([kolom], i) => `${kolom} = $${i + 1}`).join(" AND ")}` : "";
  const hitung = await AppDataSource.query(`SELECT count(*)::int AS total FROM (${select} ${where}) x`, param);
  const baris = await AppDataSource.query(
    `${select} ${where} ORDER BY ${urut} LIMIT $${param.length + 1} OFFSET $${param.length + 2}`,
    [...param, dto.ukuran, (dto.halaman - 1) * dto.ukuran],
  );
  const total: number = hitung[0].total;
  return {
    data: (baris as any[]).map(petakan),
    halaman: dto.halaman,
    ukuran: dto.ukuran,
    total,
    total_halaman: Math.max(1, Math.ceil(total / dto.ukuran)),
    diambil_pada: new Date().toISOString(),
  };
}

const saring = (kolom: string, nilai: unknown): [string, unknown][] => (nilai === undefined ? [] : [[kolom, nilai]]);

// ---------- Daftar ----------

type Halaman = { halaman: number; ukuran: number };

export const daftarPeminjaman = (dto: Halaman & { status?: string }, userId?: number) =>
  halamankan(
    SELECT_PEMINJAMAN,
    [...saring("p.status", dto.status), ...saring("p.user_id", userId)],
    "p.tgl_pinjam DESC, p.id DESC",
    dto,
    petakanPeminjaman,
  );

export const daftarDenda = (dto: Halaman & { status?: string }, userId?: number) =>
  halamankan(
    SELECT_DENDA,
    [...saring("d.status", dto.status), ...saring("p.user_id", userId)],
    "d.dibuat_pada DESC, d.id DESC",
    dto,
    petakanDenda,
  );

export const daftarReservasiAdmin = (dto: Halaman & { status?: string }) =>
  halamankan(
    `SELECT r.id, r.status, r.dibuat_pada, r.batas_ambil, u.id AS siswa_id, u.nomor_induk, u.nama, u.kelas,
            b.id AS buku_id, b.judul, e.kode AS eksemplar_kode,
            CASE WHEN r.status = 'MENUNGGU' THEN
              (SELECT count(*)::int FROM reservasi r2
                WHERE r2.buku_id = r.buku_id AND r2.status = 'MENUNGGU'
                  AND (r2.dibuat_pada, r2.id) <= (r.dibuat_pada, r.id))
            END AS posisi_antrean
       FROM reservasi r
       JOIN users u ON u.id = r.user_id
       JOIN buku b ON b.id = r.buku_id
       LEFT JOIN eksemplar e ON e.id = r.eksemplar_id`,
    saring("r.status", dto.status),
    "r.dibuat_pada, r.id",
    dto,
    (r) => ({
      id: r.id,
      status: r.status,
      dibuat_pada: r.dibuat_pada,
      batas_ambil: r.batas_ambil,
      posisi_antrean: r.posisi_antrean,
      siswa: { id: r.siswa_id, nomor_induk: r.nomor_induk, nama: r.nama, kelas: r.kelas },
      buku: { id: r.buku_id, judul: r.judul },
      eksemplar: r.eksemplar_kode ? { kode: r.eksemplar_kode } : null,
    }),
  );

// ---------- Aksi Admin ----------

export async function pinjamkan(adminId: number, reservasiId: number) {
  return AppDataSource.transaction(async (m) => {
    const cari = await m.query(
      `SELECT user_id, eksemplar_id, status, batas_ambil FROM reservasi WHERE id = $1 FOR UPDATE`,
      [reservasiId],
    );
    const r = cari[0];
    if (!r) throw new AppError(404, "RESERVASI_TIDAK_DITEMUKAN", "Reservasi tidak ditemukan");
    if (!bolehReservasi(r.status, StatusReservasi.DIPINJAM)) {
      throw new AppError(409, "STATUS_TIDAK_SESUAI", `Reservasi berstatus ${r.status} tidak dapat dipinjamkan`);
    }
    const sekarang = new Date();
    if (r.batas_ambil && sekarang > r.batas_ambil) {
      throw new AppError(409, "BATAS_AMBIL_LEWAT", "Batas pengambilan reservasi ini sudah lewat");
    }

    const jatuhTempo = hitungJatuhTempo(sekarang, await muatLibur(m));
    await m.query(`UPDATE reservasi SET status = 'DIPINJAM' WHERE id = $1`, [reservasiId]);
    await m.query(`UPDATE eksemplar SET status = 'DIPINJAM' WHERE id = $1`, [r.eksemplar_id]);
    const sisip = await m.query(
      `INSERT INTO peminjaman (reservasi_id, user_id, eksemplar_id, admin_id, tgl_pinjam, jatuh_tempo, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'DIPINJAM') RETURNING id`,
      [reservasiId, r.user_id, r.eksemplar_id, adminId, sekarang, jatuhTempo],
    );
    return ambilPeminjaman(m, sisip[0].id);
  });
}

export async function kembalikan(adminId: number, peminjamanId: number) {
  return AppDataSource.transaction(async (m) => {
    // Baris dikunci: klik ganda tidak membuat dua pengembalian atau dua denda
    const cari = await m.query(
      `SELECT eksemplar_id, status, to_char(jatuh_tempo, 'YYYY-MM-DD') AS jatuh_tempo
         FROM peminjaman WHERE id = $1 FOR UPDATE`,
      [peminjamanId],
    );
    const p = cari[0];
    if (!p) throw new AppError(404, "PEMINJAMAN_TIDAK_DITEMUKAN", "Peminjaman tidak ditemukan");
    if (!bolehPeminjaman(p.status, StatusPeminjaman.DIKEMBALIKAN)) {
      throw new AppError(409, "SUDAH_DIKEMBALIKAN", "Buku ini sudah dikembalikan");
    }

    const sekarang = new Date();
    await m.query(
      `UPDATE peminjaman SET status = 'DIKEMBALIKAN', tgl_kembali = $2, admin_kembali_id = $3 WHERE id = $1`,
      [peminjamanId, sekarang, adminId],
    );

    const denda = hitungDenda(p.jatuh_tempo, sekarang, await muatLibur(m));
    if (denda.nominal > 0) {
      await m.query(
        `INSERT INTO denda (peminjaman_id, hari_terlambat, tarif_per_hari, nominal, status)
         VALUES ($1, $2, $3, $4, 'BELUM_LUNAS')`,
        [peminjamanId, denda.hari_terlambat, denda.tarif_per_hari, denda.nominal],
      );
    }

    // Eksemplar tersedia lagi, lalu antrean berikutnya dimajukan
    const eks = await m.query(`SELECT buku_id FROM eksemplar WHERE id = $1`, [p.eksemplar_id]);
    await m.query(`UPDATE eksemplar SET status = 'TERSEDIA' WHERE id = $1`, [p.eksemplar_id]);
    await majukanAntrean(m, eks[0].buku_id);

    return ambilPeminjaman(m, peminjamanId);
  });
}

export async function ubahDenda(adminId: number, dendaId: number, dto: UbahDendaDto) {
  return AppDataSource.transaction(async (m) => {
    const cari = await m.query(`SELECT status, nominal FROM denda WHERE id = $1 FOR UPDATE`, [dendaId]);
    const d = cari[0];
    if (!d) throw new AppError(404, "DENDA_TIDAK_DITEMUKAN", "Denda tidak ditemukan");
    if (!bolehDenda(d.status, dto.status)) {
      throw new AppError(409, "STATUS_TIDAK_SESUAI", `Denda berstatus ${d.status} tidak dapat diubah`);
    }

    if (dto.status === StatusDenda.LUNAS) {
      await m.query(`UPDATE denda SET status = 'LUNAS', lunas_pada = now(), lunas_oleh_id = $2 WHERE id = $1`, [
        dendaId,
        adminId,
      ]);
    } else {
      await m.query(`UPDATE denda SET status = 'DIBEBASKAN' WHERE id = $1`, [dendaId]);
      await m.query(
        `INSERT INTO pembebasan_denda (denda_id, admin_id, nominal, alasan) VALUES ($1, $2, $3, $4)`,
        [dendaId, adminId, d.nominal, dto.alasan],
      );
    }
    const hasil = await m.query(`${SELECT_DENDA} WHERE d.id = $1`, [dendaId]);
    return petakanDenda(hasil[0]);
  });
}
