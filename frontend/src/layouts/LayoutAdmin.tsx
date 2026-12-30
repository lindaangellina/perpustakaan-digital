import { NavLink, Outlet, useLocation } from 'react-router'
import OfflineBanner from '../components/OfflineBanner'
import Pesan from '../components/Pesan'
import { NAMA_APLIKASI } from '../lib/konfigurasi'

const MENU = [
  { ke: '/admin', label: 'Dashboard', akhir: true },
  { ke: '/admin/buku', label: 'Buku' },
  { ke: '/admin/master', label: 'Data Master' },
  { ke: '/admin/peminjaman', label: 'Peminjaman' },
  { ke: '/admin/denda', label: 'Denda' },
  { ke: '/admin/pengguna', label: 'Pengguna' },
  { ke: '/admin/ulasan', label: 'Ulasan' },
  { ke: '/admin/laporan', label: 'Laporan' },
  { ke: '/akun', label: 'Akun' },
]

export default function LayoutAdmin() {
  const lokasi = useLocation()
  const pesan = (lokasi.state as { pesan?: string } | null)?.pesan

  return (
    <div className="min-h-dvh">
      <header className="bg-primary pt-[env(safe-area-inset-top)] text-primary-fg">
        <div className="mx-auto max-w-6xl px-4 py-3 text-lg font-bold">{NAMA_APLIKASI} · Admin</div>
      </header>
      <nav aria-label="Menu Admin" className="border-b border-line bg-surface">
        <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2">
          {MENU.map((m) => (
            <li key={m.ke} className="shrink-0">
              <NavLink
                to={m.ke}
                end={m.akhir}
                className={({ isActive }) =>
                  `flex min-h-11 items-center px-3 text-sm font-medium ${isActive ? 'border-b-2 border-primary font-bold text-primary' : 'text-muted'}`
                }
              >
                {m.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <OfflineBanner />
      <main className="mx-auto max-w-6xl space-y-4 px-4 py-5">
        {pesan && <Pesan>{pesan}</Pesan>}
        <Outlet />
      </main>
    </div>
  )
}
