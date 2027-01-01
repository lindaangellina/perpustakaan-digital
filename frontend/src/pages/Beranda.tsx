import { Link } from 'react-router'
import { usePeminjamanSaya, useRekomendasi, useRiwayat } from '../api/queries'
import { useAuth } from '../lib/authContext'
import BookCard from '../components/BookCard'

export default function Beranda() {
  const { pengguna } = useAuth()
  const riwayat = useRiwayat()
  const pinjaman = usePeminjamanSaya()
  const katalog = useRekomendasi()
  const data = riwayat.data?.data ?? []
  const aktifReservasi = data.filter((r) => ['MENUNGGU', 'SIAP_DIAMBIL'].includes(r.status))
  const dipinjam = (pinjaman.data?.data ?? []).filter((p) => p.status === 'DIPINJAM')
  const jumlahAktif = aktifReservasi.length + dipinjam.length
  const rekomendasi = katalog.data?.data?.slice(0, 3) ?? []
  const namaDepan = pengguna?.nama?.trim().split(/\s+/)[0] ?? 'Siswa'

  return (
    <section className="space-y-5 pb-16 md:pb-2">
      <div>
        <p className="text-xs text-muted">Perpustakaan / Beranda Siswa</p>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
          <div><h1 className="text-2xl font-extrabold tracking-tight">Halo, {namaDepan}!</h1><p className="mt-1 text-sm text-muted">Temukan bacaan favoritmu hari ini.</p></div>
          <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">● Akun aktif</span>
        </div>
      </div>


      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface p-4"><p className="text-xs text-muted">Reservasi aktif</p><p className="mt-2 text-2xl font-extrabold">{riwayat.isLoading || pinjaman.isLoading ? '—' : jumlahAktif}</p><p className="mt-1 text-[11px] text-muted">Reservasi aktif + buku dipinjam</p></div>
        <div className="rounded-xl border border-line bg-surface p-4"><p className="text-xs text-muted">Buku dipinjam</p><p className="mt-2 text-2xl font-extrabold">{pinjaman.isLoading ? '—' : dipinjam.length}</p><p className="mt-1 text-[11px] text-muted">Sedang kamu baca</p></div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between"><h2 className="text-base font-extrabold">Lanjutkan membaca</h2><Link to="/riwayat" className="text-xs font-bold text-primary">Lihat riwayat</Link></div>
        {dipinjam.length > 0 ? <div className="grid gap-3 sm:grid-cols-2">{dipinjam.slice(0,2).map((r) => <div key={r.id} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3"><div className="grid h-16 w-12 shrink-0 place-items-center rounded-md bg-blue-100 text-lg font-black text-blue-700 dark:bg-blue-950 dark:text-blue-200">BK</div><div className="min-w-0"><p className="truncate text-sm font-bold">{r.buku.judul}</p><p className="mt-1 text-xs text-muted">Dipinjam</p><p className="mt-1 text-[11px] text-muted">Jatuh tempo {r.jatuh_tempo}</p></div></div>)}</div> : <div className="rounded-xl border border-dashed border-line bg-surface p-5 text-sm text-muted">Belum ada buku yang sedang dipinjam. <Link to="/katalog" className="font-bold text-primary">Cari buku</Link>.</div>}
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between"><h2 className="text-base font-extrabold">Rekomendasi buku</h2><Link to="/katalog" className="text-xs font-bold text-primary">Lihat semua</Link></div>
        {katalog.isLoading ? <p className="text-sm text-muted">Memuat rekomendasi...</p> : katalog.isError ? <p className="rounded-xl border border-line bg-surface p-4 text-sm text-muted">Rekomendasi belum dapat dimuat. Coba buka katalog.</p> : rekomendasi.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{rekomendasi.map((b) => <BookCard key={b.id} buku={b} />)}</div> : <p className="rounded-xl border border-line bg-surface p-4 text-sm text-muted">Belum ada rekomendasi buku yang dapat ditampilkan.</p>}
      </div>
    </section>
  )
}
