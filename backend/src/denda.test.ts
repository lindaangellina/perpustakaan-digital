import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { hitungDenda, hitungJatuhTempo } from "./denda";

const LIBUR = new Set(["2026-12-24", "2026-12-25", "2027-01-01"]);
const denda = (jatuhTempo: string, kembaliWIB: string) => hitungDenda(jatuhTempo, new Date(kembaliWIB), LIBUR);

describe("hitungJatuhTempo (7 hari kalender)", () => {
  const tempo = (waktu: string) => hitungJatuhTempo(new Date(waktu), LIBUR);
  it("Senin menjadi Senin berikutnya", () => {
    assert.equal(tempo("2026-12-07T09:00:00+07:00"), "2026-12-14");
  });
  it("jatuh di hari libur digeser ke hari sekolah berikutnya", () => {
    assert.equal(tempo("2026-12-17T09:00:00+07:00"), "2026-12-28");
  });
});

describe("hitungDenda (Rp500 per hari sekolah)", () => {
  it("dikembalikan sebelum jatuh tempo: Rp0", () => {
    assert.equal(denda("2026-12-14", "2026-12-10T10:00:00+07:00").nominal, 0);
  });
  it("hari terakhir (tepat jatuh tempo, menjelang tengah malam): Rp0", () => {
    assert.equal(denda("2026-12-14", "2026-12-14T23:59:00+07:00").nominal, 0);
  });
  it("terlambat satu hari: Rp500", () => {
    const hasil = denda("2026-12-14", "2026-12-15T08:00:00+07:00");
    assert.equal(hasil.hari_terlambat, 1);
    assert.equal(hasil.nominal, 500);
  });
  it("akhir pekan tidak dihitung (Jumat ke Senin = 1 hari)", () => {
    assert.equal(denda("2026-12-11", "2026-12-14T08:00:00+07:00").nominal, 500);
  });
  it("hari libur tidak dihitung", () => {
    assert.equal(denda("2026-12-23", "2026-12-28T08:00:00+07:00").nominal, 500);
  });
  it("memakai tanggal WIB, bukan UTC", () => {
    assert.equal(denda("2026-12-14", "2026-12-14T18:00:00Z").nominal, 500);
  });
});
