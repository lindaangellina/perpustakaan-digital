# Rute dan Peran (Frontend PWA)

Dokumen ini menjelaskan rute aplikasi, pemisahan tampilan Siswa dan Admin, dan aturan penjaga rute.
Acuan: SRS revisi (KF-01 sampai KF-24, Tabel 2.4, Tabel 5.1).

## 1. Daftar rute

| Rute | Siapa | Halaman | KF |
|---|---|---|---|
| `/login` | Belum login | Login | KF-01 |
| `/ganti-password` | Semua (sudah login) | Ganti password pertama | KF-18 |
| `/akun` | Semua (sudah login) | Akun: ganti password, mode terang/gelap, keluar | KF-13, KF-18 |
| `/beranda` | Siswa | Dashboard Siswa | KF-12 |
| `/katalog` | Siswa | Katalog (cari dan filter) | KF-02 |
| `/buku/:id` | Siswa | Detail buku, reservasi, ulasan | KF-03, KF-04, KF-14 |
| `/riwayat` | Siswa | Riwayat reservasi dan peminjaman | KF-05, KF-11, KF-15 |
| `/denda` | Siswa | Rincian denda pribadi | KF-10 |
| `/notifikasi` | Siswa | Daftar notifikasi | KF-19 |
| `/admin` | Admin | Dashboard Admin | KF-08 |
| `/admin/buku` | Admin | Daftar buku | KF-06 |
| `/admin/buku/baru` dan `/admin/buku/:id` | Admin | Form buku dan kelola eksemplar | KF-06 |
| `/admin/master` | Admin | Penulis, penerbit, kategori, rak | KF-06 |
| `/admin/peminjaman` | Admin | Reservasi (pinjamkan), peminjaman (kembalikan) | KF-07, KF-24 |
| `/admin/denda` | Admin | Daftar denda, tandai lunas, bebaskan | KF-07, KF-21 |
| `/admin/pengguna` | Admin | Kelola pengguna dan reset password | KF-17, KF-18 |
| `/admin/ulasan` | Admin | Moderasi ulasan | KF-20 |
| `/admin/laporan` | Admin | Unduh laporan PDF | KF-09 |
| `/` | Semua | Dialihkan ke `/beranda`, `/admin`, atau `/login` | - |
| `*` | Semua | Halaman tidak ditemukan | - |

Catatan:
- Pengaturan aturan layanan (KF-22) dan perpanjangan (KF-16) ditunda di Assessment 2, jadi belum ada rutenya.
- `/akun`, `/admin/buku/:id`, dan `/admin/master` adalah tambahan dari wireframe agar semua KF punya halaman.

## 2. Pemisahan tampilan menurut peran

| | Siswa | Admin |
|---|---|---|
| Layout | `LayoutSiswa`: header dan menu bawah (Beranda, Katalog, Riwayat, Notifikasi, Akun) | `LayoutAdmin`: menu samping di layar lebar, menu geser di ponsel |
| Setelah login | `/beranda` | `/admin` |
| Tabel | Daftar kartu | Tabel di layar lebar, daftar kartu di layar sempit (360 px) |

## 3. Penjaga rute (`ProtectedRoute`)

Urutan pemeriksaan:
1. Belum login (tidak ada token yang sah): arahkan ke `/login`.
2. Wajib ganti password (login pertama): arahkan ke `/ganti-password`, rute lain ditutup.
3. Peran tidak sesuai (Siswa membuka `/admin/...` atau sebaliknya): arahkan ke beranda sesuai perannya dengan pesan "Halaman ini tidak tersedia untuk akun Anda".
4. Sesuai: tampilkan halaman.

Aturan tambahan:
- Penjaga rute hanya untuk pengalaman pengguna. Hak akses yang sebenarnya tetap diperiksa server.
- Jika server menjawab 401, hapus sesi dan arahkan ke `/login`. Jika menjawab 403, tampilkan pesan tidak punya akses.
- Token tidak disimpan di cache service worker. Service worker hanya menyimpan file aplikasi dan katalog terakhir.
- Filter dan pencarian katalog disimpan di URL, contoh `/katalog?q=laskar&kategori=novel&halaman=2`.
