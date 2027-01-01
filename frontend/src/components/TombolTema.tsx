import { useState } from 'react'
import { ambilTema, simpanTema, type Tema } from '../lib/tema'

export default function TombolTema() {
  const [tema, setTema] = useState<Tema>(ambilTema)
  function ubah() {
    const berikut: Tema = tema === 'gelap' ? 'terang' : 'gelap'
    simpanTema(berikut)
    setTema(berikut)
  }
  return (
    <button type="button" onClick={ubah} aria-label={tema === 'gelap' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'} aria-pressed={tema === 'gelap'}
      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-surface px-3 text-sm font-semibold text-fg shadow-sm hover:border-primary">
      {tema === 'gelap' ? (
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
      ) : (
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M20.5 15.5A8.5 8.5 0 018.5 3.5 8.5 8.5 0 1020.5 15.5z"/></svg>
      )}
      <span>{tema === 'gelap' ? 'Terang' : 'Gelap'}</span>
    </button>
  )
}
