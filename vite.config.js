import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    // The service worker caches generated files under /assets/.
    assetsDir: 'assets',
    sourcemap: false
  }
})
