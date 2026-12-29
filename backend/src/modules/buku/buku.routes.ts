import { Router } from "express";
import { authenticate } from "../../middleware/auth";
import * as bukuController from "./buku.controller";

export const bukuRouter = Router();

bukuRouter.use(authenticate);
bukuRouter.get("/", bukuController.daftar);
bukuRouter.get("/:id", bukuController.detail);
bukuRouter.get("/:id/ulasan", bukuController.ulasan);
