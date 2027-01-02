// Bagian OpenAPI untuk pinjam, kembali, dan denda. Digabung di akhir openapi.ts
const json = (skema: object) => ({ "application/json": { schema: skema } });
const ref = (nama: string) => ({ $ref: `#/components/schemas/${nama}` });
const balas = (description: string, nama: string) => ({ description, content: json(ref(nama)) });
const aman = [{ bearerAuth: [] }];
const paramId = { name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } };
const halaman = [
  { name: "halaman", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
  { name: "ukuran", in: "query", schema: { type: "integer", minimum: 1, maximum: 50, default: 10 } },
];
const status = (nilai: string[]) => ({ name: "status", in: "query", schema: { type: "string", enum: nilai } });
const umum = {
  "401": balas("Belum login atau token tidak valid", "Error"),
  "403": balas("Peran tidak berhak", "Error"),
};
const e404 = balas("Data tidak ditemukan", "Error");
const e422 = balas("Input tidak valid", "ErrorValidasi");

const daftar = (tag: string, summary: string, skema: string, tambahan: object[] = []) => ({
  get: {
    tags: [tag],
    summary,
    security: aman,
    parameters: [...tambahan, ...halaman],
    responses: { "200": balas("Berhasil", skema), ...umum, "422": e422 },
  },
});

export const pathPeminjaman = {
  "/admin/reservasi": daftar("Admin", "Daftar reservasi", "DaftarReservasiAdmin", [status(["MENUNGGU", "SIAP_DIAMBIL", "DIPINJAM", "DIBATALKAN", "KEDALUWARSA"])]),
  "/admin/reservasi/{id}/pinjamkan": {
    patch: {
      tags: ["Admin"],
      summary: "Serahkan buku (SIAP_DIAMBIL menjadi DIPINJAM)",
      security: aman,
      parameters: [paramId],
      responses: {
        "201": balas("Peminjaman dibuat", "Peminjaman"),
        ...umum,
        "404": e404,
        "409": balas("kode: STATUS_TIDAK_SESUAI atau BATAS_AMBIL_LEWAT", "Error"),
      },
    },
  },
  "/admin/peminjaman": daftar("Admin", "Daftar peminjaman", "DaftarPeminjaman", [status(["DIPINJAM", "DIKEMBALIKAN"])]),
  "/admin/peminjaman/{id}/kembali": {
    patch: {
      tags: ["Admin"],
      summary: "Terima pengembalian; denda dihitung server",
      security: aman,
      parameters: [paramId],
      responses: {
        "200": balas("Berhasil", "Peminjaman"),
        ...umum,
        "404": e404,
        "409": balas("kode: SUDAH_DIKEMBALIKAN", "Error"),
      },
    },
  },
  "/admin/denda": daftar("Admin", "Daftar denda", "DaftarDenda", [status(["BELUM_LUNAS", "LUNAS", "DIBEBASKAN"])]),
  "/admin/denda/{id}": {
    patch: {
      tags: ["Admin"],
      summary: "Tandai lunas atau bebaskan (alasan wajib bila dibebaskan)",
      security: aman,
      parameters: [paramId],
      requestBody: { required: true, content: json(ref("UbahDenda")) },
      responses: {
        "200": balas("Berhasil", "Denda"),
        ...umum,
        "404": e404,
        "409": balas("kode: STATUS_TIDAK_SESUAI", "Error"),
        "422": e422,
      },
    },
  },
  "/peminjaman/saya": daftar("Peminjaman", "Peminjaman milik sendiri (no-store)", "DaftarPeminjaman"),
  "/denda/saya": daftar("Peminjaman", "Denda milik sendiri (no-store)", "DaftarDenda"),
};

const teks = { type: "string" };
const angka = { type: "integer" };
const waktu = { type: "string", format: "date-time" };
const waktuKosong = { ...waktu, nullable: true };
const objek = (properties: object) => ({ type: "object", properties });
const siswa = objek({ id: angka, nomor_induk: teks, nama: teks, kelas: { type: "string", nullable: true } });
const statusDenda = { type: "string", enum: ["BELUM_LUNAS", "LUNAS", "DIBEBASKAN"] };
const halamanan = (nama: string) =>
  objek({
    data: { type: "array", items: ref(nama) },
    halaman: angka,
    ukuran: angka,
    total: angka,
    total_halaman: angka,
    diambil_pada: waktu,
  });

export const skemaPeminjaman = {
  Peminjaman: objek({
    id: angka,
    status: { type: "string", enum: ["DIPINJAM", "DIKEMBALIKAN"] },
    terlambat: { type: "boolean" },
    tgl_pinjam: waktu,
    jatuh_tempo: { type: "string", format: "date" },
    tgl_kembali: waktuKosong,
    siswa,
    buku: objek({ id: angka, judul: teks }),
    eksemplar: objek({ kode: teks }),
    sudah_diulas: { type: "boolean" },
    denda: {
      ...objek({ id: angka, hari_terlambat: angka, tarif_per_hari: angka, nominal: angka, status: statusDenda }),
      nullable: true,
    },
  }),
  Denda: objek({
    id: angka,
    peminjaman_id: angka,
    siswa,
    buku: objek({ judul: teks }),
    hari_terlambat: angka,
    tarif_per_hari: angka,
    nominal: angka,
    status: statusDenda,
    dibuat_pada: waktu,
    lunas_pada: waktuKosong,
    pembebasan: { ...objek({ alasan: teks, waktu }), nullable: true },
  }),
  ReservasiAdmin: objek({
    id: angka,
    status: teks,
    dibuat_pada: waktu,
    batas_ambil: waktuKosong,
    posisi_antrean: { ...angka, nullable: true },
    siswa,
    buku: objek({ id: angka, judul: teks }),
    eksemplar: { ...objek({ kode: teks }), nullable: true },
  }),
  UbahDenda: {
    type: "object",
    required: ["status"],
    properties: { status: { type: "string", enum: ["LUNAS", "DIBEBASKAN"] }, alasan: { type: "string", maxLength: 300 } },
  },
  DaftarPeminjaman: halamanan("Peminjaman"),
  DaftarDenda: halamanan("Denda"),
  DaftarReservasiAdmin: halamanan("ReservasiAdmin"),
};
