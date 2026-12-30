// api/login.js
import { createSessionCookie } from './_lib/auth.js';
import { loginRetryAfter, matchesPassword } from './_lib/login-policy.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;
  const unavailable = () => res.status(503).json({ error: 'Admin sign-in is temporarily unavailable.' });
  if (!password || !secret) return unavailable();

  if (process.env.VERCEL === '1') {
    try {
      const { countLoginAttempts } = await import('./_lib/kv.js');
      const retry = await loginRetryAfter(req, countLoginAttempts, secret);
      if (retry) {
        res.setHeader('Retry-After', String(retry));
        return res.status(429).json({ error: 'Too many attempts. Try again shortly.' });
      }
    } catch {
      return unavailable();
    }
  }

  if (!matchesPassword(req.body?.password, password, secret)) {
    res.status(401).json({ error: 'Incorrect password.' });
    return;
  }

  res.setHeader('Set-Cookie', createSessionCookie());
  res.status(200).json({ ok: true });
}
