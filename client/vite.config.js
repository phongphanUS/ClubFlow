import { defineConfig } from 'vite';

const apiOrigin = process.env.CLUBFLOW_API_TARGET || 'http://127.0.0.1:3001';
const proxy = { '^/api(?:/|$)': apiOrigin };

export default defineConfig({
  esbuild: { jsx: 'automatic' },
  server: { host: '127.0.0.1', strictPort: true, proxy },
  preview: { host: '127.0.0.1', strictPort: true, proxy },
});
