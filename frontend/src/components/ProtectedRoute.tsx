import { Navigate, Outlet, useLocation } from 'react-router'
import { halamanAwal, useAuth } from '../lib/authContext'
import type { Peran } from '../types'

// Penjaga rute: untuk pengalaman pengguna saja. Hak akses sebenarnya tetap diperiksa server.
export default function ProtectedRoute({ peran }: { peran?: Peran }) {
  const { pengguna } = useAuth()
  const lokasi = useLocation()

  if (!pengguna) {
    return <Navigate to="/login" replace />
  }
  if (pengguna.wajib_ganti_password && lokasi.pathname !== '/ganti-password') {
    return <Navigate to="/ganti-password" replace />
  }
  if (peran && pengguna.peran !== peran) {
    return <Navigate to={halamanAwal(pengguna.peran)} replace state={{ pesan: 'Halaman ini tidak tersedia untuk akun Anda.' }} />
  }
  return <Outlet />
}
