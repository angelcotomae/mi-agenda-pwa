import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8'));

// La app se publica en https://<usuario>.github.io/mi-agenda-pwa/
const BASE = '/mi-agenda-pwa/';

export default defineConfig({
  base: BASE,
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      // Service Worker propio (src/sw.js): offline + compartir + actualización instantánea
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.js',
      injectRegister: false, // se registra en src/pwa.js (para mostrar el aviso de nueva versión)
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest,json}'],
      },
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifestFilename: 'manifest.json',
      manifest: {
        id: BASE,
        name: 'Mi agenda',
        short_name: 'Agenda',
        description: 'Agenda personal: calendario, pendientes y notas por voz.',
        lang: 'es',
        start_url: BASE,
        scope: BASE,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#fbf8ff',
        theme_color: '#4f46e5',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
        // Aparecer en el menú "Compartir" de Android
        share_target: {
          action: BASE + 'share-target',
          method: 'POST',
          enctype: 'multipart/form-data',
          params: {
            title: 'title',
            text: 'text',
            url: 'url',
            files: [{ name: 'images', accept: ['image/*', '.jpg', '.jpeg', '.png', '.webp', '.gif', '.heic'] }],
          },
        },
      },
    }),
  ],
});
