import { BRAND, CONTACT, initialFarms } from '../api/_lib/venues.js';
import { validateBackup } from '../api/_lib/bookings-logic.js';
import { retention } from '../api/_lib/records.js';

const KEYS = {
  bookings: 'al_hadi_bookings',
  settings: 'al_hadi_settings'
};

const DEFAULT_SETTINGS = { defaultNote: 'Illegal activities are strictly prohibited. Any damage caused to the property will be the customer\u2019s responsibility. Remaining payment must be cleared within 30 minutes of check-in or on the booking day before occupying the farmhouse.' };


const DIRECTORY = 'ff:directory:v1';
async function getSettings(redis) {
  const directory = await redis.get(DIRECTORY);
  if (directory !== null) return directory;
  const old = await redis.get(KEYS.settings);
  return {
    businessName: BRAND, revision: 'initial', whatsapp: old?.whatsapp || CONTACT,
    phone: old?.phone || '', logo: old?.logo || '', defaultNote: old?.defaultNote ?? DEFAULT_SETTINGS.defaultNote,
    farms: initialFarms(old)
  };
}


export async function sourceSnapshot(redis, now = Date.now()) {
  const settings = await getSettings(redis);
  if (!Array.isArray(settings?.farms) || !settings.revision) throw new Error('Invalid source directory.');
  const list = await redis.get(KEYS.bookings) ?? [];
  if (!Array.isArray(list) || (list.length && validateBackup(list))) throw new Error('Invalid booking export.');
  const bookings = list.map(b => ({ ...b, farmId: b.farmId || 'al-hadi' }));
  const feedback = [];
  for (let offset = 0; ; offset += 100) {
    const ids = await redis.zrange('ff:feedback:recent', offset, offset + 99, { rev: true });
    if (!ids.length) break;
    const rows = await redis.mget(...ids.map(id => 'ff:message:' + id));
    for (const [index, row] of rows.entries()) {
      if (row === null) continue; // Redis may retain an index entry after its record expires.
      if (row.id !== ids[index] || !Number.isSafeInteger(row.createdAt)) throw new Error('Invalid feedback export.');
      if (row.createdAt + retention > now) feedback.push(row);
    }
    if (ids.length < 100) break;
  }
  return { settings, bookings, feedback };
}
