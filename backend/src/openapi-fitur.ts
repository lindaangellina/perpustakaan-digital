// Bagian OpenAPI untuk notifikasi, laporan, ulasan, dan kelola data. Digabung di akhir openapi.ts
const s = { type: "string" };
const n = { type: "integer" };
const b = { type: "boolean" };
const objek = (properties: Record<string, object>, required?: string[]) => ({ type: "object", properties, required });
const paramId = { name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } };
const tanggal = (name: string) => ({ name, in: "query", required: true, schema: { type: "string", format: "date" } });

type Opsi = { body?: object; tipe?: string; kode?: number; query?: object[] };
function op(tag: string, summary: string, alamat: string, o: Opsi = {}) {
  const parameters = [...(alamat.includes("{id}") ? [paramId] : []), ...(o.query ?? [])];
  return {
    tags: [tag],
    summary,
    security: [{ bearerAuth: [] }],
    parameters,
    ...(o.body
      ? { requestBody: { required: true, content: { [o.tipe ?? "application/json"]: { schema: o.body } } } }
      : {}),
    responses: {
      [String(o.kode ?? 200)]: { description: "Berhasil" },
      "401": { description: "Belum login" },
      "403": { description: "Peran tidak berhak" },
      "422": { description: "Input tidak valid" },
    },
  };
}

const paths: Record<string, Record<string, object>> = {};
function tambah(metode: string, alamat: string, tag: string, ringkas: string, o?: Opsi) {
  (paths[alamat] ??= {})[metode] = op(tag, ringkas, alamat, o);
}

const endpoint = objek({ endpoint: s }, ["endpoint"]);
tambah("get", "/push/kunci-publik", "Notifikasi", "Kunci publik VAPID");
tambah("post", "/push/langganan", "Notifikasi", "Simpan langganan push", {
  kode: 201,
  body: objek({ endpoint: s, keys: objek({ p256dh: s, auth: s }) }, ["endpoint", "keys"]),
});
tambah("delete", "/push/langganan", "Notifikasi", "Hapus langganan push", { kode: 204, body: endpoint });
tambah("get", "/notifikasi/saya", "Notifikasi", "50 notifikasi terbaru");
tambah("patch", "/notifikasi/{id}/dibaca", "Notifikasi", "Tandai sudah dibaca", { kode: 204 });

const rentang = { query: [tanggal("dari"), tanggal("sampai")] };
tambah("get", "/admin/ringkasan", "Laporan", "Ringkasan angka untuk dashboard");
tambah("get", "/admin/laporan/peminjaman", "Laporan", "Unduh PDF peminjaman", rentang);
tambah("get", "/admin/laporan/denda", "Laporan", "Unduh PDF denda", rentang);

tambah("post", "/ulasan", "Ulasan", "Kirim ulasan (buku sudah dikembalikan)", {
  kode: 201,
  body: objek({ peminjaman_id: n, rating: n, komentar: s }, ["peminjaman_id", "rating"]),
});
tambah("get", "/admin/ulasan", "Ulasan", "Semua ulasan untuk moderasi");
tambah("patch", "/admin/ulasan/{id}/sembunyikan", "Ulasan", "Sembunyikan ulasan", {
  body: objek({ alasan: s }, ["alasan"]),
});
tambah("patch", "/admin/ulasan/{id}/tampilkan", "Ulasan", "Tampilkan kembali ulasan", {
  body: objek({ alasan: s }, ["alasan"]),
});

const buku = { judul: s, isbn: s, sinopsis: s, kategori_id: n, penerbit_id: n, penulis_ids: { type: "array", items: n } };
tambah("post", "/admin/buku", "Kelola", "Tambah buku", { kode: 201, body: objek(buku, ["judul", "kategori_id"]) });
tambah("patch", "/admin/buku/{id}", "Kelola", "Ubah buku", { body: objek(buku) });
tambah("delete", "/admin/buku/{id}", "Kelola", "Hapus buku (409 bila masih dipakai)", { kode: 204 });
tambah("post", "/admin/buku/{id}/cover", "Kelola", "Unggah cover (JPG/PNG/WEBP, maks 2 MB)", {
  tipe: "multipart/form-data",
  body: objek({ cover: { type: "string", format: "binary" } }, ["cover"]),
});
tambah("get", "/admin/buku/{id}/eksemplar", "Kelola", "Daftar eksemplar");
tambah("post", "/admin/buku/{id}/eksemplar", "Kelola", "Tambah eksemplar", {
  kode: 201,
  body: objek({ kode: s, rak_id: n }, ["kode"]),
});
tambah("patch", "/admin/eksemplar/{id}", "Kelola", "Ubah rak atau status (TERSEDIA/RUSAK)", {
  body: objek({ rak_id: n, status: { type: "string", enum: ["TERSEDIA", "RUSAK"] } }),
});
for (const [nama, kolom] of [["kategori", "nama"], ["penulis", "nama"], ["penerbit", "nama"], ["rak", "kode"]]) {
  const body = objek({ [kolom]: s }, [kolom]);
  tambah("get", `/admin/${nama}`, "Kelola", `Daftar ${nama}`);
  tambah("post", `/admin/${nama}`, "Kelola", `Tambah ${nama}`, { kode: 201, body });
  tambah("patch", `/admin/${nama}/{id}`, "Kelola", `Ubah ${nama}`, { body });
  tambah("delete", `/admin/${nama}/{id}`, "Kelola", `Hapus ${nama}`, { kode: 204 });
}

tambah("patch", "/auth/ganti-password", "Auth", "Ganti password sendiri", {
  kode: 204,
  body: objek({ password_lama: s, password_baru: s }, ["password_lama", "password_baru"]),
});
const q = (name: string) => ({ name, in: "query", schema: { type: "string" } });
tambah("get", "/admin/pengguna", "Pengguna", "Daftar pengguna", { query: [q("q"), q("role"), q("halaman"), q("ukuran")] });
tambah("post", "/admin/pengguna", "Pengguna", "Tambah pengguna", {
  kode: 201,
  body: objek({ nomor_induk: s, nama: s, kelas: s, role: { type: "string", enum: ["ADMIN", "SISWA"] }, password_awal: s }, [
    "nomor_induk",
    "nama",
    "role",
    "password_awal",
  ]),
});
tambah("patch", "/admin/pengguna/{id}", "Pengguna", "Ubah atau nonaktifkan", {
  body: objek({ nama: s, kelas: s, aktif: b }),
});
tambah("post", "/pengingat/jatuh-tempo", "Pengingat", "Kirim pengingat (token Admin atau header x-kunci-pengingat)");

tambah("get", "/rekomendasi", "Katalog", "Maksimal 5 rekomendasi untuk Siswa (no-store)");

export const pathFitur = paths;
