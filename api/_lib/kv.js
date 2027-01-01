import { database } from './db.js';
import { Redis } from '@upstash/redis';

// Direct Upstash credentials or the Vercel Marketplace integration.
import { BRAND, CONTACT, initialFarms } from './venues.js';

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN
});

export async function countLoginAttempts(key) {
  // Expire the counter even when a request is interrupted.
  const [count] = await redis.multi().incr(key).expire(key, 120).exec();
  if (!Number.isInteger(count)) throw new Error('Login counter unavailable.');
  return count;
}

const KEYS = {
  bookings: 'al_hadi_bookings',
  settings: 'al_hadi_settings'
};

export const DEFAULT_SETTINGS = {
  businessName: 'AL HADI FARMHOUSE',
  logo: '',
  heroImage: '',
  phone: '',
  whatsapp: '',
  address: '',
  defaultNote:
    'Illegal activities are strictly prohibited. Any damage caused to the property will be the customer\u2019s responsibility. Remaining payment must be cleared within 30 minutes of check-in or on the booking day before occupying the farmhouse.',
  facilities: [
    'Swimming Pool',
    'Fully Air Conditioned',
    'Main Hall',
    'Bedrooms with Attached Bath',
    'Kitchen',
    'Spacious Lawn',
    'BBQ Setup',
    'Parking',
    'Washrooms'
  ],
  gallery: [], // array of { id, src (data URL), caption }
  galleryVideos: [], // array of { id, src (data URL), caption }
  heroTagline: 'A premium event venue & swimming pool for your celebrations.',
  pricing: { morning: '', weekday: '', weekend: '' }
};

export async function getBookings() {
  const data = await redis.get(KEYS.bookings);
  return Array.isArray(data) ? data : [];
}

export async function saveBookingsList(bookings) {
  await beforeCutover(() => redis.set(KEYS.bookings, bookings));
  return bookings;
}

const DIRECTORY = 'ff:directory:v1';
export async function getSettings() {
  const directory = await redis.get(DIRECTORY);
  if (directory) return directory;
  const old = await redis.get(KEYS.settings);
  return {
    businessName: BRAND, revision: 'initial', whatsapp: old?.whatsapp || CONTACT,
    phone: old?.phone || '', logo: old?.logo || '', defaultNote: old?.defaultNote ?? DEFAULT_SETTINGS.defaultNote,
    farms: initialFarms(old)
  };
}

// Reject stale edits from other tabs instead of losing a newer publication.
export async function saveSettingsObject(next, revision) {
  return beforeCutover(() => redis.eval(`
    local old = redis.call('GET', KEYS[1])
    local rev = old and cjson.decode(old).revision or 'initial'
    if rev ~= ARGV[1] then return 0 end
    redis.call('SET', KEYS[1], ARGV[2])
    return 1
  `, [DIRECTORY], [revision, JSON.stringify(next)]));
}

export function beforeCutover(write) {
  if (!process.env.POSTGRES_URL) return write();
  return database().begin(async tx => {
    await tx`SELECT pg_advisory_xact_lock_shared(67458101)`;
    const [state] = await tx`SELECT to_regclass('farmhouse.settings') IS NOT NULL AS ready`;
    if (state.ready) throw new Error('Storage changed. Reload and retry.');
    return write();
  });
}
