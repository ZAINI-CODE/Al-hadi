// api/settings.js
// GET is public — the public site needs business name, logo, contact info,
// facilities, and gallery to render. Nothing in settings is sensitive (no
// customer or payment data lives here), so only writes are admin-gated.
import { isAuthenticated } from './_lib/auth.js';
import { getSettings, saveSettingsObject } from './_lib/kv.js';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const settings = await getSettings();
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    res.status(200).json(settings);
    return;
  }

  if (req.method === 'PUT') {
    if (!isAuthenticated(req)) {
      res.status(401).json({ error: 'Not authenticated.' });
      return;
    }
    const payload = req.body || {};
    if (!payload.businessName || !payload.businessName.trim()) {
      res.status(400).json({ error: 'Business name is required.' });
      return;
    }
    const saved = await saveSettingsObject(payload);
    res.status(200).json(saved);
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
