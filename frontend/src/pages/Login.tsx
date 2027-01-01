import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Pesan from '../components/Pesan'
import TextField from '../components/TextField'
import Tombol from '../components/Tombol'
import TombolTema from '../components/TombolTema'
import { ApiError } from '../lib/api'
import { halamanAwal, useAuth } from '../lib/authContext'
import { NAMA_APLIKASI } from '../lib/konfigurasi'

const skema = z.object({
  nomor_induk: z.string().trim().min(1, 'NIS/NIP wajib diisi'),
  password: z.string().min(1, 'Password wajib diisi'),
})
type IsianLogin = z.infer<typeof skema>

export default function Login() {
  const { pengguna, masuk } = useAuth()
  const navigate = useNavigate()
  const [pesan, setPesan] = useState<string | null>(null)
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<IsianLogin>({ resolver: zodResolver(skema) })

  if (pengguna) return <Navigate to={pengguna.wajib_ganti_password ? '/ganti-password' : halamanAwal(pengguna.role)} replace />

  async function kirim(nilai: IsianLogin) {
    setPesan(null)
    try {
      const baru = await masuk(nilai.nomor_induk, nilai.password)
      navigate(baru.wajib_ganti_password ? '/ganti-password' : halamanAwal(baru.role), { replace: true })
    } catch (galat) {
      if (galat instanceof ApiError) {
        if (galat.status === 422) {
          for (const [kolom, teks] of Object.entries(galat.fieldErrors)) {
            if (kolom === 'nomor_induk' || kolom === 'password') setError(kolom, { message: teks })
          }
          return
        }
        if (galat.status === 0 || galat.status === 429 || galat.status >= 500) { setPesan(galat.message); return }
      }
      setPesan('NIS/NIP atau password tidak sesuai.')
    }
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-page px-4 py-10">
      <div aria-hidden="true" className="pointer-events-none absolute -left-28 -top-28 size-80 rounded-full bg-primary/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-36 -right-20 size-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute right-4 top-4 z-10"><TombolTema /></div>
      <div className="relative z-10 w-full max-w-md">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-primary text-primary-fg shadow-lg shadow-primary/20">
            <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 016.5 3H20v16H6.5A2.5 2.5 0 014 16.5z"/><path d="M4 16.5A2.5 2.5 0 016.5 14H20M8 7h8M8 10h6"/></svg>
          </div>
          <p className="mb-1 text-sm font-bold uppercase tracking-[.2em] text-primary">Perpustakaan sekolah</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-fg">{NAMA_APLIKASI}</h1>
          <p className="mt-2 text-sm text-muted">Temukan bacaan, reservasi buku, dan kelola riwayatmu.</p>
        </div>
        <form onSubmit={(e) => void handleSubmit(kirim)(e)} noValidate className="space-y-5 rounded-3xl border border-line bg-surface p-6 shadow-xl shadow-slate-900/5 sm:p-8">
          <div>
            <h2 className="text-xl font-bold text-fg">Selamat datang</h2>
            <p className="mt-1 text-sm text-muted">Masuk menggunakan NIS untuk Siswa atau NIP untuk Admin.</p>
          </div>
          {pesan && <Pesan jenis="galat">{pesan}</Pesan>}
          <TextField label="NIS / NIP" placeholder="Masukkan nomor induk" autoComplete="username" inputMode="text" galat={errors.nomor_induk?.message} {...register('nomor_induk')} />
          <TextField label="Password" placeholder="Masukkan password" type="password" autoComplete="current-password" galat={errors.password?.message} {...register('password')} />
          <Tombol type="submit" memuat={isSubmitting} className="w-full rounded-xl py-1 text-base">Masuk ke akun</Tombol>
          <p className="text-center text-xs leading-5 text-muted">Lupa password? Hubungi Admin perpustakaan sekolah.</p>
        </form>
        <p className="mt-6 text-center text-xs text-muted">© {new Date().getFullYear()} {NAMA_APLIKASI}</p>
      </div>
    </main>
  )
}
