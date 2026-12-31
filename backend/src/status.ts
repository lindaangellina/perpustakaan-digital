import { StatusDenda, StatusPeminjaman, StatusReservasi } from "./entities/enums";

// Aturan perpindahan status (lihat docs/backend/transisi-status.md)
const RESERVASI: Record<StatusReservasi, StatusReservasi[]> = {
  MENUNGGU: [StatusReservasi.SIAP_DIAMBIL, StatusReservasi.DIBATALKAN],
  SIAP_DIAMBIL: [StatusReservasi.DIPINJAM, StatusReservasi.DIBATALKAN, StatusReservasi.KEDALUWARSA],
  DIPINJAM: [],
  DIBATALKAN: [],
  KEDALUWARSA: [],
};

const PEMINJAMAN: Record<StatusPeminjaman, StatusPeminjaman[]> = {
  DIPINJAM: [StatusPeminjaman.DIKEMBALIKAN],
  DIKEMBALIKAN: [],
};

const DENDA: Record<StatusDenda, StatusDenda[]> = {
  BELUM_LUNAS: [StatusDenda.LUNAS, StatusDenda.DIBEBASKAN],
  LUNAS: [],
  DIBEBASKAN: [],
};

export const bolehReservasi = (dari: StatusReservasi, ke: StatusReservasi) => RESERVASI[dari].includes(ke);
export const bolehPeminjaman = (dari: StatusPeminjaman, ke: StatusPeminjaman) => PEMINJAMAN[dari].includes(ke);
export const bolehDenda = (dari: StatusDenda, ke: StatusDenda) => DENDA[dari].includes(ke);
