import { defineConfig } from 'vite';

export default defineConfig({
  // GitHub Pages project site: https://gasthaven.github.io/lingxin/
  // Keep the same base for dev, build, and preview so asset paths behave consistently.
  base: '/lingxin/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: 0,
  },
});
