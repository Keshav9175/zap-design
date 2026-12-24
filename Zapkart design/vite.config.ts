import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Connect, type Plugin } from 'vite'

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url))

/** Every address under /admin opens the dashboard page. On Vercel, vercel.json does the same. */
const openAdmin: Connect.NextHandleFunction = (req, _res, next) => {
  if (/^\/admin(\/[^.]*)?(\?.*)?$/.test(req.url ?? '')) req.url = '/admin/index.html'
  next()
}
const adminPages: Plugin = {
  name: 'admin-pages',
  configureServer: (server) => { server.middlewares.use(openAdmin) },
  configurePreviewServer: (server) => { server.middlewares.use(openAdmin) },
}

// Two pages in one site: the storefront at / and the admin dashboard at /admin.
// They stay separate pages so the styles of one never reach the other.
export default defineConfig({
  plugins: [react(), tailwindcss(), adminPages],
  resolve: { alias: { '@admin': path('./src/admin'), '@': path('./src') } },
  build: { rollupOptions: { input: { main: path('./index.html'), admin: path('./admin/index.html') } } },
})
