
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react()],

  build: {
    outDir: 'dist/client',
    emptyOutDir: true,
    manifest: true,
    ssrManifest: true,
    rollupOptions: {
      input: path.resolve(__dirname, 'index.html')
    }
  },

  ssr: {
    target: 'node',
    noExternal: ['react', 'react-dom']
  },

  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
})
