import { bacaItem, tulisItem } from './penyimpanan'

export type Tema = 'terang' | 'gelap'
const KUNCI = 'perpus_tema'

export function ambilTema(): Tema {
  const tersimpan = bacaItem(KUNCI)
  if (tersimpan === 'terang' || tersimpan === 'gelap') return tersimpan
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'gelap' : 'terang'
}

export function terapkanTema(tema: Tema): void {
  document.documentElement.classList.toggle('dark', tema === 'gelap')
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', tema === 'gelap' ? '#0b1220' : '#2563eb')
}

export function simpanTema(tema: Tema): void {
  tulisItem(KUNCI, tema)
  terapkanTema(tema)
}
