import { useAuth } from '../lib/authContext'
import LayoutAdmin from './LayoutAdmin'
import LayoutSiswa from './LayoutSiswa'

// Untuk halaman yang dipakai semua peran (misalnya Akun): pilih layout sesuai peran.
export default function LayoutPeran() {
  const { pengguna } = useAuth()
  return pengguna?.peran === 'ADMIN' ? <LayoutAdmin /> : <LayoutSiswa />
}
