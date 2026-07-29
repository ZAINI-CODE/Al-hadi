// api/backup.js
// Admin-only. POST { bookings: [...] } replaces all bookings (used for
// restoring an exported bookings.json). DELETE clears every booking.
// Export doesn't need its own endpoint — the admin already gets full data
// from GET /api/bookings, and the frontend turns that into a downloadable
// file client-side.
import { requireAdmin } from './_lib/auth.js';
import { saveBookingsList } from './_lib/kv.js';

async function handler(req, res) {
  if (req.method === 'POST') {
    const { bookings } = req.body || {};
    if (!Array.isArray(bookings)) {
      res.status(400).json({ error: 'Expected { bookings: [...] }' });
      return;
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
