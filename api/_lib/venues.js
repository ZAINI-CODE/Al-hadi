import { socialProfiles } from '../../src/services/socials.js';
import { publicFarms } from '../../src/services/publicFarms.js';
import { slotPricing } from '../../src/services/constants.js';
import { randomUUID } from 'node:crypto';

export const BRAND = 'Fun_Farmhouses';
export const FIRST_FARM = 'al-hadi';
export const CONTACT = '923140643152';

function example(id, name, area, capacity, prices, facilities, description, captions) {
  return {
    id, name, area, capacity, description, facilities, example: true, listed: true,
    pricing: { morning: prices[0], weekday: prices[1], weekend: prices[2] },
    photos: captions.map((caption, i) => ({ src: '/examples/' + id + '-' + (i + 1) + '.webp', caption })),
    videos: [{ src: '/examples/' + id + '-tour.webm', caption: 'Illustrated tour' }]
  };
}

export function initialFarms(old) {
  const list = [
    example(FIRST_FARM, 'VenueHub Farmhouse', 'Bedian Road', 80, [35000, 50000, 65000],
      ['Swimming pool', 'Garden', 'AC hall', 'BBQ', 'Parking', 'Kitchen', 'Bedrooms', 'Washrooms'],
      'A poolside retreat with shaded garden seating, an air-conditioned hall and room for family gatherings.',
      ['The garden and pool', 'Courtyard', 'Dining under the trees', 'Indoor lounge']),
    example('mango-grove', 'Mango Grove', 'Raiwind Road', 150, [25000, 42000, 55000],
      ['Garden', 'BBQ', 'Event hall', 'Kitchen', 'Parking'],
      'Gather beneath the mango trees, enjoy a barbecue in the courtyard or dine in the timber-beamed hall.',
      ['Mango orchard', 'Barbecue courtyard', 'Event hall']),
    example('palm-house', 'Palm House', 'Barki Road', 60, [45000, 60000, 78000],
      ['Swimming pool', 'AC lounge', 'Sun deck', 'Kitchen', 'Parking'],
      'Spend an afternoon on the sun deck beside a private pool, with a bright indoor lounge overlooking the garden.',
      ['Poolside villa', 'Sun deck', 'Garden lounge'])
  ];
  // Leave the original Redis object untouched. Existing reservations keep this ID.
  if (old?.businessName) {
    list[0] = {
      id: FIRST_FARM, name: old.businessName, area: old.address || '', capacity: '',
      description: old.heroTagline || '', facilities: old.facilities || [], pricing: old.pricing || {},
      photos: [...(old.heroImage ? [{ src: old.heroImage, caption: 'Cover' }] : []), ...(old.gallery || [])],
      videos: old.galleryVideos || [], example: false, listed: true
    };
  }
  return list;
}

const fail = (message) => { throw new TypeError(message); };
function text(value, limit, required = false) {
  if (typeof value !== 'string' || value.length > limit || (required && !value.trim())) fail('Check the text length and required fields.');
  return value.trim();
}

export function validMedia(src, video = false) {
  if (typeof src !== 'string' || src.length > 600) return false;
  const type = video ? /\.(mp4|webm)$/ : /\.(jpeg|jpg|png|webp)$/;
  return type.test(src) && (
    /^\/examples\/(al-hadi|mango-grove|palm-house)-(tour|[1-4])\.(webm|webp)$/.test(src) ||
    /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/venues\/[a-zA-Z0-9_-]+\.[a-z]+$/.test(src)
  );
}

function media(items, max, video, original) {
  if (!Array.isArray(items) || items.length > max) fail('Too many media files.');
  return items.map(({ src, caption }) => {
    if (!validMedia(src, video) && !original?.some(item => item.src === src)) fail('Choose a valid uploaded file.');
    return { src, caption: text(caption || '', 140) };
  });
}

export function validateDirectory(input, existing) {
  if (!Array.isArray(input?.farms) || input.farms.length > 100) fail('Invalid farmhouse directory.');
  const whatsapp = text(input.whatsapp, 32, true).replace(/[ +()-]/g, '');
  if (!/^[1-9]\d{7,14}$/.test(whatsapp)) fail('Use a WhatsApp number with country code.');
  const ids = new Set();
  const farms = input.farms.map(farm => {
    const previous = existing.farms.find(item => item.id === farm.id);
    if (farm.id && !previous) fail('Unknown farmhouse.');
    const id = previous?.id || randomUUID();
    if (ids.has(id)) fail('Duplicate farmhouse.');
    ids.add(id);
    const rooms = farm.rooms == null || farm.rooms === '' ? null : Number(farm.rooms);
    if (rooms !== null && (!Number.isInteger(rooms) || rooms < 0 || rooms > 10000)) fail('Check the room count.');
    const capacity = farm.capacity === '' ? '' : Number(farm.capacity);
    if (capacity !== '' && (!Number.isInteger(capacity) || capacity < 1 || capacity > 100000)) fail('Check guest capacity.');
    if (!Array.isArray(farm.facilities) || farm.facilities.length > 48) fail('Check the facilities.');
    const pricing = {};
    if (farm.pricing?.evening !== undefined || previous?.pricing?.evening !== undefined) {
      const rates = slotPricing(farm.pricing?.morning ?? '');
      if (Object.keys(rates).some(key => Number(farm.pricing[key]) !== rates[key])) {
        fail('Check the base slot price and night surcharge.');
      }
      Object.assign(pricing, rates);
    } else for (const key of ['morning', 'weekday', 'weekend', 'event', 'day', 'night']) {
      const raw = farm.pricing?.[key] ?? '';
      if (raw !== '' && (!/^\d{1,8}$/.test(String(raw)) || Number(raw) < 1)) fail('Enter prices in whole rupees.');
      if (raw !== '' || ['morning', 'weekday', 'weekend'].includes(key)) pricing[key] = raw === '' ? '' : Number(raw);
    }
    const photos = media(farm.photos, 25, false, previous?.photos);
    const videos = media(farm.videos, 4, true, previous?.videos);
    const example = farm.example === true;
    if (!example && [...photos, ...videos].some(file => file.src.startsWith('/examples/'))) {
      fail('Remove all illustrated example media before marking this listing as real.');
    }
    return {
      id, name: text(farm.name, 80, true), area: text(farm.area, 240), capacity, ...(rooms === null ? {} : { rooms }),
      description: text(farm.description, 900), pricing, photos, videos, example, listed: farm.listed === true,
      facilities: [...new Set(farm.facilities.map(name => text(name, 55, true)))]
    };
  });
  if (existing.farms.some(farm => !ids.has(farm.id))) fail('Hide the listing to preserve its booking history.');
  const logo = input.logo || '';
  if (logo && logo !== existing.logo && !validMedia(logo)) fail('Invalid logo.');
  return {
    businessName: BRAND, whatsapp, logo, socials: socialProfiles(input.socials ?? existing.socials, true),
    phone: text(input.phone || '', 36),
    defaultNote: text(input.defaultNote || '', 1800), farms, revision: randomUUID()
  };
}

export function guestDirectory({ farms, whatsapp, logo, socials }) {
  const listings = publicFarms(farms);
  // Two launch descriptions also included directions outside the address field.
  for (const farm of listings) {
    if (farm.id === 'sukh-saraye-farm') farm.description = farm.description.replace(' near the Bedian Interchange', '');
    if (farm.id === 'malik-farmhouse') farm.description = farm.description.replace(' at IVY Farms', '');
  }
  return { businessName: BRAND, whatsapp, logo, socials: socialProfiles(socials), farms: listings };
}
