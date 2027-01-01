import { test } from 'node:test';
import assert from 'node:assert/strict';
import availability from '../api/availability.js';
import { initialFarms, validateDirectory, validMedia, guestDirectory, CONTACT } from '../api/_lib/venues.js';
import { feedbackRecord } from '../api/_lib/feedback.js';

const sample = { farms: initialFarms(), whatsapp: CONTACT, defaultNote: 'private' };
test('hidden listings and private notes never reach guests', () => {
  const next = validateDirectory(sample, sample);
  next.farms[1].listed = false;
  const result = guestDirectory(next);
  assert.equal(result.farms.length, 2);
  assert.equal(result.defaultNote, undefined);
  assert.equal(feedbackRecord({ farmId: 'mango-grove', rating: 4, comment: 'Hello' }, next.farms), null);
});
test('addresses remain on staff records while guest listings expose only roads', () => {
  const next = validateDirectory(sample, sample);
  const [a, b, c] = next.farms;
  a.area = 'Gate 8, BEDIAN Rd., Lahore';
  b.area = 'Private lane, 29';
  c.area = 'House 12, Burki Road, Lahore';
  a.address = 'Internal detail';
  a.photos[0].location = 'Private GPS pin';
  const guest = guestDirectory(next);
  assert.deepEqual(guest.farms.map(f => f.area), ['Bedian Road, Lahore', '', 'Barki Road, Lahore']);
  assert.doesNotMatch(JSON.stringify(guest), /Gate 8|House 12|Private|Internal detail/);
  assert.equal(a.area, 'Gate 8, BEDIAN Rd., Lahore');
  assert.equal(a.photos[0].location, 'Private GPS pin');
});

test('example listings cannot silently lose their disclosure', () => {
  const next = structuredClone(sample);
  next.farms[0].example = false;
  assert.throws(() => validateDirectory(next, sample));
  assert.throws(() => validateDirectory({ ...sample, farms: [] }, sample));
  assert.throws(() => validateDirectory({ ...sample, whatsapp: 'invalid' }, sample));
});
test('old settings preserve the original farmhouse identity', () => {
  const first = initialFarms({ businessName: 'Original', address: 'Old address' })[0];
  assert.equal(first.id, 'al-hadi');
  assert.equal(first.area, 'Old address');
  assert.equal(first.example, false);
});
test('only supported venue media paths are allowed', () => {
  assert.ok(validMedia('/examples/al-hadi-1.webp'));
  assert.ok(validMedia('https://demo.public.blob.vercel-storage.com/venues/a-123.webm', true));
  assert.equal(validMedia('https://example.org/photo.jpg'), false);
  assert.equal(validMedia('/examples/al-hadi-tour.webm'), false);
});
test('review status and IDs cannot be set by guests', () => {
  const data = { farmId: 'palm-house', rating: 5, comment: 'Nice place', reviewed: true, id: 'other' };
  const item = feedbackRecord(data, sample.farms);
  assert.equal(item.reviewed, false);
  assert.notEqual(item.id, data.id);
  for (const bad of [{ rating: 6 }, { rating: 1.5 }, { farmId: 'unknown' }, { comment: '  ' }, { website: 'test' }])
    assert.equal(feedbackRecord({ ...data, ...bad }, sample.farms), null);
});
test('retired availability returns no dates', () => {
  const res = { setHeader() {}, status(code) { this.code = code; return this; }, json(body) { this.body = body; } };
  availability({}, res);
  assert.equal(res.code, 410);
  assert.deepEqual(Object.keys(res.body), ['error']);
});
