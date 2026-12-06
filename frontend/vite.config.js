import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the React app runs on :5173 and forwards API + upload requests to the Node backend on :5000,
// so cookies (login sessions) work as same-origin.
const BACKEND = process.env.VITE_BACKEND_URL || 'http://localhost:5000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: BACKEND, changeOrigin: false },
      '/uploads': { target: BACKEND, changeOrigin: false },
    },
  },
});
