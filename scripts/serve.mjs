import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const preview = process.argv[2] === 'dist';
const base = preview ? resolve(root, 'dist') : resolve(root);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff': 'font/woff' };

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    const appFile = pathname === '/' || pathname === '/index.html' || pathname === '/Youlify Build.html';
    const sourceFile = /^\/src\/.+\.(?:js|css)$/.test(pathname);
    const assetFile = /^\/(?:fonts|brand|icons|images)\/.+\.(?:svg|woff|png)$/.test(pathname);
    if (!appFile && (preview || (!sourceFile && !assetFile))) throw new Error('File unavailable');
    const path = resolve(base, assetFile && !preview ? 'public' + pathname : '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!path.startsWith(base + sep)) throw new Error('File unavailable');
    const body = await readFile(path);
    response.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    response.end(body);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain' });
    response.end('Page unavailable');
  }
}).listen(4173, '127.0.0.1', () => console.log('Youlify Build is open at http://127.0.0.1:4173'));
