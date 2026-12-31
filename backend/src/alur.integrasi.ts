// Tes integrasi: reservasi -> pinjam -> kembali terlambat -> denda.
// Memakai database di .env, membuat datanya sendiri, lalu menghapusnya lagi.
import assert from "node:assert/strict";
import { after, before, it } from "node:test";
import { AppDataSource } from "./data-source";
import { StatusDenda } from "./entities/enums";
import * as peminjaman from "./modules/peminjaman/peminjaman.service";
import { buatReservasi } from "./modules/reservasi/reservasi.service";

const tanda = `UJI${Date.now()}`;
let adminId: number, siswaId: number, kategoriId: number, bukuId: number;

const sisip = async (sql: string, param: unknown[]): Promise<number> => (await AppDataSource.query(sql, param))[0].id;

before(async () => {
  await AppDataSource.initialize();
  const user = `INSERT INTO users (nomor_induk, nama, role, password_hash) VALUES ($1, $2, $3, 'x') RETURNING id`;
  adminId = await sisip(user, [`${tanda}A`, "Admin Uji", "ADMIN"]);
  siswaId = await sisip(user, [`${tanda}S`, "Siswa Uji", "SISWA"]);
  kategoriId = await sisip(`INSERT INTO kategori (nama) VALUES ($1) RETURNING id`, [tanda]);
  bukuId = await sisip(`INSERT INTO buku (judul, kategori_id) VALUES ($1, $2) RETURNING id`, [tanda, kategoriId]);
  await AppDataSource.query(`INSERT INTO eksemplar (buku_id, kode) VALUES ($1, $2)`, [bukuId, tanda]);
});

after(async () => {
  const milikSiswa = `SELECT id FROM peminjaman WHERE user_id = $1`;
  await AppDataSource.query(
    `DELETE FROM pembebasan_denda WHERE denda_id IN (SELECT id FROM denda WHERE peminjaman_id IN (${milikSiswa}))`,
    [siswaId],
  );
  await AppDataSource.query(`DELETE FROM denda WHERE peminjaman_id IN (${milikSiswa})`, [siswaId]);
  await AppDataSource.query(`DELETE FROM peminjaman WHERE user_id = $1`, [siswaId]);
  await AppDataSource.query(`DELETE FROM reservasi WHERE user_id = $1`, [siswaId]);
  await AppDataSource.query(`DELETE FROM eksemplar WHERE buku_id = $1`, [bukuId]);
  await AppDataSource.query(`DELETE FROM buku WHERE id = $1`, [bukuId]);
  await AppDataSource.query(`DELETE FROM kategori WHERE id = $1`, [kategoriId]);
  await AppDataSource.query(`DELETE FROM users WHERE id IN ($1, $2)`, [adminId, siswaId]);
  await AppDataSource.destroy();
});

it("reservasi, pinjam, kembali terlambat, lalu denda dilunasi", async () => {
  const reservasi = await buatReservasi(siswaId, bukuId);
  assert.equal(reservasi.status, "SIAP_DIAMBIL");

  const pinjam = await peminjaman.pinjamkan(adminId, reservasi.id);
  assert.equal(pinjam.status, "DIPINJAM");
  await assert.rejects(peminjaman.pinjamkan(adminId, reservasi.id), { kode: "STATUS_TIDAK_SESUAI" });

  // Mundurkan jatuh tempo supaya pengembalian dianggap terlambat
  await AppDataSource.query(`UPDATE peminjaman SET jatuh_tempo = CURRENT_DATE - 30 WHERE id = $1`, [pinjam.id]);

  const kembali = await peminjaman.kembalikan(adminId, pinjam.id);
  assert.equal(kembali.status, "DIKEMBALIKAN");
  assert.ok(kembali.denda && kembali.denda.nominal > 0);
  assert.equal(kembali.denda.nominal, kembali.denda.hari_terlambat * 500);
  await assert.rejects(peminjaman.kembalikan(adminId, pinjam.id), { kode: "SUDAH_DIKEMBALIKAN" });

  // Denda belum lunas menghalangi reservasi baru
  await assert.rejects(buatReservasi(siswaId, bukuId), { kode: "DENDA_BELUM_LUNAS" });

  const lunas = await peminjaman.ubahDenda(adminId, kembali.denda.id, { status: StatusDenda.LUNAS });
  assert.equal(lunas.status, "LUNAS");
  assert.equal((await buatReservasi(siswaId, bukuId)).status, "SIAP_DIAMBIL");
});
