import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages project-сайт: https://vasia123.github.io/ShrekShort/
// base должен совпадать с именем репозитория.
export default defineConfig({
  base: '/ShrekShort/',
  plugins: [react()],
})
