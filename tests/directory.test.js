import test from 'node:test';
import assert from 'node:assert/strict';
import { empty, queryFor, readFilters, results, areaFor, startingRate } from '../src/pages/public/directory.js';

const garden = { id: 'garden', name: 'Garden Farm House', area: 'Elite Villas, Bedian Road, Lahore',
  facilities: ['Garden', 'Swimming pool'], pricing: { day: 52000, night: 45000 }, listed: true, capacity: 100 };
const lawn = { id: 'green', name: 'Green Farmhouse', area: 'Barki Road, Lahore',
  facilities: ['Garden', 'BBQ'], pricing: {}, listed: true, capacity: '' };
const event = { id: 'event', name: 'Venue', area: 'Barki Rd, Lahore', facilities: ['Wedding marquee'],
  pricing: { event: 39000, morning: '' }, listed: true, capacity: 400 };
const farms = [garden, lawn, event, { ...lawn, id: 'hidden', listed: false }];
const find = filters => results(farms, { ...empty, ...filters }).map(farm => farm.id);

test('search handles local road spellings and hides private listings', () => {
  assert.deepEqual(find({}), ['garden', 'green', 'event']);
  assert.deepEqual(find({ q: 'burki road' }), ['green', 'event']);
  assert.deepEqual(find({ q: 'FARMHOUSE bedian rd' }), ['garden']);
  assert.equal(areaFor(event), 'Barki Road');
  assert.equal(areaFor({ area: 'Private street' }), '');
  assert.deepEqual(find({ q: 'Elite Villas' }), []);
  assert.deepEqual(find({ q: 'pool' }), ['garden']);
});

test('rate and guest filters exclude missing details only when needed', () => {
  assert.equal(startingRate(lawn), Infinity);
  assert.deepEqual(find({ budget: '45000', sort: 'price' }), ['event', 'garden']);
  assert.deepEqual(find({ guests: '100', sort: 'capacity' }), ['event', 'garden']);
  assert.deepEqual(find({ guests: '101', category: 'Overnight' }), []);
  assert.deepEqual(find({ category: 'Weddings' }), ['event']);
  assert.deepEqual(find({ category: 'Gardens', amenities: ['BBQ', 'Garden'] }), ['green']);
  assert.deepEqual(find({ guests: '1', category: 'Pools', amenities: ['Garden'] }), ['garden']);
});

test('shareable searches preserve multiple amenities and ignore invalid filters', () => {
  const filters = { ...empty, q: 'Lahore', guests: '64', budget: '58000', amenities: ['Garden', 'Swimming pool'], sort: 'price' };
  assert.deepEqual(readFilters(new URLSearchParams(queryFor(filters))), filters);
  assert.equal(queryFor(empty), '');
  assert.deepEqual(readFilters(new URLSearchParams('budget=-1&guests=big&category=unknown&sort=wrong')), empty);
});
