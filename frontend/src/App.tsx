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
import Katalog from './pages/Katalog'
import Login from './pages/Login'
import Riwayat from './pages/Riwayat'
import ReservasiAdmin from './pages/ReservasiAdmin'
import TidakDitemukan from './pages/TidakDitemukan'
import { BukuAdmin, DashboardAdmin, DendaAdmin, DendaSiswa, FormBukuAdmin, LaporanAdmin, MasterAdmin, NotifikasiSiswa, PengembalianAdmin, PenggunaAdmin, UlasanAdmin } from './pages/Workspace'

function RuteAwal() {
  const { pengguna } = useAuth()
  return <Navigate to={pengguna ? halamanAwal(pengguna.role) : '/login'} replace />
}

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
          <Route path="/denda" element={<DendaSiswa />} />
          <Route path="/notifikasi" element={<NotifikasiSiswa />} />
        </Route>
      </Route>

      {/* Admin: judul saja dulu */}
      <Route element={<ProtectedRoute peran="ADMIN" />}>
        <Route element={<LayoutAdmin />}>
          <Route path="/admin" element={<DashboardAdmin />} />
          <Route path="/admin/buku" element={<BukuAdmin />} />
          <Route path="/admin/buku/baru" element={<FormBukuAdmin />} />
          <Route path="/admin/buku/:id" element={<FormBukuAdmin />} />
          <Route path="/admin/master" element={<MasterAdmin />} />
          <Route path="/admin/peminjaman" element={<ReservasiAdmin />} />
          <Route path="/admin/pengembalian" element={<PengembalianAdmin />} />
          <Route path="/admin/denda" element={<DendaAdmin />} />
          <Route path="/admin/pengguna" element={<PenggunaAdmin />} />
          <Route path="/admin/ulasan" element={<UlasanAdmin />} />
          <Route path="/admin/laporan" element={<LaporanAdmin />} />
        </Route>
      </Route>

      <Route path="*" element={<TidakDitemukan />} />
    </Routes>
  )
}
