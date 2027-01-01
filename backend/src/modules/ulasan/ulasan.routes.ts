import { Request, Response, Router } from "express";
import { z } from "zod";
import { AppDataSource } from "../../data-source";
import { AppError } from "../../errors";
import { idParam, idPengguna, khususAdmin, khususSiswa } from "../../http-bantu";
import { validasi } from "../../validation";

const buatUlasanDto = z.object({
  peminjaman_id: z.number({ message: "wajib diisi dan berupa angka" }).int().min(1),
  rating: z.number({ message: "wajib diisi dan berupa angka" }).int("harus bilangan bulat").min(1, "minimal 1").max(5, "maksimal 5"),
  komentar: z.string().trim().max(500, "maksimal 500 karakter").optional(),
});
const sembunyikanDto = z.object({
  alasan: z.string({ message: "wajib diisi" }).trim().min(1, "wajib diisi").max(200, "maksimal 200 karakter"),
});

export const ulasanRouter = Router();

ulasanRouter.post("/ulasan", khususSiswa, async (req: Request, res: Response) => {
  const dto = validasi(buatUlasanDto, req.body);
  const [p] = await AppDataSource.query(
    `SELECT p.user_id, p.status, e.buku_id FROM peminjaman p JOIN eksemplar e ON e.id = p.eksemplar_id
      WHERE p.id = $1`,
    [dto.peminjaman_id],
  );
  // Peminjaman orang lain dijawab sama dengan "tidak ada"
  if (!p || p.user_id !== idPengguna(req)) {
    throw new AppError(404, "PEMINJAMAN_TIDAK_DITEMUKAN", "Peminjaman tidak ditemukan");
  }
  if (p.status !== "DIKEMBALIKAN") {
    throw new AppError(409, "BELUM_DIKEMBALIKAN", "Ulasan hanya untuk buku yang sudah dikembalikan");
  }
  const hasil = await AppDataSource.query(
    `INSERT INTO ulasan (peminjaman_id, user_id, buku_id, rating, komentar) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (peminjaman_id) DO NOTHING
     RETURNING id, peminjaman_id, buku_id, rating, komentar, dibuat_pada`,
    [dto.peminjaman_id, p.user_id, p.buku_id, dto.rating, dto.komentar || null],
  );
  if (!hasil[0]) throw new AppError(409, "SUDAH_DIULAS", "Peminjaman ini sudah diulas");
  res.status(201).json(hasil[0]);
});

ulasanRouter.get("/admin/ulasan", khususAdmin, async (_req: Request, res: Response) => {
  res.json({
    data: await AppDataSource.query(
      `SELECT x.id, x.rating, x.komentar, x.disembunyikan, x.alasan_sembunyi, x.dibuat_pada,
              u.nama AS nama_siswa, b.judul
         FROM ulasan x JOIN users u ON u.id = x.user_id JOIN buku b ON b.id = x.buku_id
        ORDER BY x.dibuat_pada DESC, x.id DESC LIMIT 100`,
    ),
  });
});

ulasanRouter.patch("/admin/ulasan/:id/sembunyikan", khususAdmin, async (req: Request, res: Response) => {
  const { id } = validasi(idParam, req.params);
  const { alasan } = validasi(sembunyikanDto, req.body);
  const [baris] = await AppDataSource.query(
    `UPDATE ulasan SET disembunyikan = true, alasan_sembunyi = $2, admin_id = $3 WHERE id = $1
     RETURNING id, disembunyikan, alasan_sembunyi`,
    [id, alasan, idPengguna(req)],
  );
  if (!baris[0]) throw new AppError(404, "ULASAN_TIDAK_DITEMUKAN", "Ulasan tidak ditemukan");
  res.json(baris[0]);
});

// Alasan dan petugas yang tersimpan selalu milik tindakan moderasi terakhir
ulasanRouter.patch("/admin/ulasan/:id/tampilkan", khususAdmin, async (req: Request, res: Response) => {
  const { id } = validasi(idParam, req.params);
  const { alasan } = validasi(sembunyikanDto, req.body);
  const [baris] = await AppDataSource.query(
    `UPDATE ulasan SET disembunyikan = false, alasan_sembunyi = $2, admin_id = $3 WHERE id = $1
     RETURNING id, disembunyikan, alasan_sembunyi`,
    [id, alasan, idPengguna(req)],
  );
  if (!baris[0]) throw new AppError(404, "ULASAN_TIDAK_DITEMUKAN", "Ulasan tidak ditemukan");
  res.json(baris[0]);
});
