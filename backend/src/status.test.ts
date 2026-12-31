import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { StatusDenda, StatusPeminjaman, StatusReservasi } from "./entities/enums";
import { bolehDenda, bolehPeminjaman, bolehReservasi } from "./status";

describe("perpindahan status reservasi", () => {
  it("SIAP_DIAMBIL boleh jadi DIPINJAM", () => {
    assert.equal(bolehReservasi(StatusReservasi.SIAP_DIAMBIL, StatusReservasi.DIPINJAM), true);
  });
  it("MENUNGGU tidak boleh langsung DIPINJAM", () => {
    assert.equal(bolehReservasi(StatusReservasi.MENUNGGU, StatusReservasi.DIPINJAM), false);
  });
  it("status akhir tidak bisa berubah lagi", () => {
    for (const akhir of [StatusReservasi.DIPINJAM, StatusReservasi.DIBATALKAN, StatusReservasi.KEDALUWARSA]) {
      for (const tujuan of Object.values(StatusReservasi)) assert.equal(bolehReservasi(akhir, tujuan), false);
    }
  });
});

describe("perpindahan status peminjaman dan denda", () => {
  it("buku yang sudah dikembalikan tidak bisa dikembalikan lagi", () => {
    assert.equal(bolehPeminjaman(StatusPeminjaman.DIKEMBALIKAN, StatusPeminjaman.DIKEMBALIKAN), false);
  });
  it("denda BELUM_LUNAS boleh LUNAS atau DIBEBASKAN", () => {
    assert.equal(bolehDenda(StatusDenda.BELUM_LUNAS, StatusDenda.LUNAS), true);
    assert.equal(bolehDenda(StatusDenda.BELUM_LUNAS, StatusDenda.DIBEBASKAN), true);
  });
  it("denda LUNAS tidak bisa dibebaskan", () => {
    assert.equal(bolehDenda(StatusDenda.LUNAS, StatusDenda.DIBEBASKAN), false);
  });
});
