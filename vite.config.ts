import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // @ maps to the src/ directory – solves rolldown path resolution
      '@': resolve(__dirname, './src'),
      buffer: 'buffer',
    },
  },
  define: {
    // Polyfill global for MetaMask SDK dependencies
    global: 'globalThis',
  },
  optimizeDeps: {
    include: ['buffer'],
  },
});
