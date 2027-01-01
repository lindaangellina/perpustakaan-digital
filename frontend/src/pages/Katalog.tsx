import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useDaftarBuku, useKategori } from '../api/queries'
import BookCard from '../components/BookCard'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import Pagination from '../components/Pagination'
import Skeleton from '../components/Skeleton'
import Tombol from '../components/Tombol'
import { useDebounced } from '../hooks/useDebounced'
import { ApiError } from '../lib/api'

export default function Katalog() {
  // Pencarian, filter, dan halaman disimpan di URL: /katalog?q=laskar&kategori=1&halaman=2
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const kategori = params.get('kategori') ?? ''
  const halaman = Math.max(1, Number.parseInt(params.get('halaman') ?? '1', 10) || 1)

  const [teks, setTeks] = useState(q)
  const teksTunda = useDebounced(teks, 400)

  // Pindahkan teks ketikan ke URL setelah berhenti mengetik 400 ms
  useEffect(() => {
    if (teksTunda === q) return
    setParams(
      (sebelumnya) => {
        const baru = new URLSearchParams(sebelumnya)
        if (teksTunda) baru.set('q', teksTunda)
        else baru.delete('q')
        baru.delete('halaman')
        return baru
      },
      { replace: true },
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teksTunda])

  const daftarKategori = useKategori()
  const { data, isPending, isError, error, refetch, isFetching } = useDaftarBuku({ q, kategori, halaman })

  function ubahKategori(nilai: string) {
    setParams((sebelumnya) => {
      const baru = new URLSearchParams(sebelumnya)
      if (nilai) baru.set('kategori', nilai)
      else baru.delete('kategori')
      baru.delete('halaman')
      return baru
    })
  }

  function ubahHalaman(nomor: number) {
    setParams((sebelumnya) => {
      const baru = new URLSearchParams(sebelumnya)
      baru.set('halaman', String(nomor))
      return baru
    })
    window.scrollTo({ top: 0 })
  }

  function hapusFilter() {
    setTeks('')
    setParams(new URLSearchParams())
  }

  const pesanGalat = error instanceof ApiError ? error.message : 'Katalog gagal dimuat.'

  return (
    <section className="space-y-4">
      <div><p className="text-xs font-bold uppercase tracking-[.18em] text-primary">Jelajahi koleksi</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight">Katalog buku</h1><p className="mt-1 text-sm text-muted">Temukan bacaan yang sesuai dengan minatmu.</p></div>

      <div className="grid gap-3 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:grid-cols-2">
        <div>
          <label htmlFor="cari" className="mb-1 block text-sm font-medium">
            Cari judul atau penulis
          </label>
          <input
            id="cari"
            type="search"
            value={teks}
            onChange={(e) => setTeks(e.target.value)}
            placeholder="Contoh: Laskar"
            className="min-h-12 w-full rounded-xl border border-line bg-page px-3.5 text-fg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div>
          <label htmlFor="kategori" className="mb-1 block text-sm font-medium">
            Kategori
          </label>
          <select
            id="kategori"
            value={kategori}
            onChange={(e) => ubahKategori(e.target.value)}
            className="min-h-12 w-full rounded-xl border border-line bg-page px-3.5 text-fg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            <option value="">Semua kategori</option>
            {daftarKategori.data?.data.map((k) => (
              <option key={k.id} value={k.id}>
                {k.nama}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isPending ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" aria-busy="true" aria-label="Memuat katalog">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-60" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState pesan={pesanGalat} onCoba={() => void refetch()} />
      ) : data.data.length === 0 ? (
        <EmptyState
          judul="Buku tidak ditemukan"
          deskripsi="Coba kata kunci lain atau hapus filter."
          aksi={<Tombol onClick={hapusFilter}>Hapus filter</Tombol>}
        />
      ) : (
        <>
          <p className="text-sm text-muted">{data.total} buku ditemukan</p>
          <div className={`grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 ${isFetching ? 'opacity-60' : ''}`}>
            {data.data.map((b) => (
              <BookCard key={b.id} buku={b} />
            ))}
          </div>
          <Pagination halaman={data.halaman} totalHalaman={data.total_halaman} onUbah={ubahHalaman} />
        </>
      )}
    </section>
  )
}
