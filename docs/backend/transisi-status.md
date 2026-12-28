# Tabel Transisi Status

Nilai status (draf, menunggu persetujuan Saida):
- Reservasi: MENUNGGU, SIAP_DIAMBIL, DIPINJAM, DIBATALKAN, KEDALUWARSA
- Peminjaman: DIPINJAM, DIKEMBALIKAN (Terlambat dihitung dari jatuh_tempo, tidak disimpan)
- Denda: BELUM_LUNAS, LUNAS, DIBEBASKAN

`reservasi.status` dan `peminjaman.status` sama-sama punya nilai DIPINJAM.
Bedakan lewat nama kolom dan tabelnya.

## Reservasi

| Dari | Ke | Pemicu | Siapa | Syarat |
|---|---|---|---|---|
| (baru) | SIAP_DIAMBIL | Siswa reservasi | Siswa | Ada eksemplar tersedia, syarat siswa terpenuhi. Eksemplar dikunci, batas_ambil dihitung, push dikirim |
| (baru) | MENUNGGU | Siswa reservasi | Siswa | Semua eksemplar tidak tersedia. eksemplar_id kosong |
| MENUNGGU | SIAP_DIAMBIL | Eksemplar tersedia | Sistem | Reservasi paling awal (dibuat_pada), syarat masih terpenuhi. batas_ambil dihitung, push dikirim |
| MENUNGGU | DIBATALKAN | Batal | Siswa, Sistem | Sistem membatalkan bila siswa tidak lagi memenuhi syarat. Alasan dicatat |
| SIAP_DIAMBIL | DIPINJAM | Buku diserahkan | Admin | Identitas siswa diverifikasi. Membuat peminjaman, jatuh_tempo dihitung server |
| SIAP_DIAMBIL | KEDALUWARSA | Lewat batas_ambil | Sistem | Tanpa denda. Eksemplar dilepas, reservasi MENUNGGU berikutnya dimajukan |
| SIAP_DIAMBIL | DIBATALKAN | Batal | Siswa | Eksemplar dilepas, reservasi MENUNGGU berikutnya dimajukan |

Status akhir (tidak berubah lagi): DIPINJAM, KEDALUWARSA, DIBATALKAN.

## Peminjaman

| Dari | Ke | Pemicu | Siapa | Syarat |
|---|---|---|---|---|
| (baru) | DIPINJAM | Reservasi menjadi DIPINJAM | Admin | jatuh_tempo = tanggal serah + lama pinjam (digeser bila libur) |
| DIPINJAM | DIKEMBALIKAN | Buku kembali | Admin | Denda dibuat server bila tanggal kembali melewati jatuh_tempo |

Terlambat = jatuh_tempo terlewat dan belum DIKEMBALIKAN (dihitung, tidak disimpan).

## Denda

| Dari | Ke | Siapa | Syarat |
|---|---|---|---|
| (baru) | BELUM_LUNAS | Sistem | Saat pengembalian terlambat (nominal lebih dari 0) |
| BELUM_LUNAS | LUNAS | Admin | Dibayar langsung di perpustakaan |
| BELUM_LUNAS | DIBEBASKAN | Admin | Alasan wajib. Admin, waktu, nominal dicatat |

Status akhir: LUNAS, DIBEBASKAN. Kembali tepat di jatuh_tempo: tidak ada denda.

## Ditunda (belum ada transisinya)

Perpanjangan, buku hilang, dan pembatalan oleh Admin. Tambahkan bila pembimbing meminta.

Perpindahan di luar tabel ditolak dengan pesan error yang jelas.