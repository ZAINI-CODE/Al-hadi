import { requireAdmin } from './_lib/auth.js';
import { database } from './_lib/db.js';
import { readBookings, saveBooking } from './_lib/records.js';
import { validateBookingPayload } from './_lib/bookings-logic.js';

async function handler(req, res) {
  const fail = (status, error) => res.status(status).json({ error });
  try {
    const sql = database();
    if (req.method === 'GET') return res.status(200).json(await readBookings(sql));
    if (req.method === 'DELETE') {
      const id = req.query?.id;
      if (typeof id !== 'string' || !id) return fail(400, 'Missing booking ID.');
      await sql`DELETE FROM farmhouse.bookings WHERE id=${id}`;
      return res.status(200).json({ ok: true });
    }
    if (!['POST','PUT'].includes(req.method)) return fail(405, 'Method not allowed.');
    const edit = req.method === 'PUT';
    const payload = req.body;
    if (edit && (typeof payload?.id !== 'string' || !payload.id)) return fail(400, 'Missing booking ID.');
    const error = validateBookingPayload(payload);
    if (error) return fail(400, error);
    const result = await sql.begin(tx => saveBooking(tx, payload, edit));
    return res.status(result.status).json(result.body);
  } catch (error) {
    if (error.code === '23505') return fail(409, 'This farmhouse is already booked for this date and time slot.');
    return fail(503, 'Bookings are temporarily unavailable. Reload before retrying.');
  }
}

export default requireAdmin(handler);
