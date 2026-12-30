import { randomUUID, createHmac } from 'node:crypto';

export function feedbackRecord(body, farms) {
  const farm = farms.find(f => f.listed && f.id === body?.farmId);
  const comment = typeof body?.comment === 'string' ? body.comment.trim() : '';
  if (!farm || !Number.isInteger(body.rating) || body.rating < 1 || body.rating > 5 ||
      comment.length < 5 || comment.length > 600 || body.website) return null;
  const topics = ['Visit', 'Facilities', 'Cleanliness', 'Staff', 'Pricing', 'Website'];
  return { id: randomUUID(), farmId: farm.id, rating: body.rating, comment,
    topic: topics.includes(body.topic) ? body.topic : 'Visit', createdAt: Date.now(), reviewed: false };
}

export function feedbackKeys(req, record) {
  const address = req.headers['x-vercel-forwarded-for'] || req.headers['x-forwarded-for'] || 'local';
  const digest = value => createHmac('sha256', process.env.ADMIN_SESSION_SECRET).update(value).digest('hex');
  const sender = digest(String(address).split(',')[0].trim());
  return ['ff:limit:' + sender, 'ff:dup:' + digest(sender + record.farmId + record.comment)];
}
