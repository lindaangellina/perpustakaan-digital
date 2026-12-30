import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import App from './App'
import AuthProvider from './lib/AuthProvider'
import { ApiError } from './lib/api'
import { ambilTema, terapkanTema } from './lib/tema'

terapkanTema(ambilTema())

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 'always': tetap mencoba mengambil data walau offline. Dengan begitu service worker
      // bisa menjawab dari "katalog terakhir". Tanpa ini TanStack Query menahan permintaan.
      networkMode: 'always',
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      // Kesalahan 4xx (data salah/tidak punya akses) tidak perlu diulang
      retry: (jumlah, galat) => {
        if (galat instanceof ApiError && galat.status >= 400 && galat.status < 500) return false
        return jumlah < 1
      },
    },
    mutations: { networkMode: 'always' },
  },
})

const akar = document.getElementById('root')
if (!akar) throw new Error('Elemen #root tidak ditemukan')

createRoot(akar).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
