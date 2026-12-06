import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: '/atlas/', publicDir: false, plugins: [react()],
  build: {
    emptyOutDir: false,
    rollupOptions: { input: { connect: resolve('connect/index.html'), embed: resolve('connect/embed/index.html') } },
  },
});
