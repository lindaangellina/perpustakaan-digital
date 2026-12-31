import { Request, Response, Router } from "express";
import { RolePengguna } from "../../entities/enums";
import { AppError } from "../../errors";
import { authenticate, hanyaPeran } from "../../middleware/auth";
import { tanpaCache } from "../../middleware/cache";
import { validasi } from "../../validation";
import { idDto } from "../buku/buku.dto";
import { daftarDendaDto, daftarPeminjamanDto, daftarReservasiDto, halamanDto, ubahDendaDto } from "./peminjaman.dto";
import * as service from "./peminjaman.service";

function idPengguna(req: Request): number {
  if (!req.pengguna) throw new AppError(401, "BELUM_LOGIN", "Silakan login terlebih dahulu");
  return req.pengguna.id;
}

// ---------- Khusus Admin: /admin/... ----------
export const adminRouter = Router();
adminRouter.use(tanpaCache, authenticate, hanyaPeran(RolePengguna.ADMIN));

adminRouter.get("/reservasi", async (req, res) => {
  res.json(await service.daftarReservasiAdmin(validasi(daftarReservasiDto, req.query)));
});
adminRouter.patch("/reservasi/:id/pinjamkan", async (req, res) => {
  const { id } = validasi(idDto, req.params);
  res.status(201).json(await service.pinjamkan(idPengguna(req), id));
});
adminRouter.get("/peminjaman", async (req, res) => {
  res.json(await service.daftarPeminjaman(validasi(daftarPeminjamanDto, req.query)));
});
adminRouter.patch("/peminjaman/:id/kembali", async (req, res) => {
  const { id } = validasi(idDto, req.params);
  res.json(await service.kembalikan(idPengguna(req), id));
});
adminRouter.get("/denda", async (req, res) => {
  res.json(await service.daftarDenda(validasi(daftarDendaDto, req.query)));
});
adminRouter.patch("/denda/:id", async (req, res) => {
  const { id } = validasi(idDto, req.params);
  res.json(await service.ubahDenda(idPengguna(req), id, validasi(ubahDendaDto, req.body)));
});

// ---------- Milik Siswa sendiri ----------
const khususSiswa = [tanpaCache, authenticate, hanyaPeran(RolePengguna.SISWA)];

export const peminjamanRouter = Router();
peminjamanRouter.get("/saya", khususSiswa, async (req: Request, res: Response) => {
  res.json(await service.daftarPeminjaman(validasi(halamanDto, req.query), idPengguna(req)));
});

export const dendaRouter = Router();
dendaRouter.get("/saya", khususSiswa, async (req: Request, res: Response) => {
  res.json(await service.daftarDenda(validasi(halamanDto, req.query), idPengguna(req)));
});
