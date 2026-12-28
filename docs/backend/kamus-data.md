# Kamus Data: Perpustakaan Digital

Sumber: `docs/backend/erd.dbml` Database: PostgreSQL. Skema dibuat lewat migration TypeORM.

## Ketentuan umum

- Kunci utama (PK) berupa `integer` dengan nomor urut otomatis, kecuali `buku_penulis` (kunci gabungan) dan `hari_libur` (kunci `tanggal`).
- Semua waktu memakai `timestamptz` dan ditampilkan dalam WIB. `jatuh_tempo` memakai `date`.
- Uang disimpan sebagai `integer` dalam rupiah, bukan desimal, supaya tidak ada selisih pembulatan.
- Data yang masih dipakai tidak boleh dihapus. Semua foreign key memakai aturan `RESTRICT`. Pengguna dinonaktifkan (`aktif = false`), ulasan disembunyikan (`disembunyikan = true`), dan catatan pembebasan denda tidak dapat diubah atau dihapus.
- Nama tabel dan kolom memakai `snake_case`. Nilai enum memakai `HURUF_BESAR`.
- Kolom "Wajib" berarti `NOT NULL`. Kolom "Unik" berarti tidak boleh ada dua baris dengan nilai sama.

## Daftar enum

| Enum | Nilai | Arti |
|---|---|---|
| `role_pengguna` | `ADMIN` | Petugas perpustakaan |
| | `SISWA` | Peserta didik |
| `status_eksemplar` | `TERSEDIA` | Bisa direservasi |
| | `DIRESERVASI` | Dikunci untuk reservasi `SIAP_DIAMBIL` |
| | `DIPINJAM` | Sedang dibawa Siswa |
| | `RUSAK` | Dikeluarkan dari layanan |
| `status_reservasi` | `MENUNGGU` | Semua eksemplar judul tidak tersedia; belum punya eksemplar |
| | `SIAP_DIAMBIL` | Eksemplar sudah dikunci; menunggu diambil sebelum `batas_ambil` |
| | `DIPINJAM` | Buku sudah diserahkan Admin (status akhir) |
| | `DIBATALKAN` | Dibatalkan Siswa atau sistem (status akhir) |
| | `KEDALUWARSA` | Tidak diambil sampai `batas_ambil` (status akhir) |
| `pembatal_reservasi` | `SISWA`, `SISTEM` | Siapa yang membatalkan |
| `status_peminjaman` | `DIPINJAM` | Buku di tangan Siswa |
| | `DIKEMBALIKAN` | Buku sudah diterima Admin (status akhir) |
| `status_denda` | `BELUM_LUNAS` | Belum dibayar |
| | `LUNAS` | Dibayar langsung di perpustakaan dan ditandai Admin |
| | `DIBEBASKAN` | Dibebaskan Admin dengan alasan |
| `jenis_notifikasi` | `SIAP_DIAMBIL`, `JATUH_TEMPO_H1`, `JATUH_TEMPO`, `TERLAMBAT`, `RESERVASI_DIBATALKAN` | Jenis pesan untuk Siswa |

Catatan: nilai `DIPINJAM` ada di `status_reservasi` dan `status_peminjaman`. Keduanya dibedakan lewat tabelnya (`reservasi.status` dan `peminjaman.status`). **Terlambat bukan status**: dihitung dari `jatuh_tempo` yang terlewat dan buku belum dikembalikan.

## Ringkasan hubungan antar tabel

| Hubungan | Jenis | Dijaga oleh |
|---|---|---|
| `buku` ke `eksemplar` | satu ke banyak | `eksemplar.buku_id` |
| `buku` ke `penulis` | banyak ke banyak | tabel `buku_penulis` |
| `buku` ke `penerbit` / `kategori` | banyak ke satu | `buku.penerbit_id`, `buku.kategori_id` |
| `eksemplar` ke `rak` | banyak ke satu | `eksemplar.rak_id` |
| `users` ke `reservasi` | satu ke banyak | `reservasi.user_id` |
| `reservasi` ke `peminjaman` | satu ke satu (paling banyak satu) | `peminjaman.reservasi_id` unik |
| `peminjaman` ke `denda` | satu ke satu (paling banyak satu) | `denda.peminjaman_id` unik |
| `denda` ke `pembebasan_denda` | satu ke satu (paling banyak satu) | `pembebasan_denda.denda_id` unik |
| `peminjaman` ke `ulasan` | satu ke satu (paling banyak satu) | `ulasan.peminjaman_id` unik |
| `users` ke `notifikasi` / `langganan_push` | satu ke banyak | `user_id` |

---

## Tabel `users`

Semua akun (Admin dan Siswa) dalam satu tabel, dibedakan kolom `role`.

