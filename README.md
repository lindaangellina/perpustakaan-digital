# Perpustakaan Digital (PWA)

Assessment 2 PKL di PT Nawasena. Siswa bisa mencari dan mereservasi buku, lalu Admin memproses
peminjaman, pengembalian, dan denda.

## Tim
| Nama | Bagian |
|---|---|
| Linda Angellina (SMKN 5 Malang) | Backend |
| Saidatul Kholidiya (SMKN 6 Malang) | Frontend PWA |

## Teknologi
- Backend: Node.js, Express, TypeScript (strict), PostgreSQL, TypeORM (migration)
- Frontend: React, Vite, Tailwind CSS, TanStack Query (PWA)

## Isi repository
| Folder | Isi |
|---|---|
| `backend/` | REST API. Cara menjalankan ada di [backend/README.md](backend/README.md) |
| `frontend/` | Aplikasi PWA |
| `docs/srs/` | SRS revisi |
| `docs/backend/` | ERD, kamus data, diagram dan transisi status |
| `docs/api/openapi.json` | Dokumen OpenAPI |

## Alur utama
1. Siswa mereservasi buku. Kalau stok habis, masuk antrean.
2. Admin menyerahkan buku (status Dipinjam).
3. Admin menerima pengembalian. Server menghitung denda bila terlambat.
4. Siswa melihat riwayat dan menerima notifikasi.

## Status
- Backend: fitur inti selesai dan diuji dengan unit test dan tes integrasi.
- Belum diuji: push notification di perangkat asli.
- Belum dikerjakan: workflow n8n dan fitur yang ditunda (lihat backend/README.md).
