import { NavLink, Outlet, useLocation } from 'react-router'
import OfflineBanner from '../components/OfflineBanner'
import Pesan from '../components/Pesan'
import { NAMA_APLIKASI } from '../lib/konfigurasi'

const MENU = [
  { ke: '/beranda', label: 'Beranda' },
  { ke: '/katalog', label: 'Katalog' },
  { ke: '/riwayat', label: 'Riwayat' },
  { ke: '/notifikasi', label: 'Notifikasi' },
  { ke: '/akun', label: 'Akun' },
]

export default function LayoutSiswa() {
  const lokasi = useLocation()
  const pesan = (lokasi.state as { pesan?: string } | null)?.pesan

  return (
    <div className="min-h-dvh pb-24">
      <header className="bg-primary pt-[env(safe-area-inset-top)] text-primary-fg">
        <div className="mx-auto max-w-5xl px-4 py-3 text-lg font-bold">{NAMA_APLIKASI}</div>
      </header>
      <OfflineBanner />
      <main className="mx-auto max-w-5xl space-y-4 px-4 py-5">
        {pesan && <Pesan>{pesan}</Pesan>}
        <Outlet />
      </main>
      <nav
        aria-label="Menu utama"
        className="fixed inset-x-0 bottom-0 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="mx-auto flex max-w-5xl">
          {MENU.map((m) => (
            <li key={m.ke} className="flex-1">
              <NavLink
                to={m.ke}
                className={({ isActive }) =>
                  `flex min-h-14 items-center justify-center px-1 text-xs font-medium ${isActive ? 'font-bold text-primary' : 'text-muted'}`
                }
              >
                {m.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
