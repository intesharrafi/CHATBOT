import { createRequire } from 'node:module';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Runs the movie server's API (../movie-server) inside Vite, so one command starts everything.
const { respond } = createRequire(import.meta.url)('../movie-server/server.js');
const useMovieServer = (server) => {
  server.middlewares.use((req, res, next) => (req.url.startsWith('/api/') ? respond(req, res) : next()));
};

export default defineConfig({
  plugins: [react(), { name: 'movie-server', configureServer: useMovieServer, configurePreviewServer: useMovieServer }],
});
