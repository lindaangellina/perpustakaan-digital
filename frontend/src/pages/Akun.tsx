import { Link, useNavigate } from 'react-router'
import Tombol from '../components/Tombol'
import TombolTema from '../components/TombolTema'
import { useAuth } from '../lib/authContext'

export default function Akun() {
  const { pengguna, keluar } = useAuth()
  const navigate = useNavigate()
  function keluarSekarang() {
    keluar()
    navigate('/login', { replace: true })
  }
  return (
    <section className="mx-auto max-w-2xl space-y-5">
      <div><p className="text-sm font-semibold text-primary">PENGATURAN</p><h1 className="mt-1 text-2xl font-extrabold">Akun saya</h1></div>
      <div className="rounded-2xl border border-line bg-surface p-5">
        <div className="flex items-center gap-4">
          <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary" aria-hidden="true">{pengguna?.nama?.charAt(0).toUpperCase() ?? '?'}</div>
          <div><p className="font-bold">{pengguna?.nama}</p><p className="text-sm text-muted">{pengguna?.role === 'ADMIN' ? 'Admin perpustakaan' : 'Siswa'}{pengguna?.kelas ? ` · ${pengguna.kelas}` : ''}</p><p className="text-xs text-muted">{pengguna?.nomor_induk}</p></div>
        </div>
      </div>
      <div className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="mb-3 font-bold">Tampilan</h2><TombolTema />
      </div>
      <div className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="mb-3 font-bold">Keamanan akun</h2>
        <Link to="/ganti-password" className="flex min-h-11 items-center justify-between rounded-xl border border-line px-4 text-sm font-semibold hover:border-primary">Ganti password <span aria-hidden="true">→</span></Link>
      </div>
      <Tombol varian="bahaya" onClick={keluarSekarang} className="w-full sm:w-auto">Keluar dari akun</Tombol>
    </section>
  )
}
