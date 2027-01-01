import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createSessionCookie, isAuthenticated, requireAdmin } from '../api/_lib/auth.js';
import { matchesPassword, loginRetryAfter } from '../api/_lib/login-policy.js';
import login from '../api/login.js';
import logout from '../api/logout.js';
import me from '../api/me.js';
import { publicPageView } from '../src/services/analytics.js';

test('guest pages omit map links and staff shortcuts', () => {
  const pages = readdirSync(new URL('../src/pages/public/', import.meta.url))
    .filter(name => name.endsWith('.jsx')).map(name => 'src/pages/public/' + name);
  for (const path of ['src/layouts/PublicLayout.jsx', 'index.html', 'public/manifest.json', 'README.md', ...pages]) {
    const source = readFileSync(new URL('../' + path, import.meta.url), 'utf8');
    if (path.endsWith('.jsx')) assert.doesNotMatch(source, /<dialog\b|showModal\(|aria-haspopup="dialog"/i, path);
    assert.doesNotMatch(source, /google\.com\/maps|maps\.(?:app\.goo\.gl|google\.|apple\.)|href=["']geo:/i, path);
    assert.doesNotMatch(source, /\/admin(?:\b|\/)|admin preview|staff sign[\s-]?in/i, path);
  }
});

function response() {
  return {
    headers: {},
    setHeader(key, value) { this.headers[key] = value; },
    status(code) { this.code = code; return this; },
    json(data) { this.data = data; }
  };
}

test('private handlers reject signed-out requests and forbid caching', async () => {
  const res = response();
  await requireAdmin(() => assert.fail('Private handler reached'))({ headers: {} }, res);
  assert.equal(res.code, 401);
  assert.equal(res.headers['Cache-Control'], 'private, no-store');
});

test('login, session checks and logout are never cached', async (t) => {
  const before = { ...process.env };
  t.after(() => {
    for (const key of ['ADMIN_SESSION_SECRET', 'ADMIN_PASSWORD']) {
      if (before[key] === undefined) delete process.env[key];
      else process.env[key] = before[key];
    }
  });
  process.env.ADMIN_SESSION_SECRET = randomBytes(32).toString('hex');
  process.env.ADMIN_PASSWORD = randomBytes(16).toString('hex');
  const signedIn = response();
  await login({ method: 'POST', body: { password: process.env.ADMIN_PASSWORD } }, signedIn);
  assert.equal(signedIn.code, 200);
  const cookie = signedIn.headers['Set-Cookie'];
  assert.match(cookie, /HttpOnly; Secure; SameSite=Lax/);
  const session = response();
  await me({ method: 'GET', headers: { cookie: cookie.split(';')[0] } }, session);
  assert.equal(session.data.authenticated, true);
  assert.equal(isAuthenticated({ headers: { cookie: cookie.split(';')[0] + '.extra' } }), false);
  const signedOut = response();
  await logout({ method: 'POST' }, signedOut);
  assert.match(signedOut.headers['Set-Cookie'], /Max-Age=0/);
  for (const result of [signedIn, session, signedOut]) {
    assert.equal(result.headers['Cache-Control'], 'private, no-store');
  }
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const req = { headers: { cookie: createSessionCookie().split(';')[0] } };
  t.mock.timers.tick(7 * 24 * 60 * 60 * 1000);
  assert.equal(isAuthenticated(req), false);
});

function worker(caches) {
  const handlers = {};
  const self = {
    location: { origin: 'https://venue.example' },
    clients: { claim() {} },
    addEventListener(name, fn) { handlers[name] = fn; }
  };
  runInNewContext(readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8'), { self, caches, URL });
  return handlers;
}

test('the service worker leaves all API requests to the network', () => {
  const handlers = worker({});
  for (const path of ['/api/me', '/api/bookings?id=1', '/api/settings', '/api/feedback', '/api/media', '/api/availability', '/api/backup']) {
    for (const mode of ['cors', 'navigate']) {
      handlers.fetch({
        request: { method: 'GET', mode, url: 'https://venue.example' + path },
        respondWith() { assert.fail('API request was intercepted'); }
      });
    }
  }
});

test('activation removes the old private cache and keeps unrelated caches', async () => {
  const removed = [];
  const handlers = worker({
    keys: async () => ['al-hadi-farmhouse-v1', 'al-hadi-farmhouse-v2', 'venuehub-farmhouse-v1', 'other'],
    delete: async (key) => removed.push(key)
  });
  let activation;
  handlers.activate({ waitUntil(promise) { activation = promise; } });
  await activation;
  assert.deepEqual(removed, ['al-hadi-farmhouse-v1', 'al-hadi-farmhouse-v2', 'venuehub-farmhouse-v1']);
});

test('analytics omits admin pages, unknown paths, query strings and hashes', () => {
  const view = (path) => publicPageView({ type: 'pageview', url: 'https://venue.example' + path });
  assert.equal(view('/admin/bookings/123'), null);
  assert.equal(view('/unexpected'), null);
  assert.equal(view('/availability'), null);
  assert.equal(view('/farmhouses/mango-grove?test=1#feedback').url, 'https://venue.example/farmhouses/mango-grove');
});

test('session checks reject methods other than GET', async () => {
  const res = response();
  await me({ method: 'POST', headers: {} }, res);
  assert.equal(res.code, 405);
  assert.equal(res.headers.Allow, 'GET');
});

test('login fails closed without a signing secret', async (t) => {
  const before = process.env.ADMIN_SESSION_SECRET;
  delete process.env.ADMIN_SESSION_SECRET;
  t.after(() => {
    if (before !== undefined) process.env.ADMIN_SESSION_SECRET = before;
  });
  const res = response();
  await login({ method: 'POST', body: {} }, res);
  assert.equal(res.code, 503);
  assert.equal(res.headers['Set-Cookie'], undefined);
  assert.doesNotMatch(res.data.error, /ADMIN_/);
});

test('password comparison requires an exact non-empty string', () => {
  const password = randomBytes(16).toString('hex');
  assert.equal(matchesPassword(password, password), true);
  assert.equal(matchesPassword('', ''), false);
  assert.equal(matchesPassword(password, undefined), false);
  for (const input of [null, [], {}, '', password + 'x', password + '\0', 'x'.repeat(300)]) {
    assert.equal(matchesPassword(input, password), false);
  }
});

test('padding preserves Unicode, embedded zeros and long credentials', () => {
  const value = '🌳سلام\0' + 'a'.repeat(300);
  assert.equal(matchesPassword(value, value), true);
  assert.equal(matchesPassword(value.slice(0, -1), value), false);
  assert.equal(matchesPassword(value.replace('\0', ''), value), false);
  assert.equal(matchesPassword('a', 'a\0'), false);
});

test('login counters isolate clients, hide addresses and reset each minute', async () => {
  const counts = new Map();
  const increment = async (key) => {
    assert.match(key, /^ahf:login:\d+:[a-f0-9]{64}$/);
    counts.set(key, (counts.get(key) || 0) + 1);
    return counts.get(key);
  };
  const secret = randomBytes(32);
  const attempt = (ip, now) => loginRetryAfter(
    { headers: { 'x-vercel-forwarded-for': ip } }, increment, secret, now
  );
  for (let i = 0; i < 8; i++) assert.equal(await attempt('192.0.2.1', 61000), 0);
  assert.equal(await attempt('192.0.2.1', 75000), 45);
  assert.equal(await attempt('192.0.2.2', 75000), 0);
  assert.equal(await attempt('192.0.2.1', 120000), 0);
});
