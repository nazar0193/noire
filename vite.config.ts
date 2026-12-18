import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Dev-only endpoint used by the /studio route: the in-browser 3D studio
 * renders every bottle and posts the frames here, where they are written
 * to public/renders as static "product photography".
 */
function studioExport(): Plugin {
  return {
    name: 'noire-studio-export',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__studio/save', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end();
          return;
        }
        let body = '';
        req.on('data', (chunk) => (body += chunk));
        req.on('end', () => {
          try {
            const { name, data } = JSON.parse(body) as { name: string; data: string };
            if (!/^[a-z0-9-]+\.(webp|png|jpg)$/.test(name)) throw new Error('bad name');
            const dir = resolve(process.cwd(), 'public/renders');
            mkdirSync(dir, { recursive: true });
            const base64 = data.slice(data.indexOf(',') + 1);
            writeFileSync(resolve(dir, name), Buffer.from(base64, 'base64'));
            res.end('ok');
          } catch (e) {
            res.statusCode = 400;
            res.end(String(e));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), studioExport()],
  build: {
    chunkSizeWarningLimit: 1400,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three') || id.includes('@react-three')) return 'three';
          if (id.includes('node_modules')) return 'vendor';
        },
      },
    },
  },
});
