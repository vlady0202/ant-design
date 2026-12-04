import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // La demo (npm run build:demo) usa rutas relativas para poder publicarse en cualquier carpeta.
  base: mode === 'demo' ? './' : '/',
  server: {
    // En desarrollo, las llamadas a /api van al servidor Express (server/index.ts).
    proxy: { '/api': 'http://localhost:3001' },
  },
  build: {
    target: 'es2022',
    outDir: mode === 'demo' ? 'dist-demo' : 'dist',
    rolldownOptions: {
      output: {
        // Librerías en archivos aparte: cambian poco, así el navegador las guarda en caché entre versiones.
        advancedChunks: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/, priority: 20 },
          ],
        },
      },
    },
  },
}));
