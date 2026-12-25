import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) {
            return 'three-vendor';
          }
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/auth': 'http://127.0.0.1:8000',
      '/tasks': 'http://127.0.0.1:8000',
      '/graph': 'http://127.0.0.1:8000',
      '/schedule': 'http://127.0.0.1:8000',
      '/metrics': 'http://127.0.0.1:8000',
      '/decisions': 'http://127.0.0.1:8000',
      '/data': 'http://127.0.0.1:8000',
      '/about': 'http://127.0.0.1:8000',
    },
  },
});
