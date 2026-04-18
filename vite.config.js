import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'

export default defineConfig({
  plugins: [
    react(),
    visualizer({
      open: true, // Automatically opens the visualizer report in the browser when built
      filename: 'dist/stats.html',
      gzipSize: true,
      brotliSize: true,
    })
  ],
})
