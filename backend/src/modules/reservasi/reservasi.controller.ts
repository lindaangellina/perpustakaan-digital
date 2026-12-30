import { Request, Response } from "express";
import { AppError } from "../../errors";
import { validasi } from "../../validation";
import { idDto } from "../buku/buku.dto";
import { buatReservasiDto, daftarSayaDto } from "./reservasi.dto";
import * as reservasiService from "./reservasi.service";

function idPengguna(req: Request): number {
  if (!req.pengguna) throw new AppError(401, "BELUM_LOGIN", "Silakan login terlebih dahulu");
  return req.pengguna.id;
}

export async function buat(req: Request, res: Response) {
  const dto = validasi(buatReservasiDto, req.body);
  res.status(201).json(await reservasiService.buatReservasi(idPengguna(req), dto.buku_id));
}

export async function saya(req: Request, res: Response) {
  const dto = validasi(daftarSayaDto, req.query);
  res.json(await reservasiService.daftarSaya(idPengguna(req), dto));
}

export async function batal(req: Request, res: Response) {
  const { id } = validasi(idDto, req.params);
  res.json(await reservasiService.batalkan(idPengguna(req), id));
}
