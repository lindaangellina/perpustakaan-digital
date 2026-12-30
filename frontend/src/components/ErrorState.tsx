import Tombol from './Tombol'

interface Props {
  pesan: string
  onCoba?: () => void
}

export default function ErrorState({ pesan, onCoba }: Props) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-lg bg-bad-bg px-4 py-10 text-center text-bad-fg">
      <p className="text-base font-semibold">Gagal memuat data</p>
      <p className="text-sm">{pesan}</p>
      {onCoba && (
        <Tombol varian="sekunder" onClick={onCoba}>
          Coba lagi
        </Tombol>
      )}
    </div>
  )
}
