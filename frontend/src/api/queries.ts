import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '../lib/api'
import type { BukuDetail, DaftarBuku, DaftarPeminjaman, DaftarRekomendasi, DaftarReservasi, DaftarUlasan, Kategori, Reservasi } from '../types'

export interface ParameterKatalog {
  q: string
  kategori: string
  halaman: number
}

export function useKategori() {
  return useQuery({
    queryKey: ['kategori'],
    queryFn: () => apiFetch<{ data: Kategori[] }>('/kategori'),
    staleTime: 5 * 60_000,
  })
}

export function useDaftarBuku(parameter: ParameterKatalog) {
  return useQuery({
    queryKey: ['buku', 'daftar', parameter],
    queryFn: () =>
      apiFetch<DaftarBuku>('/buku', {
        params: { q: parameter.q, kategori: parameter.kategori, halaman: parameter.halaman, ukuran: 12 },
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

export function useUlasanBuku(id: number) {
  return useQuery({
    queryKey: ['buku', id, 'ulasan'],
    queryFn: () => apiFetch<DaftarUlasan>(`/buku/${id}/ulasan`, { params: { halaman: 1, ukuran: 10 } }),
    enabled: Number.isInteger(id) && id > 0,
  })
}

export interface ReservasiAdminItem extends Reservasi {
  siswa: { nama: string; nomor_induk: string; kelas: string | null } | null
}

export function useReservasiAdmin() {
  return useQuery({
    queryKey: ['reservasi', 'admin'],
    queryFn: () => apiFetch<{ data: ReservasiAdminItem[] }>('/admin/reservasi', { params: { halaman: 1, ukuran: 50 } }),
    staleTime: 0,
  })
}

export function useRiwayat() {
  return useQuery({
    queryKey: ['reservasi', 'saya'],
    queryFn: () => apiFetch<DaftarReservasi>('/reservasi/saya', { params: { halaman: 1, ukuran: 50 } }),
    staleTime: 0,
  })
}

export function usePeminjamanSaya() {
  return useQuery({
    queryKey: ['peminjaman', 'saya'],
    queryFn: () => apiFetch<DaftarPeminjaman>('/peminjaman/saya', { params: { halaman: 1, ukuran: 50 } }),
    staleTime: 0,
  })
}

export function useRekomendasi() {
  return useQuery({
    queryKey: ['buku', 'rekomendasi'],
    queryFn: () => apiFetch<DaftarRekomendasi>('/rekomendasi'),
    staleTime: 5 * 60_000,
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
