import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Pesan from '../components/Pesan'
import TextField from '../components/TextField'
import Tombol from '../components/Tombol'
import TombolTema from '../components/TombolTema'
import { ApiError, apiFetch } from '../lib/api'
import { halamanAwal, useAuth } from '../lib/authContext'

const skema = z
  .object({
    password_lama: z.string().min(1, 'Password lama wajib diisi'),
    password_baru: z.string().min(8, 'Password baru minimal 8 karakter'),
    ulangi: z.string().min(1, 'Ulangi password baru'),
  })
  .refine((nilai) => nilai.password_baru === nilai.ulangi, {
    message: 'Password tidak sama',
    path: ['ulangi'],
  })
type IsianGanti = z.infer<typeof skema>

export default function GantiPassword() {
  const { pengguna, tandaiPasswordSudahDiganti } = useAuth()
  const navigate = useNavigate()
  const [pesan, setPesan] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<IsianGanti>({ resolver: zodResolver(skema) })

  async function kirim(nilai: IsianGanti) {
    setPesan(null)
    try {
      await apiFetch('/auth/ganti-password', {
        method: 'PATCH',
        body: { password_lama: nilai.password_lama, password_baru: nilai.password_baru },
      })
      tandaiPasswordSudahDiganti()
      navigate(pengguna ? halamanAwal(pengguna.role) : '/', { replace: true })
    } catch (galat) {
      if (galat instanceof ApiError && galat.status === 422) {
        for (const [kolom, teks] of Object.entries(galat.fieldErrors)) {
          if (kolom === 'password_lama' || kolom === 'password_baru') setError(kolom, { message: teks })
        }
        return
      }
      setPesan(galat instanceof ApiError ? galat.message : 'Terjadi kesalahan. Coba lagi.')
    }
  }

  return (
    <main className="relative mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-4 py-8">
      <div className="absolute right-4 top-4"><TombolTema /></div>
      <div className="text-center">
        <h1 className="text-2xl font-bold">Ganti password</h1>
        {pengguna?.wajib_ganti_password && (
          <p className="mt-1 text-sm text-muted">Demi keamanan, ganti password awal Anda sebelum melanjutkan.</p>
        )}
      </div>
      <form onSubmit={(e) => void handleSubmit(kirim)(e)} noValidate className="space-y-4 rounded-xl border border-line bg-surface p-5">
        {pesan && <Pesan jenis="galat">{pesan}</Pesan>}
        <TextField label="Password lama" type="password" autoComplete="current-password" galat={errors.password_lama?.message} {...register('password_lama')} />
        <TextField label="Password baru" type="password" autoComplete="new-password" galat={errors.password_baru?.message} {...register('password_baru')} />
        <TextField label="Ulangi password baru" type="password" autoComplete="new-password" galat={errors.ulangi?.message} {...register('ulangi')} />
        <Tombol type="submit" memuat={isSubmitting} className="w-full">
          Simpan password
        </Tombol>
      </form>
    </main>
  )
}
