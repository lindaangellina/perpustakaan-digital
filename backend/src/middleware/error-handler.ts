import { NextFunction, Request, Response } from "express";
import { AppError } from "../errors";

export function tidakDitemukan(_req: Request, res: Response) {
  res.status(404).json({ kode: "TIDAK_DITEMUKAN", pesan: "Layanan tidak ditemukan" });
}

export function penangananError(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    res.status(err.status).json({
      kode: err.kode,
      pesan: err.message,
      ...(err.kolom ? { kolom: err.kolom } : {}),
    });
    return;
  }
  if (typeof err === "object" && err !== null && (err as { type?: unknown }).type === "entity.parse.failed") {
    res.status(400).json({ kode: "JSON_TIDAK_VALID", pesan: "Format JSON tidak valid" });
    return;
  }
  console.error(err);
  res.status(500).json({ kode: "KESALAHAN_SERVER", pesan: "Terjadi kesalahan pada server" });
}