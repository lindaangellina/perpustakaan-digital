import { bacaItem, hapusItem, tulisItem } from './penyimpanan'

const ALAMAT_API = String(import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')
export const PAKAI_MOCK = import.meta.env.VITE_PAKAI_MOCK === 'true'

const KUNCI_TOKEN = 'perpus_token'
export const ambilToken = (): string | null => bacaItem(KUNCI_TOKEN)
export const simpanToken = (token: string): void => tulisItem(KUNCI_TOKEN, token)
export const hapusToken = (): void => hapusItem(KUNCI_TOKEN)

// Dipanggil saat server menjawab 401 (sesi habis). Diatur oleh AuthProvider.
let saatTidakSah: (() => void) | null = null
export function aturSaatTidakSah(fungsi: (() => void) | null): void {
  saatTidakSah = fungsi
}

export class ApiError extends Error {
  status: number
  fieldErrors: Record<string, string>
  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

type NilaiParam = string | number | null | undefined

interface OpsiRequest {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  body?: unknown
  params?: Record<string, NilaiParam>
}

function adalahObjek(nilai: unknown): nilai is Record<string, unknown> {
  return typeof nilai === 'object' && nilai !== null
}

function pesanBawaan(status: number): string {
  if (status === 401) return 'Sesi berakhir. Silakan masuk lagi.'
  if (status === 403) return 'Anda tidak punya akses untuk melakukan ini.'
  if (status === 404) return 'Data tidak ditemukan.'
  if (status === 422) return 'Data yang dikirim belum benar.'
  if (status === 429) return 'Terlalu banyak percobaan. Coba lagi nanti.'
  if (status >= 500) return 'Terjadi kesalahan di server. Coba lagi nanti.'
  return 'Terjadi kesalahan. Coba lagi.'
}

function ambilFieldErrors(data: unknown): Record<string, string> {
  const hasil: Record<string, string> = {}
  if (!adalahObjek(data)) return hasil
  const sumber = adalahObjek(data.kolom) ? data.kolom : adalahObjek(data.errors) ? data.errors : null
  if (!sumber) return hasil
  for (const [kolom, nilai] of Object.entries(sumber)) {
    if (typeof nilai === 'string') hasil[kolom] = nilai
    else if (Array.isArray(nilai) && typeof nilai[0] === 'string') hasil[kolom] = nilai[0]
  }
  return hasil
}

export function urlCover(cover: string | null): string | null {
  if (!cover) return null
  return cover.startsWith('http') ? cover : `${ALAMAT_API}${cover}`
}

export async function apiFetch<T>(path: string, opsi: OpsiRequest = {}): Promise<T> {
  const method = opsi.method ?? 'GET'
  const token = ambilToken()

  const params: Record<string, string> = {}
  for (const [kunci, nilai] of Object.entries(opsi.params ?? {})) {
    if (nilai !== undefined && nilai !== null && nilai !== '') params[kunci] = String(nilai)
  }

  let status = 0
  let data: unknown = null

  try {
    if (PAKAI_MOCK) {
      // Dimuat hanya saat mode data tiruan aktif
      const { mockRequest } = await import('../mocks/handlers')
      const jawaban = await mockRequest({ method, path, params, body: opsi.body, token })
      status = jawaban.status
      data = jawaban.data
    } else {
      const url = new URL(ALAMAT_API + path, window.location.origin)
      for (const [kunci, nilai] of Object.entries(params)) url.searchParams.set(kunci, nilai)
      const header: Record<string, string> = { Accept: 'application/json' }
      if (opsi.body !== undefined) header['Content-Type'] = 'application/json'
      if (token) header.Authorization = `Bearer ${token}`
      const res = await fetch(url, {
        method,
        headers: header,
        body: opsi.body !== undefined ? JSON.stringify(opsi.body) : undefined,
      })
      status = res.status
      data = await res.json().catch(() => null)
    }
  } catch {
    throw new ApiError(0, 'Tidak ada koneksi internet. Coba lagi saat sudah online.')
  }

  if (status >= 400) {
    // 401 saat login berarti password salah, bukan sesi habis
    if (status === 401 && path !== '/auth/login') saatTidakSah?.()
    const pesan = adalahObjek(data) && typeof data.pesan === 'string' ? data.pesan : adalahObjek(data) && typeof data.message === 'string' ? data.message : pesanBawaan(status)
    throw new ApiError(status, pesan, status === 422 ? ambilFieldErrors(data) : {})
  }

  return data as T
}
