import { isAuthenticated } from './_lib/auth.js';
import { database } from './_lib/db.js';
import { insertFeedback, readFeedback, setReviewed } from './_lib/records.js';
import { redis } from './_lib/kv.js';
import { feedbackKeys, feedbackRecord } from './_lib/feedback.js';

export default async function handler(req, res) {
  try {
    return await feedback(req, res);
  } catch {
    return res.status(503).json({ error: 'Feedback is temporarily unavailable.' });
  }
}

async function feedback(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  const fail = (status, error) => res.status(status).json({ error });
  if (req.method === 'POST') {
    if (!req.headers['content-type']?.startsWith('application/json')) return fail(415, 'Send a JSON form.');
    const farms = await database()`SELECT id, listed FROM farmhouse.venues WHERE listed`;
    const record = feedbackRecord(req.body, farms);
    if (!record) return fail(400, 'Choose a listed venue, a rating and a comment of 5–600 characters.');
    const [limit, duplicate] = feedbackKeys(req, record);
    const [count] = await redis.multi().incr(limit).expire(limit, 60).exec();
    if (count > 5) return fail(429, 'Please wait a minute before trying again.');
    if (!(await redis.set(duplicate, 1, { nx: true, ex: 90 }))) return fail(409, 'This comment was already received.');
    await insertFeedback(database(), [record]);
    return res.status(201).json({ ok: true });
  }
  if (!isAuthenticated(req)) return fail(401, 'Sign in first.');
  const sql = database();
  if (req.method === 'GET') {
    const offset = Math.min(10000000, Math.max(0, parseInt(req.query?.offset, 10) || 0));
    const rows = await readFeedback(sql, offset, 51);
    return res.status(200).json({ items: rows.slice(0, 50), more: rows.length > 50 });
  }
  const id = req.body?.id;
  if (typeof id !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id)) {
    return fail(400, 'Invalid feedback ID.');
  }
  if (req.method === 'DELETE') {
    await sql`DELETE FROM farmhouse.feedback WHERE id=${id}`;
    return res.status(200).json({ ok: true });
  }
  if (req.method !== 'PATCH' || typeof req.body.reviewed !== 'boolean') return fail(405, 'Invalid review action.');
  const record = await setReviewed(sql, id, req.body.reviewed);
  return record ? res.status(200).json(record) : fail(404, 'Feedback no longer exists.');
}
