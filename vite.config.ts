import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { proxyRequest } from './dev/proxy-dev';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'dev-proxy',
      configureServer(server) {
        server.middlewares.use('/api/proxy', proxyRequest);
      }
    }
  ],
  build: { target: 'es2020' }
});