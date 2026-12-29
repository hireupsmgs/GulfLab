/**
 * Production web server for the built site (dist/). Node.js built-ins only, no packages.
 *
 *   node server.mjs --prepare   build step: saves the security headers, page list and base path into dist/
 *   node server.mjs             serves dist/ on 0.0.0.0:3000 (PORT and HOST change that)
 *
 * These come from deploy/securityHeaders.ts, src/app/routes.ts and src/config/basePath.ts, so they
 * always match the build. The server refuses to start without them rather than run unprotected.
 */
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { pipeline } from 'node:stream';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';

const DIST = path.join(import.meta.dirname, 'dist');
/** Lives in dist/ but is never served: files starting with a dot are left out of the index. */
const CONFIG_FILE = path.join(DIST, '.server-config.json');
const INDEX = '/index.html';
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const SHUTDOWN_LIMIT_MS = 5000;
/** Longer than a reverse proxy usually keeps idle connections, so it never reuses a closed one. */
const KEEP_ALIVE_MS = 65_000;
const GZIP_MIN_BYTES = 1024;

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
};

/** Build step: writes the settings the server needs, taken from the app's own sources. */
async function prepare() {
  const { buildSecurityHeaders } = await import('./deploy/securityHeaders.ts');
  const { BASE_PATH } = await import('./src/config/basePath.ts');
  const { LOCALIZED_PATHS } = await import('./src/app/routes.ts');
  const { env } = process;
  const urls = {
    apiBaseUrl: env.VITE_API_BASE_URL,
    connectUrls: [env.VITE_QUOTE_API_URL, env.VITE_CONTACT_API_URL, env.VITE_CHAT_API_URL],
  };
  const config = {
    base: BASE_PATH,
    routes: LOCALIZED_PATHS,
    headers: {
      http: buildSecurityHeaders({ ...urls, https: false }),
      https: buildSecurityHeaders({ ...urls, https: true }),
    },
  };
  await writeFile(CONFIG_FILE, JSON.stringify(config));
  console.log(`Saved security headers and ${LOCALIZED_PATHS.length} page addresses.`);
}

function cacheControl(url) {
  // Hashed names: the name changes when the content does.
  if (url.startsWith('/assets/')) return 'public, max-age=31536000, immutable';
  if (url.startsWith('/images/')) return 'public, max-age=604800, stale-while-revalidate=86400';
  return 'no-cache';
}

/**
 * Lists every file once at startup. Requests are only looked up in this list and never turned
 * into a disk path, so nothing outside dist/ can be reached.
 */
async function indexFiles() {
  const files = new Map();
  const entries = await readdir(DIST, { recursive: true, withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isFile()) continue; // also skips symbolic links
    const file = path.join(entry.parentPath, entry.name);
    const url = `/${path.relative(DIST, file).split(path.sep).join('/')}`;
    if (url.includes('/.')) continue;

    const content = await readFile(file);
    const type = CONTENT_TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream';
    const isText = type.includes('charset') && content.length >= GZIP_MIN_BYTES;
    files.set(url, {
      file,
      type,
      size: content.length,
      cache: cacheControl(url),
      etag: `W/"${createHash('sha256').update(content).digest('base64url').slice(0, 22)}"`,
      gzipped: isText ? await promisify(gzip)(content) : undefined,
    });
  }
  return files;
}

const acceptsGzip = (request) =>
  /\bgzip\b(?!\s*;\s*q=0(\.0*)?\s*(,|$))/i.test(request.headers['accept-encoding'] ?? '');

const isUnchanged = (request, etag) =>
  (request.headers['if-none-match'] ?? '').split(',').some((tag) => tag.trim() === etag);

function sendText(request, response, status, text, headers = {}) {
  response.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': Buffer.byteLength(text),
    'Cache-Control': 'no-cache',
    ...headers,
  });
  response.end(request.method === 'HEAD' ? undefined : text);
}