| Kolom | Tipe | Wajib | Unik | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | integer | Ya | Ya | PK | Nomor urut otomatis |
| nomor_induk | varchar(30) | Ya | Ya | | NIS (Siswa) atau NIP (Admin). Dipakai untuk login |
| nama | varchar(100) | Ya | | | Nama lengkap |
| kelas | varchar(20) | Tidak | | | Kosong untuk Admin |
| role | enum `role_pengguna` | Ya | | | `ADMIN` atau `SISWA` |
| password_hash | varchar(100) | Ya | | | Hash satu arah dengan salt (bcrypt). Tidak pernah menyimpan password asli |
| wajib_ganti_password | boolean | Ya | | | Nilai awal `true`. Menjadi `false` setelah password diganti saat login pertama |
| aktif | boolean | Ya | | | Nilai awal `true`. Akun nonaktif tidak bisa login dan tidak dihapus |
| gagal_login | integer | Ya | | | Nilai awal 0. Jumlah gagal login berturut-turut; kembali ke 0 saat login berhasil |
| terkunci_sampai | timestamptz | Tidak | | | Diisi (waktu sekarang + 15 menit) saat gagal login ke-5. Selama belum lewat, login ditolak |
| dibuat_pada | timestamptz | Ya | | | Waktu akun dibuat |

## Tabel `penulis`

| Kolom | Tipe | Wajib | Unik | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | integer | Ya | Ya | PK | |
| nama | varchar(100) | Ya | | | Nama penulis |

## Tabel `penerbit`

| Kolom | Tipe | Wajib | Unik | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | integer | Ya | Ya | PK | |
| nama | varchar(100) | Ya | | | Nama penerbit |

## Tabel `kategori`

| Kolom | Tipe | Wajib | Unik | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | integer | Ya | Ya | PK | |
| nama | varchar(60) | Ya | Ya | | Misalnya Fiksi, Sejarah, Pendidikan. Dasar filter katalog dan rekomendasi |

## Tabel `rak`

| Kolom | Tipe | Wajib | Unik | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | integer | Ya | Ya | PK | |
| kode | varchar(20) | Ya | Ya | | Kode rak, misalnya `B` |

## Tabel `buku`

Satu judul beserta data bibliografinya. Bukan fisik buku (lihat `eksemplar`).

| Kolom | Tipe | Wajib | Unik | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | integer | Ya | Ya | PK | |
| judul | varchar(200) | Ya | | | Judul buku |
| isbn | varchar(20) | Tidak | Ya | | Boleh kosong; bila diisi tidak boleh sama |
| sinopsis | text | Tidak | | | Ringkasan isi |
| cover | varchar(255) | Tidak | | | Nama file acak, bukan nama asli dan bukan path. Hanya JPEG, PNG, atau WebP, maksimal 2 MB |
| penerbit_id | integer | Tidak | | FK ke `penerbit.id` | |
| kategori_id | integer | Ya | | FK ke `kategori.id` | |

## Tabel `buku_penulis`

Penghubung banyak ke banyak antara buku dan penulis.

| Kolom | Tipe | Wajib | Unik | Kunci | Keterangan |
|---|---|---|---|---|---|
| buku_id | integer | Ya | | PK gabungan, FK ke `buku.id` | |
| penulis_id | integer | Ya | | PK gabungan, FK ke `penulis.id` | |

## Tabel `eksemplar`

Satu fisik buku dengan kode unik. Stok dilacak per eksemplar.

| Kolom | Tipe | Wajib | Unik | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | integer | Ya | Ya | PK | |
| buku_id | integer | Ya | | FK ke `buku.id` | Judul dari eksemplar ini |
| kode | varchar(30) | Ya | Ya | | Kode fisik unik |
| rak_id | integer | Tidak | | FK ke `rak.id` | Lokasi penyimpanan |
| status | enum `status_eksemplar` | Ya | | | Nilai awal `TERSEDIA` |

Perpindahan status: `TERSEDIA` ke `DIRESERVASI` (reservasi Siap Diambil), ke `DIPINJAM` (diserahkan), kembali ke `TERSEDIA` (dikembalikan, reservasi dibatalkan, atau kedaluwarsa). `RUSAK` diatur Admin.

## Tabel `reservasi`

Permintaan Siswa atas satu **judul**. Berakhir saat buku diserahkan, dibatalkan, atau kedaluwarsa.

| Kolom | Tipe | Wajib | Unik | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | integer | Ya | Ya | PK | |
| user_id | integer | Ya | | FK ke `users.id` | Siswa yang memesan |
| buku_id | integer | Ya | | FK ke `buku.id` | Judul yang dipesan |
| eksemplar_id | integer | Tidak | | FK ke `eksemplar.id` | **Kosong saat `MENUNGGU`**; terisi saat `SIAP_DIAMBIL` |
| status | enum `status_reservasi` | Ya | | | Lihat tabel transisi status |
| dibuat_pada | timestamptz | Ya | | | Dasar urutan reservasi `MENUNGGU` (yang paling awal dilayani dulu) |
| batas_ambil | timestamptz | Tidak | | | Dihitung server saat `SIAP_DIAMBIL` (hari sekolah ke-2, sampai jam layanan berakhir) |
| dibatalkan_oleh | enum `pembatal_reservasi` | Tidak | | | Terisi bila `DIBATALKAN` |
| alasan_batal | varchar(200) | Tidak | | | Alasan pembatalan (wajib bila dibatalkan sistem) |

