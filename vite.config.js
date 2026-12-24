import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Two real pages, so /customised/ works on any static host.
    rollupOptions: { input: ['index.html', 'customised/index.html'] },
  },
})
