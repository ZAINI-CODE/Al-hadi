import { Redis } from '@upstash/redis';

// Direct Upstash credentials or the Vercel Marketplace integration.
const redis = new Redis({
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
  await redis.set(KEYS.bookings, bookings);
  return bookings;
}

export async function getSettings() {
  const data = await redis.get(KEYS.settings);
  return { ...DEFAULT_SETTINGS, ...(data || {}) };
}

export async function saveSettingsObject(settings) {
  await redis.set(KEYS.settings, settings);
  return settings;
}
