import { useState } from 'react'
import { Link } from 'react-router'
import { useBatalReservasi, usePeminjamanSaya, useRiwayat } from '../api/queries'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import Pesan from '../components/Pesan'
import Skeleton from '../components/Skeleton'
import StatusBadge from '../components/StatusBadge'
import Tombol from '../components/Tombol'
import { ApiError } from '../lib/api'
import { formatTanggal, formatTanggalJam } from '../lib/format'
import { bisaDibatalkan, statusTampil } from '../lib/status'
import type { Reservasi } from '../types'

export default function Riwayat() {
  const reservasi = useRiwayat()
  const pinjaman = usePeminjamanSaya()
  const batal = useBatalReservasi()
  const [target, setTarget] = useState<Reservasi | null>(null)
  const daftarReservasi = reservasi.data?.data.filter((r) => r.status !== 'DIPINJAM') ?? []
  const daftarPinjaman = pinjaman.data?.data ?? []

  function tutupDialog() {
    if (!batal.isPending) setTarget(null)
  }

  function yaBatal() {
    if (!target) return
    batal.mutate(target.id, { onSettled: () => setTarget(null) })
  }

  const loading = reservasi.isPending || pinjaman.isPending
  const gagal = reservasi.isError || pinjaman.isError
  const galat = reservasi.error ?? pinjaman.error

  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Riwayat</h1>
        <p className="mt-1 text-sm text-muted">Pantau reservasi dan seluruh peminjaman buku Anda.</p>
      </div>

      {batal.isError && <Pesan jenis="galat">{batal.error instanceof ApiError ? batal.error.message : 'Pembatalan gagal. Coba lagi.'}</Pesan>}
      {batal.isSuccess && <Pesan jenis="sukses">Reservasi dibatalkan.</Pesan>}

      {loading ? (
        <div className="space-y-3" aria-busy="true" aria-label="Memuat riwayat">
          {Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
      ) : gagal ? (
        <ErrorState pesan={galat instanceof ApiError ? galat.message : 'Riwayat gagal dimuat.'} onCoba={() => { void reservasi.refetch(); void pinjaman.refetch() }} />
      ) : daftarReservasi.length === 0 && daftarPinjaman.length === 0 ? (
        <EmptyState
          judul="Belum ada riwayat"
          deskripsi="Reservasi dan peminjaman Anda akan muncul di sini."
          aksi={<Link to="/katalog" className="flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-fg">Cari buku</Link>}
        />
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="text-lg font-bold">Reservasi</h2>
            {daftarReservasi.length === 0 ? <p className="text-sm text-muted">Belum ada reservasi yang tercatat.</p> : (
              <ul className="space-y-3">
                {daftarReservasi.map((r) => {
                  const tampil = statusTampil(r)
                  return (
                    <li key={r.id} className="space-y-2 rounded-lg border border-line bg-surface p-4">
                      <div className="flex items-start justify-between gap-3">
                        <Link to={`/buku/${r.buku.id}`} className="font-semibold">{r.buku.judul}</Link>
                        <StatusBadge label={tampil.label} warna={tampil.warna} />
                      </div>
                      <p className="text-xs text-muted">Dipesan {formatTanggal(r.dibuat_pada)}</p>
                      {r.status === 'MENUNGGU' && <p className="text-sm text-muted">Urutan antrean ke-{r.posisi_antrean ?? '-'}. Kami memberi tahu saat buku siap.</p>}
                      {r.status === 'SIAP_DIAMBIL' && r.batas_ambil && <p className="text-sm text-muted">Ambil sebelum {formatTanggalJam(r.batas_ambil)}.</p>}
                      {r.status === 'DIBATALKAN' && r.alasan_batal && <p className="text-sm text-muted">Alasan: {r.alasan_batal}</p>}
                      {bisaDibatalkan(r) && <Tombol varian="sekunder" onClick={() => setTarget(r)}>Batalkan</Tombol>}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold">Peminjaman</h2>
            {daftarPinjaman.length === 0 ? <p className="text-sm text-muted">Belum ada peminjaman yang tercatat.</p> : (
              <ul className="space-y-3">
                {daftarPinjaman.map((p) => (
                  <li key={p.id} className="space-y-2 rounded-lg border border-line bg-surface p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <Link to={`/buku/${p.buku.id}`} className="font-semibold">{p.buku.judul}</Link>
                      <StatusBadge label={p.status === 'DIPINJAM' ? 'Sedang dipinjam' : 'Dikembalikan'} warna={p.status === 'DIPINJAM' ? 'ok' : 'netral'} />
                    </div>
                    <p className="text-xs text-muted">Dipinjam {formatTanggal(p.tgl_pinjam)} · Eksemplar {p.eksemplar.kode}</p>
                    {p.status === 'DIPINJAM' ? <p className="text-sm text-muted">Jatuh tempo {formatTanggal(p.jatuh_tempo)}{p.terlambat ? ' · Terlambat' : ''}.</p> : <p className="text-sm text-muted">Dikembalikan {p.tgl_kembali ? formatTanggal(p.tgl_kembali) : '-' }.</p>}
                    {p.denda && <p className="text-sm">Denda: Rp{p.denda.nominal.toLocaleString('id-ID')} · {p.denda.status.replaceAll('_',' ')}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      <ConfirmDialog
        buka={target !== null}
        judul="Batalkan reservasi?"
        pesan={target ? `Reservasi "${target.buku.judul}" akan dibatalkan dan tidak bisa dikembalikan.` : ''}
        teksYa="Ya, batalkan"
        memuat={batal.isPending}
        onYa={yaBatal}
        onTutup={tutupDialog}
      />
    </section>
  )
}
