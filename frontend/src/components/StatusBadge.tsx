import type { Warna } from '../lib/status'

const GAYA: Record<Warna, string> = {
  ok: 'bg-ok-bg text-ok-fg',
  warn: 'bg-warn-bg text-warn-fg',
  info: 'bg-info-bg text-info-fg',
  bad: 'bg-bad-bg text-bad-fg',
  netral: 'bg-netral-bg text-netral-fg',
}

// Selalu ada teks (bukan hanya warna) supaya mudah dibaca semua orang.
export default function StatusBadge({ label, warna }: { label: string; warna: Warna }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${GAYA[warna]}`}>{label}</span>
}
