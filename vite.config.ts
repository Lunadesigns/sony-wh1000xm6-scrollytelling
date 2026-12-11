import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Serves the root ./frames directory at /frames in dev and preview,
 * and copies ./frames into dist/frames during production builds.
 */
function serveRootFramesPlugin(): Plugin {
  const framesDir = path.resolve(__dirname, 'frames');

  const attachMiddleware = (middlewares: {
    use: (
      route: string,
      handler: (
        req: { url?: string },
        res: {
          statusCode: number;
          setHeader: (k: string, v: string) => void;
          end: (b?: Buffer) => void;
        },
        next: () => void
      ) => void
    ) => void;
  }) => {
    middlewares.use('/frames', (req, res, next) => {
      const rel = (req.url || '').replace(/^\/+/, '').split('?')[0];
      const target = path.resolve(framesDir, rel);
      if (!target.startsWith(framesDir) || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
        next();
        return;
      }
      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      fs.createReadStream(target).pipe(res as unknown as NodeJS.WritableStream);
    });
  };

  return {
    name: 'serve-root-frames',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
    closeBundle() {
      const distFrames = path.resolve(__dirname, 'dist', 'frames');
      if (fs.existsSync(framesDir)) {
        fs.mkdirSync(distFrames, { recursive: true });
        for (const file of fs.readdirSync(framesDir)) {
          fs.copyFileSync(path.join(framesDir, file), path.join(distFrames, file));
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), serveRootFramesPlugin()],
});
