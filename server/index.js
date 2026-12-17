// Minimal Node.js web server for the Chat Agent site.
// Serves the production React build from ../build and a small JSON API.
// No extra dependencies: uses only Node's built-in modules.

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3001;
const BUILD_DIR = path.resolve(__dirname, '..', 'build');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': MIME_TYPES['.json'] });
  res.end(JSON.stringify(body));
}

function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const headers = { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' };
  // Hashed assets under /static can be cached for a long time.
  if (filePath.includes(`${path.sep}static${path.sep}`)) {
    headers['Cache-Control'] = 'public, max-age=31536000, immutable';
  }
  res.writeHead(200, headers);
  fs.createReadStream(filePath).pipe(res);
}

function handleApi(req, res, pathname) {
  if (req.method === 'GET' && pathname === '/api/health') {
    return sendJson(res, 200, { status: 'ok', uptime: process.uptime() });
  }
  return sendJson(res, 404, { error: 'Not found' });
}

function handleStatic(req, res, pathname) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end();
  }

  // Resolve inside BUILD_DIR only, to block path traversal.
  const filePath = path.join(BUILD_DIR, path.normalize(decodeURIComponent(pathname)));
  if (filePath !== BUILD_DIR && !filePath.startsWith(BUILD_DIR + path.sep)) {
    res.writeHead(403);
    return res.end();
  }

  fs.stat(filePath, (err, stats) => {
    if (!err && stats.isFile()) return sendFile(res, filePath);

    // Single-page app fallback: unknown routes get index.html.
    const indexPath = path.join(BUILD_DIR, 'index.html');
    fs.access(indexPath, (indexErr) => {
      if (indexErr) {
        res.writeHead(500, { 'Content-Type': MIME_TYPES['.txt'] });
        return res.end('No build found. Run "npm run build" first.');
      }
      sendFile(res, indexPath);
    });
  });
}

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = new URL(req.url, 'http://localhost').pathname;
  } catch {
    res.writeHead(400);
    return res.end();
  }

  if (pathname.startsWith('/api/')) return handleApi(req, res, pathname);
  return handleStatic(req, res, pathname);
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Chat Agent site running at http://localhost:${PORT}`);
  });
}

module.exports = server;
