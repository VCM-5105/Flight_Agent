/* global process */
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const port = Number(env.VITE_PORT)

  if (!port) {
    throw new Error('Missing required VITE_PORT in frontend/.env')
  }

  return {
    plugins: [react()],
    server: {
      port,
      open: true,
    },
  }
})
