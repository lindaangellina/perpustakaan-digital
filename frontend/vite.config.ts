import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// Catatan: jika project-mu memakai plugin react-swc, ganti baris import react di atas.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backend = env.BACKEND_URL || 'http://localhost:3000'
  const proxy = Object.fromEntries(
    [
      '/auth',
      '/buku',
      '/kategori',
      '/reservasi',
      '/admin',
      '/peminjaman',
      '/denda',
      '/notifikasi',
      '/push',
      '/ulasan',
      '/rekomendasi',
      '/pengingat',
      '/health',
      '/uploads',
    ].map((prefix) => [prefix, { target: backend, changeOrigin: true }]),
  )
  return {
  server: { proxy },
  preview: { proxy },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      // Service worker dibuat otomatis (generateSW). File aplikasi (js, css, html) disimpan otomatis.
      manifest: {
        name: 'Perpustakaan Digital',
        short_name: 'PerpusDigital',
        description: 'Cari buku, reservasi, dan pantau peminjaman di perpustakaan sekolah.',
        lang: 'id',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#2563eb',
        background_color: '#f8fafc',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Buka aplikasi di rute mana pun saat offline
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // HANYA katalog: GET /buku, GET /buku/:id, GET /kategori.
            // Reservasi, riwayat, denda, peminjaman, dan login TIDAK disimpan.
            urlPattern: ({ url, request }) =>
              request.mode !== 'navigate' && /^\/(buku|kategori)(\/\d+)?\/?$/.test(url.pathname),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'katalog-terakhir',
              networkTimeoutSeconds: 4,
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 7 },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            // Cover buku (diasumsikan disajikan backend di /uploads/...)
            urlPattern: ({ url, request }) =>
              request.destination === 'image' && url.pathname.startsWith('/uploads/'),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'cover-buku',
              expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 * 14 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
  }
})