Indeks biasa: `(user_id, status)` dan `(buku_id, status, dibuat_pada)`.

## Tabel `peminjaman`

Buku yang sudah di tangan Siswa. Lahir saat Admin menyerahkan buku.

| Kolom | Tipe | Wajib | Unik | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | integer | Ya | Ya | PK | |
| reservasi_id | integer | Ya | Ya | FK ke `reservasi.id` | Satu reservasi paling banyak menghasilkan satu peminjaman |
| user_id | integer | Ya | | FK ke `users.id` | Siswa peminjam |
| eksemplar_id | integer | Ya | | FK ke `eksemplar.id` | Eksemplar yang dibawa |
| admin_id | integer | Ya | | FK ke `users.id` | Admin yang menyerahkan |
| tgl_pinjam | timestamptz | Ya | | | Saat buku diserahkan |
| jatuh_tempo | date | Ya | | | Dihitung server: tanggal serah + 7 hari kalender, digeser ke hari sekolah berikutnya bila libur |
| tgl_kembali | timestamptz | Tidak | | | Terisi saat dikembalikan |
| admin_kembali_id | integer | Tidak | | FK ke `users.id` | Admin yang menerima pengembalian |
| status | enum `status_peminjaman` | Ya | | | Nilai awal `DIPINJAM` |

## Tabel `denda`

Denda keterlambatan. Dibuat server saat buku dikembalikan terlambat; kembali tepat di `jatuh_tempo` tidak menghasilkan denda.

| Kolom | Tipe | Wajib | Unik | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | integer | Ya | Ya | PK | |
| peminjaman_id | integer | Ya | Ya | FK ke `peminjaman.id` | Satu peminjaman paling banyak satu denda |
| hari_terlambat | integer | Ya | | | Jumlah hari sekolah setelah `jatuh_tempo` sampai tanggal kembali |
| tarif_per_hari | integer | Ya | | | **Salinan** tarif saat denda dihitung (rupiah). Awalnya 500. Tidak berubah walau tarif berubah |
| nominal | integer | Ya | | | `hari_terlambat` dikali `tarif_per_hari` (rupiah) |
| status | enum `status_denda` | Ya | | | Nilai awal `BELUM_LUNAS` |
| dibuat_pada | timestamptz | Ya | | | Saat denda dibuat |
| lunas_pada | timestamptz | Tidak | | | Terisi saat `LUNAS` |
| lunas_oleh_id | integer | Tidak | | FK ke `users.id` | Admin yang menandai lunas |

## Tabel `pembebasan_denda`

Catatan resmi pembebasan denda. **Tidak dapat diubah atau dihapus.**

| Kolom | Tipe | Wajib | Unik | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | integer | Ya | Ya | PK | |
| denda_id | integer | Ya | Ya | FK ke `denda.id` | Satu denda paling banyak satu catatan pembebasan |
| admin_id | integer | Ya | | FK ke `users.id` | Petugas yang membebaskan |
| nominal | integer | Ya | | | Jumlah yang dibebaskan (rupiah) |
| alasan | varchar(300) | Ya | | | Alasan wajib diisi |
| waktu | timestamptz | Ya | | | Saat dibebaskan |

## Tabel `ulasan`

Rating dan komentar Siswa atas buku yang sudah dikembalikan. Satu ulasan per peminjaman.

| Kolom | Tipe | Wajib | Unik | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | integer | Ya | Ya | PK | |
| peminjaman_id | integer | Ya | Ya | FK ke `peminjaman.id` | Peminjaman harus `DIKEMBALIKAN` dan milik Siswa yang sama. Kolom unik inilah yang menandai Belum Diulas |
| user_id | integer | Ya | | FK ke `users.id` | Penulis ulasan |
| buku_id | integer | Ya | | FK ke `buku.id` | Disalin dari peminjaman supaya rata-rata rating dan daftar ulasan per buku cepat dihitung |
| rating | smallint | Ya | | | 1 sampai 5 (`CHECK`) |
| komentar | varchar(500) | Tidak | | | Maksimal 500 karakter |
| disembunyikan | boolean | Ya | | | Nilai awal `false`. Ulasan tersembunyi tidak dihitung di rata-rata dan tidak dihapus |
| alasan_sembunyi | varchar(200) | Tidak | | | Alasan Admin menyembunyikan |
| admin_id | integer | Tidak | | FK ke `users.id` | Admin yang menyembunyikan |
| dibuat_pada | timestamptz | Ya | | | Waktu ulasan dikirim |

