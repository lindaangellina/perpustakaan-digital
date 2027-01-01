import { Link, useParams } from 'react-router'
import { useBuatReservasi, useDetailBuku, useUlasanBuku } from '../api/queries'
import ErrorState from '../components/ErrorState'
import Pesan from '../components/Pesan'
import Skeleton from '../components/Skeleton'
import StatusBadge from '../components/StatusBadge'
import Tombol from '../components/Tombol'
import { ApiError, urlCover } from '../lib/api'
import { formatTanggal } from '../lib/format'

export default function DetailBuku() {
  const { id } = useParams()
  const idBuku = Number(id)
  const { data, isPending, isError, error, refetch } = useDetailBuku(idBuku)
  const reservasi = useBuatReservasi()
  const ulasanQuery = useUlasanBuku(idBuku)

  if (!Number.isInteger(idBuku) || idBuku <= 0) {
    return <ErrorState pesan="Alamat buku tidak valid." />
  }
  if (isPending) {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Memuat detail buku">
        <Skeleton className="h-64" />
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-24" />
      </div>
    )
  }
  if (isError) {
    return <ErrorState pesan={error instanceof ApiError ? error.message : 'Detail buku gagal dimuat.'} onCoba={() => void refetch()} />
  }

  const cover = urlCover(data.cover)
  const habis = data.tersedia <= 0
  const pesanReservasi = reservasi.error instanceof ApiError ? reservasi.error.message : 'Reservasi gagal. Coba lagi.'

  return (
    <article className="space-y-5">
      <Link to="/katalog" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">
        ← Kembali ke katalog
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="aspect-[3/4] w-40 shrink-0 overflow-hidden rounded-lg bg-line">
          {cover ? (
            <img src={cover} alt={`Cover buku ${data.judul}`} className="size-full object-cover" />
          ) : (
            <div aria-hidden="true" className="flex size-full items-center justify-center text-5xl font-bold text-muted">
              {data.judul.charAt(0)}
            </div>
          )}
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">{data.judul}</h1>
          <p className="text-muted">{data.penulis.map((p) => p.nama).join(', ')}</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
            <dt className="text-muted">Kategori</dt>
            <dd>{data.kategori.nama}</dd>
            <dt className="text-muted">Penerbit</dt>
            <dd>{data.penerbit?.nama ?? '-'}</dd>
            <dt className="text-muted">ISBN</dt>
            <dd>{data.isbn ?? '-'}</dd>
            <dt className="text-muted">Rak</dt>
            <dd>{data.rak.length ? data.rak.join(', ') : '-'}</dd>
            <dt className="text-muted">Rating</dt>
            <dd className="flex items-center gap-2">{data.rating_rata !== null ? <><span className="tracking-wide text-amber-500" aria-label={`${data.rating_rata.toFixed(1)} dari 5 bintang`}>{'★'.repeat(Math.round(data.rating_rata))}{'☆'.repeat(5 - Math.round(data.rating_rata))}</span><span>{data.rating_rata.toFixed(1)} / 5</span></> : 'Belum ada rating'}</dd>
          </dl>
          <div>
            {habis ? (
              <StatusBadge label="Semua eksemplar sedang dipinjam" warna="bad" />
            ) : (
              <StatusBadge label={`Tersedia ${data.tersedia} dari ${data.total_eksemplar} eksemplar`} warna="ok" />
            )}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {reservasi.isSuccess && (
          <Pesan jenis="sukses">
            {reservasi.data.status === 'SIAP_DIAMBIL'
              ? 'Reservasi berhasil. Buku siap diambil di perpustakaan sebelum batas ambil. '
              : `Reservasi berhasil. Anda di urutan ke-${reservasi.data.posisi_antrean ?? 1}. Kami akan memberi tahu saat buku siap diambil. `}
            <Link to="/riwayat" className="font-semibold underline">
              Lihat riwayat
            </Link>
          </Pesan>
        )}
        {reservasi.isError && <Pesan jenis="galat">{pesanReservasi}</Pesan>}
        <Tombol onClick={() => reservasi.mutate(data.id)} memuat={reservasi.isPending} className="w-full sm:w-auto">
          {habis ? 'Reservasi (Menunggu)' : 'Reservasi'}
        </Tombol>
        {habis && <p className="text-sm text-muted">Anda akan masuk urutan Menunggu dan diberi tahu saat buku tersedia.</p>}
      </div>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Sinopsis</h2>
        <p className="text-sm">{data.sinopsis ?? 'Belum ada sinopsis.'}</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Ulasan</h2>
        {(ulasanQuery.data?.data.length ?? 0) === 0 ? (
          <p className="text-sm text-muted">Belum ada ulasan.</p>
        ) : (
          <ul className="space-y-3">
            {(ulasanQuery.data?.data ?? []).map((u) => (
              <li key={u.id} className="rounded-lg border border-line bg-surface p-3 text-sm">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <p className="font-semibold">{u.pengguna.nama}</p>
                  <span className="tracking-wide text-amber-500" aria-label={`${u.rating} dari 5 bintang`}>{'★'.repeat(u.rating)}{'☆'.repeat(5 - u.rating)}</span>
                  <span className="text-xs text-muted">{u.rating}/5</span>
                </div>
                {u.komentar && <p className="mt-1">{u.komentar}</p>}
                <p className="mt-1 text-xs text-muted">{formatTanggal(u.dibuat_pada)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  )
}
