import test from 'node:test';
import assert from 'node:assert/strict';
import { canRequest, enquiryText, lahoreNow, monthGrid } from '../src/services/enquiry.js';
import { rateFor, slotPricing, slotTimingLabel } from '../src/services/constants.js';
import { validateDirectory } from '../api/_lib/venues.js';

const farm = { id: 'venue', name: 'Orchard & Pool', area: 'Barki Road, Lahore', pricing: slotPricing(),
  capacity: '', facilities: [], description: '', photos: [], videos: [], listed: true };

test('use Lahore dates at midnight, across years and on leap days', () => {
  const now = lahoreNow(new Date('2027-12-31T19:00:00Z'));
  assert.deepEqual(now, { today: '2028-01-01', hour: 0 });
  assert.equal(monthGrid('2027-12-23', 1).start, now.today);
  assert.equal(monthGrid(now.today, -1).start, '2027-12-01');
  assert.equal(monthGrid(now.today, 1).days.at(-1), '2028-02-29');
  assert.equal(monthGrid('2027-02-01').leading, 0);
  assert.equal(monthGrid('2027-02-01').days.length, 28);
});

test('disallow elapsed starts without consulting private bookings', () => {
  const now = { today: '2027-01-01', hour: 10 };
  assert.ok(!canRequest('2026-12-31', 'Any', now));
  assert.ok(!canRequest(now.today, 'Night', now));
  assert.ok(!canRequest(now.today, 'Morning', now));
  assert.ok(canRequest(now.today, 'Evening', now));
  assert.ok(!canRequest(now.today, 'Any', { ...now, hour: 17 }));
  assert.ok(canRequest('2027-01-02', 'Night', now));
  assert.ok(!canRequest('2027-01-02', 'Custom', now));
});

test('drafts omit private details even when opened from the staff session', () => {
  const ask = area => enquiryText({ ...farm, area }, '2027-01-03', 'Any', '');
  assert.equal(ask('Private gate, Barki Rd'), ask('Barki Road, Lahore'));
  assert.equal(ask('Private gate'), ask(''));
});

test('include the venue, exact start date, time, guests and price once', () => {
  const draft = enquiryText(farm, '2027-01-02', 'Night', '45');
  assert.equal(draft, 'Hi! Is Orchard & Pool (Barki Road, Lahore) available on Sat, 2 January 2027 for the night slot (12:00 AM – 6:00 AM, starting at midnight) for 45 guests?\nListed price: Rs 70,000.');
  assert.match(enquiryText(farm, '2027-01-03', 'Morning', '1'), /10:00 AM – 4:00 PM\) for 1 guest\?\nListed price: Rs 65,000/);
  assert.match(enquiryText(farm, '2027-01-03', 'Evening', ''), /5:00 PM – 11:00 PM/);
  const any = enquiryText(farm, '2027-01-03', 'Any', '');
  assert.match(any, /Which time slots are available/);
  assert.doesNotMatch(any, /guest|Rs|undefined/);
});

test('keep a single night surcharge after repeated saves', () => {
  const data = { farms: [farm], whatsapp: '923000000000' };
  const saved = validateDirectory(data, data);
  assert.deepEqual(validateDirectory(saved, saved).farms[0].pricing, slotPricing());
  assert.equal(rateFor(slotPricing(62000), 'Night'), 67000);
  assert.equal(rateFor(slotPricing(), 'Custom'), null);
  const invalid = structuredClone(saved);
  invalid.farms[0].pricing.night = 75000;
  assert.throws(() => validateDirectory(invalid, saved));
  assert.throws(() => slotPricing(0));
  assert.throws(() => slotPricing(99999999));
  assert.equal(slotTimingLabel({ slot: 'Night', createdAt: 1 }), '1:00 AM - 6:00 AM');
  assert.equal(slotTimingLabel({ slot: 'Night', createdAt: 1, midnightStart: true }), '12:00 AM – 6:00 AM');
});
