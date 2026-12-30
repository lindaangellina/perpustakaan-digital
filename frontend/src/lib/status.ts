import type { Reservasi } from '../types'
import { sudahLewat } from './format'

export type Warna = 'ok' | 'warn' | 'info' | 'bad' | 'netral'

export interface TampilanStatus {
  label: string
  warna: Warna
}

// Mengubah nilai dari API (SIAP_DIAMBIL) menjadi nama ramah (Siap Diambil).
// "Terlambat" tidak disimpan di server: dihitung dari jatuh_tempo.
export function statusTampil(r: Reservasi): TampilanStatus {
  switch (r.status) {
    case 'MENUNGGU':
      return { label: 'Menunggu', warna: 'warn' }
    case 'SIAP_DIAMBIL':
      return { label: 'Siap Diambil', warna: 'ok' }
    case 'DIBATALKAN':
      return { label: 'Dibatalkan', warna: 'netral' }
    case 'KEDALUWARSA':
      return { label: 'Kedaluwarsa', warna: 'netral' }
    case 'DIPINJAM': {
      if (r.peminjaman?.status === 'DIKEMBALIKAN') return { label: 'Dikembalikan', warna: 'ok' }
      if (r.peminjaman && sudahLewat(r.peminjaman.jatuh_tempo)) return { label: 'Terlambat', warna: 'bad' }
      return { label: 'Dipinjam', warna: 'info' }
    }
  }
}

export function bisaDibatalkan(r: Reservasi): boolean {
  return r.status === 'MENUNGGU' || r.status === 'SIAP_DIAMBIL'
}
