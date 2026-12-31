import { Request, Response, Router } from "express";
import { z } from "zod";
import { khususAdmin } from "../../http-bantu";
import { validasi } from "../../validation";
import * as service from "./laporan.service";

const tanggal = z.iso.date("harus berformat YYYY-MM-DD");
const rentangDto = z
  .object({ dari: tanggal, sampai: tanggal })
  .refine((r) => r.dari <= r.sampai, { path: ["sampai"], message: "tidak boleh sebelum tanggal dari" });

function kirim(res: Response, nama: string, hasil: ReturnType<typeof service.buatPdf>, jumlah: number) {
  res.set("Content-Type", "application/pdf");
  res.set("Content-Disposition", `attachment; filename="${nama}.pdf"`);
  res.set("X-Jumlah-Baris", String(jumlah));
  hasil.doc.pipe(res);
}

export const laporanRouter = Router();

laporanRouter.get("/admin/ringkasan", khususAdmin, async (_req: Request, res: Response) => {
  res.json(await service.ringkasan());
});
laporanRouter.get("/admin/laporan/peminjaman", khususAdmin, async (req: Request, res: Response) => {
  const r = validasi(rentangDto, req.query);
  const baris = await service.dataPeminjaman(r);
  const pdf = service.buatPdf("Laporan Peminjaman", r, service.KOLOM_PEMINJAMAN, baris);
  kirim(res, `peminjaman_${r.dari}_${r.sampai}`, pdf, baris.length);
});
laporanRouter.get("/admin/laporan/denda", khususAdmin, async (req: Request, res: Response) => {
  const r = validasi(rentangDto, req.query);
  const baris = await service.dataDenda(r);
  const pdf = service.buatPdf("Laporan Denda", r, service.KOLOM_DENDA, baris, service.totalDenda(baris));
  kirim(res, `denda_${r.dari}_${r.sampai}`, pdf, baris.length);
});
