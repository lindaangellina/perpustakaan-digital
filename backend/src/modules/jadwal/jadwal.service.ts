import { AppDataSource } from "../../data-source";
import { tanggalWIB, apakahHariSekolah, tambahHariKalender } from "../../kalender";
import { kirimPush } from "../notifikasi/notifikasi.service";
import { majukanAntrean } from "../reservasi/reservasi.service";

/** SIAP_DIAMBIL yang lewat batas ambil menjadi KEDALUWARSA, bukunya dilepas ke antrean berikutnya. */
export async function tandaiKedaluwarsa(): Promise<number> {
  return AppDataSource.transaction(async (m) => {
    const lewat: { id: number; buku_id: number; eksemplar_id: number }[] = await m.query(
      `SELECT id, buku_id, eksemplar_id FROM reservasi
        WHERE status = 'SIAP_DIAMBIL' AND batas_ambil < now()
        ORDER BY batas_ambil, id FOR UPDATE SKIP LOCKED`,
    );
    for (const r of lewat) {
      await m.query(`UPDATE reservasi SET status = 'KEDALUWARSA' WHERE id = $1`, [r.id]);
      await m.query(`UPDATE eksemplar SET status = 'TERSEDIA' WHERE id = $1`, [r.eksemplar_id]);
      await majukanAntrean(m, r.buku_id);
    }
    return lewat.length;
  });
}

const JUDUL = {
  JATUH_TEMPO_H1: "Besok jatuh tempo",
  JATUH_TEMPO: "Hari ini jatuh tempo",
  TERLAMBAT: "Buku terlambat",
} as const;

/** Aman dipanggil berkali-kali dalam sehari: kunci_unik mencegah notifikasi ganda. */
export async function kirimPengingat(sekarang = new Date()) {
  const hariIni = tanggalWIB(sekarang);
  const besok = tambahHariKalender(hariIni, 1);
  const libur: { tanggal: string }[] = await AppDataSource.query(
    `SELECT to_char(tanggal, 'YYYY-MM-DD') AS tanggal FROM hari_libur`,
  );
  const hariSekolah = apakahHariSekolah(hariIni, new Set(libur.map((l) => l.tanggal)));

  const pinjaman: { id: number; user_id: number; judul: string; tempo: string }[] = await AppDataSource.query(
    `SELECT p.id, p.user_id, b.judul, to_char(p.jatuh_tempo, 'YYYY-MM-DD') AS tempo
       FROM peminjaman p JOIN eksemplar e ON e.id = p.eksemplar_id JOIN buku b ON b.id = e.buku_id
      WHERE p.status = 'DIPINJAM' AND p.jatuh_tempo <= $1::date`,
    [besok],
  );

  const hasil = { JATUH_TEMPO_H1: 0, JATUH_TEMPO: 0, TERLAMBAT: 0 };
  for (const p of pinjaman) {
    const jenis = p.tempo === besok ? "JATUH_TEMPO_H1" : p.tempo === hariIni ? "JATUH_TEMPO" : "TERLAMBAT";
    // Pengingat terlambat diulang tiap hari sekolah, bukan di hari libur
    if (jenis === "TERLAMBAT" && !hariSekolah) continue;
    const pesan = (
      jenis === "TERLAMBAT"
        ? `Buku "${p.judul}" sudah lewat jatuh tempo (${p.tempo}). Segera kembalikan.`
        : `Buku "${p.judul}" jatuh tempo pada ${p.tempo}.`
    ).slice(0, 300);
    const kunci = `${jenis}:${p.id}:${jenis === "TERLAMBAT" ? hariIni : p.tempo}`;
    const baru = await AppDataSource.query(
      `INSERT INTO notifikasi (user_id, jenis, pesan, kunci_unik) VALUES ($1, $2, $3, $4)
       ON CONFLICT (kunci_unik) DO NOTHING RETURNING id`,
      [p.user_id, jenis, pesan, kunci],
    );
    if (baru.length) {
      hasil[jenis]++;
      await kirimPush(p.user_id, JUDUL[jenis], pesan);
    }
  }
  return { tanggal: hariIni, terkirim: hasil };
}
