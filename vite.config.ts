import { defineConfig } from 'vite';
export default defineConfig({
  root: 'src/client', publicDir: 'public',
  build: { outDir: '../../dist/public', emptyOutDir: true, target: 'es2020', chunkSizeWarningLimit: 1600 },
});
