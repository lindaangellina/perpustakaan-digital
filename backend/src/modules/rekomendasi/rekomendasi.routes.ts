import { Request, Response, Router } from "express";
import { AppDataSource } from "../../data-source";
import { idPengguna, khususSiswa } from "../../http-bantu";

/*
 * Aturan (SRS 2.9):
 * 1. Ambil 2 kategori yang paling sering dipinjam. Kalau seri, yang peminjamannya paling baru.
 * 2. Pilih buku di kategori itu yang belum pernah dipinjam: yang tersedia dulu,
 *    lalu jumlah peminjaman 90 hari terakhir.
 * 3. Maksimal 5. Kalau kurang, lengkapi dengan buku terpopuler 90 hari terakhir.
 */
const SQL = `
WITH pernah AS (
  SELECT e.buku_id, p.tgl_pinjam FROM peminjaman p JOIN eksemplar e ON e.id = p.eksemplar_id
   WHERE p.user_id = $1
),
favorit AS (
  SELECT b.kategori_id FROM pernah x JOIN buku b ON b.id = x.buku_id
   GROUP BY b.kategori_id ORDER BY count(*) DESC, max(x.tgl_pinjam) DESC, b.kategori_id LIMIT 2
),
populer AS (
  SELECT e.buku_id, count(*)::int AS jumlah FROM peminjaman p JOIN eksemplar e ON e.id = p.eksemplar_id
   WHERE p.tgl_pinjam >= now() - interval '90 days' GROUP BY e.buku_id
),
calon AS (
  SELECT b.id, b.judul, b.cover, k.id AS kategori_id, k.nama AS kategori_nama,
         b.kategori_id IN (SELECT kategori_id FROM favorit) AS sesuai,
         (SELECT count(*)::int FROM eksemplar e WHERE e.buku_id = b.id) AS total_eksemplar,
         (SELECT count(*)::int FROM eksemplar e WHERE e.buku_id = b.id AND e.status = 'TERSEDIA') AS tersedia,
         coalesce(pop.jumlah, 0) AS jumlah_pinjam,
         ARRAY(SELECT pn.nama FROM buku_penulis bp JOIN penulis pn ON pn.id = bp.penulis_id
                WHERE bp.buku_id = b.id ORDER BY pn.nama) AS penulis
    FROM buku b
    JOIN kategori k ON k.id = b.kategori_id
    LEFT JOIN populer pop ON pop.buku_id = b.id
   WHERE b.id NOT IN (SELECT buku_id FROM pernah)
)
SELECT * FROM calon
 ORDER BY sesuai DESC,
          CASE WHEN sesuai THEN (tersedia > 0)::int ELSE 0 END DESC,
          jumlah_pinjam DESC, id
 LIMIT 5`;

export async function rekomendasi(userId: number) {
  const baris: any[] = await AppDataSource.query(SQL, [userId]);
  return {
    data: baris.map((r) => ({
      id: r.id,
      judul: r.judul,
      cover: r.cover,
      kategori: { id: r.kategori_id, nama: r.kategori_nama },
      penulis: r.penulis,
      total_eksemplar: r.total_eksemplar,
      tersedia: r.tersedia,
      alasan: r.sesuai ? "KATEGORI_FAVORIT" : "POPULER",
    })),
    diambil_pada: new Date().toISOString(),
  };
}

export const rekomendasiRouter = Router();
rekomendasiRouter.get("/rekomendasi", khususSiswa, async (req: Request, res: Response) => {
  res.json(await rekomendasi(idPengguna(req)));
});
