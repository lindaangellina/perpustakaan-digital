export default function HalamanJudul({ judul, catatan }: { judul: string; catatan?: string }) {
  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.18em] text-primary">Area Admin</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight">{judul}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{catatan ?? 'Ruang kerja pengelolaan perpustakaan.'}</p>
      </div>
      <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-info-bg text-info-fg" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></svg>
          </div>
          <div>
            <h2 className="font-bold">Menunggu endpoint backend</h2>
            <p className="mt-1 text-sm leading-6 text-muted">Kerangka halaman sudah disiapkan. Fitur ini belum diaktifkan karena route API terkait belum tersedia pada backend yang diperiksa. Halaman tidak menampilkan data contoh seolah-olah berasal dari server.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
