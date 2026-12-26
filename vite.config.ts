import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/AquiraCraft-Valentines-Week-2/',
  build: {
    target: 'es2020',
    assetsInlineLimit: 4096,
  },
});









