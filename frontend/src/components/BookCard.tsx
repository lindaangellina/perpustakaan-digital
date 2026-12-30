import { Link } from 'react-router'
import { urlCover } from '../lib/api'
import type { Buku } from '../types'
import StatusBadge from './StatusBadge'

export default function BookCard({ buku }: { buku: Buku }) {
  const cover = urlCover(buku.cover)
  return (
    <Link to={`/buku/${buku.id}`} className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-sm">
      <div className="aspect-[3/4] bg-line">
        {cover ? (
          <img src={cover} alt={`Cover buku ${buku.judul}`} loading="lazy" className="size-full object-cover" />
        ) : (
          <div aria-hidden="true" className="flex size-full items-center justify-center text-4xl font-bold text-muted">
            {buku.judul.charAt(0)}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 text-sm font-semibold">{buku.judul}</h3>
        <p className="line-clamp-1 text-xs text-muted">{buku.penulis.join(', ')}</p>
        <div className="mt-auto pt-2">
          {buku.tersedia > 0 ? (
            <StatusBadge label={`Tersedia (${buku.tersedia})`} warna="ok" />
          ) : (
            <StatusBadge label="Habis" warna="bad" />
          )}
        </div>
      </div>
    </Link>
  )
}
