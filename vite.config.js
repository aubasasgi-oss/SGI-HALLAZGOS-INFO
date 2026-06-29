import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // API calls are now handled securely via Netlify Functions (netlify/functions/proxy.js)
    // Run local dev with `netlify dev` instead of `npm run dev` to test backend functions locally.
  }
})
