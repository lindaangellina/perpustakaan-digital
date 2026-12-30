import Tombol from './Tombol'

interface Props {
  halaman: number
  totalHalaman: number
  onUbah: (halaman: number) => void
}

export default function Pagination({ halaman, totalHalaman, onUbah }: Props) {
  if (totalHalaman <= 1) return null
  return (
    <nav aria-label="Halaman" className="flex items-center justify-between gap-3">
      <Tombol varian="sekunder" disabled={halaman <= 1} onClick={() => onUbah(halaman - 1)}>
        Sebelumnya
      </Tombol>
      <span className="text-sm text-muted">
        Halaman {halaman} dari {totalHalaman}
      </span>
      <Tombol varian="sekunder" disabled={halaman >= totalHalaman} onClick={() => onUbah(halaman + 1)}>
        Berikutnya
      </Tombol>
    </nav>
  )
}
