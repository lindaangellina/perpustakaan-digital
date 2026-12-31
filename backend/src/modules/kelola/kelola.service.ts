import { EntityManager } from "typeorm";
import { AppDataSource } from "../../data-source";
import { AppError } from "../../errors";
import { majukanAntrean } from "../reservasi/reservasi.service";

/** Ubah galat database menjadi pesan yang bisa dipahami frontend. */
export async function aman<T>(kerja: () => Promise<T>): Promise<T> {
  try {
    return await kerja();
  } catch (err) {
    const kode = (err as { code?: string }).code;
    if (kode === "23505") throw new AppError(409, "SUDAH_ADA", "Data dengan nilai yang sama sudah ada");
    if (kode === "23503") {
      throw new AppError(409, "MASIH_DIPAKAI", "Data masih dipakai, atau data rujukannya tidak ada");
    }
    throw err;
  }
}

const tidakAda = () => new AppError(404, "TIDAK_DITEMUKAN", "Data tidak ditemukan");

export type IsiBuku = {
  judul?: string;
  isbn?: string | null;
  sinopsis?: string | null;
  kategori_id?: number;
  penerbit_id?: number | null;
  penulis_ids?: number[];
};

async function ambilBuku(m: EntityManager, id: number) {
  const [b] = await m.query(
    `SELECT id, judul, isbn, sinopsis, cover, kategori_id, penerbit_id,
            ARRAY(SELECT penulis_id FROM buku_penulis WHERE buku_id = buku.id ORDER BY 1) AS penulis_ids
       FROM buku WHERE id = $1`,
    [id],
  );
  if (!b) throw tidakAda();
  return b;
}

async function isiPenulis(m: EntityManager, bukuId: number, ids: number[]) {
  await m.query(`DELETE FROM buku_penulis WHERE buku_id = $1`, [bukuId]);
  for (const p of new Set(ids)) {
    await m.query(`INSERT INTO buku_penulis (buku_id, penulis_id) VALUES ($1, $2)`, [bukuId, p]);
  }
}

const KOLOM_BUKU = ["judul", "isbn", "sinopsis", "kategori_id", "penerbit_id"] as const;

export const tambahBuku = (isi: IsiBuku) =>
  aman(() =>
    AppDataSource.transaction(async (m) => {
      const [b] = await m.query(
        `INSERT INTO buku (${KOLOM_BUKU.join(", ")}) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        KOLOM_BUKU.map((k) => isi[k] ?? null),
      );
      await isiPenulis(m, b.id, isi.penulis_ids ?? []);
      return ambilBuku(m, b.id);
    }),
  );

export const ubahBuku = (id: number, isi: IsiBuku) =>
  aman(() =>
    AppDataSource.transaction(async (m) => {
      await ambilBuku(m, id);
      const kolom = KOLOM_BUKU.filter((k) => isi[k] !== undefined);
      if (kolom.length) {
        await m.query(
          `UPDATE buku SET ${kolom.map((k, i) => `${k} = $${i + 2}`).join(", ")} WHERE id = $1`,
          [id, ...kolom.map((k) => isi[k])],
        );
      }
      if (isi.penulis_ids) await isiPenulis(m, id, isi.penulis_ids);
      return ambilBuku(m, id);
    }),
  );

export const hapusBuku = (id: number) =>
  aman(() =>
    AppDataSource.transaction(async (m) => {
      await ambilBuku(m, id);
      await m.query(`DELETE FROM buku_penulis WHERE buku_id = $1`, [id]);
      await m.query(`DELETE FROM buku WHERE id = $1`, [id]);
    }),
  );

export async function gantiCover(id: number, path: string) {
  await ambilBuku(AppDataSource.manager, id);
  await AppDataSource.query(`UPDATE buku SET cover = $2 WHERE id = $1`, [id, path]);
  return ambilBuku(AppDataSource.manager, id);
}

export async function daftarEksemplar(bukuId: number) {
  await ambilBuku(AppDataSource.manager, bukuId);
  return {
    data: await AppDataSource.query(
      `SELECT id, kode, rak_id, status FROM eksemplar WHERE buku_id = $1 ORDER BY kode`,
      [bukuId],
    ),
  };
}

export const tambahEksemplar = (bukuId: number, kode: string, rakId: number | null) =>
  aman(() =>
    AppDataSource.transaction(async (m) => {
      await ambilBuku(m, bukuId);
      const [e] = await m.query(
        `INSERT INTO eksemplar (buku_id, kode, rak_id) VALUES ($1, $2, $3) RETURNING id`,
        [bukuId, kode, rakId],
      );
      await majukanAntrean(m, bukuId); // ada yang menunggu? langsung dapat giliran
      const [hasil] = await m.query(`SELECT id, kode, rak_id, status FROM eksemplar WHERE id = $1`, [e.id]);
      return hasil;
    }),
  );

export const ubahEksemplar = (id: number, isi: { rak_id?: number | null; status?: "TERSEDIA" | "RUSAK" }) =>
  aman(() =>
    AppDataSource.transaction(async (m) => {
      const [e] = await m.query(`SELECT buku_id, status FROM eksemplar WHERE id = $1 FOR UPDATE`, [id]);
      if (!e) throw tidakAda();
      if (isi.status && !["TERSEDIA", "RUSAK"].includes(e.status)) {
        throw new AppError(409, "STATUS_TIDAK_SESUAI", `Eksemplar sedang ${e.status}, statusnya tidak bisa diubah`);
      }
      if (isi.rak_id !== undefined) await m.query(`UPDATE eksemplar SET rak_id = $2 WHERE id = $1`, [id, isi.rak_id]);
      if (isi.status) {
        await m.query(`UPDATE eksemplar SET status = $2 WHERE id = $1`, [id, isi.status]);
        if (isi.status === "TERSEDIA") await majukanAntrean(m, e.buku_id);
      }
      const [hasil] = await m.query(`SELECT id, kode, rak_id, status FROM eksemplar WHERE id = $1`, [id]);
      return hasil;
    }),
  );
