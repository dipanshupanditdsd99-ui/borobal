/* ==========================================================================
   BOROBAL — tiny zero-dependency static server + shared memories API
   Run with:  npm start     (then open http://localhost:5173)

   Endpoints
     GET  /api/media      -> JSON list of shared photos/videos
     POST /api/upload     -> raw file body, metadata in the query string
   ========================================================================== */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 5173;
const HOST = process.env.HOST || 'localhost';

const UPLOAD_DIR = path.join(ROOT, 'uploads');
const DATA_DIR = path.join(ROOT, 'data');
const MEDIA_FILE = path.join(DATA_DIR, 'media.json');

const MEDIA_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.m4v': 'video/x-m4v'
};

const VIDEO_EXT = ['.mp4', '.webm', '.mov', '.m4v'];
const MAX_IMAGE = 20 * 1024 * 1024;    // 20 MB
const MAX_VIDEO = 150 * 1024 * 1024;   // 150 MB

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.m4v': 'video/x-m4v'
};

/* ------------------------------------------------------------------
   SHARED MEDIA (photos + videos uploaded by anyone with the link)
   ------------------------------------------------------------------ */
function ensureDirs(done) {
  fs.mkdir(UPLOAD_DIR, { recursive: true }, (err) => {
    if (err) return done(err);
    fs.mkdir(DATA_DIR, { recursive: true }, done);
  });
}

function readMedia(done) {
  fs.readFile(MEDIA_FILE, 'utf8', (err, txt) => {
    if (err) return done([]);
    try {
      const parsed = JSON.parse(txt);
      done(Array.isArray(parsed) ? parsed : []);
    } catch (e) {
      done([]);
    }
  });
}

function writeMedia(list, done) {
  ensureDirs(() => {
    fs.writeFile(MEDIA_FILE, JSON.stringify(list, null, 2), 'utf8', done);
  });
}

function sendJson(res, code, payload) {
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-cache'
  });
  res.end(JSON.stringify(payload));
}

function handleUpload(req, res, query) {
  const original = path.basename(String(query.name || 'upload')).slice(0, 140);
  const ext = path.extname(original).toLowerCase();

  if (!MEDIA_TYPES[ext]) {
    return sendJson(res, 400, { error: 'Unsupported file type. Use JPG, PNG, GIF, WEBP, AVIF, MP4, WEBM or MOV.' });
  }

  const isVideo = VIDEO_EXT.indexOf(ext) !== -1;
  const limit = isVideo ? MAX_VIDEO : MAX_IMAGE;

  const declared = Number(req.headers['content-length'] || 0);
  if (declared > limit) {
    return sendJson(res, 413, {
      error: 'Too big. Max ' + Math.round(limit / (1024 * 1024)) + ' MB for ' + (isVideo ? 'videos' : 'images') + '.'
    });
  }

  const stamp = Date.now();
  const cleanBase = path.basename(original, ext)
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'upload';
  const filename = stamp + '-' + cleanBase + ext;
  const dest = path.join(UPLOAD_DIR, filename);

  ensureDirs((err) => {
    if (err) return sendJson(res, 500, { error: 'Could not create the upload folder.' });

    const out = fs.createWriteStream(dest);
    let written = 0;
    let failed = false;

    req.on('data', (chunk) => {
      if (failed) return;
      written += chunk.length;
      if (written > limit) {
        failed = true;
        out.destroy();
        fs.unlink(dest, () => {});
        sendJson(res, 413, { error: 'Too big — upload stopped.' });
        req.destroy();
        return;
      }
      out.write(chunk);
    });

    req.on('error', () => {
      if (failed) return;
      failed = true;
      out.destroy();
      fs.unlink(dest, () => {});
    });

    req.on('end', () => {
      if (failed) return;
      out.end(() => {
        const item = {
          id: stamp + '-' + Math.random().toString(36).slice(2, 8),
          file: 'uploads/' + filename,
          type: isVideo ? 'video' : 'image',
          mime: MEDIA_TYPES[ext],
          original: original,
          caption: String(query.caption || '').slice(0, 240),
          author: String(query.author || '').slice(0, 60),
          member: String(query.member || '').slice(0, 40),
          event: String(query.event || '').slice(0, 120),
          date: String(query.date || '').slice(0, 20),
          size: written,
          uploadedAt: new Date().toISOString()
        };

        readMedia((list) => {
          list.push(item);
          writeMedia(list, (writeErr) => {
            if (writeErr) return sendJson(res, 500, { error: 'Could not save the memory.' });
            sendJson(res, 201, item);
          });
        });
      });
    });
  });
}

