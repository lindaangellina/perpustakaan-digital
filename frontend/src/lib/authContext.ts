import { createContext, useContext } from 'react'
import type { Peran, Pengguna } from '../types'

export interface NilaiAuth {
  pengguna: Pengguna | null
  masuk: (nomorInduk: string, password: string) => Promise<Pengguna>
  keluar: () => void
  tandaiPasswordSudahDiganti: () => void
}

export const AuthContext = createContext<NilaiAuth | null>(null)

export function useAuth(): NilaiAuth {
  const nilai = useContext(AuthContext)
  if (!nilai) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return nilai
}

export function halamanAwal(peran: Peran): string {
  return peran === 'ADMIN' ? '/admin' : '/beranda'
}
