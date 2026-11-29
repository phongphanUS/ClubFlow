import { defineConfig } from 'vite';

const mockOrigin = process.env.CLUBFLOW_API_TARGET || 'http://127.0.0.1:3001';
const proxy = { '^/api(?:/|$)': mockOrigin };

export default defineConfig({
  esbuild: { jsx: 'automatic' },
  server: { host: '127.0.0.1', strictPort: true, proxy },
  preview: { host: '127.0.0.1', strictPort: true, proxy },
});
