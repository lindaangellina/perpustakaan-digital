import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextFunction, Request, Response, Router } from "express";
import multer from "multer";
import { z } from "zod";
import { AppDataSource } from "../../data-source";
import { AppError } from "../../errors";
import { idParam, khususAdmin } from "../../http-bantu";
import { validasi } from "../../validation";
import { jenisGambar } from "./gambar";
import * as service from "./kelola.service";

export const FOLDER_UPLOAD = path.resolve("uploads");
const MAKS_COVER = 2 * 1024 * 1024; // 2 MB

const id = z.number({ message: "harus berupa angka" }).int().min(1);
const teks = (maks: number) =>
  z.string({ message: "wajib diisi" }).trim().min(1, "wajib diisi").max(maks, `maksimal ${maks} karakter`);

const bukuDto = z.object({
  judul: teks(200),
  isbn: teks(20).nullable().optional(),
  sinopsis: z.string().max(5000).nullable().optional(),
  kategori_id: id,
  penerbit_id: id.nullable().optional(),
  penulis_ids: z.array(id).max(10).optional(),
});
const eksemplarDto = z.object({ kode: teks(30), rak_id: id.nullable().optional() });
const ubahEksemplarDto = z.object({
  rak_id: id.nullable().optional(),
  status: z.enum(["TERSEDIA", "RUSAK"], { message: "hanya TERSEDIA atau RUSAK" }).optional(),
});

const unggah = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAKS_COVER, files: 1 } }).single("cover");

function terimaCover(req: Request, res: Response, next: NextFunction) {
  unggah(req, res, (err: unknown) => {
    if (!err) return next();
    const besar = (err as { code?: string }).code === "LIMIT_FILE_SIZE";
    next(
      besar
        ? new AppError(413, "FILE_TERLALU_BESAR", "Ukuran cover maksimal 2 MB")
        : new AppError(400, "UPLOAD_TIDAK_VALID", "Kirim satu file pada field 'cover'"),
    );
  });
}

export const kelolaRouter = Router();

kelolaRouter.post("/admin/buku", khususAdmin, async (req: Request, res: Response) => {
  res.status(201).json(await service.tambahBuku(validasi(bukuDto, req.body)));
});
kelolaRouter.patch("/admin/buku/:id", khususAdmin, async (req: Request, res: Response) => {
  const p = validasi(idParam, req.params);
  res.json(await service.ubahBuku(p.id, validasi(bukuDto.partial(), req.body)));
});
kelolaRouter.delete("/admin/buku/:id", khususAdmin, async (req: Request, res: Response) => {
  await service.hapusBuku(validasi(idParam, req.params).id);
  res.status(204).end();
});
kelolaRouter.post("/admin/buku/:id/cover", khususAdmin, terimaCover, async (req: Request, res: Response) => {
  const p = validasi(idParam, req.params);
  // Jenis file dibaca dari isinya, bukan dari nama file
  const jenis = req.file && jenisGambar(req.file.buffer);
  if (!jenis) throw new AppError(422, "VALIDASI_GAGAL", "Data tidak valid", { cover: "harus gambar JPG, PNG, atau WEBP" });
  const nama = `${randomUUID()}.${jenis}`;
  await mkdir(path.join(FOLDER_UPLOAD, "cover"), { recursive: true });
  await writeFile(path.join(FOLDER_UPLOAD, "cover", nama), req.file!.buffer);
  res.json(await service.gantiCover(p.id, `/uploads/cover/${nama}`));
});
kelolaRouter.get("/admin/buku/:id/eksemplar", khususAdmin, async (req: Request, res: Response) => {
  res.json(await service.daftarEksemplar(validasi(idParam, req.params).id));
});
kelolaRouter.post("/admin/buku/:id/eksemplar", khususAdmin, async (req: Request, res: Response) => {
  const p = validasi(idParam, req.params);
  const dto = validasi(eksemplarDto, req.body);
  res.status(201).json(await service.tambahEksemplar(p.id, dto.kode, dto.rak_id ?? null));
});
kelolaRouter.patch("/admin/eksemplar/:id", khususAdmin, async (req: Request, res: Response) => {
  const p = validasi(idParam, req.params);
  res.json(await service.ubahEksemplar(p.id, validasi(ubahEksemplarDto, req.body)));
});

// Data pendukung buku: bentuknya sama, jadi dibuat sekali
const MASTER = [
  { nama: "kategori", kolom: "nama", maks: 60 },
  { nama: "penulis", kolom: "nama", maks: 100 },
  { nama: "penerbit", kolom: "nama", maks: 100 },
  { nama: "rak", kolom: "kode", maks: 20 },
];
// Nama tabel dan kolom berasal dari daftar tetap di atas, bukan dari input pengguna
for (const { nama, kolom, maks } of MASTER) {
  const dto = z.object({ [kolom]: teks(maks) });
  const alamat = `/admin/${nama}`;
  kelolaRouter.get(alamat, khususAdmin, async (_req: Request, res: Response) => {
    res.json({ data: await AppDataSource.query(`SELECT id, ${kolom} FROM ${nama} ORDER BY ${kolom}`) });
  });
  kelolaRouter.post(alamat, khususAdmin, async (req: Request, res: Response) => {
    const isi = validasi(dto, req.body)[kolom];
    const [b] = await service.aman(() =>
      AppDataSource.query(`INSERT INTO ${nama} (${kolom}) VALUES ($1) RETURNING id, ${kolom}`, [isi]),
    );
    res.status(201).json(b);
  });
  kelolaRouter.patch(`${alamat}/:id`, khususAdmin, async (req: Request, res: Response) => {
    const p = validasi(idParam, req.params);
    const isi = validasi(dto, req.body)[kolom];
    const [baris] = await service.aman(() =>
      AppDataSource.query(`UPDATE ${nama} SET ${kolom} = $2 WHERE id = $1 RETURNING id, ${kolom}`, [p.id, isi]),
    );
    if (!baris[0]) throw new AppError(404, "TIDAK_DITEMUKAN", "Data tidak ditemukan");
    res.json(baris[0]);
  });
  kelolaRouter.delete(`${alamat}/:id`, khususAdmin, async (req: Request, res: Response) => {
    const p = validasi(idParam, req.params);
    const [, jumlah] = await service.aman(() => AppDataSource.query(`DELETE FROM ${nama} WHERE id = $1`, [p.id]));
    if (!jumlah) throw new AppError(404, "TIDAK_DITEMUKAN", "Data tidak ditemukan");
    res.status(204).end();
  });
}
