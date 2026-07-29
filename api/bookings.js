// api/bookings.js
// Admin-only. GET returns full booking records (names, phones, payments —
// everything). POST creates, PUT updates, DELETE removes by ?id=.
import { requireAdmin } from './_lib/auth.js';
import { getBookings, saveBookingsList, getSettings } from './_lib/kv.js';
import { generateBookingId, findConflict, validateBookingPayload, buildBookingRecord } from './_lib/bookings-logic.js';

async function handler(req, res) {
  if (req.method === 'GET') {
    const bookings = await getBookings();
    res.status(200).json(bookings);
    return;
  }

  if (req.method === 'POST') {
    const payload = req.body || {};
    const error = validateBookingPayload(payload);
    if (error) {
      res.status(400).json({ error });
      return;
    }

    const bookings = await getBookings();
    const conflict = findConflict(bookings, { date: payload.date, slot: payload.slot });
    if (conflict) {
      res.status(409).json({ error: 'Al Hadi Farmhouse is already booked for this date and time slot.' });
      return;
    }

    const settings = await getSettings();
    const id = generateBookingId(bookings);
    const record = buildBookingRecord(payload, { id, businessName: settings.businessName });
    bookings.push(record);
    await saveBookingsList(bookings);
    res.status(201).json(record);
    return;
  }

  if (req.method === 'PUT') {
    const payload = req.body || {};
    if (!payload.id) {
      res.status(400).json({ error: 'Missing booking id.' });
      return;
    }
    const error = validateBookingPayload(payload);
    if (error) {
      res.status(400).json({ error });
      return;
    }

    const bookings = await getBookings();
    const idx = bookings.findIndex((b) => b.id === payload.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }

    const conflict = findConflict(bookings, { date: payload.date, slot: payload.slot, excludeId: payload.id });
    if (conflict) {
      res.status(409).json({ error: 'Al Hadi Farmhouse is already booked for this date and time slot.' });
      return;
    }

    const settings = await getSettings();
    const record = buildBookingRecord(payload, {
      id: payload.id,
      createdAt: bookings[idx].createdAt,
      businessName: settings.businessName
    });
    bookings[idx] = record;
    await saveBookingsList(bookings);
    res.status(200).json(record);
    return;
  }

  if (req.method === 'DELETE') {
    const id = req.query?.id;
    if (!id) {
      res.status(400).json({ error: 'Missing booking id.' });
      return;
    }
    const bookings = await getBookings();
    const next = bookings.filter((b) => b.id !== id);
    await saveBookingsList(next);
    res.status(200).json({ ok: true });
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}

export default requireAdmin(handler);
