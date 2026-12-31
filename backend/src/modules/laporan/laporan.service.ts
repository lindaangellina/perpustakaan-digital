import PDFDocument from "pdfkit";
import { AppDataSource } from "../../data-source";

export type Rentang = { dari: string; sampai: string };
type Kolom = { judul: string; lebar: number; isi: (r: any, i: number) => string };

const tgl = (kolom: string) => `to_char(${kolom} AT TIME ZONE 'Asia/Jakarta', 'DD-MM-YYYY')`;
const rupiah = (n: number) => `Rp${n.toLocaleString("id-ID")}`;

export function dataPeminjaman({ dari, sampai }: Rentang): Promise<any[]> {
  return AppDataSource.query(
    `SELECT u.nomor_induk, u.nama, b.judul, ${tgl("p.tgl_pinjam")} AS pinjam,
            to_char(p.jatuh_tempo, 'DD-MM-YYYY') AS tempo, ${tgl("p.tgl_kembali")} AS kembali, p.status
       FROM peminjaman p
       JOIN users u ON u.id = p.user_id
       JOIN eksemplar e ON e.id = p.eksemplar_id
       JOIN buku b ON b.id = e.buku_id
      WHERE (p.tgl_pinjam AT TIME ZONE 'Asia/Jakarta')::date BETWEEN $1 AND $2
      ORDER BY p.tgl_pinjam, p.id`,
    [dari, sampai],
  );
}

export function dataDenda({ dari, sampai }: Rentang): Promise<any[]> {
  return AppDataSource.query(
    `SELECT u.nomor_induk, u.nama, b.judul, ${tgl("d.dibuat_pada")} AS tanggal,
            d.hari_terlambat, d.nominal, d.status
       FROM denda d
       JOIN peminjaman p ON p.id = d.peminjaman_id
       JOIN users u ON u.id = p.user_id
       JOIN eksemplar e ON e.id = p.eksemplar_id
       JOIN buku b ON b.id = e.buku_id
      WHERE (d.dibuat_pada AT TIME ZONE 'Asia/Jakarta')::date BETWEEN $1 AND $2
      ORDER BY d.dibuat_pada, d.id`,
    [dari, sampai],
  );
}

export const KOLOM_PEMINJAMAN: Kolom[] = [
  { judul: "No", lebar: 35, isi: (_r, i) => String(i + 1) },
  { judul: "NIS", lebar: 70, isi: (r) => r.nomor_induk },
  { judul: "Nama", lebar: 130, isi: (r) => r.nama },
  { judul: "Judul", lebar: 200, isi: (r) => r.judul },
  { judul: "Pinjam", lebar: 75, isi: (r) => r.pinjam },
  { judul: "Jatuh tempo", lebar: 75, isi: (r) => r.tempo },
  { judul: "Kembali", lebar: 75, isi: (r) => r.kembali ?? "-" },
  { judul: "Status", lebar: 95, isi: (r) => r.status },
];

export const KOLOM_DENDA: Kolom[] = [
  { judul: "No", lebar: 35, isi: (_r, i) => String(i + 1) },
  { judul: "NIS", lebar: 70, isi: (r) => r.nomor_induk },
  { judul: "Nama", lebar: 140, isi: (r) => r.nama },
  { judul: "Judul", lebar: 220, isi: (r) => r.judul },
  { judul: "Tanggal", lebar: 75, isi: (r) => r.tanggal },
  { judul: "Hari", lebar: 40, isi: (r) => String(r.hari_terlambat) },
  { judul: "Nominal", lebar: 75, isi: (r) => rupiah(r.nominal) },
  { judul: "Status", lebar: 100, isi: (r) => r.status },
];

export const totalDenda = (baris: any[]) =>
  `Total nominal: ${rupiah(baris.reduce((j, r) => j + r.nominal, 0))}`;

export function buatPdf(judul: string, rentang: Rentang, kolom: Kolom[], baris: any[], catatan = "") {
  const doc = new PDFDocument({ size: "A4", layout: "landscape", margin: 30, bufferPages: true });
  const TINGGI = 18;
  const bawah = doc.page.height - 50;
  let y = 30;

  const tulisBaris = (nilai: string[], tebal = false) => {
    doc.font(tebal ? "Helvetica-Bold" : "Helvetica").fontSize(8);
    let x = 30;
    nilai.forEach((v, i) => {
      // Teks yang terlalu panjang dipotong dengan "..." supaya baris tidak bertumpuk
      doc.text(v, x, y + 4, { width: kolom[i].lebar - 6, height: 9, ellipsis: true });
      x += kolom[i].lebar;
    });
    y += TINGGI;
    doc.moveTo(30, y).lineTo(x, y).strokeColor("#cccccc").stroke();
  };
  const kepala = () => tulisBaris(kolom.map((k) => k.judul), true);

  doc.font("Helvetica-Bold").fontSize(14).text(judul, 30, y);
  doc.font("Helvetica").fontSize(9).text(`Periode ${rentang.dari} s.d. ${rentang.sampai}`, 30, y + 20);
  y += 40;
  kepala();
  baris.forEach((r, i) => {
    if (y + TINGGI > bawah) {
      doc.addPage();
      y = 30;
      kepala();
    }
    tulisBaris(kolom.map((k) => k.isi(r, i)));
  });
  if (y + 30 > bawah) {
    doc.addPage();
    y = 30;
  }
  doc.font("Helvetica-Bold").fontSize(9).text(`Jumlah baris: ${baris.length}   ${catatan}`, 30, y + 8);

  const { start, count } = doc.bufferedPageRange();
  for (let i = start; i < start + count; i++) {
    doc.switchToPage(i);
    doc.page.margins.bottom = 0;
    doc.font("Helvetica").fontSize(8).text(`Halaman ${i + 1} dari ${count}`, 30, doc.page.height - 30);
  }
  doc.end();
  return { doc, halaman: count };
}

export async function ringkasan() {
  const [r] = await AppDataSource.query(`
    SELECT (SELECT count(*)::int FROM buku) AS judul_buku,
           (SELECT count(*)::int FROM eksemplar) AS eksemplar,
           (SELECT count(*)::int FROM eksemplar WHERE status = 'TERSEDIA') AS eksemplar_tersedia,
           (SELECT count(*)::int FROM users WHERE role = 'SISWA' AND aktif) AS siswa_aktif,
           (SELECT count(*)::int FROM reservasi WHERE status = 'MENUNGGU') AS reservasi_menunggu,
           (SELECT count(*)::int FROM reservasi WHERE status = 'SIAP_DIAMBIL') AS reservasi_siap_diambil,
           (SELECT count(*)::int FROM peminjaman WHERE status = 'DIPINJAM') AS sedang_dipinjam,
           (SELECT count(*)::int FROM peminjaman
             WHERE status = 'DIPINJAM' AND jatuh_tempo < (now() AT TIME ZONE 'Asia/Jakarta')::date) AS terlambat,
           (SELECT coalesce(sum(nominal), 0)::int FROM denda WHERE status = 'BELUM_LUNAS') AS denda_belum_lunas`);
  return { ...r, diambil_pada: new Date().toISOString() };
}
