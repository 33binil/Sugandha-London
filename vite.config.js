import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Every page is a real file, so the site works on any static host.
    rollupOptions: { input: ['index.html', 'customised/index.html', 'about/index.html', 'products/index.html', 'contact/index.html'] },
  },
})
