import { Router } from "express";
import { RolePengguna } from "../../entities/enums";
import { authenticate, hanyaPeran } from "../../middleware/auth";
import { tanpaCache } from "../../middleware/cache";
import * as reservasiController from "./reservasi.controller";

export const reservasiRouter = Router();

// Data pribadi: tidak boleh disimpan cache, hanya Siswa
reservasiRouter.use(tanpaCache, authenticate, hanyaPeran(RolePengguna.SISWA));
reservasiRouter.post("/", reservasiController.buat);
reservasiRouter.get("/saya", reservasiController.saya);
reservasiRouter.patch("/:id/batal", reservasiController.batal);
