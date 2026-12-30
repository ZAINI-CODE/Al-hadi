import { isAuthenticated } from './_lib/auth.js';
import { getSettings, saveSettingsObject } from './_lib/kv.js';
import { guestDirectory, validateDirectory } from './_lib/venues.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  const admin = req.query?.scope === 'admin' || req.method === 'PUT';
  if (admin && !isAuthenticated(req)) return res.status(401).json({ error: 'Sign in again.' });
  if (!['GET', 'PUT'].includes(req.method)) return res.status(405).json({ error: 'Method not allowed.' });
  const current = await getSettings();
  if (req.method === 'GET') return res.status(200).json(admin ? current : guestDirectory(current));
  const stale = () => res.status(409).json({ error: 'The directory changed in another tab. Reload before editing.' });
  if (req.body?.revision !== current.revision) return stale();
  let next;
  try {
    next = validateDirectory(req.body, current);
  } catch (error) {
    return res.status(400).json({ error: error instanceof TypeError && !error.message.startsWith('Cannot') ?
      error.message : 'Invalid listing details.' });
  }
  if (Buffer.byteLength(JSON.stringify(next)) > 4400000) return res.status(413).json({ error: 'Directory too large. Replace legacy media.' });
  if (!(await saveSettingsObject(next, current.revision))) return stale();
  return res.status(200).json(next);
}
