// Serves the finished site from out/, the way a normal web host would. Usage: npm run preview [port]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('..', import.meta.url)), 'out');
const port = Number(process.argv[2]) || 4173;
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.pdf': 'application/pdf',
};

createServer(async (request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname)).replace(
    /^[\\/]+/,
    '',
  );
  const tries = path ? [path, `${path}.html`, join(path, 'index.html')] : ['index.html'];
  for (const name of tries) {
    const file = join(root, name);
    if (!file.startsWith(root) || !extname(file)) continue;
    try {
      const body = await readFile(file);
      response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
      return response.end(body);
    } catch {
      // try the next name
    }
  }
  response.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
  response.end(await readFile(join(root, '404.html')).catch(() => 'Not found'));
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
