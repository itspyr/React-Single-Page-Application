/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // settings for `npm test` (Vitest)
  test: {
    environment: 'jsdom',                  // fake browser, so components can render without opening Chrome
    setupFiles: './src/test/setup.ts',     // runs before every test file
  },
})
