import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {attachPvpRelay, getLocalLanUrls} from './server/pvpRelay.mjs';

export default defineConfig(() => {
  const revision = process.env.VERCEL_GIT_COMMIT_SHA;
  return {
    define: {
      'import.meta.env.VITE_RUNETERRA_BUILD_SHA': JSON.stringify(revision && /^[a-f0-9]{7,40}$/i.test(revision) ? revision.slice(0,7) : ''),
    },
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'runeterra-pvp-relay',
        apply: 'serve',
        configureServer(server) {
          if (server.httpServer) {
            const relay = attachPvpRelay(server.httpServer, { wsPath: '/ws/pvp' });
            server.httpServer.once('close', () => relay.close());
          }
          server.middlewares.use('/api/pvp-info', (_req, res) => {
            const addr = server.httpServer?.address();
            const port = typeof addr === 'object' && addr ? addr.port : (server.config.server.port || 3000);
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(
              JSON.stringify({
                wsPath: '/ws/pvp',
                port,
                urls: getLocalLanUrls(port),
              }),
            );
          });
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
