import { AppDataSource } from "../../data-source";
import { AppError } from "../../errors";
import { DaftarBukuDto, UlasanBukuDto } from "./buku.dto";

type BarisRingkas = {
  id: number;
  judul: string;
  cover: string | null;
  kategori_id: number;
  kategori_nama: string;
  penulis: string[];
  total_eksemplar: number;
  tersedia: number;
  rating_rata: number | null;
  jumlah_ulasan: number;
};

const kolomRingkas = `
  b.id, b.judul, b.cover, b.kategori_id, k.nama AS kategori_nama,
  ARRAY(SELECT p.nama FROM buku_penulis bp JOIN penulis p ON p.id = bp.penulis_id
        WHERE bp.buku_id = b.id ORDER BY p.nama) AS penulis,
  (SELECT count(*)::int FROM eksemplar e WHERE e.buku_id = b.id) AS total_eksemplar,
  (SELECT count(*)::int FROM eksemplar e WHERE e.buku_id = b.id AND e.status = 'TERSEDIA') AS tersedia,
  (SELECT round(avg(u.rating)::numeric, 1)::float FROM ulasan u
        WHERE u.buku_id = b.id AND u.disembunyikan = false) AS rating_rata,
  (SELECT count(*)::int FROM ulasan u WHERE u.buku_id = b.id AND u.disembunyikan = false) AS jumlah_ulasan
`;

function escapeLike(teks: string) {
  return teks.replace(/[\\%_]/g, (c) => "\\" + c);
}

function meta(total: number, halaman: number, ukuran: number) {
  return { halaman, ukuran, total, total_halaman: Math.max(1, Math.ceil(total / ukuran)) };
}

export async function daftarBuku(dto: DaftarBukuDto) {
  const kondisi: string[] = [];
  const param: unknown[] = [];

  if (dto.q) {
    param.push(`%${escapeLike(dto.q)}%`);
    const n = param.length;
    kondisi.push(
      `(b.judul ILIKE $${n} OR EXISTS (SELECT 1 FROM buku_penulis bp JOIN penulis p ON p.id = bp.penulis_id
        WHERE bp.buku_id = b.id AND p.nama ILIKE $${n}))`,
    );
  }
  if (dto.kategori) {
    param.push(dto.kategori);
    kondisi.push(`b.kategori_id = $${param.length}`);
  }
  const where = kondisi.length ? `WHERE ${kondisi.join(" AND ")}` : "";

  const hitung: { total: number }[] = await AppDataSource.query(`SELECT count(*)::int AS total FROM buku b ${where}`, param);
  const total = hitung[0].total;

  const baris: BarisRingkas[] = await AppDataSource.query(
    `SELECT ${kolomRingkas}
     FROM buku b JOIN kategori k ON k.id = b.kategori_id
     ${where}
     ORDER BY b.judul ASC, b.id ASC
     LIMIT $${param.length + 1} OFFSET $${param.length + 2}`,
    [...param, dto.ukuran, (dto.halaman - 1) * dto.ukuran],
  );

  return {
    data: baris.map((r) => ({
      id: r.id,
      judul: r.judul,
      cover: r.cover,
      kategori: { id: r.kategori_id, nama: r.kategori_nama },
      penulis: r.penulis,
      total_eksemplar: r.total_eksemplar,
      tersedia: r.tersedia,
      rating_rata: r.rating_rata,
      jumlah_ulasan: r.jumlah_ulasan,
    })),
    ...meta(total, dto.halaman, dto.ukuran),
    diambil_pada: new Date().toISOString(),
  };
}

type BarisDetail = BarisRingkas & {
  isbn: string | null;
  sinopsis: string | null;
  penerbit_id: number | null;
  penerbit_nama: string | null;
  penulis_detail: { id: number; nama: string }[];
  rak: string[];
};

export async function detailBuku(id: number) {
  const baris: BarisDetail[] = await AppDataSource.query(
    `SELECT ${kolomRingkas},
       b.isbn, b.sinopsis, b.penerbit_id, pb.nama AS penerbit_nama,
       COALESCE((SELECT json_agg(json_build_object('id', p.id, 'nama', p.nama) ORDER BY p.nama)
                 FROM buku_penulis bp JOIN penulis p ON p.id = bp.penulis_id
                 WHERE bp.buku_id = b.id), '[]'::json) AS penulis_detail,
       ARRAY(SELECT DISTINCT r.kode FROM eksemplar e JOIN rak r ON r.id = e.rak_id
             WHERE e.buku_id = b.id ORDER BY r.kode) AS rak
     FROM buku b
     JOIN kategori k ON k.id = b.kategori_id
     LEFT JOIN penerbit pb ON pb.id = b.penerbit_id
     WHERE b.id = $1`,
    [id],
  );
  const r = baris[0];
  if (!r) throw new AppError(404, "BUKU_TIDAK_DITEMUKAN", "Buku tidak ditemukan");

  return {
    id: r.id,
    judul: r.judul,
    isbn: r.isbn,
    sinopsis: r.sinopsis,
    cover: r.cover,
    kategori: { id: r.kategori_id, nama: r.kategori_nama },
    penerbit: r.penerbit_id ? { id: r.penerbit_id, nama: r.penerbit_nama } : null,
    penulis: r.penulis_detail,
    rak: r.rak,
    total_eksemplar: r.total_eksemplar,
    tersedia: r.tersedia,
    rating_rata: r.rating_rata,
    jumlah_ulasan: r.jumlah_ulasan,
    diambil_pada: new Date().toISOString(),
  };
}

type BarisUlasan = {
  id: number;
  rating: number;
  komentar: string | null;
  dibuat_pada: Date;
  nama: string;
  kelas: string | null;
};

export async function ulasanBuku(id: number, dto: UlasanBukuDto) {
  const ada: { id: number }[] = await AppDataSource.query(`SELECT id FROM buku WHERE id = $1`, [id]);
  if (ada.length === 0) throw new AppError(404, "BUKU_TIDAK_DITEMUKAN", "Buku tidak ditemukan");

  const hitung: { total: number }[] = await AppDataSource.query(`SELECT count(*)::int AS total FROM ulasan WHERE buku_id = $1 AND disembunyikan = false`, [id]);

  const baris: BarisUlasan[] = await AppDataSource.query(
    `SELECT u.id, u.rating, u.komentar, u.dibuat_pada, us.nama, us.kelas
     FROM ulasan u JOIN users us ON us.id = u.user_id
     WHERE u.buku_id = $1 AND u.disembunyikan = false
     ORDER BY u.dibuat_pada DESC, u.id DESC
     LIMIT $2 OFFSET $3`,
    [id, dto.ukuran, (dto.halaman - 1) * dto.ukuran],
  );

  return {
    data: baris.map((u) => ({
      id: u.id,
      rating: u.rating,
      komentar: u.komentar,
      dibuat_pada: u.dibuat_pada,
      pengguna: { nama: u.nama, kelas: u.kelas },
    })),
    ...meta(hitung[0].total, dto.halaman, dto.ukuran),
  };
}
