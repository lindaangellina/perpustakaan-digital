import { useReservasiAdmin } from '../api/queries'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '../lib/api'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import Skeleton from '../components/Skeleton'
import StatusBadge from '../components/StatusBadge'
import { ApiError } from '../lib/api'
import { formatTanggal } from '../lib/format'
import { statusTampil } from '../lib/status'

export default function ReservasiAdmin() {
  const { data, isPending, isError, error, refetch } = useReservasiAdmin()
  const queryClient = useQueryClient()
  const pinjamkan = useMutation({ mutationFn: (id: number) => apiFetch(`/admin/reservasi/${id}/pinjamkan`, { method: 'PATCH' }), onSuccess: () => { void queryClient.invalidateQueries({ queryKey: ['reservasi'] }); void queryClient.invalidateQueries({ queryKey: ['peminjaman'] }) } })
  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Reservasi Siswa</h1>
        <p className="mt-1 text-sm text-muted">Daftar permintaan reservasi yang masuk dari akun Siswa.</p>
      </div>
      {pinjamkan.isError && <p role="alert" className="rounded-lg border border-line p-3 text-sm">{pinjamkan.error instanceof Error ? pinjamkan.error.message : 'Gagal memproses peminjaman.'}</p>}
      {pinjamkan.isSuccess && <p role="status" className="rounded-lg border border-line p-3 text-sm">Peminjaman berhasil dicatat.</p>}
      {isPending ? <div className="space-y-3" aria-busy="true"><Skeleton className="h-24"/><Skeleton className="h-24"/></div> : isError ? <ErrorState pesan={error instanceof ApiError ? error.message : 'Daftar reservasi gagal dimuat.'} onCoba={() => void refetch()} /> : data.data.length === 0 ? <EmptyState judul="Belum ada reservasi" deskripsi="Reservasi yang dibuat Siswa akan tampil di sini." /> : (
        <div className="space-y-3">
          {data.data.map((r) => {
            const status = statusTampil(r)
            return <article key={r.id} className="rounded-2xl border border-line bg-surface p-4 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div><h2 className="font-bold">{r.buku.judul}</h2><p className="mt-1 text-sm text-muted">{r.siswa?.nama ?? 'Siswa tidak ditemukan'} · {r.siswa?.nomor_induk ?? '-'}</p>{r.siswa?.kelas && <p className="text-xs text-muted">Kelas {r.siswa.kelas}</p>}</div>
                <StatusBadge label={status.label} warna={status.warna}/>
              </div>
              <p className="mt-3 text-xs text-muted">Direservasi {formatTanggal(r.dibuat_pada)}</p>
              {r.posisi_antrean !== null && <p className="mt-1 text-sm">Posisi antrean: <strong>{r.posisi_antrean}</strong></p>}
              {r.status === 'SIAP_DIAMBIL' && <button type="button" disabled={pinjamkan.isPending} onClick={() => { if (confirm(`Serahkan buku ${r.buku.judul} kepada ${r.siswa?.nama ?? 'siswa'}?`)) pinjamkan.mutate(r.id) }} className="mt-3 inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-white disabled:opacity-50">{pinjamkan.isPending ? 'Memproses…' : 'Serahkan buku'}</button>}
            </article>
          })}
        </div>
      )}
    </section>
  )
}
