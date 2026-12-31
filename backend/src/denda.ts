import { ATURAN } from "./aturan";
import {
  apakahHariSekolah,
  DaftarLibur,
  Tanggal,
  tambahHariKalender,
  tambahHariSekolah,
  tanggalWIB,
} from "./kalender";

/** 7 hari kalender sejak diserahkan; kalau jatuh di hari libur, geser ke hari sekolah berikutnya. */
export function hitungJatuhTempo(waktuPinjam: Date, libur: DaftarLibur): Tanggal {
  const tanggal = tambahHariKalender(tanggalWIB(waktuPinjam), ATURAN.lamaPinjamHari);
  return apakahHariSekolah(tanggal, libur) ? tanggal : tambahHariSekolah(tanggal, 1, libur);
}

/** Denda dihitung per hari sekolah SETELAH jatuh tempo, sampai dan termasuk hari pengembalian. */
export function hitungDenda(jatuhTempo: Tanggal, waktuKembali: Date, libur: DaftarLibur) {
  const tanggalKembali = tanggalWIB(waktuKembali);
  let hari_terlambat = 0;
  for (let t = tambahHariKalender(jatuhTempo, 1); t <= tanggalKembali; t = tambahHariKalender(t, 1)) {
    if (apakahHariSekolah(t, libur)) hari_terlambat++;
  }
  return {
    hari_terlambat,
    tarif_per_hari: ATURAN.tarifDendaPerHari,
    nominal: hari_terlambat * ATURAN.tarifDendaPerHari,
  };
}
