import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import exampleSource from './vite-plugin-example-source';

export default defineConfig({
  base: './',
  plugins: [exampleSource(), react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: { port: 5173, host: 'localhost' },
});
