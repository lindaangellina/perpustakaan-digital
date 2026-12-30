import { Link } from 'react-router'
import EmptyState from '../components/EmptyState'

export default function TidakDitemukan() {
  return (
    <main className="mx-auto max-w-md p-6">
      <EmptyState
        judul="Halaman tidak ditemukan"
        deskripsi="Alamat yang Anda buka tidak ada."
        aksi={
          <Link to="/" className="font-semibold text-primary underline">
            Kembali ke awal
          </Link>
        }
      />
    </main>
  )
}
