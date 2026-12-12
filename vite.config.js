import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './', // o site vive em /portfolio/ no GitHub Pages
  plugins: [react()],
  build: { assetsDir: 'codigo', target: 'es2022' }, // 'assets' já é a pasta pública de imagens
});
