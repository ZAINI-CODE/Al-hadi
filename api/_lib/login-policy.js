import { createHmac, timingSafeEqual } from 'node:crypto';

export function matchesPassword(value, password, secret) {
  if (typeof value !== 'string' || !value || !password || !secret) return false;
  const digest = (input) => createHmac('sha256', secret).update(input).digest();
  return timingSafeEqual(digest(value), digest(password));
}

export async function loginRetryAfter(req, countAttempts, secret, now = Date.now()) {
  const address = req.headers?.['x-vercel-forwarded-for'] || req.headers?.['x-forwarded-for'] || 'unknown';
  const minute = Math.floor(now / 60000);
  // Avoid writing the visitor's address to Redis.
  const id = createHmac('sha256', secret).update(String(address).split(',')[0].trim()).digest('hex');
  const count = await countAttempts(`ahf:login:${minute}:${id}`);
  return count > 8 ? 60 - (Math.floor(now / 1000) % 60) : 0;
}
