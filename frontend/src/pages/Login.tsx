
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Pesan from '../components/Pesan'
import TextField from '../components/TextField'
import Tombol from '../components/Tombol'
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
  const [passwordTerlihat, setPasswordTerlihat] = useState(false)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<IsianLogin>({
    resolver: zodResolver(skema),
  })

  if (pengguna) {
    return (
      <Navigate
        to={pengguna.wajib_ganti_password
          ? '/ganti-password'
          : halamanAwal(pengguna.peran)}
        replace
      />
    )
  }

  async function kirim(nilai: IsianLogin) {
    setPesan(null)

    try {
      const baru = await masuk(nilai.nomor_induk, nilai.password)

      navigate(
        baru.wajib_ganti_password
          ? '/ganti-password'
          : halamanAwal(baru.peran),
        { replace: true }
      )
    } catch (galat) {
      if (galat instanceof ApiError) {
        if (galat.status === 422) {
          for (const [kolom, teks] of Object.entries(galat.fieldErrors)) {
            if (kolom === 'nomor_induk' || kolom === 'password') {
              setError(kolom, { message: teks })
            }
          }
          return
        }

        if (
          galat.status === 0 ||
          galat.status === 429 ||
          galat.status >= 500
        ) {
          setPesan(galat.message)
          return
        }
      }

      setPesan('NIS/NIP atau password tidak sesuai.')
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-4 py-8">

      <div className="text-center">
        <h1 className="text-2xl font-bold">
          {NAMA_APLIKASI}
        </h1>
        <p className="mt-1 text-sm text-muted">
          Masuk dengan NIS atau NIP
        </p>
      </div>

      <form
        onSubmit={(e) => void handleSubmit(kirim)(e)}
        noValidate
        className="space-y-4 rounded-xl border border-line bg-surface p-5"
      >
        {pesan && (
          <Pesan jenis="galat">{pesan}</Pesan>
        )}

        <TextField
          label="NIS/NIP"
          autoComplete="username"
          inputMode="text"
          galat={errors.nomor_induk?.message}
          {...register('nomor_induk')}
        />

        {/* INPUT PASSWORD */}
        <div className="relative">
          <TextField
            label="Password"
            type={passwordTerlihat ? 'text' : 'password'}
            autoComplete="current-password"
            galat={errors.password?.message}
            className="pr-12"
            {...register('password')}
          />

          {/* TOMBOL LIHAT PASSWORD */}
          <button
            type="button"
            onClick={() =>
              setPasswordTerlihat((terlihat) => !terlihat)
            }
            aria-label={
              passwordTerlihat
                ? 'Sembunyikan password'
                : 'Tampilkan password'
            }
            aria-pressed={passwordTerlihat}
            className="absolute right-2 top-7 z-10 flex size-9 items-center justify-center rounded-lg text-muted transition hover:bg-page hover:text-fg focus-visible:outline-2 focus-visible:outline-primary"
          >
            {passwordTerlihat ? (
              /* ICON MATA DICORET */
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-5"
                aria-hidden="true"
              >
                <path d="M3 3l18 18" />
                <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.2 9.5 7-.4 1.1-1.2 2.2-2.2 3.2" />
                <path d="M6.2 6.2C3.9 7.6 2.7 9.8 2.5 12c1 2.8 4.5 7 9.5 7 1.2 0 2.3-.2 3.3-.7" />
              </svg>
            ) : (
              /* ICON MATA TERBUKA */
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-5"
                aria-hidden="true"
              >
                <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>

        <Tombol
          type="submit"
          memuat={isSubmitting}
          className="w-full"
        >
          Masuk
        </Tombol>

        <p className="text-center text-xs text-muted">
          Lupa password? Hubungi Admin perpustakaan.
        </p>
      </form>
    </main>
  )
}
