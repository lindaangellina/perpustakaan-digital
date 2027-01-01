import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../lib/authContext'
import OfflineBanner from '../components/OfflineBanner'
import Pesan from '../components/Pesan'
import TombolTema from '../components/TombolTema'
import { NAMA_APLIKASI } from '../lib/konfigurasi'

const MENU = [
  { ke: '/beranda', label: 'Beranda', ikon: '⌂' },
  { ke: '/katalog', label: 'Katalog', ikon: '⌕' },
  { ke: '/riwayat', label: 'Riwayat', ikon: '▤' },
  { ke: '/denda', label: 'Denda', ikon: '◉' },
  { ke: '/notifikasi', label: 'Notifikasi', ikon: '♧' },
]
const JUDUL: Record<string, string> = {
  '/beranda': 'Beranda Siswa', '/katalog': 'Katalog Buku', '/riwayat': 'Riwayat',
  '/denda': 'Rincian Denda', '/notifikasi': 'Notifikasi', '/akun': 'Akun',
}

export default function LayoutSiswa() {
  const lokasi = useLocation()
  const { pengguna, keluar } = useAuth()
  const navigate = useNavigate()
  function keluarSekarang() {
    keluar()
    navigate('/login', { replace: true })
  }
  const pesan = (lokasi.state as { pesan?: string } | null)?.pesan
  const judul = JUDUL[lokasi.pathname] ?? (lokasi.pathname.startsWith('/buku/') ? 'Detail Buku' : 'Perpustakaan')
  const inisial = (pengguna?.nama ?? 'S').trim().charAt(0).toUpperCase()

  return (
    <div className="min-h-dvh bg-page text-fg md:flex">
      <aside className="hidden w-56 shrink-0 flex-col border-r border-line bg-surface px-4 py-6 md:flex">
        <div className="mb-9 flex items-center gap-2 px-1 text-lg font-extrabold tracking-tight">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-fg">B</span>{NAMA_APLIKASI}
        </div>
        <p className="mb-3 px-2 text-[10px] font-extrabold tracking-[.16em] text-muted">MENU SISWA</p>
        <nav aria-label="Menu Siswa" className="grid gap-1">
          {MENU.map((m) => <NavLink key={m.ke} to={m.ke} className={({ isActive }) => `flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition ${isActive ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300' : 'text-muted hover:bg-page hover:text-fg'}`}><span className="w-4 text-center text-base" aria-hidden="true">{m.ikon}</span>{m.label}</NavLink>)}
        </nav>
        <div className="mt-auto border-t border-line pt-4">
          <Link to="/akun" className="flex items-center gap-2 rounded-lg outline-offset-2 hover:bg-page">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-100 text-sm font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-200">{inisial}</span>
            <div className="min-w-0"><p className="truncate text-xs font-bold">{pengguna?.nama}</p><p className="truncate text-[11px] text-muted">{pengguna?.kelas ?? 'Siswa'}</p></div>
          </Link>
          <div className="mt-3"><TombolTema /></div>
          <button type="button" onClick={keluarSekarang} className="mt-3 flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"><svg className="size-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></svg>Keluar akun</button>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex h-[62px] items-center justify-between border-b border-line bg-surface px-4 sm:px-7">
          <div className="min-w-0"><p className="text-xs text-muted md:block hidden">Perpustakaan <span className="mx-2">/</span><span className="font-semibold text-fg">{judul}</span></p><p className="text-base font-extrabold md:hidden">{NAMA_APLIKASI}</p></div>
          <div className="flex items-center gap-3"><span className="md:hidden"><TombolTema /></span><span className="hidden rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 sm:inline">● Online</span><NavLink to="/notifikasi" aria-label="Notifikasi" title="Notifikasi" className="grid size-9 place-items-center rounded-lg text-muted hover:bg-page hover:text-primary"><svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg></NavLink><span className="grid size-8 place-items-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-200">{inisial}</span></div>
        </header>
        <OfflineBanner />
        <main className="mx-auto max-w-6xl space-y-4 px-4 py-5 sm:px-7 sm:py-6">
          {pesan && <Pesan>{pesan}</Pesan>}
          <Outlet />
        </main>
        <nav aria-label="Navigasi bawah" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-surface/95 px-1 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur md:hidden">
          {MENU.map((m) => <NavLink key={m.ke} to={m.ke} className={({ isActive }) => `flex min-h-12 flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${isActive ? 'text-primary' : 'text-muted'}`}><span className="text-base" aria-hidden="true">{m.ikon}</span>{m.label}</NavLink>)}
        </nav>
      </div>
    </div>
  )
}
