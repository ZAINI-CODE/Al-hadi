import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBookingRecord, findConflict, generateBookingId,
  validateBackup, validateBookingPayload
} from '../api/_lib/bookings-logic.js';

const payload = {
  customerName: 'Test Guest', phone: '000', date: '2027-01-04',
  slot: 'Morning', guests: 6, total: 5000, advance: 1000, notes: 'Private'
};
const record = buildBookingRecord(payload, {
  id: 'AHF-2027-001', createdAt: 1770000000000, businessName: 'Test Venue'
});

test('the same slot can be held at two different venues', () => {
  const second = { ...record, id: 'AHF-2027-002', farmId: 'mango-grove' };
  const legacy = { ...record };
  delete legacy.farmId;
  assert.equal(findConflict([legacy], second), undefined);
  assert.equal(findConflict([legacy], record), legacy);
  assert.equal(validateBackup([legacy, second]), null);
  assert.ok(validateBackup([legacy, { ...second, farmId: 'al-hadi' }]));
});

test('booking totals and annual sequence are calculated on the server', () => {
  assert.equal(record.remaining, 4000);
  const year = new Date().getFullYear();
  const ids = [{ id: `AHF-${year}-010` }, { id: `AHF-${year - 1}-099` }];
  assert.equal(generateBookingId(ids), `AHF-${year}-011`);
});

test('a date and slot conflict excludes the current record while editing', () => {
  assert.equal(findConflict([record], payload), record);
  assert.equal(findConflict([record], { ...payload, excludeId: record.id }), undefined);
  assert.equal(findConflict([record], { ...payload, slot: 'Evening' }), undefined);
});

test('custom bookings require two clock times', () => {
  const custom = { ...payload, slot: 'Custom', customStart: '12:00' };
  assert.ok(validateBookingPayload(custom));
  assert.ok(validateBookingPayload({ ...custom, customEnd: '25:00' }));
  assert.equal(validateBookingPayload({ ...custom, customEnd: '14:30' }), null);
});

test('invalid dates, slots, guest counts and payments are rejected', () => {
  assert.equal(validateBookingPayload(payload), null);
  for (const fields of [
    { date: '2027-02-29' }, { date: {} }, { slot: 'unknown' }, { phone: ' ' },
    { guests: 0 }, { guests: 1.5 }, { total: -1 }, { advance: Infinity }
  ]) {
    assert.ok(validateBookingPayload({ ...payload, ...fields }));
  }
});

test('restore accepts exported records and rejects invalid or duplicate rows', () => {
  const other = { ...record, id: 'AHF-2027-002', slot: 'Night' };
  assert.equal(validateBackup(JSON.parse(JSON.stringify([record, other]))), null);
  for (const data of [
    null, [], [null], [record, {}], [{ ...record, remaining: 1 }],
    [record, { ...other, id: record.id }], [record, { ...other, slot: record.slot }]
  ]) assert.ok(validateBackup(data));
});
