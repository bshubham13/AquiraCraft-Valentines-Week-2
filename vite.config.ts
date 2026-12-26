import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const BASE = '/AquiraCraft-Valentines-Week-2/';

// Prefix absolute public-asset paths (e.g. /assets/rose.webp) with the
// GitHub Pages base so they resolve under the project subpath.
const pagesAssetBase: Plugin = {
  name: 'pages-asset-base',
  transform(code, id) {
    if (!/\.(ts|tsx|js|jsx|css)(\?|$)/.test(id)) return null;
    if (!code.includes('/assets/')) return null;
    return code.replace(/(['"`(])\/assets\//g, `$1${BASE}assets/`);
  },
};

export default defineConfig({
  plugins: [react(), pagesAssetBase],
  base: BASE,
  build: {
    target: 'es2020',
    assetsInlineLimit: 4096,
  },
});
