import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url))

/**
 * The dashboard is its own app, but it shares the ZapKart component library, photos and
 * sample products with the customer website in the folder above.
 */
export default defineConfig({
  root: path('.'),
  publicDir: path('../public'),
  cacheDir: path('../node_modules/.vite-admin'),
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@admin': path('./src'), '@': path('../src') } },
  server: { port: 5174, strictPort: true, fs: { allow: [path('..')] } },
  build: { outDir: path('../dist-admin'), emptyOutDir: true },
})
