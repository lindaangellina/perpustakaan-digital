import { pathFitur } from "./openapi-fitur";
import { pathPeminjaman, skemaPeminjaman } from "./openapi-peminjaman";
const respons = (deskripsi: string, skema: string) => ({
  description: deskripsi,
  content: { "application/json": { schema: { $ref: `#/components/schemas/${skema}` } } },
});

const e401 = respons("Belum login atau token tidak valid", "Error");
const e422 = respons("Input tidak valid (pesan per kolom)", "ErrorValidasi");
const e404 = respons("Data tidak ditemukan", "Error");
const e403 = respons("Bukan Siswa", "Error");
const e409 = respons("Aturan layanan tidak terpenuhi. kode: DENDA_BELUM_LUNAS, BUKU_TERLAMBAT, JUDUL_SUDAH_AKTIF, BATAS_BUKU, TIDAK_BISA_DIBATALKAN", "Error");
const aman = [{ bearerAuth: [] }];

const paramHalaman = { name: "halaman", in: "query", schema: { type: "integer", minimum: 1, default: 1 } };
const paramId = { name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } };

export const openapi: Record<string, unknown> = {
  openapi: "3.0.3",
  info: {
    title: "API Perpustakaan Digital",
    version: "0.1.0",
    description: "Kontrak API untuk PWA Perpustakaan Digital. Semua waktu dalam ISO 8601 (UTC). Kesalahan selalu berbentuk { kode, pesan, kolom? }.",
  },
  servers: [{ url: "http://localhost:3000", description: "Lokal" }],
  tags: [
    { name: "Auth", description: "Login dan sesi" },
    { name: "Katalog", description: "Buku, kategori, dan ulasan" },
    { name: "Reservasi", description: "Reservasi buku oleh Siswa (data pribadi, tidak boleh di-cache)" },
  ],
  paths: {
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login dengan NIS (Siswa) atau NIP (Admin)",
        description: "Lima kali gagal berturut-turut mengunci akun 15 menit. Pesan gagal selalu sama, apa pun penyebabnya. Respons tidak boleh disimpan (no-store).",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/LoginRequest" } } },
        },
        responses: {
          "200": respons("Berhasil", "LoginResponse"),
          "401": respons("NIS/NIP atau password tidak sesuai (juga bila akun terkunci atau nonaktif)", "Error"),
          "422": e422,
        },
      },
    },
    "/auth/saya": {
      get: {
        tags: ["Auth"],
        summary: "Data pengguna yang sedang login",
        security: aman,
        responses: { "200": respons("Berhasil", "Pengguna"), "401": e401 },
      },
    },
    "/kategori": {
      get: {
        tags: ["Katalog"],
        summary: "Daftar kategori (untuk filter katalog)",
        security: aman,
        responses: { "200": respons("Berhasil", "DaftarKategori"), "401": e401 },
      },
    },
    "/buku": {
      get: {
        tags: ["Katalog"],
        summary: "Cari dan telusuri katalog",
        description: "q mencari di judul dan nama penulis. Cache-Control: private, max-age=60. Respons memuat diambil_pada untuk penanda data mungkin tidak terbaru saat offline.",
        security: aman,
        parameters: [
          { name: "q", in: "query", schema: { type: "string", maxLength: 100 } },
          { name: "kategori", in: "query", description: "id kategori", schema: { type: "integer", minimum: 1 } },
          paramHalaman,
          { name: "ukuran", in: "query", schema: { type: "integer", minimum: 1, maximum: 50, default: 12 } },
        ],
        responses: { "200": respons("Berhasil", "DaftarBuku"), "401": e401, "422": e422 },
      },
    },
    "/buku/{id}": {
      get: {
        tags: ["Katalog"],
        summary: "Detail buku beserta ketersediaan eksemplar",
        security: aman,
        parameters: [paramId],
        responses: { "200": respons("Berhasil", "DetailBuku"), "401": e401, "404": e404, "422": e422 },
      },
    },
    "/buku/{id}/ulasan": {
      get: {
        tags: ["Katalog"],
        summary: "Ulasan sebuah buku (yang disembunyikan tidak ikut)",
        security: aman,
        parameters: [paramId, paramHalaman, { name: "ukuran", in: "query", schema: { type: "integer", minimum: 1, maximum: 50, default: 10 } }],
        responses: { "200": respons("Berhasil", "DaftarUlasan"), "401": e401, "404": e404, "422": e422 },
      },
    },
    "/reservasi": {
      post: {
        tags: ["Reservasi"],
        summary: "Reservasi satu judul buku",
        description: "Stok diperiksa dan reservasi disimpan dalam satu transaksi. Ada eksemplar: SIAP_DIAMBIL dengan batas_ambil. Stok habis: MENUNGGU dengan posisi_antrean. Hanya Siswa. Respons tidak boleh disimpan (no-store).",
        security: aman,
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/BuatReservasiRequest" } } },
        },
        responses: {
          "201": respons("Reservasi dibuat", "Reservasi"),
          "401": e401,
          "403": e403,
          "404": e404,
          "409": e409,
          "422": e422,
        },
      },
    },
    "/reservasi/saya": {
      get: {
        tags: ["Reservasi"],
        summary: "Reservasi milik sendiri",
        security: aman,
        parameters: [paramHalaman, { name: "ukuran", in: "query", schema: { type: "integer", minimum: 1, maximum: 50, default: 10 } }],
        responses: { "200": respons("Berhasil", "DaftarReservasi"), "401": e401, "403": e403, "422": e422 },
      },
    },
    "/reservasi/{id}/batal": {
      patch: {
        tags: ["Reservasi"],
        summary: "Batalkan reservasi (hanya dari MENUNGGU atau SIAP_DIAMBIL)",
        security: aman,
        parameters: [paramId],
        responses: {
          "200": respons("Dibatalkan", "Reservasi"),
          "401": e401,
          "403": e403,
          "404": e404,
          "409": e409,
          "422": e422,
        },
      },
    },
  },
  components: {
    securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
    schemas: {
      Error: {
        type: "object",
        required: ["kode", "pesan"],
        properties: { kode: { type: "string", example: "LOGIN_GAGAL" }, pesan: { type: "string" } },
      },
      ErrorValidasi: {
        type: "object",
        required: ["kode", "pesan", "kolom"],
        properties: {
          kode: { type: "string", example: "VALIDASI_GAGAL" },
          pesan: { type: "string", example: "Data tidak valid" },
          kolom: { type: "object", additionalProperties: { type: "string" }, example: { nomor_induk: "wajib diisi" } },
        },
      },
      LoginRequest: {
        type: "object",
        required: ["nomor_induk", "password"],
        properties: {
          nomor_induk: { type: "string", maxLength: 30, example: "2024001" },
          password: { type: "string", maxLength: 72 },
        },
      },
      Pengguna: {
        type: "object",
        properties: {
          id: { type: "integer" },
          nomor_induk: { type: "string" },
          nama: { type: "string" },
          kelas: { type: "string", nullable: true },
          role: { type: "string", enum: ["ADMIN", "SISWA"] },
          wajib_ganti_password: { type: "boolean" },
        },
      },
      LoginResponse: {
        type: "object",
        properties: { token: { type: "string" }, pengguna: { $ref: "#/components/schemas/Pengguna" } },
      },
      Kategori: {
        type: "object",
        properties: { id: { type: "integer" }, nama: { type: "string" }, jumlah_buku: { type: "integer" } },
      },
      DaftarKategori: {
        type: "object",
        properties: {
          data: { type: "array", items: { $ref: "#/components/schemas/Kategori" } },
          diambil_pada: { type: "string", format: "date-time" },
        },
      },
      BukuRingkas: {
        type: "object",
        properties: {
          id: { type: "integer" },
          judul: { type: "string" },
          cover: { type: "string", nullable: true },
          kategori: { type: "object", properties: { id: { type: "integer" }, nama: { type: "string" } } },
          penulis: { type: "array", items: { type: "string" } },
          total_eksemplar: { type: "integer" },
          tersedia: { type: "integer", description: "Jumlah eksemplar berstatus TERSEDIA" },
          rating_rata: { type: "number", nullable: true },
          jumlah_ulasan: { type: "integer" },
        },
      },
      DaftarBuku: {
        type: "object",
        properties: {
          data: { type: "array", items: { $ref: "#/components/schemas/BukuRingkas" } },
          halaman: { type: "integer" },
          ukuran: { type: "integer" },
          total: { type: "integer" },
          total_halaman: { type: "integer" },
          diambil_pada: { type: "string", format: "date-time" },
        },
      },
      DetailBuku: {
        type: "object",
        properties: {
          id: { type: "integer" },
          judul: { type: "string" },
          isbn: { type: "string", nullable: true },
          sinopsis: { type: "string", nullable: true },
          cover: { type: "string", nullable: true },
          kategori: { type: "object", properties: { id: { type: "integer" }, nama: { type: "string" } } },
          penerbit: {
            type: "object",
            nullable: true,
            properties: { id: { type: "integer" }, nama: { type: "string" } },
          },
          penulis: {
            type: "array",
            items: { type: "object", properties: { id: { type: "integer" }, nama: { type: "string" } } },
          },
          rak: { type: "array", items: { type: "string" } },
          total_eksemplar: { type: "integer" },
          tersedia: { type: "integer" },
          rating_rata: { type: "number", nullable: true },
          jumlah_ulasan: { type: "integer" },
          diambil_pada: { type: "string", format: "date-time" },
        },
      },
      Ulasan: {
        type: "object",
        properties: {
          id: { type: "integer" },
          rating: { type: "integer", minimum: 1, maximum: 5 },
          komentar: { type: "string", nullable: true },
          dibuat_pada: { type: "string", format: "date-time" },
          pengguna: {
            type: "object",
            properties: { nama: { type: "string" }, kelas: { type: "string", nullable: true } },
          },
        },
      },
      DaftarUlasan: {
        type: "object",
        properties: {
          data: { type: "array", items: { $ref: "#/components/schemas/Ulasan" } },
          halaman: { type: "integer" },
          ukuran: { type: "integer" },
          total: { type: "integer" },
          total_halaman: { type: "integer" },
        },
      },
      BuatReservasiRequest: {
        type: "object",
        required: ["buku_id"],
        properties: { buku_id: { type: "integer", minimum: 1, example: 4 } },
      },
      Reservasi: {
        type: "object",
        properties: {
          id: { type: "integer" },
          buku: { type: "object", properties: { id: { type: "integer" }, judul: { type: "string" } } },
          status: { type: "string", enum: ["MENUNGGU", "SIAP_DIAMBIL", "DIPINJAM", "DIBATALKAN", "KEDALUWARSA"] },
          dibuat_pada: { type: "string", format: "date-time" },
          batas_ambil: { type: "string", format: "date-time", nullable: true, description: "Terisi saat SIAP_DIAMBIL" },
          posisi_antrean: { type: "integer", nullable: true, description: "Terisi saat MENUNGGU" },
          eksemplar: {
            type: "object",
            nullable: true,
            description: "Terisi saat SIAP_DIAMBIL (tempat mengambil di rak)",
            properties: { kode: { type: "string" }, rak: { type: "string", nullable: true } },
          },
          dibatalkan_oleh: { type: "string", enum: ["SISWA", "SISTEM"], nullable: true },
          alasan_batal: { type: "string", nullable: true },
        },
      },
      DaftarReservasi: {
        type: "object",
        properties: {
          data: { type: "array", items: { $ref: "#/components/schemas/Reservasi" } },
          halaman: { type: "integer" },
          ukuran: { type: "integer" },
          total: { type: "integer" },
          total_halaman: { type: "integer" },
          diambil_pada: { type: "string", format: "date-time" },
        },
      },
    },
  },
};
Object.assign(openapi.paths as object, pathPeminjaman);
Object.assign((openapi.components as { schemas: object }).schemas, skemaPeminjaman);
Object.assign(openapi.paths as object, pathFitur);
