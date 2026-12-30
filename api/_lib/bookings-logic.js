// api/_lib/bookings-logic.js
//
// Pure business logic, no I/O — kept separate from kv.js so it's easy to
// unit-test and impossible to accidentally call the database twice.

export const TIME_SLOTS = {
  Morning: { label: 'Morning', timing: '10:00 AM - 4:00 PM' },
  Evening: { label: 'Evening', timing: '5:00 PM - 11:00 PM' },
  Night: { label: 'Night', timing: '1:00 AM - 6:00 AM' }
};

// "Custom" has no fixed timing — the admin provides customStart/customEnd
// per booking instead. It's valid as a `slot` value but deliberately isn't
// in TIME_SLOTS above, since that map is specifically "slots with a known
// fixed timing."
export const CUSTOM_SLOT_KEY = 'Custom';

export function generateBookingId(existingBookings) {
  const year = new Date().getFullYear();
  const nums = existingBookings
    .map((b) => b.id.match(/AHF-(\d{4})-(\d+)/))
    .filter((m) => m && parseInt(m[1], 10) === year)
    .map((m) => parseInt(m[2], 10));
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `AHF-${year}-${String(next).padStart(3, '0')}`;
}

// Note: for Custom-timed bookings this only checks date+slot equality, not
// actual time-range overlap against fixed slots or other Custom bookings —
// admins should sanity-check the calendar for that day before confirming a
// custom-time booking. Doing full interval-overlap detection was left out
// to keep this simple; worth revisiting if Custom bookings become common.
export function findConflict(bookings, { date, slot, excludeId, farmId = 'al-hadi' }) {
  return bookings.find((b) => b.id !== excludeId && (b.farmId || 'al-hadi') === farmId && b.date === date && b.slot === slot);
}

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validateBookingPayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return 'Invalid booking.';
  for (const field of ['customerName', 'phone']) {
    if (typeof payload[field] !== 'string' || !payload[field].trim()) {
      return `Missing required field: ${field}`;
    }
  }
  for (const field of ['address', 'eventType', 'notes']) {
    if (payload[field] != null && typeof payload[field] !== 'string') return `Invalid ${field}.`;
  }
  if (payload.farmId !== undefined && (typeof payload.farmId !== 'string' || !/^[a-z0-9-]{1,60}$/.test(payload.farmId))) return 'Invalid venue.';
  if (!validDate(payload.date)) return 'Choose a valid booking date.';
  if (payload.slot === CUSTOM_SLOT_KEY) {
    const time = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (![payload.customStart, payload.customEnd].every((v) => typeof v === 'string' && time.test(v))) {
      return 'Custom time slot needs both a start and end time.';
    }
  } else if (typeof payload.slot !== 'string' || !Object.hasOwn(TIME_SLOTS, payload.slot)) {
    return 'Invalid time slot.';
  }
  if (!Number.isSafeInteger(payload.guests) || payload.guests < 1) return 'Enter a positive guest count.';
  if (![payload.total, payload.advance ?? 0].every((v) => Number.isFinite(v) && v >= 0)) {
    return 'Enter valid non-negative payment amounts.';
  }
  return null;
}

// Reject the entire file before replacing any records. Clearing uses a separate action.
export function validateBackup(bookings) {
  if (!Array.isArray(bookings) || bookings.length === 0) return 'Select a non-empty bookings backup.';
  const ids = new Set();
  const slots = new Set();
  for (const [index, record] of bookings.entries()) {
    const error = validateBookingPayload(record);
    if (error) return `Booking ${index + 1}: ${error}`;
    if (typeof record.id !== 'string' || !/^AHF-\d{4}-\d+$/.test(record.id) || ids.has(record.id)) {
      return `Booking ${index + 1} has a missing, invalid or duplicate ID.`;
    }
    const slot = (record.farmId || 'al-hadi') + '/' + record.date + '/' + record.slot;
    if (slots.has(slot)) return `Booking ${index + 1} duplicates a venue, date and slot.`;
    if (!Number.isFinite(record.createdAt) || record.createdAt <= 0 ||
        record.remaining !== Math.max(record.total - (record.advance ?? 0), 0)) {
      return `Booking ${index + 1} has an invalid timestamp or balance.`;
    }
    ids.add(record.id);
    slots.add(slot);
  }
  return null;
}

export function buildBookingRecord(payload, { id, createdAt, businessName }) {
  const total = Number(payload.total) || 0;
  const advance = Number(payload.advance) || 0;
  return {
    id,
    farmId: payload.farmId || 'al-hadi',
    farmName: businessName,
    customerName: String(payload.customerName).trim(),
    phone: String(payload.phone).trim(),
    address: (payload.address || '').trim(),
    date: payload.date,
    slot: payload.slot,
    customStart: payload.slot === CUSTOM_SLOT_KEY ? payload.customStart || '' : '',
    customEnd: payload.slot === CUSTOM_SLOT_KEY ? payload.customEnd || '' : '',
    eventType: payload.eventType || '',
    guests: Number(payload.guests) || 0,
    total,
    advance,
    remaining: Math.max(total - advance, 0),
    notes: (payload.notes || '').trim(),
    createdAt: createdAt || Date.now()
  };
}
