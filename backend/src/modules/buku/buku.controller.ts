import { Request, Response } from "express";
import { cacheKatalog } from "../../middleware/cache";
import { validasi } from "../../validation";
import { daftarBukuDto, idDto, ulasanBukuDto } from "./buku.dto";
import * as bukuService from "./buku.service";

export async function daftar(req: Request, res: Response) {
  const dto = validasi(daftarBukuDto, req.query);
  const hasil = await bukuService.daftarBuku(dto);
  cacheKatalog(res);
  res.json(hasil);
}

export async function detail(req: Request, res: Response) {
  const { id } = validasi(idDto, req.params);
  const hasil = await bukuService.detailBuku(id);
  cacheKatalog(res);
  res.json(hasil);
}

export async function ulasan(req: Request, res: Response) {
  const { id } = validasi(idDto, req.params);
  const dto = validasi(ulasanBukuDto, req.query);
  const hasil = await bukuService.ulasanBuku(id, dto);
  cacheKatalog(res, 30);
  res.json(hasil);
}
