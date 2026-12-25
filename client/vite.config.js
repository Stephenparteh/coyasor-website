import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// In development the API runs separately (npm run dev starts both); Vite forwards these paths to it.
const api = process.env.VITE_API_PROXY || 'http://localhost:3001'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
  server: {
    proxy: {
      '/api': api,
      '/uploads': api,
    },
  },
})
