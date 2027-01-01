import { requireAdmin } from './_lib/auth.js';
import { validateBackup } from './_lib/bookings-logic.js';
import { database } from './_lib/db.js';
import { replaceBookings } from './_lib/records.js';

async function handler(req, res) {
  if (!['POST','DELETE'].includes(req.method)) return res.status(405).json({ error: 'Method not allowed.' });
  const bookings = req.method === 'DELETE' ? [] : req.body?.bookings;
  if (req.method === 'POST') {
    const error = validateBackup(bookings);
    if (error) return res.status(400).json({ error });
  }
  try {
    await database().begin(tx => replaceBookings(tx, bookings));
    return res.status(200).json({ ok: true, count: bookings.length });
  } catch (error) {
    if (error.code === '23503') return res.status(400).json({ error: 'A backup entry belongs to an unknown farmhouse.' });
    return res.status(503).json({ error: 'Backup unavailable. Reload before retrying.' });
  }
}

export default requireAdmin(handler);
