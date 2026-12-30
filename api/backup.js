// api/backup.js
// Admin-only. POST { bookings: [...] } replaces all bookings (used for
// restoring an exported bookings.json). DELETE clears every booking.
// Export doesn't need its own endpoint — the admin already gets full data
// from GET /api/bookings, and the frontend turns that into a downloadable
// file client-side.
import { requireAdmin } from './_lib/auth.js';
import { validateBackup } from './_lib/bookings-logic.js';
import { getSettings, saveBookingsList } from './_lib/kv.js';

async function handler(req, res) {
  if (req.method === 'POST') {
    const { bookings } = req.body || {};
    const error = validateBackup(bookings);
    if (error) {
      res.status(400).json({ error });
      return;
    }
    const { farms } = await getSettings();
    if (bookings.some(row => !farms.some(f => f.id === (row.farmId || 'al-hadi')))) {
      return res.status(400).json({ error: 'A backup entry belongs to an unknown farmhouse.' });
    }
    await saveBookingsList(bookings);
    res.status(200).json({ ok: true, count: bookings.length });
    return;
  }

  if (req.method === 'DELETE') {
    await saveBookingsList([]);
    res.status(200).json({ ok: true });
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}

export default requireAdmin(handler);
