import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' makes the built game work from any sub-folder (e.g. GitHub Pages).
export default defineConfig({
  base: './',
  // The built game is committed so the rail-games entry page can open it directly.
  build: { outDir: '../../play/bharat-rail', emptyOutDir: true },
  plugins: [react()],
});
