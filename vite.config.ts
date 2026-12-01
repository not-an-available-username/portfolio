import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves the site from /portfolio/ (repo name); dev and preview keep working with the same base.
export default defineConfig({
  base: '/portfolio/',
  plugins: [react()],
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'motion/react'],
  },
});
