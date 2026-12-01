import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
    // One copy of React, so a re-optimised dependency can never pull in a second one.
    dedupe: ['react', 'react-dom', 'react-router', 'react-router-dom'],
  },
  // Pre-bundle dependencies that are only imported by lazy routes. Otherwise Vite discovers them mid-session,
  // re-optimises, and an open tab ends up with mixed React copies ("Cannot read properties of null (reading 'useContext')").
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'react-router-dom',
      '@base-ui/react/alert-dialog',
      '@base-ui/react/dialog',
      '@base-ui/react/popover',
      '@base-ui/react/select',
      '@base-ui/react/menu',
      'recharts',
      'cmdk',
      'libphonenumber-js/min',
      'react-hook-form',
      '@hookform/resolvers/zod',
      'zod',
      '@tanstack/react-query',
      '@tanstack/react-table',
    ],
  },
})
