// Small REST API for the movie data. No dependencies, just node.
//
//   GET /api/movies?page=1&pageSize=20&search=batman
//
// Movies come back sorted by year (newest first). The data is sent as-is,
// so any dodgy records in the json file are cleaned up on the client.
// If the Angular app has been built (npm run build) this also serves it.

const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const PORT = process.env.PORT || 3000;
const DIST = path.join(__dirname, '..', 'dist', 'moovee', 'browser');
const MAX_PAGE_SIZE = 100;

const movies = JSON.parse(fs.readFileSync(path.join(__dirname, 'movies.json'), 'utf8'))
  .map((movie, index) => ({
    id: index,
    ...movie,
    // pre-built lowercase string so searching doesn't redo this on every request
    _haystack: [movie.Title, movie.Actors, movie.Directors, movie.Genres, movie.Year]
      .join(' ')
      .toLowerCase(),
  }))
  .sort((a, b) => (b.Year - a.Year) || (b.Rating - a.Rating));

const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
};

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

function toPositiveInt(value, fallback) {
  const n = parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function handleMovies(url, res) {
  const page = toPositiveInt(url.searchParams.get('page'), 1);
  const pageSize = Math.min(toPositiveInt(url.searchParams.get('pageSize'), 20), MAX_PAGE_SIZE);
  const terms = (url.searchParams.get('search') || '').toLowerCase().split(/\s+/).filter(Boolean);

  // every word typed has to appear somewhere in the movie
  const matches = terms.length
    ? movies.filter((m) => terms.every((t) => m._haystack.includes(t)))
    : movies;

  const start = (page - 1) * pageSize;
  const items = matches.slice(start, start + pageSize).map(({ _haystack, ...movie }) => movie);

  sendJson(res, 200, { items, total: matches.length, page, pageSize });
}

function serveStatic(req, res, url) {
  if (!fs.existsSync(DIST)) {
    return sendJson(res, 404, { message: 'Not found. Run the Angular dev server or build the app first.' });
  }
  let filePath = path.join(DIST, path.normalize(url.pathname));
  if (!filePath.startsWith(DIST) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST, 'index.html');
  }
  res.writeHead(200, { 'Content-Type': mimeTypes[path.extname(filePath)] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
}

http
  .createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (req.method === 'GET' && url.pathname === '/api/movies') {
      return handleMovies(url, res);
    }
    if (url.pathname.startsWith('/api/')) {
      return sendJson(res, 404, { message: 'Unknown endpoint' });
    }
    serveStatic(req, res, url);
  })
  .listen(PORT, () => console.log(`Movie API listening on http://localhost:${PORT}`));