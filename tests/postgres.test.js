import test from 'node:test';
import assert from 'node:assert/strict';
import postgres from 'postgres';
import { importLahore, mergeCatalogue, readPhoto } from '../scripts/import-lahore.js';
import catalogue from '../data/lahore.json' with { type: 'json' };
import { validateDirectory } from '../api/_lib/venues.js';
import { initialFarms, guestDirectory } from '../api/_lib/venues.js';
import { readDirectory, writeDirectory } from '../api/_lib/directory.js';
import { readBookings, saveBooking, replaceBookings, readFeedback, retention, setReviewed } from '../api/_lib/records.js';
import { slotPricing } from '../src/services/constants.js';
import { setSlotRates } from '../scripts/slot-rates.js';
import { migrate } from '../scripts/migrate.js';
import { sourceSnapshot } from '../scripts/legacy.js';

const now = Date.now();
const sample = { id: 'bef53257-1c10-4171-a7fb-da41e535c1ce', farmId: 'al-hadi', reviewed: false,
  createdAt: now - 10000, comment: 'Clean gardens', rating: 5, topic: 'Visit' };
const settings = { revision: 'first', whatsapp: '923140643152', defaultNote: 'Private', farms: initialFarms() };
const payload = { customerName: 'Test Guest', phone: '000', guests: 20, date: '2030-02-01',
  slot: 'Morning', total: 500, advance: 100, farmId: 'al-hadi' };
const booking = { ...payload, id: 'AHF-2030-005', remaining: 400, createdAt: now };
const load = async () => structuredClone({ settings, bookings: [booking], feedback: [sample] });

test('legacy import assigns old bookings and excludes expired messages', async () => {
  const { farmId, ...old } = booking;
  const expired = { ...sample, id: 'expired', createdAt: now - retention };
  const source = { get: async k => k === 'al_hadi_bookings' ? [old] : null,
    zrange: async () => [sample.id, 'expired', 'missing'], mget: async () => [sample, expired, null] };
  const copy = await sourceSnapshot(source, now);
  assert.deepEqual(copy.bookings, [booking]);
  assert.deepEqual(copy.feedback, [sample]);
  assert.deepEqual(copy.settings.farms, initialFarms());
  await assert.rejects(sourceSnapshot({ ...source, get: async k => k === 'al_hadi_bookings' ? {} : null }));
});

const photos = catalogue.flatMap(f => f.photos);
const urls = new Map(photos.map(p => [p.sha, `https://test.public.blob.vercel-storage.com/venues/lahore-${p.sha}.${p.ext}`]));

test('Lahore catalogue preserves history, rate periods and private settings', async () => {
  assert.equal(urls.size, photos.length);
  for (const p of photos) assert.match(p.sha, /^[a-f0-9]{64}$/);
  const next = mergeCatalogue(settings, urls);
  const guest = guestDirectory(next);
  assert.equal(guest.farms.filter(f => f.area.endsWith('Bedian Road, Lahore')).length, 21);
  assert.equal(guest.farms.filter(f => f.area.endsWith('Barki Road, Lahore')).length, 5);
  assert.equal(guest.farms.length, 26);
  assert.equal(guest.defaultNote, undefined);
  assert.ok(guest.farms.every(f => f.photos.length >= 2 && !f.example && !f.source && !f.photos[0].url));
  assert.deepEqual(next.farms.slice(-3), settings.farms.map(f => ({ ...f, listed: false })));
  assert.throws(() => mergeCatalogue(next, urls));
  assert.throws(() => mergeCatalogue(settings, new Map()));
  const changed = structuredClone(settings);
  changed.farms[0].example = false;
  changed.farms[0].name = 'Edited venue';
  assert.deepEqual(mergeCatalogue(changed, urls).farms.at(-3), changed.farms[0]);
  const saved = validateDirectory(next, next);
  assert.deepEqual(saved.farms, next.farms);
  const twoRates = saved.farms.find(f => f.pricing.day);
  assert.equal(twoRates.pricing.night, 50000);
  assert.equal(twoRates.pricing.day, 50000);
  twoRates.pricing.event = -20;
  assert.throws(() => validateDirectory(saved, next));
  await assert.rejects(readPhoto({ url: 'https://example.org/photo.jpg' }), /Invalid image origin/);
});

