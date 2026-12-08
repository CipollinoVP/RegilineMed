import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  // В браузерный код попадают только переменные с этими префиксами:
  // VITE_* и GOOGLE_* (ключ карты GOOGLE_API_KEY). Остальное из .env остаётся на сборке.
  envPrefix: ['VITE_', 'GOOGLE_'],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
    },
  },
})