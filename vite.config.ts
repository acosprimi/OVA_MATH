import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Entrega: un único HTML autónomo (Documento 4, §14).
// Validado en Chromium de escritorio (Fase 1); pendiente de validar en Android real.
export default defineConfig({
  base: './',
  plugins: [viteSingleFile()],
  build: {
    target: 'es2020',
    assetsInlineLimit: Number.MAX_SAFE_INTEGER, // integrar GLB/audio/imágenes
    copyPublicDir: false, // public/ es solo fuente de desarrollo; dist/ debe contener únicamente index.html
    cssCodeSplit: false,
    chunkSizeWarningLimit: 100000,
    modulePreload: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
