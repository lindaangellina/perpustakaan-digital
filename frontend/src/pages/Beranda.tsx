import { Link } from 'react-router'
import { useAuth } from '../lib/authContext'

export default function Beranda() {
  const { pengguna } = useAuth()
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Beranda</h1>
      <p>Halo, {pengguna?.nama}.</p>
      <div className="grid grid-cols-2 gap-3">
        <Link to="/katalog" className="rounded-lg border border-line bg-surface p-4 text-center font-semibold">
          Cari buku
        </Link>
        <Link to="/riwayat" className="rounded-lg border border-line bg-surface p-4 text-center font-semibold">
          Riwayat saya
        </Link>
      </div>
    </section>
  )
}
