// Bentuk data dari API. Ini ASUMSI: samakan dengan OpenAPI Linda (lihat docs/frontend/asumsi-kontrak-api.md).

export type Peran = 'ADMIN' | 'SISWA'

export interface Pengguna {
  id: number
  nama: string
  peran: Peran
  wajib_ganti_password: boolean
}

export interface LoginResponse {
  token: string
  pengguna: Pengguna
}

export interface Kategori {
  id: number
  nama: string
}

export interface Buku {
  id: number
  judul: string
  penulis: string[]
  kategori: Kategori
  cover: string | null
  tersedia: number
  total_eksemplar: number
}

export interface Ulasan {
  id: number
  nama_siswa: string
  rating: number
  komentar: string | null
  dibuat_pada: string
}

export interface BukuDetail extends Buku {
  isbn: string | null
  sinopsis: string | null
  penerbit: string | null
  rak: string | null
  rata_rating: number | null
  ulasan: Ulasan[]
}

export interface DaftarBuku {
  data: Buku[]
  halaman: number
  total_halaman: number
  total: number
}

export type StatusReservasi = 'MENUNGGU' | 'SIAP_DIAMBIL' | 'DIPINJAM' | 'DIBATALKAN' | 'KEDALUWARSA'
export type StatusPeminjaman = 'DIPINJAM' | 'DIKEMBALIKAN'

export interface PeminjamanRingkas {
  status: StatusPeminjaman
  jatuh_tempo: string // YYYY-MM-DD
  tgl_kembali: string | null
}

export interface Reservasi {
  id: number
  buku: { id: number; judul: string }
  status: StatusReservasi
  dibuat_pada: string
  batas_ambil: string | null
  posisi_antrean: number | null
  peminjaman: PeminjamanRingkas | null
  sudah_diulas: boolean
}
