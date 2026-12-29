import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { AppDataSource } from "../data-source";
import { RolePengguna } from "../entities/enums";
import { User } from "../entities/user.entity";
import { AppError } from "../errors";

const SESI_TIDAK_VALID = () => new AppError(401, "TOKEN_TIDAK_VALID", "Sesi tidak valid atau sudah berakhir. Silakan login kembali");

export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new AppError(401, "BELUM_LOGIN", "Silakan login terlebih dahulu");
  }

  let id = NaN;
  try {
    const payload = jwt.verify(header.slice(7), config.jwtSecret, { algorithms: ["HS256"] });
    if (typeof payload !== "string") id = Number(payload.sub);
  } catch {
    throw SESI_TIDAK_VALID();
  }
  if (!Number.isInteger(id)) throw SESI_TIDAK_VALID();

  const user = await AppDataSource.getRepository(User).findOneBy({ id });
  if (!user || !user.aktif) throw SESI_TIDAK_VALID();

  req.pengguna = user;
  next();
}

export function hanyaPeran(...peran: RolePengguna[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.pengguna) throw new AppError(401, "BELUM_LOGIN", "Silakan login terlebih dahulu");
    if (!peran.includes(req.pengguna.role)) {
      throw new AppError(403, "DILARANG", "Anda tidak berhak mengakses layanan ini");
    }
    next();
  };
}
