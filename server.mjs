import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';

const files = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/app.mjs': ['app.mjs', 'text/javascript; charset=utf-8'],
  '/engine.mjs': ['engine.mjs', 'text/javascript; charset=utf-8']
};
const port = Number(process.env.PORT || 8000);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');

createServer(async (req, res) => {
  const path = new URL(req.url, 'http://127.0.0.1').pathname;
  const entry = files[path];
  if (!entry || !['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(404, {'Content-Type': 'text/plain; charset=utf-8'});
    return res.end('Not found');
  }
  try {
    const data = await readFile(new URL('./' + entry[0], import.meta.url));
    res.writeHead(200, {
      'Content-Type': entry[1],
      'Cache-Control': 'no-cache',
      'Content-Length': data.length
    });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch {
    res.writeHead(500, {'Content-Type': 'text/plain; charset=utf-8'});
    res.end('Unable to read project file');
  }
}).listen(port, '127.0.0.1', () => {
  console.log('Neuroflight Lab is running at http://localhost:' + port);
  console.log('Press Ctrl+C to stop.');
});
