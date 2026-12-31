import { Request } from "express";
import { z } from "zod";
import { RolePengguna } from "./entities/enums";
import { AppError } from "./errors";
import { authenticate, hanyaPeran } from "./middleware/auth";
import { tanpaCache } from "./middleware/cache";

export const khususAdmin = [tanpaCache, authenticate, hanyaPeran(RolePengguna.ADMIN)];
export const khususSiswa = [tanpaCache, authenticate, hanyaPeran(RolePengguna.SISWA)];
export const sudahLogin = [tanpaCache, authenticate];

export function idPengguna(req: Request): number {
  if (!req.pengguna) throw new AppError(401, "BELUM_LOGIN", "Silakan login terlebih dahulu");
  return req.pengguna.id;
}

export const idParam = z.object({
  id: z.coerce.number({ message: "harus berupa angka" }).int("harus bilangan bulat").min(1, "minimal 1"),
});
