import type { ButtonHTMLAttributes } from 'react'

type Varian = 'utama' | 'sekunder' | 'bahaya'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  varian?: Varian
  memuat?: boolean
}

const GAYA: Record<Varian, string> = {
  utama: 'bg-primary text-primary-fg',
  sekunder: 'border border-line bg-surface text-fg',
  bahaya: 'bg-danger text-primary-fg',
}

export default function Tombol({ varian = 'utama', memuat = false, disabled, className = '', children, type = 'button', ...sisa }: Props) {
  return (
    <button
      type={type}
      disabled={disabled || memuat}
      aria-busy={memuat || undefined}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold disabled:opacity-60 ${GAYA[varian]} ${className}`}
      {...sisa}
    >
      {memuat && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />}
      {children}
    </button>
  )
}
