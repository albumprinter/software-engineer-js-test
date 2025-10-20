import {defineConfig, type UserConfig} from 'vite'
import {resolve} from 'path'

export default defineConfig({
  plugins: [require('@vitejs/plugin-react')],
  server: {
    port: 3000,
    open: true
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './app')
    }
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './tests/setup.js',
  }
} as UserConfig)
