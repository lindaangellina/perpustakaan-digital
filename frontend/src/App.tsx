import { Navigate, Route, Routes } from 'react-router'
import ProtectedRoute from './components/ProtectedRoute'
import LayoutAdmin from './layouts/LayoutAdmin'
import LayoutPeran from './layouts/LayoutPeran'
import LayoutSiswa from './layouts/LayoutSiswa'
import { halamanAwal, useAuth } from './lib/authContext'
import Akun from './pages/Akun'
import Beranda from './pages/Beranda'
import DetailBuku from './pages/DetailBuku'
import GantiPassword from './pages/GantiPassword'
import HalamanJudul from './pages/HalamanJudul'
import Katalog from './pages/Katalog'
import Login from './pages/Login'
import Riwayat from './pages/Riwayat'
import TidakDitemukan from './pages/TidakDitemukan'

function RuteAwal() {
  const { pengguna } = useAuth()
  return <Navigate to={pengguna ? halamanAwal(pengguna.peran) : '/login'} replace />
}

const NANTI = 'Halaman ini dikerjakan di Minggu 3.'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RuteAwal />} />
      <Route path="/login" element={<Login />} />

      {/* Semua peran yang sudah login */}
      <Route element={<ProtectedRoute />}>
        <Route path="/ganti-password" element={<GantiPassword />} />
        <Route element={<LayoutPeran />}>
          <Route path="/akun" element={<Akun />} />
        </Route>
      </Route>

      {/* Siswa */}
      <Route element={<ProtectedRoute peran="SISWA" />}>
        <Route element={<LayoutSiswa />}>
          <Route path="/beranda" element={<Beranda />} />
          <Route path="/katalog" element={<Katalog />} />
          <Route path="/buku/:id" element={<DetailBuku />} />
          <Route path="/riwayat" element={<Riwayat />} />
          <Route path="/denda" element={<HalamanJudul judul="Denda" catatan={NANTI} />} />
          <Route path="/notifikasi" element={<HalamanJudul judul="Notifikasi" catatan={NANTI} />} />
        </Route>
      </Route>

      {/* Admin: judul saja dulu */}
      <Route element={<ProtectedRoute peran="ADMIN" />}>
        <Route element={<LayoutAdmin />}>
          <Route path="/admin" element={<HalamanJudul judul="Dashboard Admin" catatan={NANTI} />} />
          <Route path="/admin/buku" element={<HalamanJudul judul="Kelola Buku" catatan={NANTI} />} />
          <Route path="/admin/buku/baru" element={<HalamanJudul judul="Tambah Buku" catatan={NANTI} />} />
          <Route path="/admin/buku/:id" element={<HalamanJudul judul="Ubah Buku dan Eksemplar" catatan={NANTI} />} />
          <Route path="/admin/master" element={<HalamanJudul judul="Data Master" catatan={NANTI} />} />
          <Route path="/admin/peminjaman" element={<HalamanJudul judul="Peminjaman" catatan={NANTI} />} />
          <Route path="/admin/denda" element={<HalamanJudul judul="Denda" catatan={NANTI} />} />
          <Route path="/admin/pengguna" element={<HalamanJudul judul="Kelola Pengguna" catatan={NANTI} />} />
          <Route path="/admin/ulasan" element={<HalamanJudul judul="Moderasi Ulasan" catatan={NANTI} />} />
          <Route path="/admin/laporan" element={<HalamanJudul judul="Laporan" catatan={NANTI} />} />
        </Route>
      </Route>

      <Route path="*" element={<TidakDitemukan />} />
    </Routes>
  )
}
