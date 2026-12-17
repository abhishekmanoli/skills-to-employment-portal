import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function resolveApiTarget() {
  if (process.env.VITE_PROXY_TARGET) return process.env.VITE_PROXY_TARGET;
  const serverEnvPath = path.resolve(__dirname, '../server/.env');
  if (fs.existsSync(serverEnvPath)) {
    const match = fs.readFileSync(serverEnvPath, 'utf8').match(/^PORT\s*=\s*(\d+)/m);
    if (match) return `http://localhost:${match[1]}`;
  }
  return 'http://localhost:5000';
}

const apiTarget = resolveApiTarget();

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    host: true,
    // Forward API calls to the Express backend during development
    proxy: {
      '/api': apiTarget,
      '/uploads': apiTarget,
    },
  },
});

