import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { apiFetch, ambilToken, aturSaatTidakSah, hapusToken, simpanToken, PAKAI_MOCK } from './api'
import { AuthContext } from './authContext'
import { bacaItem, hapusItem, tulisItem } from './penyimpanan'
import type { LoginResponse, Pengguna } from '../types'

const KUNCI_PENGGUNA = 'perpus_pengguna'

function bacaPengguna(): Pengguna | null {
  if (!ambilToken()) return null
  const teks = bacaItem(KUNCI_PENGGUNA)
  if (!teks) return null
  try { return JSON.parse(teks) as Pengguna } catch { return null }
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [pengguna, setPengguna] = useState<Pengguna | null>(bacaPengguna)

  const keluar = useCallback(() => {
    hapusToken()
    hapusItem(KUNCI_PENGGUNA)
    setPengguna(null)
    queryClient.clear()
  }, [queryClient])

  useEffect(() => {
    aturSaatTidakSah(keluar)
    return () => aturSaatTidakSah(null)
  }, [keluar])

  // Verifikasi token tersimpan terhadap backend; data profil lokal bukan sumber otoritatif.
  useEffect(() => {
    if (!ambilToken() || PAKAI_MOCK) return
    let aktif = true
    apiFetch<Pengguna>('/auth/saya')
      .then((profil) => {
        if (!aktif) return
        tulisItem(KUNCI_PENGGUNA, JSON.stringify(profil))
        setPengguna(profil)
      })
      .catch((galat) => {
        // Jangan menghapus sesi ketika server sementara tidak dapat dijangkau.
        if (aktif && galat instanceof Error && 'status' in galat && (galat as {status:number}).status === 401) keluar()
      })
    return () => { aktif = false }
  }, [keluar])

  const masuk = useCallback(async (nomorInduk: string, password: string) => {
    const hasil = await apiFetch<LoginResponse>('/auth/login', {
      method: 'POST',
      body: { nomor_induk: nomorInduk, password },
    })
    simpanToken(hasil.token)
    tulisItem(KUNCI_PENGGUNA, JSON.stringify(hasil.pengguna))
    setPengguna(hasil.pengguna)
    return hasil.pengguna
  }, [])

  const tandaiPasswordSudahDiganti = useCallback(() => {
    if (!pengguna) return
    const baru: Pengguna = { ...pengguna, wajib_ganti_password: false }
    tulisItem(KUNCI_PENGGUNA, JSON.stringify(baru))
    setPengguna(baru)
  }, [pengguna])

  const nilai = useMemo(() => ({ pengguna, masuk, keluar, tandaiPasswordSudahDiganti }), [pengguna, masuk, keluar, tandaiPasswordSudahDiganti])
  return <AuthContext.Provider value={nilai}>{children}</AuthContext.Provider>
}
