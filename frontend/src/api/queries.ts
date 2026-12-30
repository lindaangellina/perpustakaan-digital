import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '../lib/api'
import type { BukuDetail, DaftarBuku, Kategori, Reservasi } from '../types'

export interface ParameterKatalog {
  q: string
  kategori: string
  halaman: number
}

export function useKategori() {
  return useQuery({
    queryKey: ['kategori'],
    queryFn: () => apiFetch<Kategori[]>('/kategori'),
    staleTime: 5 * 60_000,
  })
}

// Semua parameter masuk ke queryKey, jadi ganti pencarian/filter/halaman = data baru otomatis.
export function useDaftarBuku(parameter: ParameterKatalog) {
  return useQuery({
    queryKey: ['buku', 'daftar', parameter],
    queryFn: () =>
      apiFetch<DaftarBuku>('/buku', {
        params: { q: parameter.q, kategori: parameter.kategori, halaman: parameter.halaman },
      }),
    placeholderData: keepPreviousData,
  })
}

export function useDetailBuku(id: number) {
  return useQuery({
    queryKey: ['buku', 'detail', id],
    queryFn: () => apiFetch<BukuDetail>(`/buku/${id}`),
    enabled: Number.isInteger(id) && id > 0,
  })
}

export function useRiwayat() {
  return useQuery({
    queryKey: ['reservasi', 'saya'],
    queryFn: () => apiFetch<Reservasi[]>('/reservasi/saya'),
    // Data transaksi harus selalu segar (tidak disimpan di service worker)
    staleTime: 0,
  })
}

export function useBuatReservasi() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (bukuId: number) => apiFetch<Reservasi>('/reservasi', { method: 'POST', body: { buku_id: bukuId } }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['reservasi'] })
      void queryClient.invalidateQueries({ queryKey: ['buku'] })
    },
  })
}

export function useBatalReservasi() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => apiFetch<Reservasi>(`/reservasi/${id}/batal`, { method: 'PATCH' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['reservasi'] })
      void queryClient.invalidateQueries({ queryKey: ['buku'] })
    },
  })
}
