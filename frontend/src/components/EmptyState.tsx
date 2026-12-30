import type { ReactNode } from 'react'

interface Props {
  judul: string
  deskripsi?: string
  aksi?: ReactNode
}

export default function EmptyState({ judul, deskripsi, aksi }: Props) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-line bg-surface px-4 py-10 text-center">
      <p className="text-base font-semibold">{judul}</p>
      {deskripsi && <p className="text-sm text-muted">{deskripsi}</p>}
      {aksi}
    </div>
  )
}
