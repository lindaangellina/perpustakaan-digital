import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { jenisGambar } from "./modules/kelola/gambar";
import { buatPdf, KOLOM_PEMINJAMAN } from "./modules/laporan/laporan.service";

describe("jenisGambar", () => {
  it("mengenali PNG dari isinya", () => {
    assert.equal(jenisGambar(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0])), "png");
  });
  it("menolak file yang bukan gambar", () => {
    assert.equal(jenisGambar(Buffer.from("<script>alert(1)</script>")), null);
  });
});

describe("laporan PDF", () => {
  it("120 baris menjadi lebih dari satu halaman", () => {
    const baris = Array.from({ length: 120 }, () => ({
      nomor_induk: "1", nama: "Siswa", judul: "Judul yang sangat panjang ".repeat(5),
      pinjam: "01-12-2026", tempo: "08-12-2026", kembali: null, status: "DIPINJAM",
    }));
    const hasil = buatPdf("Uji", { dari: "2026-12-01", sampai: "2026-12-31" }, KOLOM_PEMINJAMAN, baris);
    hasil.doc.resume();
    assert.equal(hasil.halaman, 5);
  });
});
