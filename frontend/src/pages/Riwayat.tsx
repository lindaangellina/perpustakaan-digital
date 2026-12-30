import { useState } from 'react'
import { Link } from 'react-router'
import { useBatalReservasi, useRiwayat } from '../api/queries'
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

function Keterangan({ r }: { r: Reservasi }) {
  if (r.status === 'MENUNGGU') {
    return <p className="text-sm text-muted">Urutan ke-{r.posisi_antrean ?? 1}. Kami memberi tahu saat buku siap.</p>
  }
  if (r.status === 'SIAP_DIAMBIL' && r.batas_ambil) {
    return <p className="text-sm text-muted">Ambil sebelum {formatTanggalJam(r.batas_ambil)}.</p>
  }
  if (r.status === 'DIPINJAM' && r.peminjaman) {
    if (r.peminjaman.status === 'DIKEMBALIKAN') {
      return (
        <p className="text-sm text-muted">
          Dikembalikan{r.peminjaman.tgl_kembali ? ` pada ${formatTanggal(r.peminjaman.tgl_kembali)}` : ''}.
          {!r.sudah_diulas && ' Belum diulas.'}
        </p>
      )
    }
    return <p className="text-sm text-muted">Jatuh tempo {formatTanggal(r.peminjaman.jatuh_tempo)}.</p>
  }
  return null
}

export default function Riwayat() {
  const { data, isPending, isError, error, refetch } = useRiwayat()
  const batal = useBatalReservasi()
  const [target, setTarget] = useState<Reservasi | null>(null)

  function tutupDialog() {
    if (!batal.isPending) setTarget(null)
  }

  function yaBatal() {
    if (!target) return
    batal.mutate(target.id, { onSettled: () => setTarget(null) })
  }

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Riwayat</h1>

      {batal.isError && <Pesan jenis="galat">{batal.error instanceof ApiError ? batal.error.message : 'Pembatalan gagal. Coba lagi.'}</Pesan>}
      {batal.isSuccess && <Pesan jenis="sukses">Reservasi dibatalkan.</Pesan>}

      {isPending ? (
        <div className="space-y-3" aria-busy="true" aria-label="Memuat riwayat">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState pesan={error instanceof ApiError ? error.message : 'Riwayat gagal dimuat.'} onCoba={() => void refetch()} />
      ) : data.length === 0 ? (
        <EmptyState
          judul="Belum ada riwayat"
          deskripsi="Reservasi dan peminjaman Anda akan muncul di sini."
          aksi={
            <Link to="/katalog" className="flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-fg">
              Cari buku
            </Link>
          }
        />
      ) : (
        <ul className="space-y-3">
          {data.map((r) => {
            const tampil = statusTampil(r)
            return (
              <li key={r.id} className="space-y-2 rounded-lg border border-line bg-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <Link to={`/buku/${r.buku.id}`} className="font-semibold">
                    {r.buku.judul}
                  </Link>
                  <StatusBadge label={tampil.label} warna={tampil.warna} />
                </div>
                <p className="text-xs text-muted">Dipesan {formatTanggal(r.dibuat_pada)}</p>
                <Keterangan r={r} />
                {bisaDibatalkan(r) && (
                  <Tombol varian="sekunder" onClick={() => setTarget(r)}>
                    Batalkan
                  </Tombol>
                )}
              </li>
            )
          })}
        </ul>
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
