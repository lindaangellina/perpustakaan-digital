import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { apakahHariSekolah, hitungBatasAmbil, tambahHariSekolah, tanggalWIB } from "./kalender";

const LIBUR = new Set(["2026-12-24", "2026-12-25", "2027-01-01"]);
const batas = (waktuWIB: string) => hitungBatasAmbil(new Date(waktuWIB), LIBUR).toISOString();

describe("tanggalWIB", () => {
  it("memakai tanggal WIB, bukan UTC", () => {
    assert.equal(tanggalWIB(new Date("2026-12-28T18:00:00Z")), "2026-12-29");
  });
});

describe("apakahHariSekolah", () => {
  it("Senin sampai Jumat adalah hari sekolah", () => {
    assert.equal(apakahHariSekolah("2026-12-28", LIBUR), true);
  });
  it("Sabtu dan Minggu bukan hari sekolah", () => {
    assert.equal(apakahHariSekolah("2026-12-26", LIBUR), false);
    assert.equal(apakahHariSekolah("2026-12-27", LIBUR), false);
  });
  it("tanggal di daftar libur bukan hari sekolah", () => {
    assert.equal(apakahHariSekolah("2026-12-24", LIBUR), false);
  });
});

describe("tambahHariSekolah", () => {
  it("melewati akhir pekan", () => {
    assert.equal(tambahHariSekolah("2026-12-17", 2, LIBUR), "2026-12-21");
  });
});

describe("hitungBatasAmbil (hari sekolah ke-2, pukul 15.00 WIB)", () => {
  it("Senin menjadi Rabu", () => {
    assert.equal(batas("2026-12-28T10:00:00+07:00"), "2026-12-30T08:00:00.000Z");
  });
  it("Kamis menjadi Senin", () => {
    assert.equal(batas("2026-12-17T09:00:00+07:00"), "2026-12-21T08:00:00.000Z");
  });
  it("Sabtu menjadi Selasa", () => {
    assert.equal(batas("2026-12-26T09:00:00+07:00"), "2026-12-29T08:00:00.000Z");
  });
  it("melewati hari libur (Rabu 23 Des menjadi Selasa 29 Des)", () => {
    assert.equal(batas("2026-12-23T09:00:00+07:00"), "2026-12-29T08:00:00.000Z");
  });
  it("melewati libur tahun baru (Kamis 31 Des menjadi Selasa 5 Jan)", () => {
    assert.equal(batas("2026-12-31T09:00:00+07:00"), "2027-01-05T08:00:00.000Z");
  });
  it("setelah jam layanan tetap dihitung dari tanggal itu", () => {
    assert.equal(batas("2026-12-28T16:30:00+07:00"), "2026-12-30T08:00:00.000Z");
  });
  it("memakai tanggal WIB saat UTC masih hari sebelumnya", () => {
    assert.equal(batas("2026-12-28T18:00:00Z"), "2026-12-31T08:00:00.000Z");
  });
});
