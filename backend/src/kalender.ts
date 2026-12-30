import { ATURAN } from "./aturan";

export type Tanggal = string; // format "YYYY-MM-DD"
export type DaftarLibur = ReadonlySet<Tanggal>;

const MS_JAM = 3_600_000;
const OFFSET_WIB_JAM = 7;

/** Tanggal kalender menurut WIB dari sebuah waktu. */
export function tanggalWIB(waktu: Date): Tanggal {
  return new Date(waktu.getTime() + OFFSET_WIB_JAM * MS_JAM).toISOString().slice(0, 10);
}

/** 0 = Minggu, 1 = Senin, ... 6 = Sabtu */
function hariDalamPekan(tanggal: Tanggal): number {
  return new Date(`${tanggal}T00:00:00Z`).getUTCDay();
}

export function tambahHariKalender(tanggal: Tanggal, jumlah: number): Tanggal {
  const d = new Date(`${tanggal}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + jumlah);
  return d.toISOString().slice(0, 10);
}

/** Hari sekolah: Senin sampai Jumat, bukan hari libur. */
export function apakahHariSekolah(tanggal: Tanggal, libur: DaftarLibur): boolean {
  const hari = hariDalamPekan(tanggal);
  return hari >= 1 && hari <= 5 && !libur.has(tanggal);
}

/** Maju sejumlah hari sekolah, dihitung mulai hari setelah `tanggal`. */
export function tambahHariSekolah(tanggal: Tanggal, jumlah: number, libur: DaftarLibur): Tanggal {
  let sisa = jumlah;
  let t = tanggal;
  for (let langkah = 0; sisa > 0; langkah++) {
    if (langkah > 3660) throw new Error("Kalender hari libur tidak wajar: tidak ada hari sekolah.");
    t = tambahHariKalender(t, 1);
    if (apakahHariSekolah(t, libur)) sisa--;
  }
  return t;
}

/** Batas ambil: akhir jam layanan pada hari sekolah ke-2 setelah status Siap Diambil. */
export function hitungBatasAmbil(waktuSiapDiambil: Date, libur: DaftarLibur): Date {
  const tanggal = tambahHariSekolah(tanggalWIB(waktuSiapDiambil), ATURAN.batasAmbilHariSekolah, libur);
  const jam = String(ATURAN.jamTutupLayanan).padStart(2, "0");
  return new Date(`${tanggal}T${jam}:00:00+07:00`);
}