function notFoundPage(p) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>404 — BOROBAL</title>
<link rel="stylesheet" href="/css/style.css"></head>
<body data-page="error">
<canvas id="embers" aria-hidden="true"></canvas>
<div class="grain" aria-hidden="true"></div>
<div class="aurora" aria-hidden="true"><span></span><span></span><span></span></div>
<header class="nav"><div class="nav__inner">
  <a class="logo" href="/index.html"><span class="logo__flame"></span><span class="logo__text">BOROBAL</span></a>
</div></header>
<main class="page">
  <section class="page__head">
    <p class="eyebrow"><span class="pulse"></span> 404</p>
    <h1 class="page__title">Nothing is <span class="grad">burning here</span></h1>
    <p class="page__sub">That page does not exist — but the crew does. Head back.</p>
  </section>
  <div class="pactions"><a class="btn btn--primary" href="/index.html">Go home</a>
  <a class="btn btn--ghost" href="/crew.html">Meet the crew</a></div>
</main>
<script src="/js/fire.js"></script>
</body></html>`;
}

const PHOTOS_DIR = path.join(ROOT, 'assets', 'photos');
const PHOTO_RE = /\.(jpe?g|png|webp|gif|avif)$/i;

const server = http.createServer((req, res) => {
  let pathname;
  let query = {};
  try {
    const parsed = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    pathname = decodeURIComponent(parsed.pathname);
    parsed.searchParams.forEach((value, key) => { query[key] = value; });
  } catch (e) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Bad request');
  }

  if (pathname === '/') pathname = '/index.html';
  if (pathname.endsWith('/')) pathname += 'index.html';

  /* JSON list of photos found in assets/photos — lets the site auto-detect
     real photos without you editing any code (see js/photos.js).
     Also mirrors the list into assets/photos/photos.json so static hosts
     (GitHub Pages) can auto-detect photos too. */
  if (pathname === '/api/photos' || pathname === '/assets/photos/photos.json') {
    fs.readdir(PHOTOS_DIR, (err, entries) => {
      const list = err
        ? []
        : entries.filter((f) => PHOTO_RE.test(f) && !f.startsWith('.'));
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-cache'
      });
      res.end(JSON.stringify(list));

      /* keep the static mirror fresh (best effort) */
      if (pathname === '/api/photos') {
        fs.writeFile(
          path.join(PHOTOS_DIR, 'photos.json'),
          JSON.stringify(list, null, 2),
          'utf8',
          () => {}
        );
      }
    });
    return;
  }

  /* shared memories: list */
  if (pathname === '/api/media') {
    readMedia((list) => {
      const sorted = list.slice().sort((a, b) => {
        const ad = String(a.date || a.uploadedAt || '');
        const bd = String(b.date || b.uploadedAt || '');
        if (ad === bd) return String(b.uploadedAt || '').localeCompare(String(a.uploadedAt || ''));
        return ad.localeCompare(bd);
      });
      sendJson(res, 200, sorted);
    });
    return;
  }

  /* shared memories: upload (raw body, metadata in the query string) */
  if (pathname === '/api/upload') {
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'Use POST.' });
    return handleUpload(req, res, query);
  }

  const filePath = path.normalize(path.join(ROOT, pathname));

  // block path traversal
  if (!filePath.startsWith(path.normalize(ROOT))) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Forbidden');
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(notFoundPage(pathname));
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'Content-Length': stat.size
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log('');
  console.log('  \x1b[38;2;34;211;238m  BOROBAL\x1b[0m  \x1b[90m— the crew is online\x1b[0m');
  console.log('');
  console.log(`  \x1b[36m➜\x1b[0m  Local:  \x1b[4mhttp://${HOST}:${PORT}\x1b[0m`);
  console.log(`  \x1b[36m➜\x1b[0m  Home:   http://${HOST}:${PORT}/index.html`);
  console.log(`  \x1b[36m➜\x1b[0m  Crew:   http://${HOST}:${PORT}/friends.html`);
  console.log('');
  console.log('  \x1b[90mPress Ctrl+C to stop.\x1b[0m');
  console.log('');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n  Port ${PORT} is already in use. Try:  PORT=5174 npm start\n`);
  } else {
    console.error(err);
  }
  process.exit(1);
});
