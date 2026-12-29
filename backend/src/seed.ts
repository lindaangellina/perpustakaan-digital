import "reflect-metadata";
import "dotenv/config";
import bcrypt from "bcrypt";
import { AppDataSource } from "./data-source";
import { Buku } from "./entities/buku.entity";
import { Eksemplar } from "./entities/eksemplar.entity";
import { HariLibur } from "./entities/hari-libur.entity";
import { Kategori } from "./entities/kategori.entity";
import { Penerbit } from "./entities/penerbit.entity";
import { Penulis } from "./entities/penulis.entity";
import { Rak } from "./entities/rak.entity";
import { User } from "./entities/user.entity";
import { RolePengguna } from "./entities/enums";

const AKUN = [
  { nomor_induk: "198001012005011001", nama: "Petugas Perpustakaan", kelas: null, role: RolePengguna.ADMIN },
  { nomor_induk: "2024001", nama: "Dina Pratama", kelas: "XII RPL 1", role: RolePengguna.SISWA },
  { nomor_induk: "2024002", nama: "Raka Wijaya", kelas: "XII TPM 1", role: RolePengguna.SISWA },
];

// jumlah = banyaknya eksemplar. "Cantik Itu Luka" sengaja hanya 1 untuk uji reservasi bersamaan.
const BUKU = [
  { judul: "Bumi", kategori: "Fiksi", penerbit: "Gramedia Pustaka Utama", penulis: ["Tere Liye"], rak: "B", jumlah: 3, kode: "BUMI" },
  { judul: "Bulan", kategori: "Fiksi", penerbit: "Gramedia Pustaka Utama", penulis: ["Tere Liye"], rak: "B", jumlah: 2, kode: "BULAN" },
  { judul: "Bumi Manusia", kategori: "Fiksi", penerbit: "Lentera Dipantara", penulis: ["Pramoedya Ananta Toer"], rak: "B", jumlah: 2, kode: "BUMA" },
  { judul: "Cantik Itu Luka", kategori: "Fiksi", penerbit: "Gramedia Pustaka Utama", penulis: ["Eka Kurniawan"], rak: "B", jumlah: 1, kode: "CIL" },
  { judul: "Laut Bercerita", kategori: "Fiksi", penerbit: "Gramedia Pustaka Utama", penulis: ["Leila S. Chudori"], rak: "B", jumlah: 2, kode: "LAUT" },
  { judul: "Matematika SMA Kelas XII", kategori: "Pendidikan", penerbit: "Gramedia Pustaka Utama", penulis: ["Tim Penulis"], rak: "A", jumlah: 3, kode: "MTK12" },
];

async function main() {
  const password = process.env.SEED_PASSWORD;
  if (!password || password.length < 8) {
    throw new Error("Isi SEED_PASSWORD di .env (minimal 8 karakter).");
  }
  if (AKUN.some((a) => a.nomor_induk === password)) {
    throw new Error("SEED_PASSWORD tidak boleh sama dengan NIS atau NIP.");
  }

  await AppDataSource.initialize();

  if ((await AppDataSource.getRepository(User).count()) > 0) {
    console.log("Data sudah ada, seed dilewati.");
    await AppDataSource.destroy();
    return;
  }

  const hash = await bcrypt.hash(password, 10);

  await AppDataSource.transaction(async (m) => {
    const kategori = await m.save(
      Kategori,
      ["Fiksi", "Sejarah", "Pendidikan", "Sains"].map((nama) => ({ nama })),
    );
    const penerbit = await m.save(
      Penerbit,
      ["Gramedia Pustaka Utama", "Lentera Dipantara"].map((nama) => ({ nama })),
    );
    const penulis = await m.save(
      Penulis,
      ["Tere Liye", "Pramoedya Ananta Toer", "Eka Kurniawan", "Leila S. Chudori", "Tim Penulis"].map((nama) => ({ nama })),
    );
    const rak = await m.save(
      Rak,
      ["A", "B", "C"].map((kode) => ({ kode })),
    );

    const kat = Object.fromEntries(kategori.map((k) => [k.nama, k]));
    const pen = Object.fromEntries(penerbit.map((p) => [p.nama, p]));
    const pns = Object.fromEntries(penulis.map((p) => [p.nama, p]));
    const rk = Object.fromEntries(rak.map((r) => [r.kode, r]));

    for (const b of BUKU) {
      const buku = await m.save(Buku, {
        judul: b.judul,
        sinopsis: "Data contoh untuk pengujian.",
        kategori_id: kat[b.kategori].id,
        penerbit_id: pen[b.penerbit].id,
        penulis: b.penulis.map((n) => pns[n]),
      });
      for (let i = 1; i <= b.jumlah; i++) {
        await m.save(Eksemplar, {
          buku_id: buku.id,
          kode: `${b.kode}-${String(i).padStart(2, "0")}`,
          rak_id: rk[b.rak].id,
        });
      }
    }

    await m.save(
      User,
      AKUN.map((a) => ({ ...a, password_hash: hash, wajib_ganti_password: false })),
    );

    await m.save(HariLibur, [
      { tanggal: "2026-12-24", keterangan: "Libur (cuti bersama, perlu dikonfirmasi)" },
      { tanggal: "2026-12-25", keterangan: "Hari Raya Natal" },
      { tanggal: "2027-01-01", keterangan: "Tahun Baru" },
    ]);
  });

  console.log("Seed selesai: 3 akun, 6 buku, 13 eksemplar.");
  await AppDataSource.destroy();
}

main().catch((err) => {
  console.error("Seed gagal:", err);
  process.exit(1);
});
