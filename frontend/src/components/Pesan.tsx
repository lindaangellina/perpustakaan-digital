import type { ReactNode } from 'react'

type Jenis = 'galat' | 'info' | 'sukses'

const GAYA: Record<Jenis, string> = {
  galat: 'bg-bad-bg text-bad-fg',
  info: 'bg-info-bg text-info-fg',
  sukses: 'bg-ok-bg text-ok-fg',
}

export default function Pesan({ jenis = 'info', children }: { jenis?: Jenis; children: ReactNode }) {
  return (
    <div role={jenis === 'galat' ? 'alert' : 'status'} className={`rounded-lg px-4 py-3 text-sm ${GAYA[jenis]}`}>
      {children}
    </div>
  )
}
