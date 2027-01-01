// Server tiruan di dalam browser. Dipakai saat VITE_PAKAI_MOCK=true.
import type { BukuDetail, DaftarBuku, LoginResponse, Reservasi } from '../types'
import { daftarBuku, daftarKategori, daftarPengguna, reservasiAwal, ulasanContoh, waktu } from './data'
import type { ReservasiMock } from './data'

export interface PermintaanMock {
  method: string
  path: string
  params: Record<string, string>
  body: unknown
  token: string | null
}

export interface JawabanMock {
  status: number
  data: unknown
}

const UKURAN_HALAMAN = 6
const BATAS_RESERVASI_AKTIF = 3

const reservasi: ReservasiMock[] = reservasiAwal.map((r) => ({ ...r }))
const gagalLogin = new Map<string, number>()

const jawab = (status: number, data: unknown): JawabanMock => ({ status, data })
const tunda = (ms: number) => new Promise<void>((selesai) => setTimeout(selesai, ms))

function publik(r: ReservasiMock): Reservasi {
  return {
    id: r.id,
    buku: r.buku,
    status: r.status,
    dibuat_pada: r.dibuat_pada,
    batas_ambil: r.batas_ambil,
    posisi_antrean: r.posisi_antrean,
    eksemplar: r.eksemplar,
    peminjaman: r.peminjaman,
    sudah_diulas: r.sudah_diulas,
  }
}

function aktif(r: ReservasiMock): boolean {
  return r.status === 'MENUNGGU' || r.status === 'SIAP_DIAMBIL' || (r.status === 'DIPINJAM' && r.peminjaman?.status === 'DIPINJAM')
}

function penggunaDariToken(token: string | null) {
  if (!token?.startsWith('mock-')) return undefined
  const id = Number(token.slice(5))
  return daftarPengguna.find((a) => a.pengguna.id === id)
}

function isiBody(body: unknown): Record<string, unknown> {
  return typeof body === 'object' && body !== null ? (body as Record<string, unknown>) : {}
}

// Jika ada reservasi MENUNGGU untuk buku ini dan eksemplar tersedia, majukan yang paling awal.
function majukanAntrean(bukuId: number): void {
  const buku = daftarBuku.find((b) => b.id === bukuId)
  if (!buku) return
  const antrean = reservasi.filter((r) => r.buku.id === bukuId && r.status === 'MENUNGGU').sort((a, b) => a.dibuat_pada.localeCompare(b.dibuat_pada))
  while (buku.tersedia > 0 && antrean.length > 0) {
    const berikut = antrean.shift()
    if (!berikut) break
    berikut.status = 'SIAP_DIAMBIL'
    berikut.batas_ambil = waktu(2)
    berikut.posisi_antrean = null
    buku.tersedia -= 1
  }
  reservasi.filter((r) => r.buku.id === bukuId && r.status === 'MENUNGGU').forEach((r, indeks) => {
    r.posisi_antrean = indeks + 1
  })
}

