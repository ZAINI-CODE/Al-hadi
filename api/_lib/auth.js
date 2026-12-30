// api/_lib/auth.js
//
// A deliberately small session system: one password (ADMIN_PASSWORD env
// var), one signed cookie. No user accounts, no database table for
// sessions — this protects a single admin area for a single small
// business, not a multi-user product.
//
// The cookie stores an expiry timestamp plus an HMAC signature of that
// timestamp, signed with ADMIN_SESSION_SECRET. Anyone without that secret
// can't forge a valid cookie, and the timestamp lets sessions expire.
import crypto from 'crypto';

const COOKIE_NAME = 'ahf_admin_session';
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function getSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    throw new Error('ADMIN_SESSION_SECRET environment variable is not set.');
  }
  return secret;
}

function sign(value) {
  return crypto.createHmac('sha256', getSecret()).update(value).digest('hex');
}

export function createSessionCookie() {
  const expiresAt = Date.now() + SESSION_DURATION_MS;
  const signature = sign(String(expiresAt));
  const value = `${expiresAt}.${signature}`;
  const maxAge = Math.floor(SESSION_DURATION_MS / 1000);
  return `${COOKIE_NAME}=${value}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAge}`;
}

export function clearSessionCookie() {
  return `${COOKIE_NAME}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`;
}

function parseCookies(cookieHeader) {
  const out = Object.create(null);
  if (!cookieHeader) return out;
  cookieHeader.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx === -1) return;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    out[key] = decodeURIComponent(val);
  });
  return out;
}

export function isAuthenticated(req) {
  try {
    const cookies = parseCookies(req.headers.cookie);
    const raw = cookies[COOKIE_NAME];
    if (!/^\d{13}\.[a-f0-9]{64}$/.test(raw || '')) return false;
    const [expiresAtStr, signature] = raw.split('.');
    const expected = sign(expiresAtStr);
    const sigBuf = Buffer.from(signature, 'hex');
    const expectedBuf = Buffer.from(expected, 'hex');
    if (sigBuf.length !== expectedBuf.length) return false;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;
    return Number(expiresAtStr) > Date.now();
  } catch {
    return false;
  }
}

// Wrap any handler that should 401 for non-admins.
export function requireAdmin(handler) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store');
    if (!isAuthenticated(req)) {
      res.status(401).json({ error: 'Not authenticated.' });
      return;
    }
    return handler(req, res);
  };
}
