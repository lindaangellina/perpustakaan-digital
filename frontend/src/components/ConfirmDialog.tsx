import { useEffect, useRef } from 'react'
import Tombol from './Tombol'

interface Props {
  buka: boolean
  judul: string
  pesan: string
  teksYa: string
  memuat?: boolean
  onYa: () => void
  onTutup: () => void
}

// Memakai elemen <dialog> bawaan browser: fokus terkunci dan tombol Esc berfungsi otomatis.
export default function ConfirmDialog({ buka, judul, pesan, teksYa, memuat = false, onYa, onTutup }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (buka && !dialog.open) dialog.showModal()
    if (!buka && dialog.open) dialog.close()
  }, [buka])

  return (
    <dialog
      ref={ref}
      onClose={onTutup}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-line bg-surface p-5 text-fg backdrop:bg-black/50"
    >
      <h2 className="text-lg font-semibold">{judul}</h2>
      <p className="mt-2 text-sm text-muted">{pesan}</p>
      <div className="mt-5 flex justify-end gap-2">
        <Tombol varian="sekunder" onClick={onTutup} disabled={memuat}>
          Kembali
        </Tombol>
        <Tombol varian="bahaya" onClick={onYa} memuat={memuat}>
          {teksYa}
        </Tombol>
      </div>
    </dialog>
  )
}
