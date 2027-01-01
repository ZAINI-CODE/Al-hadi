import { isAuthenticated } from './_lib/auth.js';
import { getSettings, redis, beforeCutover } from './_lib/kv.js';
import { feedbackKeys, feedbackRecord } from './_lib/feedback.js';

const INDEX = 'ff:feedback:recent';
const key = id => 'ff:message:' + id;
const lifetime = 180 * 86400;

export default async function handler(req, res) {
  if (req.method === 'GET') return legacy(req, res);
  return beforeCutover(() => legacy(req, res));
}

async function legacy(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  const fail = (status, error) => res.status(status).json({ error });
  if (req.method === 'POST') {
    if (!req.headers['content-type']?.startsWith('application/json')) return fail(415, 'Send a JSON form.');
    const record = feedbackRecord(req.body, (await getSettings()).farms);
    if (!record) return fail(400, 'Choose a listed venue, a rating and a comment of 5–600 characters.');
    const [limit, duplicate] = feedbackKeys(req, record);
    const [count] = await redis.multi().incr(limit).expire(limit, 60).exec();
    if (count > 5) return fail(429, 'Please wait a minute before trying again.');
    if (!(await redis.set(duplicate, 1, { nx: true, ex: 90 }))) return fail(409, 'This comment was already received.');
    await redis.multi()
      .set(key(record.id), record, { ex: lifetime })
      .zadd(INDEX, { member: record.id, score: record.createdAt })
      .zremrangebyscore(INDEX, 0, Date.now() - lifetime * 1000).exec();
    return res.status(201).json({ ok: true });
  }
  if (!isAuthenticated(req)) return fail(401, 'Sign in first.');
  if (req.method === 'GET') {
    const offset = Math.max(0, parseInt(req.query?.offset, 10) || 0);
    const ids = await redis.zrange(INDEX, offset, offset + 49, { rev: true });
    const rows = ids.length ? await redis.mget(...ids.map(key)) : [];
    return res.status(200).json({ items: rows.filter(Boolean), more: ids.length === 50 });
  }
  const id = req.body?.id;
  if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/.test(id)) return fail(400, 'Invalid feedback ID.');
  if (req.method === 'DELETE') {
    await redis.multi().del(key(id)).zrem(INDEX, id).exec();
    return res.status(200).json({ ok: true });
  }
  if (req.method !== 'PATCH' || typeof req.body.reviewed !== 'boolean') return fail(405, 'Invalid review action.');
  const record = await redis.get(key(id));
  if (!record) return fail(404, 'Feedback no longer exists.');
  record.reviewed = req.body.reviewed;
  await redis.set(key(id), record, { xx: true, keepTtl: true });
  return res.status(200).json(record);
}
