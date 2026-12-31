import { timingSafeEqual } from "node:crypto";
import { NextFunction, Request, Response, Router } from "express";
import { khususAdmin } from "../../http-bantu";
import * as service from "./jadwal.service";

// n8n memakai header x-kunci-pengingat; Admin bisa memakai token login biasa
function kunciCocok(req: Request): boolean {
  const benar = process.env.PENGINGAT_KEY;
  const dikirim = req.header("x-kunci-pengingat");
  if (!benar || !dikirim) return false;
  const a = Buffer.from(dikirim);
  const b = Buffer.from(benar);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function jalankan(_req: Request, res: Response) {
  res.json(await service.kirimPengingat());
}

export const jadwalRouter = Router();

jadwalRouter.post(
  "/pengingat/jatuh-tempo",
  (req: Request, _res: Response, next: NextFunction) => next(kunciCocok(req) ? undefined : "route"),
  jalankan,
);
jadwalRouter.post("/pengingat/jatuh-tempo", khususAdmin, jalankan);
