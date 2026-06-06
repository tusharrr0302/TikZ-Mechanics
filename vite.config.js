import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/quicklatex': {
        target: 'https://quicklatex.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/quicklatex/, '/latex3.f'),
        secure: true,
      },
    },
  },
})
