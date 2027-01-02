// Loopback-only dev preview with no database, booking API or cloud credentials.
import { createServer } from 'vite';
import { answer } from '../api/_lib/assistant.js';
import { validInput } from '../api/chat.js';

const origin = 'http://127.0.0.1:5180';
const env = { AI_PROVIDER: 'ollama', OLLAMA_MODEL: process.argv.includes('--light') ? 'qwen3:1.7b' : undefined };
let minute, calls;
const api = async (req, res, next) => {
  if (!req.url.startsWith('/api/')) return next();
  const send = (status, body = {}) => {
    res.writeHead(status, { 'Cache-Control':'no-store', 'Content-Type':'application/json' });
    res.end(JSON.stringify(body));
  };
  if (req.headers.host !== '127.0.0.1:5180' || (req.headers.origin && req.headers.origin !== origin)) return send(403);
  const path = new URL(req.url, origin).pathname;
  if (path === '/api/me') return send(200, { authenticated: false });
  if (!['/api/chat','/api/settings'].includes(path)) return send(404);
  try {
    let input;
    if (path === '/api/chat') {
      if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json') return send(415);
      const window = Math.floor(Date.now()/60000);
      if (minute !== window) { minute = window; calls = 0; }
      if (++calls > 12) return send(429);
      let body = '';
      req.setEncoding('utf8');
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 4096) return send(413);
      }
      input = JSON.parse(body);
      if (!validInput(input)) return send(400);
    } else if (req.method !== 'GET') return send(405);
    const live = await fetch('https://fun-farmhouses.vercel.app/api/settings', {
      redirect:'error', signal:AbortSignal.timeout(5000)
    });
    if (!live.ok) return send(503);
    const current = await live.json();
    if (!input) return send(200, current);
    current.revision = current.directoryVersion;
    return send(200, await answer(input, current, { env }));
  } catch {
    return send(503);
  }
};

const server = await createServer({
  server: { host:'127.0.0.1', port:5180, strictPort:true, cors:false },
  plugins: [{ name:'guest-only', configureServer(server) { server.middlewares.use(api); } }]
});
await server.listen();
console.log(origin+'/assistant');
