import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vitejs.dev/config/
export default defineConfig({
  base: '/',
  plugins: [
    react(),
    tailwindcss(),
    // App instalável no celular. O service worker só guarda o "casco" do app (HTML/JS/CSS):
    // chamadas à API nunca passam por cache, então agenda e login sempre refletem o servidor.
    // Fica desligado em `vite dev`, onde roda o modo mock.
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png'],
      manifest: {
        id: '/',
        name: 'Meu Barbeiro',
        short_name: 'Meu Barbeiro',
        description: 'Agendamento online e gestão para barbearias.',
        lang: 'pt-BR',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#15140f',
        theme_color: '#15140f',
        categories: ['business', 'lifestyle'],
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          { name: 'Hoje', short_name: 'Hoje', url: '/barbeiro/hoje', icons: [{ src: 'icon-192.png', sizes: '192x192' }] },
          { name: 'Agenda', short_name: 'Agenda', url: '/barbeiro/agenda', icons: [{ src: 'icon-192.png', sizes: '192x192' }] },
          { name: 'Agendar', short_name: 'Agendar', url: '/cliente/agendar', icons: [{ src: 'icon-192.png', sizes: '192x192' }] },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/auth\//, /^\/dev\//],
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: /\.woff2$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'web-fonts',
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react-vendor', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/, priority: 30 },
            { name: 'ui-vendor', test: /node_modules[\\/](@radix-ui|@juninmd\/sonido|lucide-react|sonner)[\\/]/, priority: 20 },
            { name: 'data-vendor', test: /node_modules[\\/](@tanstack|axios|zod|date-fns|react-hook-form|@hookform)[\\/]/, priority: 10 },
          ],
        },
      },
    },
  },
})