function tangani(req: PermintaanMock): JawabanMock {
  const { method, path } = req

  if (method === 'POST' && path === '/auth/login') {
    const body = isiBody(req.body)
    const nomor = String(body.nomor_induk ?? '').trim()
    const password = String(body.password ?? '')
    const errors: Record<string, string> = {}
    if (!nomor) errors.nomor_induk = 'NIS/NIP wajib diisi'
    if (!password) errors.password = 'Password wajib diisi'
    if (Object.keys(errors).length > 0) return jawab(422, { message: 'Data belum benar', errors })
    const gagal = gagalLogin.get(nomor) ?? 0
    if (gagal >= 5) return jawab(429, { message: 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.' })
    const akun = daftarPengguna.find((a) => a.nomor_induk === nomor)
    if (!akun || akun.password !== password) {
      gagalLogin.set(nomor, gagal + 1)
      return jawab(401, { message: 'NIS/NIP atau password tidak sesuai' })
    }
    gagalLogin.delete(nomor)
    const hasil: LoginResponse = { token: `mock-${akun.pengguna.id}`, pengguna: { ...akun.pengguna } }
    return jawab(200, hasil)
  }

  const akun = penggunaDariToken(req.token)
  if (!akun) return jawab(401, { message: 'Sesi berakhir. Silakan masuk lagi.' })
  const pengguna = akun.pengguna

  if (method === 'PATCH' && path === '/auth/ganti-password') {
    const body = isiBody(req.body)
    const lama = String(body.password_lama ?? '')
    const baru = String(body.password_baru ?? '')
    const errors: Record<string, string> = {}
    if (lama !== akun.password) errors.password_lama = 'Password lama tidak sesuai'
    if (baru.length < 8) errors.password_baru = 'Password baru minimal 8 karakter'
    if (Object.keys(errors).length > 0) return jawab(422, { message: 'Data belum benar', errors })
    akun.password = baru
    pengguna.wajib_ganti_password = false
    return jawab(204, null)
  }

  if (method === 'GET' && path === '/kategori') return jawab(200, { data: daftarKategori, diambil_pada: waktu(0) })

  if (method === 'GET' && path === '/buku') {
    const q = (req.params.q ?? '').toLowerCase()
    const idKategori = Number(req.params.kategori ?? 0)
    const diminta = Math.max(1, Number(req.params.halaman ?? 1) || 1)
    const cocok = daftarBuku.filter((b) => {
      const cocokTeks = !q || b.judul.toLowerCase().includes(q) || b.penulis.some((p) => p.toLowerCase().includes(q))
      const cocokKategori = !idKategori || b.kategori.id === idKategori
      return cocokTeks && cocokKategori
    })
    const totalHalaman = Math.max(1, Math.ceil(cocok.length / UKURAN_HALAMAN))
    const halaman = Math.min(diminta, totalHalaman)
    const hasil: DaftarBuku = {
      data: cocok.slice((halaman - 1) * UKURAN_HALAMAN, halaman * UKURAN_HALAMAN).map((b) => ({ ...b })),
      halaman,
      ukuran: UKURAN_HALAMAN,
      total_halaman: totalHalaman,
      total: cocok.length,
    }
    return jawab(200, hasil)
  }

  const cocokDetail = /^\/buku\/(\d+)$/.exec(path)
  if (method === 'GET' && cocokDetail) {
    const buku = daftarBuku.find((b) => b.id === Number(cocokDetail[1]))
    if (!buku) return jawab(404, { message: 'Buku tidak ditemukan' })
    const ulasan = ulasanContoh[buku.id] ?? []
    const rata = ulasan.length ? ulasan.reduce((jumlah, u) => jumlah + u.rating, 0) / ulasan.length : null
    const hasil: BukuDetail = {
      id: buku.id, judul: buku.judul, cover: buku.cover, kategori: buku.kategori,
      penulis: buku.penulis.map((nama, indeks) => ({ id: indeks + 1, nama })),
      total_eksemplar: buku.total_eksemplar, tersedia: buku.tersedia,
      rating_rata: rata, jumlah_ulasan: ulasan.length,
      isbn: `978-602-0000-${String(buku.id).padStart(2, '0')}-0`,
      sinopsis: `Sinopsis singkat buku "${buku.judul}". Ini data contoh untuk percobaan tampilan.`,
      penerbit: { id: 1, nama: 'Penerbit Contoh' }, rak: [`A-${buku.id}`],
    }
    return jawab(200, hasil)
  }

  const cocokUlasan = /^\/buku\/(\d+)\/ulasan$/.exec(path)
  if (method === 'GET' && cocokUlasan) {
    const daftar = ulasanContoh[Number(cocokUlasan[1])] ?? []
    return jawab(200, { data: daftar, halaman: 1, ukuran: 10, total: daftar.length, total_halaman: 1 })
  }

  if (method === 'GET' && path === '/reservasi') {
    if (pengguna.role !== 'ADMIN') return jawab(403, { message: 'Hanya Admin yang dapat melihat seluruh reservasi' })
    const semua = [...reservasi]
      .sort((a, b) => b.dibuat_pada.localeCompare(a.dibuat_pada))
      .map((r) => {
        const pemilik = daftarPengguna.find((a) => a.pengguna.id === r.user_id)?.pengguna
        return { ...publik(r), siswa: pemilik ? { nama: pemilik.nama, nomor_induk: pemilik.nomor_induk, kelas: pemilik.kelas } : null }
      })
    return jawab(200, { data: semua, halaman: 1, ukuran: semua.length, total: semua.length, total_halaman: 1, diambil_pada: waktu(0) })
  }

  if (method === 'GET' && path === '/reservasi/saya') {
    if (pengguna.role !== 'SISWA') return jawab(403, { message: 'Hanya untuk Siswa' })
    const milik = reservasi
      .filter((r) => r.user_id === pengguna.id)
      .sort((a, b) => b.dibuat_pada.localeCompare(a.dibuat_pada))
      .map(publik)
    return jawab(200, { data: milik, halaman: 1, ukuran: 50, total: milik.length, total_halaman: 1, diambil_pada: waktu(0) })
  }

  if (method === 'POST' && path === '/reservasi') {
    if (pengguna.role !== 'SISWA') return jawab(403, { message: 'Hanya Siswa yang dapat mereservasi' })
    const bukuId = Number(isiBody(req.body).buku_id)
    const buku = daftarBuku.find((b) => b.id === bukuId)
    if (!buku) return jawab(404, { message: 'Buku tidak ditemukan' })
    const milikAktif = reservasi.filter((r) => r.user_id === pengguna.id && aktif(r))
    if (milikAktif.some((r) => r.buku.id === bukuId)) {
      return jawab(409, { message: 'Anda sudah memiliki reservasi atau peminjaman aktif untuk judul ini.' })
    }
    if (milikAktif.length >= BATAS_RESERVASI_AKTIF) {
      return jawab(409, { message: `Batas tercapai: maksimal ${BATAS_RESERVASI_AKTIF} buku aktif per Siswa.` })
    }
    const baru: ReservasiMock = {
      id: Math.max(0, ...reservasi.map((r) => r.id)) + 1,
      user_id: pengguna.id,
      buku: { id: buku.id, judul: buku.judul },
      status: 'MENUNGGU',
      dibuat_pada: waktu(0),
      batas_ambil: null,
      posisi_antrean: null,
      eksemplar: null,
      peminjaman: null,
      sudah_diulas: false,
    }
    reservasi.unshift(baru)
    if (buku.tersedia > 0) {
      buku.tersedia -= 1
      baru.status = 'SIAP_DIAMBIL'
      baru.batas_ambil = waktu(2)
    } else {
      baru.posisi_antrean = reservasi.filter((r) => r.buku.id === buku.id && r.status === 'MENUNGGU').length
    }
    return jawab(201, publik(baru))
  }

  const cocokBatal = /^\/reservasi\/(\d+)\/batal$/.exec(path)
  if (method === 'PATCH' && cocokBatal) {
    const item = reservasi.find((r) => r.id === Number(cocokBatal[1]) && r.user_id === pengguna.id)
    if (!item) return jawab(404, { message: 'Reservasi tidak ditemukan' })
    if (item.status !== 'MENUNGGU' && item.status !== 'SIAP_DIAMBIL') {
      return jawab(409, { message: 'Reservasi dengan status ini tidak dapat dibatalkan.' })
    }
    const adaEksemplar = item.status === 'SIAP_DIAMBIL'
    item.status = 'DIBATALKAN'
    item.batas_ambil = null
    item.posisi_antrean = null
    if (adaEksemplar) {
      const buku = daftarBuku.find((b) => b.id === item.buku.id)
      if (buku) buku.tersedia += 1
    }
    majukanAntrean(item.buku.id)
    return jawab(200, publik(item))
  }

  return jawab(404, { message: 'Endpoint tidak ditemukan (data tiruan)' })
}

export async function mockRequest(req: PermintaanMock): Promise<JawabanMock> {
  await tunda(350)
  return tangani(req)
}
