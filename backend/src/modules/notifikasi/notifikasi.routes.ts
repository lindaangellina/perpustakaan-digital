import { NextFunction, Request, Response, Router } from "express";
import { z } from "zod";
import { AppError } from "../../errors";
import { idParam, idPengguna, sudahLogin } from "../../http-bantu";
import { validasi } from "../../validation";
import * as service from "./notifikasi.service";

const endpoint = z.url({ protocol: /^https$/, message: "harus alamat https" }).max(1000, "terlalu panjang");
const langgananDto = z.object({
  endpoint,
  keys: z.object(
    { p256dh: z.string().min(1).max(200), auth: z.string().min(1).max(100) },
    { message: "wajib diisi" },
  ),
});

export const notifikasiRouter = Router();

notifikasiRouter.get("/push/kunci-publik", sudahLogin, (_req: Request, res: Response) => {
  if (!service.vapidPublik) throw new AppError(503, "PUSH_BELUM_AKTIF", "Web Push belum dikonfigurasi");
  res.json({ kunci_publik: service.vapidPublik });
});
notifikasiRouter.post("/push/langganan", sudahLogin, async (req: Request, res: Response) => {
  const dto = validasi(langgananDto, req.body);
  await service.simpanLangganan(idPengguna(req), dto.endpoint, dto.keys.p256dh, dto.keys.auth);
  res.status(201).json({ pesan: "Langganan disimpan" });
});
notifikasiRouter.delete("/push/langganan", sudahLogin, async (req: Request, res: Response) => {
  const dto = validasi(z.object({ endpoint }), req.body);
  await service.hapusLangganan(idPengguna(req), dto.endpoint);
  res.status(204).end();
});
notifikasiRouter.get("/notifikasi/saya", sudahLogin, async (req: Request, res: Response) => {
  res.json(await service.daftarNotifikasi(idPengguna(req)));
});
notifikasiRouter.patch("/notifikasi/:id/dibaca", sudahLogin, async (req: Request, res: Response) => {
  const { id } = validasi(idParam, req.params);
  if (!(await service.tandaiDibaca(idPengguna(req), id))) {
    throw new AppError(404, "NOTIFIKASI_TIDAK_DITEMUKAN", "Notifikasi tidak ditemukan");
  }
  res.status(204).end();
});

/** Setelah ada perubahan yang berhasil (reservasi, batal, kembali), cek notifikasi baru. */
export function pemicuNotifikasi(req: Request, res: Response, next: NextFunction) {
  if (req.method !== "GET" && req.method !== "OPTIONS") {
    res.on("finish", () => {
      if (res.statusCode < 400) service.prosesNotifikasi().catch((e) => console.error("Notifikasi gagal:", e.message));
    });
  }
  next();
}
