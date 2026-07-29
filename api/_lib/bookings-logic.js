// api/_lib/bookings-logic.js
//
// Pure business logic, no I/O — kept separate from kv.js so it's easy to
// unit-test and impossible to accidentally call the database twice.

export const TIME_SLOTS = {
  Morning: { label: 'Morning', timing: '10:00 AM - 4:00 PM' },
  Evening: { label: 'Evening', timing: '5:00 PM - 11:00 PM' },
  Night: { label: 'Night', timing: '11:45 PM - 6:00 AM' }
};

export function generateBookingId(existingBookings) {
  const year = new Date().getFullYear();
  const nums = existingBookings
    .map((b) => b.id.match(/AHF-(\d{4})-(\d+)/))
    .filter((m) => m && parseInt(m[1], 10) === year)
    .map((m) => parseInt(m[2], 10));
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `AHF-${year}-${String(next).padStart(3, '0')}`;
}

export function findConflict(bookings, { date, slot, excludeId }) {
  return bookings.find((b) => b.id !== excludeId && b.date === date && b.slot === slot);
}

export function validateBookingPayload(payload) {
  const required = ['customerName', 'phone', 'date', 'slot', 'guests', 'total'];
  for (const field of required) {
    if (payload[field] === undefined || payload[field] === null || payload[field] === '') {
      return `Missing required field: ${field}`;
    }
  }
  if (!TIME_SLOTS[payload.slot]) {
    return `Invalid time slot: ${payload.slot}`;
  }
  return null;
}

export function buildBookingRecord(payload, { id, createdAt, businessName }) {
  const total = Number(payload.total) || 0;
  const advance = Number(payload.advance) || 0;
  return {
    id,
    farmName: businessName,
    customerName: String(payload.customerName).trim(),
    phone: String(payload.phone).trim(),
    date: payload.date,
    slot: payload.slot,
    eventType: payload.eventType || '',
    guests: Number(payload.guests) || 0,
    total,
    advance,
    remaining: Math.max(total - advance, 0),
    notes: (payload.notes || '').trim(),
    createdAt: createdAt || Date.now()
  };
}

// The public availability endpoint must never leak names, phones, or money —
// this is the one function allowed to shape a "public view" of a booking.
export function toPublicAvailability(booking) {
  return { date: booking.date, slot: booking.slot };
}
