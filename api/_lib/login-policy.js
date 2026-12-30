import { createHmac, timingSafeEqual } from 'node:crypto';

export function matchesPassword(value, password) {
  if (typeof value !== 'string' || !value || typeof password !== 'string' || !password) return false;

  // ADMIN_PASSWORD is already provided by the environment. Compare in memory
  // without deriving or storing a password hash. Include the length so trailing
  // zeroes cannot be mistaken for padding.
  const width = Math.max(256, password.length);
  if (value.length > width) return false;
  function padded(input) {
    const bytes = Buffer.alloc(4 + width * 2);
    bytes.writeUInt32BE(input.length);
    bytes.write(input, 4, 'utf16le');
    return bytes;
  }
  return timingSafeEqual(padded(value), padded(password));
}

export async function loginRetryAfter(req, countAttempts, secret, now = Date.now()) {
  const address = req.headers?.['x-vercel-forwarded-for'] || req.headers?.['x-forwarded-for'] || 'unknown';
  const minute = Math.floor(now / 60000);
  // Avoid writing the visitor's address to Redis.
  const id = createHmac('sha256', secret).update(String(address).split(',')[0].trim()).digest('hex');
  const count = await countAttempts(`ahf:login:${minute}:${id}`);
  return count > 8 ? 60 - (Math.floor(now / 1000) % 60) : 0;
}
