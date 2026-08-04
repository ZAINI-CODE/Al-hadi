// api/_lib/kv.js
//
// Thin wrapper around Upstash Redis (via Vercel's Marketplace Redis
// integration). This is the ONLY file that talks to the database — every
// API route calls through here, mirroring the same "one file owns storage"
// pattern the frontend's old services/storage.js used for LocalStorage. If
// this project ever needs a different database, this is the only file
// that changes.
//
// Requires a Redis store attached to the Vercel project: Storage tab →
// Create Database → search "Redis" (Upstash) → connect. That automatically
// injects UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN as
// environment variables, which Redis.fromEnv() reads — nothing to
// configure here.
import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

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
