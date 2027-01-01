import { FIRST_FARM } from './venues.js';
import { generateBookingId, buildBookingRecord } from './bookings-logic.js';

export async function readBookings(sql) {
  const rows = await sql`SELECT id, venue_id, to_char(event_date,'YYYY-MM-DD') AS date, slot, details
    FROM farmhouse.bookings ORDER BY (details->>'createdAt')::bigint, id`;
  return rows.map(({ id, venue_id, date, slot, details }) => ({
    ...details, id, farmId: venue_id, date, slot
  }));
}

export async function replaceBookings(tx, bookings) {
  await tx`LOCK TABLE farmhouse.bookings IN SHARE ROW EXCLUSIVE MODE`;
  await tx`DELETE FROM farmhouse.bookings`;
  if (bookings.length) await tx`INSERT INTO farmhouse.bookings (id,venue_id,event_date,slot,details)
    SELECT b->>'id', COALESCE(NULLIF(b->>'farmId',''), ${FIRST_FARM}), (b->>'date')::date, b->>'slot',
      b - 'id' - 'farmId' - 'date' - 'slot' FROM jsonb_array_elements(${tx.json(bookings)}::jsonb) b`;
}

export async function saveBooking(tx, payload, edit) {
  // Serialize ID allocation and bulk restores. PostgreSQL enforces unique venue slots too.
  await tx`LOCK TABLE farmhouse.bookings IN SHARE ROW EXCLUSIVE MODE`;
  const [farm] = await tx`SELECT name FROM farmhouse.venues WHERE id=${payload.farmId || FIRST_FARM}`;
  if (!farm) return { status: 400, body: { error: 'Choose a valid farmhouse.' } };
  let id, createdAt;
  let midnightStart = payload.slot === 'Night';
  if (edit) {
    const [existing] = await tx`SELECT details, slot, venue_id, to_char(event_date, 'YYYY-MM-DD') AS date FROM farmhouse.bookings WHERE id=${payload.id}`;
    if (!existing) return { status: 404, body: { error: 'Booking not found.' } };
    id = payload.id;
    createdAt = existing.details.createdAt;
    if (existing.slot === 'Night' && existing.date === payload.date && existing.venue_id === payload.farmId) {
      midnightStart = !!existing.details.midnightStart;
    }
  } else {
    id = generateBookingId(await tx`SELECT id FROM farmhouse.bookings`);
  }
  const record = buildBookingRecord(payload, { id, createdAt, businessName: farm.name });
  if (midnightStart) record.midnightStart = true;
  const { farmId, date, slot, id: key, ...details } = record;
  if (edit) {
    await tx`UPDATE farmhouse.bookings SET venue_id=${farmId}, event_date=${date}, slot=${slot},
      details=${tx.json(details)} WHERE id=${key}`;
  } else {
    await tx`INSERT INTO farmhouse.bookings(id,venue_id,event_date,slot,details)
      VALUES (${key},${farmId},${date},${slot},${tx.json(details)})`;
  }
  return { status: edit ? 200 : 201, body: record };
}

export const retention = 180 * 86400 * 1000;

export async function insertFeedback(sql, entries) {
  if (!entries.length) return;
  await sql`INSERT INTO farmhouse.feedback(id,venue_id,rating,topic,comment,reviewed,created_at,expires_at)
    SELECT id, "farmId", rating, topic, comment, reviewed, "createdAt", "createdAt"+${retention}::bigint
    FROM jsonb_to_recordset(${sql.json(entries)}::jsonb)
      AS f(id uuid, "farmId" text, rating int, topic text, comment text, reviewed boolean, "createdAt" bigint)`;
}

function feedback(row) {
  return { id: row.id, farmId: row.venue_id, rating: row.rating, topic: row.topic, comment: row.comment,
    reviewed: row.reviewed, createdAt: Number(row.created_at) };
}

export async function readFeedback(sql, offset = 0, limit = 50, now = Date.now()) {
  const rows = await sql`SELECT * FROM farmhouse.feedback WHERE expires_at > ${now}
    ORDER BY created_at DESC, id DESC LIMIT ${limit} OFFSET ${offset}`;
  return rows.map(feedback);
}

export async function setReviewed(sql, id, reviewed) {
  const [row] = await sql`UPDATE farmhouse.feedback SET reviewed=${reviewed}
    WHERE id=${id} AND expires_at > ${Date.now()} RETURNING *`;
  return row && feedback(row);
}
