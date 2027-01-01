# Catatan Implementasi KF dan KNF — Frontend BukuMu

Dokumen ini mencatat cakupan frontend dan integrasi terhadap kontrak API OpenAPI yang diberikan bersama project. Status integrasi pada tabel berarti frontend memiliki pemanggilan endpoint yang sesuai; keberhasilan transaksi database tetap perlu diuji terhadap backend yang sedang berjalan.

## Cakupan fungsional

| Area kebutuhan | Implementasi frontend | Endpoint backend |
|---|---|---|
| Login Siswa/Admin | Form login, token Bearer, role-based route | `POST /auth/login`, `GET /auth/saya` |
| Ganti password | Form password lama/baru dan validasi | `PATCH /auth/ganti-password` |
| Katalog buku | Pencarian, filter kategori, pagination, kartu buku | `GET /kategori`, `GET /buku` |
| Detail buku | Sinopsis, ISBN, penerbit, penulis, rak, ketersediaan, ulasan | `GET /buku/:id`, `GET /buku/:id/ulasan` |
| Reservasi siswa | Buat reservasi, status siap diambil/antrean | `POST /reservasi` |
| Riwayat siswa | Daftar reservasi dan status | `GET /reservasi/saya` |
| Pembatalan reservasi | Konfirmasi dan pembatalan status yang diizinkan | `PATCH /reservasi/:id/batal` |
| Dashboard Admin | Ringkasan angka dari backend | `GET /admin/ringkasan` |
| Kelola buku | Daftar, tambah, ubah, hapus buku; tambah eksemplar | `GET /buku`, `POST/PATCH/DELETE /admin/buku`, `POST /admin/buku/:id/eksemplar` |
| Data master | Daftar dan tambah/ubah kategori, penulis, penerbit, rak | `/admin/kategori`, `/admin/penulis`, `/admin/penerbit`, `/admin/rak` |
| Proses peminjaman | Admin menyerahkan reservasi yang siap diambil | `GET /admin/reservasi`, `PATCH /admin/reservasi/:id/pinjamkan` |
| Pengembalian | Daftar peminjaman aktif dan proses kembali; denda dihitung server | `GET /admin/peminjaman`, `PATCH /admin/peminjaman/:id/kembali` |
| Denda siswa/Admin | Lihat denda; Admin tandai lunas atau bebaskan dengan alasan | `GET /denda/saya`, `GET/PATCH /admin/denda` |
| Pengguna | Admin tambah akun dan ubah status aktif | `GET/POST /admin/pengguna`, `PATCH /admin/pengguna/:id` |
| Moderasi ulasan | Daftar ulasan dan sembunyikan ulasan | `GET /admin/ulasan`, `PATCH /admin/ulasan/:id/sembunyikan` |
| Laporan | Unduh PDF peminjaman dan denda berdasarkan tanggal | `GET /admin/laporan/peminjaman`, `GET /admin/laporan/denda` |
| Rekomendasi buku | Beranda mengambil rekomendasi personal dari backend | `GET /rekomendasi` |
| Notifikasi | Daftar notifikasi dan tandai dibaca | `GET /notifikasi/saya`, `PATCH /notifikasi/:id/dibaca` |
| Web Push | Minta izin browser, membuat subscription, simpan/hapus subscription | `GET /push/kunci-publik`, `POST/DELETE /push/langganan` |

## Penerapan KNF pada frontend

- **Responsif:** layout menggunakan grid fleksibel dan navigasi mobile; target minimum desain 320px. Tetap uji perangkat nyata pada lebar 360px dan 1280px.
- **Aksesibilitas:** label form, pesan validasi terkait input, fokus keyboard terlihat, tombol memiliki nama aksesibel, dan status menyertakan teks.
- **Mode terang/gelap:** token warna terpusat; pilihan tema tersimpan dan tombol tema tersedia di login serta header area Siswa/Admin.
- **Password:** input password memiliki kontrol tampil/sembunyi; password tidak disimpan sebagai data profil.
- **Keamanan sesi:** token dikirim sebagai Bearer; role route hanya untuk UX, pemeriksaan otorisasi tetap dilakukan backend.
- **Validasi:** input divalidasi di frontend dan backend; validasi bisnis serta pembatasan percobaan login menjadi tanggung jawab backend.
- **Offline/PWA:** shell aplikasi, katalog GET, kategori, dan cover dapat di-cache. Reservasi, riwayat, login, peminjaman, denda, notifikasi, dan mutasi tidak dicache. Transaksi tetap membutuhkan koneksi.
- **Data konsisten:** request dan response mengikuti nama properti snake_case pada OpenAPI.

## Ketergantungan dan batas pengujian

1. Integrasi nyata membutuhkan backend berjalan, database tersambung, dan akun uji yang disiapkan pemilik backend.
2. Web Push memerlukan konfigurasi VAPID pada backend. Jika kunci belum dikonfigurasi, endpoint kunci publik akan mengembalikan error dan frontend menampilkan pesan. Pada service backend yang diperiksa, pemicu notifikasi otomatis yang tersedia adalah buku siap diambil dan reservasi yang dibatalkan oleh sistem.
3. Status “LUNAS” pada endpoint denda adalah pencatatan status oleh Admin; kontrak API tidak menunjukkan integrasi payment gateway.
4. Form pengiriman ulasan siswa (`POST /ulasan`) belum disediakan pada frontend; halaman detail hanya menampilkan ulasan yang sudah ada.
5. Data offline katalog adalah data terakhir yang pernah tersimpan, bukan jaminan data terbaru.
6. KF perpanjangan pinjaman dan pengaturan aturan layanan tidak ditambahkan karena tidak termasuk endpoint yang dipaparkan oleh kontrak API ini.

## Pemeriksaan sebelum demo

- Pastikan backend menampilkan `Database tersambung` dan `GET /health` memberi status `ok`.
- Pastikan `.env` frontend memakai `VITE_PAKAI_MOCK=false`.
- Login dengan akun uji backend, bukan akun mock.
- Uji reservasi, pembatalan, penyerahan buku, pengembalian, dan status denda.
- Pastikan data berubah saat halaman dimuat ulang dan diperiksa kembali di database backend.
- Uji Web Push hanya setelah VAPID backend aktif dan browser memberi izin.
- Jalankan `npm run build` dan `npm run preview`, lalu uji offline katalog.
