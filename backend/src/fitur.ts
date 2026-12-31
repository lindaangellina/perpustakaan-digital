import express, { Express } from "express";
import { FOLDER_UPLOAD, kelolaRouter } from "./modules/kelola/kelola.routes";
import { laporanRouter } from "./modules/laporan/laporan.routes";
import { notifikasiRouter, pemicuNotifikasi } from "./modules/notifikasi/notifikasi.routes";
import { prosesNotifikasi } from "./modules/notifikasi/notifikasi.service";
import { ulasanRouter } from "./modules/ulasan/ulasan.routes";

/** Harus dipanggil SEBELUM route lain supaya pemicu notifikasi ikut bekerja. */
export function pasangFitur(app: Express) {
  app.use(pemicuNotifikasi);
  app.use("/uploads", express.static(FOLDER_UPLOAD));
  app.use(notifikasiRouter, laporanRouter, ulasanRouter, kelolaRouter);
  // Cadangan tiap menit, untuk perubahan yang tidak lewat API
  setInterval(() => {
    prosesNotifikasi().catch((e) => console.error("Notifikasi gagal:", e.message));
  }, 60_000).unref();
}
