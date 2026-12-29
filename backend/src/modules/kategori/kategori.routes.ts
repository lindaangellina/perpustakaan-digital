import { Router } from "express";
import { AppDataSource } from "../../data-source";
import { authenticate } from "../../middleware/auth";
import { cacheKatalog } from "../../middleware/cache";

export const kategoriRouter = Router();

kategoriRouter.get("/", authenticate, async (_req, res) => {
  const data: { id: number; nama: string; jumlah_buku: number }[] = await AppDataSource.query(
    `SELECT k.id, k.nama, (SELECT count(*)::int FROM buku b WHERE b.kategori_id = k.id) AS jumlah_buku
     FROM kategori k ORDER BY k.nama`,
  );
  cacheKatalog(res, 300);
  res.json({ data, diambil_pada: new Date().toISOString() });
});
