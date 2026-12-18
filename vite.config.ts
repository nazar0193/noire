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
    rolldownOptions: {
      output: {
        // Core runtime every route needs goes in `vendor`; the WebGL stack is its own
        // chunk, reached only through the lazy HeroScene / ProductViewer imports.
        advancedChunks: {
          groups: [
            { name: 'vendor', test: /node_modules[\\/](react|react-dom|scheduler|react-router|motion|motion-dom|motion-utils|zustand|lenis)[\\/]/, priority: 20 },
            { name: 'three', test: /node_modules[\\/](three|@react-three|three-stdlib|three-mesh-bvh|maath|troika-[a-z-]+|camera-controls|@monogrid|meshline|stats-gl|stats\.js|suspend-react|its-fine|tunnel-rat|hls\.js|@use-gesture|detect-gpu|glsl-noise|webgl-[a-z-]+|bidi-js|@mediapipe|zustand)[\\/]/, priority: 10 },
          ],
        },
      },
    },
  },
});
