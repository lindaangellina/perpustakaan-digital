// Uji laporan PDF dengan data asli di database: lebih dari 1 halaman, jumlah baris harus cocok.
// Data dibuat di tahun 2040 supaya tidak tercampur data lain, lalu dihapus lagi.
import assert from "node:assert/strict";
import { createWriteStream } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, it } from "node:test";
import { finished } from "node:stream/promises";
import { AppDataSource } from "./data-source";
import { buatPdf, dataPeminjaman, KOLOM_PEMINJAMAN } from "./modules/laporan/laporan.service";

const JUMLAH = 80;
const tanda = `LAP${Date.now()}`;
const rentang = { dari: "2040-01-01", sampai: "2040-12-31" };
let userId: number, kategoriId: number, bukuId: number, eksemplarId: number;

const sisip = async (sql: string, param: unknown[]): Promise<number> => (await AppDataSource.query(sql, param))[0].id;

before(async () => {
  await AppDataSource.initialize();
  userId = await sisip(
    `INSERT INTO users (nomor_induk, nama, role, password_hash) VALUES ($1, 'Siswa Uji', 'SISWA', 'x') RETURNING id`,
    [tanda],
  );
  kategoriId = await sisip(`INSERT INTO kategori (nama) VALUES ($1) RETURNING id`, [tanda]);
  bukuId = await sisip(`INSERT INTO buku (judul, kategori_id) VALUES ($1, $2) RETURNING id`, [tanda, kategoriId]);
  eksemplarId = await sisip(`INSERT INTO eksemplar (buku_id, kode) VALUES ($1, $2) RETURNING id`, [bukuId, tanda]);
  for (let i = 0; i < JUMLAH; i++) {
    const reservasiId = await sisip(
      `INSERT INTO reservasi (user_id, buku_id, eksemplar_id, status) VALUES ($1, $2, $3, 'DIPINJAM') RETURNING id`,
      [userId, bukuId, eksemplarId],
    );
    await AppDataSource.query(
      `INSERT INTO peminjaman (reservasi_id, user_id, eksemplar_id, admin_id, tgl_pinjam, jatuh_tempo, tgl_kembali, status)
       VALUES ($1, $2, $3, $2, '2040-03-01T09:00:00+07:00', '2040-03-08', '2040-03-05T09:00:00+07:00', 'DIKEMBALIKAN')`,
      [reservasiId, userId, eksemplarId],
    );
  }
});

after(async () => {
  await AppDataSource.query(`DELETE FROM peminjaman WHERE user_id = $1`, [userId]);
  await AppDataSource.query(`DELETE FROM reservasi WHERE user_id = $1`, [userId]);
  await AppDataSource.query(`DELETE FROM eksemplar WHERE id = $1`, [eksemplarId]);
  await AppDataSource.query(`DELETE FROM buku WHERE id = $1`, [bukuId]);
  await AppDataSource.query(`DELETE FROM kategori WHERE id = $1`, [kategoriId]);
  await AppDataSource.query(`DELETE FROM users WHERE id = $1`, [userId]);
  await AppDataSource.destroy();
});

it("laporan PDF lebih dari satu halaman dan jumlah barisnya sama dengan database", async (t) => {
  const [{ total }] = await AppDataSource.query(
    `SELECT count(*)::int AS total FROM peminjaman
      WHERE (tgl_pinjam AT TIME ZONE 'Asia/Jakarta')::date BETWEEN $1 AND $2`,
    [rentang.dari, rentang.sampai],
  );
  const baris = await dataPeminjaman(rentang);
  assert.equal(total, JUMLAH);
  assert.equal(baris.length, total);

  const { doc, halaman } = buatPdf("Laporan Peminjaman (uji)", rentang, KOLOM_PEMINJAMAN, baris);
  const berkas = path.join(tmpdir(), "uji-laporan-peminjaman.pdf");
  const tulis = doc.pipe(createWriteStream(berkas));
  await finished(tulis);
  assert.ok(halaman > 1);
  t.diagnostic(`database ${total} baris, PDF ${halaman} halaman: ${berkas}`);
});
