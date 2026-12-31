# Backend Perpustakaan Digital

REST API untuk PWA Perpustakaan Digital (Node.js, Express 5, TypeScript, TypeORM, PostgreSQL).

## Yang dibutuhkan
- Node.js 22 atau lebih baru
- PostgreSQL

## Cara menjalankan
1. `npm install`
2. Salin `.env.example` menjadi `.env`, lalu isi (lihat tabel di bawah).
3. Buat database kosong bernama `perpustakaan` (lewat pgAdmin atau `createdb`).
4. Buat tabel: `npm run typeorm -- migration:run -d src/data-source.ts`
5. Isi data contoh (cukup sekali): `npm run seed`
6. `npm run dev`

Server: http://localhost:3000. Dokumentasi API (Swagger UI): http://localhost:3000/docs

## Variabel `.env`
Jangan pernah meng-commit `.env`.

| Variabel | Isi |
|---|---|
| `PORT` | Port server, bawaan 3000 |
| `DB_HOST`, `DB_PORT` | Alamat PostgreSQL, biasanya `localhost` dan `5432` |
| `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Akun dan nama database |
| `JWT_SECRET` | Teks acak minimal 32 karakter |
| `JWT_EXPIRES_IN` | Masa berlaku token, bawaan `8h` |
| `CORS_ORIGIN` | Alamat frontend, bawaan `http://localhost:5173`. Pisahkan dengan koma bila lebih dari satu |
| `SEED_PASSWORD` | Password akun contoh saat `npm run seed` |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | Buat dengan `npx web-push generate-vapid-keys`. Tanpa ini push tidak dikirim |
| `VAPID_SUBJECT` | Kontak pengirim, contoh `mailto:nama@domain.com` |
| `PENGINGAT_KEY` | Kunci acak untuk penjadwal yang memanggil pengingat |

Membuat teks acak: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

## Akun contoh (password = `SEED_PASSWORD`)
| Nomor induk | Peran |
|---|---|
| 198001012005011001 | Admin |
| 2024001 | Siswa (Dina) |
| 2024002 | Siswa (Raka) |

## Perintah
| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Server dengan muat ulang otomatis |
| `npm test` | Unit test |
| `npm run test:integrasi` | Tes integrasi (memakai database di `.env`, data ujinya dihapus lagi) |
| `npm run uji:bersamaan` | Dua reservasi bersamaan untuk eksemplar terakhir. Server harus menyala dan eksemplar buku uji harus tersedia |
| `npm run openapi:export` | Simpan dokumen API ke `docs/api/openapi.json` |

## Aturan layanan
- Maksimal 3 buku aktif, satu judul satu kali.
- Batas ambil: hari sekolah ke-2 pukul 15.00 WIB. Lewat batas, reservasi menjadi kedaluwarsa.
- Lama pinjam 7 hari. Jika jatuh di hari libur, digeser ke hari sekolah berikutnya.
- Denda Rp500 per buku per hari sekolah setelah jatuh tempo.
- Denda belum lunas atau buku terlambat menghalangi reservasi.

## Pengingat jatuh tempo
`POST /pengingat/jatuh-tempo` dengan header `x-kunci-pengingat`, atau token Admin.
Aman dipanggil berulang: notifikasi yang sama tidak dibuat dua kali.
Server **tidak** menjadwalkannya sendiri, jadi harus dipanggil setiap hari (manual atau lewat penjadwal).

## Satu keputusan desain
Siswa mereservasi **judul**, tetapi server langsung mengunci **satu eksemplar** (buku fisik) di dalam transaksi
(`FOR UPDATE SKIP LOCKED`). Dengan begitu dua siswa tidak bisa mendapat buku fisik yang sama.
Kalau semua eksemplar terpakai, reservasi masuk antrean tanpa eksemplar.

## Belum dikerjakan
Workflow n8n, perpanjangan, buku hilang, impor CSV, pengaturan aturan, reset password oleh Admin,
dan pembatalan reservasi oleh Admin.
