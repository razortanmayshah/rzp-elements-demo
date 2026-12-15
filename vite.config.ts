import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import orders from './api/orders';
import verify from './api/verify';

// Local dev only: serves api/*.ts as Vercel does in production.
function localApi(): Plugin {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use('/api/orders', (request, response) => orders(request, response));
      server.middlewares.use('/api/verify', (request, response) => verify(request, response));
    },
  };
}

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ['RZP_', 'VITE_']));
  return { plugins: [react(), localApi()] };
});
