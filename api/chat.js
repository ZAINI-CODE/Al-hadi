import { createHmac } from 'node:crypto';
import { database } from './_lib/db.js';
import { readDirectory } from './_lib/directory.js';
import { redis } from './_lib/kv.js';
import { answer } from './_lib/assistant.js';

const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const id = v => typeof v === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(v);

export function validInput(body) {
  if (!object(body) || Object.keys(body).some(k => !['question','language','memory','farmId'].includes(k))) return false;
  const { question, language = 'auto', memory = {}, farmId } = body;
  if (typeof question !== 'string' || !question.trim() || question.length > 420 ||
      /[\u0000-\u0008\u000b-\u001f\u007f]/.test(question) ||
      (farmId !== undefined && !id(farmId)) || !['auto','en','ur','roman'].includes(language)) return false;
  if (!object(memory) || (memory.ids && (!Array.isArray(memory.ids) || memory.ids.length > 3 || !memory.ids.every(id)))) return false;
  return (!memory.filters || object(memory.filters)) && Buffer.byteLength(JSON.stringify(body)) <= 4096;
}

export async function limit(store, key, seconds, cap) {
  const [count] = await store.multi().incr(key).expire(key, seconds).exec();
  return Number.isSafeInteger(count) && count > 0 && count <= cap;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  const fail = code => res.status(code).json({ error: code === 429 ? 'Please wait a minute.' : 'Unable to answer this question.' });
  if (req.method !== 'POST') return fail(405);
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return fail(415);
  if (req.headers['sec-fetch-site'] === 'cross-site') return fail(403);
  if (!validInput(req.body)) return fail(400);
  try {
    const address = (req.headers['x-vercel-forwarded-for'] || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
    const caller = createHmac('sha256', process.env.ADMIN_SESSION_SECRET).update('assistant:'+address).digest('hex');
    const minute = Math.floor(Date.now()/60000);
    if (!await limit(redis, `ask:${minute}:${caller}`, 120, 12)) {
      res.setHeader('Retry-After', '60');
      return fail(429);
    }
    // One budget across all regions. Errors in this allowance disable only hosted AI.
    const reserve = () => limit(redis, 'inference:'+new Date().toISOString().slice(0,10), 172800, 70);
    const current = await readDirectory(database(), true);
    return res.status(200).json(await answer(req.body, current, { reserve }));
  } catch {
    return fail(503);
  }
}
