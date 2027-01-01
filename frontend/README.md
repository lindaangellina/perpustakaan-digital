# BukuMu — Frontend PWA Perpustakaan Digital

Frontend React + TypeScript untuk aplikasi Perpustakaan Digital. Folder ini hanya berisi frontend. Backend dan database dikelola terpisah oleh pemilik backend.

## Menjalankan frontend dengan backend lokal

1. Jalankan backend Linda terlebih dahulu. Backend harus berhasil menampilkan `http://localhost:3000/health` dengan status `ok` dan log `Database tersambung`.
2. Di folder `frontend`, salin konfigurasi contoh:
   ```cmd
   copy .env.example .env
   ```
3. Pastikan `.env` lokal berisi:
   ```env
   VITE_API_URL=
   VITE_PAKAI_MOCK=false
   ```
   `VITE_API_URL` sengaja kosong saat development agar semua request melewati Vite proxy. `BACKEND_URL` menentukan target proxy dan default-nya `http://localhost:3000`.
4. Jika backend berjalan pada port berbeda, ubah `BACKEND_URL` di `.env` frontend (jangan mengubah konfigurasi backend).
5. Jalankan:
   ```cmd
   npm install
   npm run dev
   ```
6. Buka alamat yang dicetak Vite, biasanya `http://localhost:5173`.

Untuk deployment, isi `VITE_API_URL` dengan origin backend yang dapat dijangkau browser, misalnya `https://api.domain-sekolah.id`. Pastikan konfigurasi CORS backend mengizinkan origin frontend.

## Integrasi API

Request API menggunakan `Authorization: Bearer <token>` setelah login. Kontrak endpoint mengikuti `openapi.json` milik backend.

### Siswa
- Login dan pemulihan sesi: `POST /auth/login`, `GET /auth/saya`
- Kategori dan katalog: `GET /kategori`, `GET /buku`, `GET /buku/:id`, `GET /buku/:id/ulasan`
- Reservasi: `POST /reservasi`, `GET /reservasi/saya`, `PATCH /reservasi/:id/batal`
- Peminjaman dan denda: `GET /peminjaman/saya`, `GET /denda/saya`
- Notifikasi: `GET /notifikasi/saya`, `PATCH /notifikasi/:id/dibaca`
- Rekomendasi buku: `GET /rekomendasi`
- Web Push: `GET /push/kunci-publik`, `POST /push/langganan`, `DELETE /push/langganan`
- Ganti password: `PATCH /auth/ganti-password`

### Admin
- Ringkasan: `GET /admin/ringkasan`
- Reservasi dan peminjaman: `GET /admin/reservasi`, `PATCH /admin/reservasi/:id/pinjamkan`, `GET /admin/peminjaman`, `PATCH /admin/peminjaman/:id/kembali`
- Denda: `GET /admin/denda`, `PATCH /admin/denda/:id`
- Buku dan eksemplar: `GET /buku`, `POST /admin/buku`, `PATCH /admin/buku/:id`, `DELETE /admin/buku/:id`, `GET/POST /admin/buku/:id/eksemplar`, `PATCH /admin/eksemplar/:id`, `POST /admin/buku/:id/cover`
- Data master: GET/POST/PATCH/DELETE `/admin/kategori`, `/admin/penulis`, `/admin/penerbit`, `/admin/rak` sesuai ID dan metode yang tersedia
- Pengguna: `GET/POST /admin/pengguna`, `PATCH /admin/pengguna/:id`
- Moderasi ulasan: `GET /admin/ulasan`, `PATCH /admin/ulasan/:id/sembunyikan`. Pengiriman ulasan siswa melalui `POST /ulasan` belum memiliki form frontend.
- Laporan PDF: `GET /admin/laporan/peminjaman`, `GET /admin/laporan/denda`

## Catatan penting integrasi

- Mode real backend aktif bila `VITE_PAKAI_MOCK=false`. Jangan mengaktifkan mock saat menguji penyimpanan database.
- Akun mock hanya digunakan saat `VITE_PAKAI_MOCK=true`; akun tersebut bukan akun database.
- Web Push memerlukan `VAPID_PUBLIC_KEY` dan `VAPID_PRIVATE_KEY` pada environment backend. Frontend tidak mengatur atau mengubah environment backend. Pada implementasi backend yang diperiksa, notifikasi otomatis dibuat untuk buku siap diambil dan reservasi yang dibatalkan oleh sistem.
- Push notification dan transaksi hanya dapat diuji jika backend serta database berjalan dan dikonfigurasi dengan benar.
- Cache offline hanya untuk shell aplikasi, katalog GET, kategori, dan cover. Login, profil, reservasi, peminjaman, denda, notifikasi, serta mutasi tidak disimpan sebagai cache transaksi. Transaksi tetap membutuhkan internet.
- Laporan PDF diunduh langsung dari endpoint backend.
- Otorisasi sebenarnya tetap diperiksa backend; route guard frontend hanya membantu pengalaman navigasi.

## PWA dan offline

Service worker aplikasi dibuat saat build/preview, bukan saat `npm run dev`.
```cmd
npm run build
npm run preview
```
Uji melalui Chrome DevTools → Application → Manifest, Service Workers, dan Cache Storage. Katalog hanya menampilkan data terakhir yang pernah berhasil diambil saat offline; data itu mungkin tidak terbaru.

## Akun mock

Kredensial contoh ada di `src/mocks/data.ts` dan hanya berlaku jika `VITE_PAKAI_MOCK=true`.