function sendFile(request, response, entry, status = 200) {
  response.setHeader('Cache-Control', entry.cache);
  response.setHeader('ETag', entry.etag);
  if (entry.gzipped) response.setHeader('Vary', 'Accept-Encoding');
  if (status === 200 && isUnchanged(request, entry.etag)) {
    response.writeHead(304).end();
    return;
  }

  const body = entry.gzipped && acceptsGzip(request) ? entry.gzipped : undefined;
  if (body) response.setHeader('Content-Encoding', 'gzip');
  response.writeHead(status, {
    'Content-Type': entry.type,
    'Content-Length': body?.length ?? entry.size,
  });

  if (request.method === 'HEAD') response.end();
  else if (body) response.end(body);
  else {
    pipeline(createReadStream(entry.file), response, (error) => {
      // A visitor leaving mid-download is normal; anything else is worth knowing about.
      if (error && error.code !== 'ERR_STREAM_PREMATURE_CLOSE') {
        console.error('Could not send a file:', error);
      }
    });
  }
}

function createHandler({ base, files, routes, headers }) {
  const prefix = base.slice(0, -1);
  return (request, response) => {
    const rawPath = request.url.split('?', 1)[0];
    response.on('finish', () => {
      // The query string is left out on purpose: it can hold what a visitor searched for.
      if (response.statusCode >= 400) {
        const time = new Date().toISOString();
        console.warn(`${time} ${response.statusCode} ${request.method} ${rawPath.slice(0, 500)}`);
      }
    });

    try {
      // HTTPS ends at the proxy in front of the container, which reports it in this header. Only
      // then are the HTTPS-only protections sent (they would break the site over plain HTTP).
      const proto = String(request.headers['x-forwarded-proto'] ?? '').split(',', 1)[0];
      const isHttps = proto.trim().toLowerCase() === 'https';
      for (const [name, value] of Object.entries(isHttps ? headers.https : headers.http)) {
        response.setHeader(name, value);
      }

      if (request.method !== 'GET' && request.method !== 'HEAD') {
        sendText(request, response, 405, 'Method not allowed\n', {
          Allow: 'GET, HEAD',
          Connection: 'close',
        });
        return;
      }

      // Only the site's folder is served. Its address without the slash, and the root of the
      // server (handy on localhost), lead to the home page.
      if (!rawPath.startsWith(base)) {
        if (rawPath === '/' || rawPath === prefix) {
          const query = request.url.slice(rawPath.length);
          sendText(request, response, 302, 'Moved\n', { Location: base + query });
        } else {
          sendText(request, response, 404, 'Not found\n');
        }
        return;
      }

      let url;
      try {
        url = decodeURIComponent(rawPath.slice(prefix.length));
      } catch {
        sendText(request, response, 400, 'Bad request\n');
        return;
      }

      const file = files.get(url);
      if (file) {
        sendFile(request, response, file);
      } else if (url === '/' || routes.has(url.replace(/\/$/, ''))) {
        sendFile(request, response, files.get(INDEX));
      } else if (/^\/(assets|images)\/|\.[^/]*$/.test(url)) {
        // A missing file, not a page.
        sendText(request, response, 404, 'Not found\n');
      } else {
        // The app shows its own "page not found" page, with a real 404 status.
        sendFile(request, response, files.get(INDEX), 404);
      }
    } catch (error) {
      console.error('Request failed:', error);
      if (response.headersSent) response.destroy();
      else sendText(request, response, 500, 'Something went wrong\n');
    }
  };
}

async function start() {
  const { base, routes, headers } = JSON.parse(await readFile(CONFIG_FILE, 'utf8'));
  if (!headers?.http?.['Content-Security-Policy'] || !headers.https || !routes?.length || !base) {
    throw new Error('The saved security headers, page list or base path are incomplete.');
  }
  const files = await indexFiles();
  if (!files.has(INDEX)) throw new Error('dist/index.html is missing.');

  const server = createServer(createHandler({ base, files, routes: new Set(routes), headers }));
  server.keepAliveTimeout = KEEP_ALIVE_MS;
  server.on('error', (error) => {
    console.error('Server error:', error);
    process.exit(1);
  });
  server.listen(PORT, HOST, () => {
    console.log(`Gulf Laboratories website: ${files.size} files on http://${HOST}:${PORT}${base}`);
  });

  // `docker stop` sends SIGTERM: finish open requests, then exit.
  for (const signal of ['SIGTERM', 'SIGINT']) {
    process.once(signal, () => {
      console.log(`${signal} received, stopping.`);
      server.close(() => process.exit(0));
      setTimeout(() => server.closeAllConnections(), SHUTDOWN_LIMIT_MS).unref();
    });
  }
}

try {
  await (process.argv.includes('--prepare') ? prepare() : start());
} catch (error) {
  console.error('Could not start:', error);
  process.exit(1);
}
