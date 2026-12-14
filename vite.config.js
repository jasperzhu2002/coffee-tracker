import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // Local API server (server/index.js). On Vercel, /api is served by the functions in api/.
    proxy: { '/api': 'http://localhost:3001' },
  },
});
