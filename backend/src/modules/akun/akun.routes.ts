import bcrypt from "bcrypt";
import { Request, Response, Router } from "express";
import { z } from "zod";
import { AppDataSource } from "../../data-source";
import { RolePengguna } from "../../entities/enums";
import { AppError } from "../../errors";
import { idParam, idPengguna, khususAdmin, sudahLogin } from "../../http-bantu";
import { validasi } from "../../validation";

const passwordBaru = z
  .string({ message: "wajib diisi" })
  .min(8, "minimal 8 karakter")
  .refine((p) => Buffer.byteLength(p) <= 72, "maksimal 72 karakter"); // batas bcrypt

const gantiDto = z.object({
  password_lama: z.string({ message: "wajib diisi" }).min(1, "wajib diisi").max(72),
  password_baru: passwordBaru,
});

const teks = (maks: number) =>
  z.string({ message: "wajib diisi" }).trim().min(1, "wajib diisi").max(maks, `maksimal ${maks} karakter`);
const tambahDto = z.object({
  nomor_induk: teks(30),
  nama: teks(100),
  kelas: teks(20).nullable().optional(),
  role: z.enum(RolePengguna, { message: "harus ADMIN atau SISWA" }),
  password_awal: passwordBaru,
});
const ubahDto = z.object({
  nama: teks(100).optional(),
  kelas: teks(20).nullable().optional(),
  aktif: z.boolean({ message: "harus true atau false" }).optional(),
});
const daftarDto = z.object({
  q: z.string().trim().max(100).optional(),
  role: z.enum(RolePengguna).optional(),
  halaman: z.coerce.number().int().min(1).default(1),
  ukuran: z.coerce.number().int().min(1).max(50).default(10),
});

// password_hash sengaja tidak pernah dipilih
const KOLOM = "id, nomor_induk, nama, kelas, role, aktif, wajib_ganti_password";

export const akunRouter = Router();

akunRouter.patch("/auth/ganti-password", sudahLogin, async (req: Request, res: Response) => {
  const dto = validasi(gantiDto, req.body);
  const id = idPengguna(req);
  const [u] = await AppDataSource.query(`SELECT password_hash, terkunci_sampai FROM users WHERE id = $1`, [id]);
  const salah = () =>
    new AppError(422, "VALIDASI_GAGAL", "Data tidak valid", { password_lama: "password lama tidak sesuai" });

  if (u.terkunci_sampai && u.terkunci_sampai > new Date()) {
    throw new AppError(429, "TERLALU_BANYAK_PERCOBAAN", "Terlalu banyak percobaan. Coba lagi nanti");
  }
  if (!(await bcrypt.compare(dto.password_lama, u.password_hash))) {
    // Lima kali salah mengunci 15 menit, sama seperti login
    await AppDataSource.query(
      `UPDATE users SET
         terkunci_sampai = CASE WHEN gagal_login >= 4 THEN now() + interval '15 minutes' ELSE terkunci_sampai END,
         gagal_login = CASE WHEN gagal_login >= 4 THEN 0 ELSE gagal_login + 1 END
       WHERE id = $1`,
      [id],
    );
    throw salah();
  }
  if (dto.password_lama === dto.password_baru) {
    throw new AppError(422, "VALIDASI_GAGAL", "Data tidak valid", {
      password_baru: "harus berbeda dari password lama",
    });
  }
  await AppDataSource.query(
    `UPDATE users SET password_hash = $2, wajib_ganti_password = false, gagal_login = 0, terkunci_sampai = NULL
      WHERE id = $1`,
    [id, await bcrypt.hash(dto.password_baru, 10)],
  );
  res.status(204).end();
});

akunRouter.get("/admin/pengguna", khususAdmin, async (req: Request, res: Response) => {
  const dto = validasi(daftarDto, req.query);
  const param: unknown[] = [];
  const syarat: string[] = [];
  if (dto.q) {
    param.push(`%${dto.q.replace(/[\\%_]/g, "\\$&")}%`);
    syarat.push(`(nama ILIKE $${param.length} OR nomor_induk ILIKE $${param.length})`);
  }
  if (dto.role) {
    param.push(dto.role);
    syarat.push(`role = $${param.length}`);
  }
  const where = syarat.length ? `WHERE ${syarat.join(" AND ")}` : "";
  const [{ total }] = await AppDataSource.query(`SELECT count(*)::int AS total FROM users ${where}`, param);
  const data = await AppDataSource.query(
    `SELECT ${KOLOM} FROM users ${where} ORDER BY nama, id LIMIT $${param.length + 1} OFFSET $${param.length + 2}`,
    [...param, dto.ukuran, (dto.halaman - 1) * dto.ukuran],
  );
  res.json({
    data,
    halaman: dto.halaman,
    ukuran: dto.ukuran,
    total,
    total_halaman: Math.max(1, Math.ceil(total / dto.ukuran)),
  });
});

akunRouter.post("/admin/pengguna", khususAdmin, async (req: Request, res: Response) => {
  const dto = validasi(tambahDto, req.body);
  const hasil = await AppDataSource.query(
    `INSERT INTO users (nomor_induk, nama, kelas, role, password_hash) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (nomor_induk) DO NOTHING RETURNING ${KOLOM}`,
    [dto.nomor_induk, dto.nama, dto.kelas ?? null, dto.role, await bcrypt.hash(dto.password_awal, 10)],
  );
  if (!hasil[0]) throw new AppError(409, "SUDAH_ADA", "Nomor induk sudah terdaftar");
  res.status(201).json(hasil[0]);
});

// Akun tidak dihapus, hanya dinonaktifkan, supaya riwayat pinjam tetap ada
akunRouter.patch("/admin/pengguna/:id", khususAdmin, async (req: Request, res: Response) => {
  const { id } = validasi(idParam, req.params);
  const dto = validasi(ubahDto, req.body);
  if (dto.aktif === false && id === idPengguna(req)) {
    throw new AppError(409, "TIDAK_BISA", "Anda tidak bisa menonaktifkan akun sendiri");
  }
  const kolom = (["nama", "kelas", "aktif"] as const).filter((k) => dto[k] !== undefined);
  if (kolom.length) {
    await AppDataSource.query(`UPDATE users SET ${kolom.map((k, i) => `${k} = $${i + 2}`).join(", ")} WHERE id = $1`, [
      id,
      ...kolom.map((k) => dto[k]),
    ]);
  }
  const [u] = await AppDataSource.query(`SELECT ${KOLOM} FROM users WHERE id = $1`, [id]);
  if (!u) throw new AppError(404, "TIDAK_DITEMUKAN", "Pengguna tidak ditemukan");
  res.json(u);
});
