import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The site is served from https://<user>.github.io/Developer-Portfolio-Builder/
export default defineConfig({
  base: '/Developer-Portfolio-Builder/',
  plugins: [react()],
});
