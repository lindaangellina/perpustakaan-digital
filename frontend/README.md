# Frontend PWA: Perpustakaan Digital

Aplikasi untuk Siswa (katalog, detail buku, reservasi, riwayat) dan Admin (menyusul Minggu 3).
Dibuat dengan React, Vite, TypeScript (strict), Tailwind CSS, TanStack Query, React Hook Form + Zod, dan vite-plugin-pwa.

## Menjalankan dari nol

1. Pasang Node.js versi LTS.
2. Masuk ke folder ini, lalu pasang paket:
   ```
   cd frontend
   npm install
   ```
3. Salin `.env.example` menjadi `.env` (file `.env` tidak boleh di-commit):
   ```
   copy .env.example .env
   ```
4. Jalankan:
   ```
   npm run dev
   ```
   Buka `http://localhost:5173`.

## Dua mode data

| `.env` | Arti |
|---|---|
| `VITE_PAKAI_MOCK=true` | Memakai data tiruan di dalam browser (tanpa backend) |
| `VITE_PAKAI_MOCK=false` | Memakai API asli di `VITE_API_URL` |

Akun data tiruan:

| NIS/NIP | Password | Keterangan |
|---|---|---|
| `1001` | `siswa123` | Siswa |
| `1002` | `awal123` | Siswa, wajib ganti password |
| `NIP001` | `admin123` | Admin |

## Mencoba PWA

Service worker tidak aktif di `npm run dev`. Uji dengan:
```
npm run build
npm run preview
```
Lalu di Chrome DevTools buka tab **Application**: periksa Manifest, Service Workers, dan Cache Storage.
Centang **Offline** dan muat ulang: aplikasi dan katalog terakhir harus tetap terbuka.

Hanya `GET /buku`, `GET /buku/:id`, `GET /kategori`, dan cover buku yang disimpan.
Reservasi, riwayat, denda, peminjaman, dan login tidak pernah disimpan.

## Struktur `src/`

| Folder | Isi |
|---|---|
| `api/` | Pengambilan data (TanStack Query) |
| `components/` | Komponen kecil yang dipakai ulang |
| `hooks/` | Hook kecil (online, debounce) |
| `layouts/` | Kerangka halaman Siswa dan Admin |
| `lib/` | API client, login, format, status, tema |
| `mocks/` | Server tiruan |
| `pages/` | Halaman |
| `types/` | Tipe data dari API |
