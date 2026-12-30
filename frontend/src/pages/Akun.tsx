import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Tombol from '../components/Tombol'
import { useAuth } from '../lib/authContext'
import { ambilTema, simpanTema, type Tema } from '../lib/tema'

export default function Akun() {
  const { pengguna, keluar } = useAuth()
  const navigate = useNavigate()
  const [tema, setTema] = useState<Tema>(ambilTema)

  function gantiTema() {
    const baru: Tema = tema === 'gelap' ? 'terang' : 'gelap'
    simpanTema(baru)
    setTema(baru)
  }

  function keluarSekarang() {
    keluar()
    navigate('/login', { replace: true })
  }

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Akun</h1>
      <div className="rounded-lg border border-line bg-surface p-4">
        <p className="font-semibold">{pengguna?.nama}</p>
        <p className="text-sm text-muted">{pengguna?.peran === 'ADMIN' ? 'Admin' : 'Siswa'}</p>
      </div>
      <div className="flex flex-col gap-3">
        <Tombol varian="sekunder" onClick={gantiTema} aria-pressed={tema === 'gelap'}>
          Mode gelap: {tema === 'gelap' ? 'aktif' : 'mati'}
        </Tombol>
        <Link to="/ganti-password" className="flex min-h-11 items-center justify-center rounded-lg border border-line bg-surface text-sm font-semibold">
          Ganti password
        </Link>
        <Tombol varian="bahaya" onClick={keluarSekarang}>
          Keluar
        </Tombol>
      </div>
    </section>
  )
}