const db = process.env.TEST_PG_DATABASE;
test('verify migration, isolation, stale edits, payment records and concurrency', { skip: !db }, async t => {
  // Local, disposable databases only. Never load POSTGRES_URL from the app.
  assert.match(db, /^[a-z0-9_]+_test$/);
  const sql = postgres({ host: '/var/run/postgresql', username: process.env.USER, database: db,
    prepare: false, max: 3, onnotice: () => {} });
  t.after(() => sql.end());
  const exists = async () => (await sql`SELECT to_regnamespace('farmhouse') IS NOT NULL AS present`)[0].present;
  assert.equal(await exists(), false, 'Use an empty test database.');
  await migrate(sql, load);
  assert.equal(await exists(), false);
  await assert.rejects(migrate(sql, async () => ({ ...await load(), bookings: [booking,booking] }), false));
  assert.equal(await exists(), false);
  await migrate(sql, load, false);
  await migrate(sql, () => assert.fail('Repeated import'), false);
  const current = await readDirectory(sql);
  assert.deepEqual(current, settings);
  assert.deepEqual(await readBookings(sql), [booking]);
  assert.deepEqual(await readFeedback(sql), [sample]);
  assert.equal((await setReviewed(sql, sample.id, true)).reviewed, true);
  assert.deepEqual(await readFeedback(sql, 0, 50, sample.createdAt + retention), []);
  const next = structuredClone(current);
  next.revision = 'second';
  next.socials = { instagram: 'https://www.instagram.com/example' };
  next.farms[0].facilities.push('🏏 Cricket pitch');
  next.farms[0].photos.reverse();
  next.farms[1].listed = false;
  next.farms[2].capacity = '';
  assert.equal(await sql.begin(tx => writeDirectory(tx, next, current)), true);
  assert.equal(await sql.begin(tx => writeDirectory(tx, settings, current)), false);
  assert.deepEqual(await readDirectory(sql), next);
  assert.equal(guestDirectory(await readDirectory(sql)).farms.length, 2);
  assert.deepEqual(guestDirectory(await readDirectory(sql)).socials, next.socials);
  const reserve = () => sql.begin(tx => saveBooking(tx, { ...payload, farmId: 'palm-house' }, false));
  const results = await Promise.allSettled([reserve(), reserve()]);
  assert.equal(results.filter(r => r.status === 'fulfilled').length, 1);
  assert.equal(results.find(r => r.status === 'rejected').reason.code, '23505');
  const edited = await sql.begin(tx => saveBooking(tx, { ...booking, advance: 200 }, true));
  assert.equal(edited.body.remaining, 300);
  assert.equal(edited.body.createdAt, booking.createdAt);
  await assert.rejects(sql.begin(tx => replaceBookings(tx, [{ ...booking, farmId: 'missing' }])));
  assert.equal((await readBookings(sql)).length, 2);
  await sql.begin(tx => replaceBookings(tx, [booking]));
  assert.deepEqual(await readBookings(sql), [booking]);
  await assert.rejects(importLahore(sql, async () => {
    await sql`UPDATE farmhouse.settings SET revision = 'staff-edit' WHERE singleton`;
    return urls;
  }), /Concurrent directory edit/);
  assert.deepEqual((await readDirectory(sql)).farms, next.farms);
  assert.equal(await importLahore(sql, async () => urls), true);
  const published = await readDirectory(sql);
  assert.equal(guestDirectory(published).farms.length, catalogue.length);
  assert.deepEqual(await readBookings(sql), [booking]);
  assert.equal((await readFeedback(sql))[0].farmId, 'al-hadi');
  const custom = structuredClone(published);
  custom.farms[0].facilities.push('Custom facility');
  custom.farms[0].pricing.night = 39000;
  custom.revision = 'after-import';
  assert.equal(await sql.begin(tx => writeDirectory(tx, custom, published)), true);
  assert.equal(await importLahore(sql, () => assert.fail('Repeated upload')), false);
  assert.deepEqual(await readDirectory(sql), custom);
  assert.equal(await setSlotRates(sql), catalogue.length);
  const updated = await readDirectory(sql);
  assert.notEqual(updated.revision, custom.revision);
  const visible = guestDirectory(updated).farms;
  assert.equal(visible.length, catalogue.length);
  for (const farm of visible) assert.deepEqual(farm.pricing, slotPricing());
  assert.deepEqual(updated.farms.slice(-3), custom.farms.slice(-3));
  assert.deepEqual(await readBookings(sql), [booking]);
  const [backup] = await sql`SELECT previous FROM farmhouse.pricing_history WHERE venue_id=${visible[0].id}`;
  assert.deepEqual(backup.previous, custom.farms[0].pricing);
  const modified = structuredClone(updated);
  modified.farms[0].pricing = slotPricing(63000);
  modified.revision = 'new-rates';
  assert.ok(await sql.begin(tx => writeDirectory(tx, modified, updated)));
  assert.equal(await setSlotRates(sql), 0);
  assert.deepEqual(await readDirectory(sql), modified);
  const night = await sql.begin(tx => saveBooking(tx, { ...payload, slot: 'Night' }, false));
  assert.equal(night.body.midnightStart, true);
});
