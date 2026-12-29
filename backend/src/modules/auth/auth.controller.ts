import { Request, Response } from "express";
import { AppError } from "../../errors";
import { validasi } from "../../validation";
import { loginDto } from "./auth.dto";
import * as authService from "./auth.service";

export async function login(req: Request, res: Response) {
  const dto = validasi(loginDto, req.body);
  res.json(await authService.login(dto));
}

export async function saya(req: Request, res: Response) {
  if (!req.pengguna) throw new AppError(401, "BELUM_LOGIN", "Silakan login terlebih dahulu");
  res.json(authService.ringkas(req.pengguna));
}
