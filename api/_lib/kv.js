import { Redis } from '@upstash/redis';

// Direct Upstash credentials or the Vercel Marketplace integration.

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN
});

export async function countLoginAttempts(key) {
  // Expire the counter even when a request is interrupted.
  const [count] = await redis.multi().incr(key).expire(key, 120).exec();
  if (!Number.isInteger(count)) throw new Error('Login counter unavailable.');
  return count;
}
