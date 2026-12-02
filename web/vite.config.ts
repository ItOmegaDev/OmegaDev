import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    fs: { allow: ['..', '../..'] },
    proxy: {
      '/api': 'http://127.0.0.1:3000',
    },
  },
  build: {
    target: 'es2022',
    cssMinify: true,
    // Fonts must stay as files: the edge CSP allows `font-src 'self'` only,
    // so Vite must never inline a subset as a data: URI.
    assetsInlineLimit: 0,
  },
});
