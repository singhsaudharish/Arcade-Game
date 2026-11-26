/**
 * ARCADE ZONE - Zero-Dependency Local Production / Dev Static Server
 * Runs out of the box with standard Node.js without needing extra packages!
 * Automatically handles SPA HTML5 pushState routing (e.g. /games, /game/:id, /admin).
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const PORT = process.env.PORT || 3000;
const HOST = 'localhost';

// Determine root directory (dist if built, otherwise project root)
const BASE_DIR = fs.existsSync(path.join(__dirname, 'dist', 'index.html'))
  ? path.join(__dirname, 'dist')
  : __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav'
};

const server = http.createServer((req, res) => {
  let reqUrl = decodeURI(req.url.split('?')[0]);
  if (reqUrl === '/') reqUrl = '/index.html';

  const safePath = path.normalize(reqUrl).replace(/^(\.\.[\/\\])+/, '');
  let filePath = path.join(BASE_DIR, safePath);

  // If path is a file and exists, serve it
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache'
    });
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  // SPA fallback for HTML5 History API: serve index.html
  const indexPath = path.join(BASE_DIR, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    fs.createReadStream(indexPath).pipe(res);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(`404 Not Found: ${reqUrl}`);
});

server.listen(PORT, HOST, () => {
  const url = `http://${HOST}:${PORT}`;
  console.log('\n=============================================================');
  console.log('⚡  ARCADE ZONE - GAMING PLATFORM LIVE  ⚡');
  console.log('=============================================================');
  console.log(`\n  ▶ Access Platform: ${url}`);
  console.log('  ▶ Serving from:    ' + BASE_DIR);
  console.log('  ▶ Press Ctrl+C to stop the server\n');

  // Auto-open in default browser on Windows
  exec(`start ${url}`, (err) => {
    if (err) {
      console.log(`Tip: Open ${url} in your browser.`);
    }
  });
});
