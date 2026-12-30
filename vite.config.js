import { rmSync } from 'node:fs';
import { defineConfig } from 'vite';

function cacheHeaders() {
  return (req, res, next) => {
    const url = req.url || '';
    if (url.startsWith('/assets/')) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    } else if (url === '/sw.js') {
      res.setHeader('Cache-Control', 'no-cache');
    }
    next();
  };
}

export default defineConfig({
  base: '/',
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    headers: {
      'Cache-Control': 'no-cache',
    },
  },
  plugins: [
    {
      name: 'cache-headers',
      configurePreviewServer(server) {
        server.middlewares.use(cacheHeaders());
      },
    },
    {
      name: 'exclude-raw-voice',
      closeBundle() {
        rmSync('dist/assets/audio/raw_voice', { recursive: true, force: true });
      },
    },
  ],
});
