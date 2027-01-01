import type { Buku, Kategori, Pengguna, Reservasi, Ulasan } from '../types'

export interface PenggunaMock { nomor_induk: string; password: string; pengguna: Pengguna }
export interface ReservasiMock extends Reservasi { user_id: number }

export function tanggal(selisihHari: number): string {
  return new Date(Date.now() + selisihHari * 86_400_000).toISOString().slice(0, 10)
}
export function waktu(selisihHari: number): string {
  return new Date(Date.now() + selisihHari * 86_400_000).toISOString()
}

export const daftarPengguna: PenggunaMock[] = [
  { nomor_induk: '1001', password: 'siswa123', pengguna: { id: 1, nomor_induk: '1001', nama: 'Budi Santoso', kelas: 'XI RPL 1', role: 'SISWA', wajib_ganti_password: false } },
  { nomor_induk: '1002', password: 'awal123', pengguna: { id: 2, nomor_induk: '1002', nama: 'Sari Wulandari', kelas: 'XI RPL 2', role: 'SISWA', wajib_ganti_password: false } },
  { nomor_induk: 'NIP001', password: 'admin123', pengguna: { id: 3, nomor_induk: 'NIP001', nama: 'Ibu Rina (Admin)', kelas: null, role: 'ADMIN', wajib_ganti_password: false } },
]
export const daftarKategori: Kategori[] = [
  { id: 1, nama: 'Fiksi', jumlah_buku: 4 }, { id: 2, nama: 'Sejarah', jumlah_buku: 2 },
  { id: 3, nama: 'Pendidikan', jumlah_buku: 2 }, { id: 4, nama: 'Teknologi', jumlah_buku: 2 },
  { id: 5, nama: 'Pengembangan Diri', jumlah_buku: 2 },
]
function buku(id: number, judul: string, penulis: string[], idKategori: number, tersedia: number, total: number): Buku {
  const kategori = daftarKategori.find((k) => k.id === idKategori) ?? daftarKategori[0]
  return { id, judul, penulis, kategori, cover: null, tersedia, total_eksemplar: total, rating_rata: null, jumlah_ulasan: 0 }
}
export const daftarBuku: Buku[] = [
  buku(1, 'Laskar Pelangi', ['Andrea Hirata'], 1, 3, 4), buku(2, 'Bumi Manusia', ['Pramoedya Ananta Toer'], 1, 0, 2),
  buku(3, 'Negeri 5 Menara', ['A. Fuadi'], 1, 1, 3), buku(4, 'Sapiens', ['Yuval Noah Harari'], 2, 2, 2),
  buku(5, 'Atomic Habits', ['James Clear'], 5, 2, 3), buku(6, 'Filosofi Teras', ['Henry Manampiring'], 5, 1, 2),
  buku(7, 'Sejarah Indonesia Modern', ['M.C. Ricklefs'], 2, 2, 2), buku(8, 'Belajar Pemrograman Web', ['Tim Penulis Contoh'], 4, 3, 3),
  buku(9, 'Dasar-dasar Jaringan Komputer', ['Tim Penulis Contoh'], 4, 0, 1), buku(10, 'Matematika untuk SMK', ['Tim Penulis Contoh'], 3, 5, 5),
  buku(11, 'Bahasa Indonesia Kelas XI', ['Tim Penulis Contoh'], 3, 4, 4), buku(12, 'Cerita Rakyat Nusantara', ['Tim Penulis Contoh'], 1, 2, 2),
]
export const ulasanContoh: Record<number, Ulasan[]> = {
  1: [
    { id: 1, rating: 5, komentar: 'Ceritanya menyentuh dan mudah dipahami.', dibuat_pada: waktu(-10), pengguna: { nama: 'Dewi', kelas: 'XI' } },
    { id: 2, rating: 4, komentar: 'Bagus, cocok dibaca saat libur.', dibuat_pada: waktu(-4), pengguna: { nama: 'Raka', kelas: 'XI' } },
  ],
}
export const reservasiAwal: ReservasiMock[] = [
  { id: 1, user_id: 1, buku: { id: 3, judul: 'Negeri 5 Menara' }, status: 'DIPINJAM', dibuat_pada: waktu(-12), batas_ambil: null, posisi_antrean: null, eksemplar: null, peminjaman: { status: 'DIPINJAM', jatuh_tempo: tanggal(-3), tgl_kembali: null }, sudah_diulas: false },
  { id: 2, user_id: 1, buku: { id: 5, judul: 'Atomic Habits' }, status: 'DIPINJAM', dibuat_pada: waktu(-30), batas_ambil: null, posisi_antrean: null, eksemplar: null, peminjaman: { status: 'DIKEMBALIKAN', jatuh_tempo: tanggal(-20), tgl_kembali: waktu(-22) }, sudah_diulas: false },
  { id: 3, user_id: 1, buku: { id: 7, judul: 'Sejarah Indonesia Modern' }, status: 'DIBATALKAN', dibuat_pada: waktu(-40), batas_ambil: null, posisi_antrean: null, eksemplar: null, peminjaman: null, sudah_diulas: false },
]
