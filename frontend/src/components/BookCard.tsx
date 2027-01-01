import { Link } from 'react-router'
import { urlCover } from '../lib/api'
import type { Buku } from '../types'
type DataKartuBuku = Pick<Buku, 'id' | 'judul' | 'cover' | 'kategori' | 'penulis' | 'tersedia'> & { jumlah_ulasan?: number }
import StatusBadge from './StatusBadge'

export default function BookCard({ buku }: { buku: DataKartuBuku }) {
  const cover = urlCover(buku.cover)
  return (
    <Link to={`/buku/${buku.id}`} className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition duration-200 hover:-translate-y-1 hover:border-primary/60 hover:shadow-lg">
      <div className="relative aspect-[3/4] overflow-hidden bg-page">
        {cover ? <img src={cover} alt={`Cover buku ${buku.judul}`} loading="lazy" className="size-full object-cover transition duration-300 group-hover:scale-[1.03]" /> : (
          <div aria-hidden="true" className="flex size-full items-center justify-center bg-gradient-to-br from-blue-100 to-slate-200 text-5xl font-extrabold text-blue-700 dark:from-slate-700 dark:to-slate-800 dark:text-blue-200">{buku.judul.charAt(0)}</div>
        )}
        <span className="absolute left-2 top-2 max-w-[85%] truncate rounded-full bg-surface/95 px-2.5 py-1 text-[10px] font-bold text-fg shadow-sm">{buku.kategori.nama}</span>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <h3 className="line-clamp-2 text-sm font-bold leading-5 text-fg">{buku.judul}</h3>
        <p className="line-clamp-1 text-xs text-muted">{buku.penulis.join(', ')}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          {buku.tersedia > 0 ? <StatusBadge label={`Tersedia ${buku.tersedia}`} warna="ok" /> : <StatusBadge label="Antrean" warna="warn" />}
          <span className="text-[11px] text-muted">{buku.jumlah_ulasan ?? 0} ulasan</span>
        </div>
      </div>
    </Link>
  )
}