## Tabel `notifikasi`

Pesan di dalam aplikasi (lonceng) dan dasar pengiriman push.

| Kolom | Tipe | Wajib | Unik | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | integer | Ya | Ya | PK | |
| user_id | integer | Ya | | FK ke `users.id` | Penerima |
| jenis | enum `jenis_notifikasi` | Ya | | | Lihat daftar enum |
| pesan | varchar(300) | Ya | | | Isi pesan |
| sudah_dibaca | boolean | Ya | | | Nilai awal `false` |
| kunci_unik | varchar(120) | Ya | Ya | | Mencegah notifikasi ganda saat pengingat dipanggil berulang. Contoh: `JATUH_TEMPO_H1:12:2026-12-24` (jenis, id peminjaman, tanggal) |
| dibuat_pada | timestamptz | Ya | | | Waktu dibuat |

## Tabel `langganan_push`

Alamat perangkat untuk Web Push. Satu pengguna bisa punya beberapa perangkat.

| Kolom | Tipe | Wajib | Unik | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | integer | Ya | Ya | PK | |
| user_id | integer | Ya | | FK ke `users.id` | Pemilik langganan |
| endpoint | text | Ya | Ya | | Alamat dari layanan push peramban |
| p256dh | varchar(200) | Ya | | | Kunci publik dari peramban |
| auth | varchar(100) | Ya | | | Rahasia autentikasi dari peramban |
| dibuat_pada | timestamptz | Ya | | | Waktu langganan |

Langganan yang dijawab 404 atau 410 oleh layanan push sudah mati dan baris-nya dihapus.

## Tabel `hari_libur`

Dipakai untuk menghitung hari sekolah (batas ambil, jatuh tempo, denda). Tidak punya relasi.

| Kolom | Tipe | Wajib | Unik | Kunci | Keterangan |
|---|---|---|---|---|---|
| tanggal | date | Ya | Ya | PK | Tanggal libur |
| keterangan | varchar(100) | Tidak | | | Misalnya "Cuti bersama" |

---

## Aturan di database (ditulis di migration)

Aturan ini tidak terlihat di gambar ERD.

| Aturan | Cara |
|---|---|
| Satu eksemplar hanya punya satu reservasi `SIAP_DIAMBIL` | Unique index parsial pada `reservasi(eksemplar_id)` dengan kondisi `status = 'SIAP_DIAMBIL'` |
| Satu Siswa hanya punya satu reservasi aktif per judul | Unique index parsial pada `reservasi(user_id, buku_id)` dengan kondisi `status IN ('MENUNGGU','SIAP_DIAMBIL')`. Judul yang sedang dipinjam (peminjaman `DIPINJAM`) dicek dalam transaksi reservasi |
| Rating 1 sampai 5 | `CHECK (rating BETWEEN 1 AND 5)` |
| Nominal denda positif | `CHECK (nominal > 0)` pada `denda`; denda hanya dibuat bila `hari_terlambat` minimal 1 |
| Catatan pembebasan tidak dapat diubah atau dihapus | Tidak ada endpoint ubah atau hapus, ditambah trigger atau pencabutan hak `UPDATE` dan `DELETE` pada `pembebasan_denda` |
| Data yang masih dipakai tidak boleh dihapus | Foreign key `ON DELETE RESTRICT` |
| Reservasi tidak mengunci dua Siswa pada eksemplar yang sama | Transaksi dengan penguncian baris (`SELECT ... FOR UPDATE SKIP LOCKED`) |

## Keputusan desain: kenapa `reservasi` punya `buku_id` dan `eksemplar_id`

Siswa memesan **judul**, bukan fisik tertentu, jadi `buku_id` selalu terisi. Tetapi stok harus dikunci **per fisik**, supaya dua Siswa tidak mendapat eksemplar terakhir yang sama. Karena itu server memilih satu eksemplar yang tersedia dan menyimpannya di `eksemplar_id`. Selama status `MENUNGGU`, belum ada eksemplar, jadi kolom itu kosong. Dengan begitu:

- Siswa cukup memilih judul.
- Admin tahu persis eksemplar mana yang diambil dari rak.
- Penguncian baris eksemplar mencegah dua reservasi bersamaan untuk eksemplar terakhir.

Keputusan serupa: `denda.tarif_per_hari` menyalin tarif saat denda dihitung, supaya denda lama tidak ikut berubah bila tarif berubah.

## Belum dimasukkan (ditunda)

Perpanjangan (kolom jumlah perpanjangan), status buku hilang, tabel pengaturan aturan, dan impor CSV. Ditambahkan nanti bila pembimbing meminta.