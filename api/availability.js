// api/availability.js
// Public — no authentication. Returns ONLY which date + slot combinations
// are booked. Never returns customer names, phone numbers, notes, or any
// payment figures. This is the one place a booking's public "shape" is
// produced, via toPublicAvailability().
import { getBookings } from './_lib/kv.js';
import { toPublicAvailability } from './_lib/bookings-logic.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const bookings = await getBookings();
  const publicView = bookings.map(toPublicAvailability);
  // Public data changes rarely enough that a short edge cache is a nice
  // free performance win, while staying fresh within a minute of a new booking.
  res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
  res.status(200).json(publicView);
}
