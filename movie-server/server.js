// Movie server: serves the built React portal, the movie catalogue and the movie files.
// Run "npm run build" once, start it with "npm start", then open http://localhost:3000
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1'; // only this computer; see README to share on a network
const SITE = path.join(__dirname, '..', 'portal-react', 'dist'); // made by "npm run build"
const FILES = path.join(__dirname, 'files');
const CATALOGUE = path.join(__dirname, 'movies.json');

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mkv': 'video/x-matroska',
};
const typeOf = (file) => TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';

function sendJSON(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

// Reads the catalogue and keeps only movies whose file is really on the server.
// It is read on every request, so new movies appear without a restart.
async function listMovies() {
  const all = JSON.parse(await fs.promises.readFile(CATALOGUE, 'utf8'));
  const found = await Promise.all(all.map(async ({ file, ...movie }) => {
    if (!file) return null;
    const full = path.join(FILES, path.basename(file));
    const stat = await fs.promises.stat(full).catch(() => null);
    if (!stat?.isFile()) return null;
    const filename = movie.title.replace(/[\\/:*?"<>|]/g, '') + path.extname(file);
    return { full, movie: {
      ...movie, filename, size: stat.size,
      streamUrl: `/api/movies/${encodeURIComponent(movie.id)}/stream`,
      downloadUrl: `/api/movies/${encodeURIComponent(movie.id)}/download`,
    } };
  }));
  return found.filter(Boolean);
}

// Sends a file. Supports "Range" requests, which let the player skip ahead
// and let the browser resume an interrupted download.
async function sendFile(req, res, full, headers = {}) {
  const { size } = await fs.promises.stat(full);
  let start = 0;
  let end = size - 1;
  let status = 200;
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (range && (range[1] || range[2])) {
    if (range[1]) {
      start = Number(range[1]);
      if (range[2]) end = Math.min(Number(range[2]), size - 1);
    } else {
      start = Math.max(size - Number(range[2]), 0);
    }
    if (start > end) {
      res.writeHead(416, { 'Content-Range': `bytes */${size}` });
      return res.end();
    }
    status = 206;
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
  }
  res.writeHead(status, {
    'Content-Type': typeOf(full), 'Content-Length': end - start + 1, 'Accept-Ranges': 'bytes', ...headers,
  });
  if (req.method === 'HEAD' || size === 0) return res.end();
  const stream = fs.createReadStream(full, { start, end });
  stream.on('error', () => res.destroy());
  res.on('close', () => stream.destroy());
  stream.pipe(res);
}

async function handle(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return sendJSON(res, 405, { error: 'Method not allowed' });
  let url;
  try { url = decodeURIComponent(req.url.split('?')[0]); } catch { return sendJSON(res, 400, { error: 'Bad address' }); }

  if (url === '/api/movies') return sendJSON(res, 200, (await listMovies()).map((x) => x.movie));

  const media = /^\/api\/movies\/([^/]+)\/(stream|download)$/.exec(url);
  if (media) {
    const hit = (await listMovies()).find((x) => x.movie.id === media[1]);
    if (!hit) return sendJSON(res, 404, { error: 'Movie not found' });
    const headers = {};
    if (media[2] === 'download') {
      headers['Content-Disposition'] = `attachment; filename*=UTF-8''${encodeURIComponent(hit.movie.filename).replace(/'/g, '%27')}`;
    }
    return sendFile(req, res, hit.full, headers);
  }

  // Only the built site is public, nothing else in the project. Asset names change
  // with every build, so browsers can keep them.
  if (/^\/assets\/[\w.-]+$/.test(url)) {
    const full = path.join(SITE, url);
    if (fs.existsSync(full)) return sendFile(req, res, full, { 'Cache-Control': 'public, max-age=31536000, immutable' });
    return sendJSON(res, 404, { error: 'Not found' });
  }
  if (url.startsWith('/api/') || path.extname(url)) return sendJSON(res, 404, { error: 'Not found' });

  // Every other address is a page, such as /movies. React Router picks which one to show.
  const index = path.join(SITE, 'index.html');
  if (!fs.existsSync(index)) return sendJSON(res, 503, { error: 'The site is not built yet. Run "npm run build" first.' });
  return sendFile(req, res, index, { 'Cache-Control': 'no-cache' });
}

function respond(req, res) {
  handle(req, res).catch((e) => {
    console.error(e);
    if (res.headersSent) res.destroy(); else sendJSON(res, 500, { error: 'Server error' });
  });
}

// Start only when run directly. In development, Vite (portal-react) imports respond() instead.
if (require.main === module) {
  http.createServer(respond).on('error', (e) => {
    console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} is already in use. Is the server already running?` : e);
    process.exit(1);
  }).listen(PORT, HOST, () => console.log(`Movie portal is running: http://localhost:${PORT}`));
}

module.exports = { respond };
