// Nilai awal aturan layanan (SRS Tabel 2.3). Pengubahan oleh Admin (KF-22) ditunda.
export const ATURAN = {
  maksBukuAktif: 3, // Menunggu + Siap Diambil + Dipinjam
  batasAmbilHariSekolah: 2,
  jamTutupLayanan: 15, // WIB
  lamaPinjamHari: 7,
  tarifDendaPerHari: 500, // rupiah per hari sekolah
} as const;
