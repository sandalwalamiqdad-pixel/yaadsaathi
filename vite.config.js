import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    // A pretend browser, so tests can use pages and localStorage.
    environment: 'jsdom',
    // Empty keys, so tests never reach the real database.
    env: { VITE_SUPABASE_URL: '', VITE_SUPABASE_KEY: '' },
  },
})
