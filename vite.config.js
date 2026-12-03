import { defineConfig } from 'vite';

export default defineConfig({
  base: '/lingxin/',
  build: { outDir: 'dist', emptyOutDir: true, assetsInlineLimit: 0 },
});
