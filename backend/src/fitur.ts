import express, { Express } from "express";
import { akunRouter } from "./modules/akun/akun.routes";
import { jadwalRouter } from "./modules/jadwal/jadwal.routes";
import { tandaiKedaluwarsa } from "./modules/jadwal/jadwal.service";
import { FOLDER_UPLOAD, kelolaRouter } from "./modules/kelola/kelola.routes";
import { laporanRouter } from "./modules/laporan/laporan.routes";
import { notifikasiRouter, pemicuNotifikasi } from "./modules/notifikasi/notifikasi.routes";
import { prosesNotifikasi } from "./modules/notifikasi/notifikasi.service";
import { rekomendasiRouter } from "./modules/rekomendasi/rekomendasi.routes";
import { ulasanRouter } from "./modules/ulasan/ulasan.routes";

/** Harus dipanggil SEBELUM route lain supaya pemicu notifikasi ikut bekerja. */
export function pasangFitur(app: Express) {
  app.use(pemicuNotifikasi);
  app.use("/uploads", express.static(FOLDER_UPLOAD));
  app.use(notifikasiRouter, laporanRouter, ulasanRouter, kelolaRouter, akunRouter, jadwalRouter, rekomendasiRouter);
  // Tiap menit: lepas reservasi kedaluwarsa, lalu kirim notifikasi yang belum terkirim
  const rutin = () =>
    tandaiKedaluwarsa()
      .then(prosesNotifikasi)
      .catch((e) => console.error("Tugas rutin gagal:", e.message));
  setTimeout(rutin, 5_000).unref(); // sekali setelah server menyala
  setInterval(rutin, 60_000).unref();
}
