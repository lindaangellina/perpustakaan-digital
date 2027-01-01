// Tipe data mengikuti bentuk respons backend yang tersedia pada OpenAPI dan route.
export type Peran = 'ADMIN' | 'SISWA'

export interface Pengguna {
  id: number
  nomor_induk: string
  nama: string
  kelas: string | null
  role: Peran
  wajib_ganti_password: boolean
}

export interface LoginResponse {
  token: string
  pengguna: Pengguna
}

export interface Kategori {
  id: number
  nama: string
  jumlah_buku?: number
}

export interface Buku {
  id: number
  judul: string
  cover: string | null
  kategori: Kategori
  penulis: string[]
  total_eksemplar: number
  tersedia: number
  rating_rata: number | null
  jumlah_ulasan: number
}

export interface Ulasan {
  id: number
  rating: number
  komentar: string | null
  dibuat_pada: string
  pengguna: { nama: string; kelas: string | null }
}

export interface BukuDetail extends Omit<Buku, 'penulis'> {
  isbn: string | null
  sinopsis: string | null
  penerbit: { id: number; nama: string } | null
  penulis: { id: number; nama: string }[]
  rak: string[]
}

export interface DaftarBuku {
  data: Buku[]
  halaman: number
  ukuran: number
  total: number
  total_halaman: number
  diambil_pada?: string
}

export interface BukuRekomendasi extends Omit<Buku, 'rating_rata' | 'jumlah_ulasan'> {
  alasan: 'KATEGORI_FAVORIT' | 'POPULER'
}

export interface DaftarRekomendasi {
  data: BukuRekomendasi[]
  diambil_pada: string
}

export type StatusReservasi = 'MENUNGGU' | 'SIAP_DIAMBIL' | 'DIPINJAM' | 'DIBATALKAN' | 'KEDALUWARSA'
export type StatusPeminjaman = 'DIPINJAM' | 'DIKEMBALIKAN'

export interface Peminjaman {
  id: number
  status: StatusPeminjaman
  terlambat: boolean
  tgl_pinjam: string
  jatuh_tempo: string
  tgl_kembali: string | null
  siswa: { id: number; nomor_induk: string; nama: string; kelas: string | null }
  buku: { id: number; judul: string }
  eksemplar: { kode: string }
  denda: { id: number; hari_terlambat: number; tarif_per_hari: number; nominal: number; status: 'BELUM_LUNAS' | 'LUNAS' | 'DIBEBASKAN' } | null
}

export interface DaftarPeminjaman {
  data: Peminjaman[]
  halaman: number
  ukuran: number
  total: number
  total_halaman: number
  diambil_pada?: string
}

export interface PeminjamanRingkas {
  status: StatusPeminjaman
  jatuh_tempo: string
  tgl_kembali: string | null
}

export interface Reservasi {
  id: number
  buku: { id: number; judul: string }
  status: StatusReservasi
  dibuat_pada: string
  batas_ambil: string | null
  posisi_antrean: number | null
  eksemplar: { kode: string; rak: string } | null
  dibatalkan_oleh?: string | null
  alasan_batal?: string | null
  peminjaman?: PeminjamanRingkas | null
  sudah_diulas?: boolean
}

export interface DaftarReservasi {
  data: Reservasi[]
  halaman: number
  ukuran: number
  total: number
  total_halaman: number
  diambil_pada?: string
}

export interface DaftarUlasan {
  data: Ulasan[]
  halaman: number
  ukuran: number
  total: number
  total_halaman: number
}
