// Halaman sementara: hanya judul. Diisi di minggu berikutnya.
export default function HalamanJudul({ judul, catatan }: { judul: string; catatan?: string }) {
  return (
    <section>
      <h1 className="text-2xl font-bold">{judul}</h1>
      {catatan && <p className="mt-2 text-sm text-muted">{catatan}</p>}
    </section>
  )
}
