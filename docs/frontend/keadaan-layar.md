# Keadaan Layar: Memuat, Kosong, Gagal

## Aturan umum
- **Memuat:** tampilkan `Skeleton` sesuai bentuk halaman, bukan layar kosong.
- **Kosong:** tampilkan `EmptyState` dengan kalimat singkat dan satu tombol tindakan.
- **Gagal:** tampilkan `ErrorState` dengan pesan jelas dan tombol "Coba lagi".
- **Offline:** hanya aplikasi dan katalog terakhir yang terbuka, dengan `OfflineBanner`. Halaman lain menampilkan "Halaman ini membutuhkan internet".
- **Aksi yang gagal** (reservasi, pinjamkan, kembalikan, dll.): `Toast` pesan gagal, data tidak disimpan di perangkat.
- **422:** pesan per kolom di bawah isian. **401:** kembali ke login. **403:** pesan tidak punya akses.

## Halaman Siswa

| Halaman | Memuat | Kosong | Gagal |
|---|---|---|---|
| Login | Tombol "Masuk" nonaktif dengan tanda memuat | Tidak berlaku | Pesan umum "NIS/NIP atau password tidak sesuai"; jika terkunci: "Terlalu banyak percobaan, coba lagi 15 menit lagi" |
| Ganti password | Tombol nonaktif dengan tanda memuat | Tidak berlaku | Pesan per kolom (password lama salah, password baru terlalu pendek) |
| Dashboard Siswa | Kerangka kartu ringkasan | "Belum ada peminjaman" dan tombol ke katalog | Pesan gagal dan "Coba lagi" |
| Katalog | Kerangka kartu buku | "Buku tidak ditemukan" dan tombol "Hapus filter" | Pesan gagal dan "Coba lagi"; offline menampilkan katalog terakhir dengan banner |
| Detail buku | Kerangka cover dan teks | Ulasan kosong: "Belum ada ulasan" | Pesan gagal; reservasi gagal: toast sesuai penyebab (batas 3 buku, buku sudah direservasi) |
| Riwayat | Kerangka kartu abu-abu | "Belum ada riwayat" dan tombol ke katalog | Pesan jelas dan "Coba lagi" |
| Denda Siswa | Kerangka daftar | "Tidak ada denda" | Pesan gagal dan "Coba lagi" |
| Notifikasi | Kerangka daftar | "Belum ada notifikasi" | Pesan gagal dan "Coba lagi" |
| Akun | Kerangka form | Tidak berlaku | Pesan gagal pada ganti password |

## Halaman Admin

| Halaman | Memuat | Kosong | Gagal |
|---|---|---|---|
| Dashboard Admin | Kerangka kartu angka dan grafik | Angka 0 dan grafik "Belum ada data peminjaman" | Pesan gagal dan "Coba lagi" |
| Daftar buku | Kerangka tabel atau kartu | "Belum ada buku" dan tombol "Tambah buku" | Pesan gagal dan "Coba lagi" |
| Form buku dan eksemplar | Kerangka form | Eksemplar kosong: "Belum ada eksemplar" | 422 per kolom; cover salah tipe atau lebih dari 2 MB: pesan di kolom cover; buku masih dipakai tidak bisa dihapus: pesan jelas |
| Data master | Kerangka daftar | "Belum ada data" dan tombol tambah | Pesan gagal; data masih dipakai tidak bisa dihapus |
| Peminjaman | Kerangka daftar per status | "Tidak ada reservasi atau peminjaman" per tab | Pesan gagal; aksi pinjamkan atau kembalikan yang ditolak: toast alasan dari server |
| Denda Admin | Kerangka daftar | "Tidak ada denda" | Pesan gagal; pembebasan tanpa alasan: pesan di kolom alasan |
| Kelola pengguna | Kerangka daftar | "Belum ada pengguna" dan tombol tambah | Pesan gagal; NIS atau NIP sudah dipakai: pesan di kolom |
| Moderasi ulasan | Kerangka daftar | "Belum ada ulasan" | Pesan gagal dan "Coba lagi" |
| Laporan | Tombol unduh nonaktif dengan tanda memuat | Rentang tanpa data: "Tidak ada data pada rentang ini" | Unduh gagal: toast dan "Coba lagi" |
