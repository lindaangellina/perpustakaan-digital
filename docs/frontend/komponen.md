# Daftar Komponen (Frontend PWA)

## 1. Tata letak dan navigasi

| Komponen | Fungsi | Dipakai di |
|---|---|---|
| `LayoutSiswa` | Header, isi halaman, menu bawah | Semua halaman Siswa |
| `LayoutAdmin` | Menu samping atau geser, isi halaman | Semua halaman Admin |
| `ProtectedRoute` | Penjaga login, wajib ganti password, dan peran | Semua rute kecuali `/login` |
| `BottomNav` | Menu bawah Siswa | `LayoutSiswa` |
| `SidebarAdmin` | Menu Admin | `LayoutAdmin` |
| `OfflineBanner` | Penanda "Anda sedang offline. Data mungkin tidak terbaru." | Katalog, Detail buku |
| `ThemeToggle` | Mode terang dan gelap (KF-13) | Akun |

## 2. Komponen umum

| Komponen | Fungsi | Dipakai di |
|---|---|---|
| `Button` | Tombol (utama, sekunder, bahaya) dengan keadaan memuat | Semua |
| `TextField`, `SelectField` | Isian berlabel dengan pesan kesalahan per kolom (422) | Login, form buku, pengguna, ulasan |
| `PasswordField` | Isian password dengan tombol tampilkan | Login, Ganti password |
| `ConfirmDialog` | Konfirmasi sebelum batal, bebaskan denda, nonaktifkan | Riwayat, Denda Admin, Pengguna |
| `Toast` | Pesan berhasil atau gagal singkat | Semua |
| `StatusBadge` | Lencana status (lihat bagian 4) | Riwayat, Peminjaman, Denda |
| `SearchBar` dan `FilterBar` | Cari judul, penulis, kategori | Katalog |
| `Pagination` | Pindah halaman daftar | Katalog, daftar Admin |
| `DataList` | Tabel di layar lebar, daftar kartu di layar sempit | Semua daftar Admin |
| `Skeleton` | Kerangka saat memuat | Semua halaman |
| `EmptyState` | Tampilan data kosong dengan ajakan tindakan | Semua halaman daftar |
| `ErrorState` | Pesan gagal dan tombol "Coba lagi" | Semua halaman |

## 3. Komponen khusus perpustakaan

| Komponen | Fungsi | Dipakai di |
|---|---|---|
| `BookCard` | Cover, judul, penulis, jumlah eksemplar tersedia | Katalog, Beranda |
| `BookCover` | Cover dengan gambar pengganti jika kosong | BookCard, Detail buku |
| `AvailabilityBadge` | "Tersedia (n)" atau "Habis" | BookCard, Detail buku |
| `ReserveButton` | "Reservasi" atau "Reservasi (Menunggu)" | Detail buku |
| `QueuePosition` | Posisi dalam urutan reservasi Menunggu | Detail buku, Riwayat |
| `StarRating`, `ReviewItem`, `ReviewForm` | Rating 1-5, komentar maksimal 500 karakter | Detail buku, Riwayat |
| `RiwayatItem` | Judul, tanggal, status, batas ambil atau jatuh tempo, aksi | Riwayat |
| `FineItem` | Nominal, status, alasan jika dibebaskan | Denda Siswa, Denda Admin |
| `NotificationItem` | Isi notifikasi dan tanda belum dibaca | Notifikasi |
| `StatCard` dan `LoanChart` | Angka ringkasan dan grafik peminjaman | Dashboard Admin |
| `BookForm`, `CopyManager` | Form buku (cover maksimal 2 MB) dan kelola eksemplar | Form buku |
| `ReportForm` | Pilih rentang tanggal dan unduh PDF | Laporan |
| `PushPermissionPrompt` | Meminta izin notifikasi push | Beranda, Akun |
| `InstallPrompt` | Ajakan memasang aplikasi ke layar utama | Beranda |

## 4. Nilai StatusBadge

| Jenis | Nilai |
|---|---|
| Reservasi | Menunggu, Siap Diambil, Dipinjam, Dibatalkan, Kedaluwarsa |
| Peminjaman | Dipinjam, Terlambat (ditampilkan dari tanggal jatuh tempo, bukan disimpan), Dikembalikan |
| Denda | Belum lunas, Lunas, Dibebaskan |

Status tidak dibedakan hanya dengan warna: selalu ada teks (KNF-11).
Status Hilang dan aksi Perpanjang ditunda, jadi belum dibuat.
