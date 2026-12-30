import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createSessionCookie, isAuthenticated, requireAdmin } from '../api/_lib/auth.js';
import login from '../api/login.js';
import logout from '../api/logout.js';
import me from '../api/me.js';
import { publicPageView } from '../src/services/analytics.js';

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
  for (const path of ['/api/me', '/api/bookings?id=1', '/api/settings', '/api/availability', '/api/backup']) {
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
    keys: async () => ['al-hadi-farmhouse-v1', 'al-hadi-farmhouse-v2', 'other'],
    delete: async (key) => removed.push(key)
  });
  let activation;
  handlers.activate({ waitUntil(promise) { activation = promise; } });
  await activation;
  assert.deepEqual(removed, ['al-hadi-farmhouse-v1']);
});

test('analytics omits admin pages, unknown paths, query strings and hashes', () => {
  const view = (path) => publicPageView({ type: 'pageview', url: 'https://venue.example' + path });
  assert.equal(view('/admin/bookings/123'), null);
  assert.equal(view('/unexpected'), null);
  assert.equal(view('/availability?date=2027-01-04#details').url, 'https://venue.example/availability');
});
