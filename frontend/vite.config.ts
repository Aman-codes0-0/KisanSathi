import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'icons/*.png'],
      manifest: {
        name: 'किसान साथी',
        short_name: 'KisanSaathi',
        description: 'सही भाव, सही मौसम, सही सलाह',
        theme_color: '#2E7D32',
        background_color: '#FFF8E7',
        display: 'standalone',
        orientation: 'portrait',
        lang: 'hi',
        start_url: '/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /\/api\/v1\/prices/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'prices-cache',
              expiration: { maxEntries: 50, maxAgeSeconds: 86400 }
            }
          },
          {
            urlPattern: /\/api\/v1\/weather/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'weather-cache',
              expiration: { maxEntries: 20, maxAgeSeconds: 10800 }
            }
          }
        ]
      }
    })
  ],
  server: { port: 5173, proxy: { '/api': 'http://localhost:8000' } }
})
