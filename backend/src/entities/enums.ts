export enum RolePengguna {
  ADMIN = "ADMIN",
  SISWA = "SISWA",
}

export enum StatusEksemplar {
  TERSEDIA = "TERSEDIA",
  DIRESERVASI = "DIRESERVASI",
  DIPINJAM = "DIPINJAM",
  RUSAK = "RUSAK",
}

export enum StatusReservasi {
  MENUNGGU = "MENUNGGU",
  SIAP_DIAMBIL = "SIAP_DIAMBIL",
  DIPINJAM = "DIPINJAM",
  DIBATALKAN = "DIBATALKAN",
  KEDALUWARSA = "KEDALUWARSA",
}

export enum PembatalReservasi {
  SISWA = "SISWA",
  SISTEM = "SISTEM",
}

export enum StatusPeminjaman {
  DIPINJAM = "DIPINJAM",
  DIKEMBALIKAN = "DIKEMBALIKAN",
}

export enum StatusDenda {
  BELUM_LUNAS = "BELUM_LUNAS",
  LUNAS = "LUNAS",
  DIBEBASKAN = "DIBEBASKAN",
}

export enum JenisNotifikasi {
  SIAP_DIAMBIL = "SIAP_DIAMBIL",
  JATUH_TEMPO_H1 = "JATUH_TEMPO_H1",
  JATUH_TEMPO = "JATUH_TEMPO",
  TERLAMBAT = "TERLAMBAT",
  RESERVASI_DIBATALKAN = "RESERVASI_DIBATALKAN",
}
