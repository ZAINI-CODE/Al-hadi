export const BUSINESS_NAME = 'Fun_Farmhouses';
export const DEFAULT_SETTINGS = {
  businessName: BUSINESS_NAME, logo: '', whatsapp: '', phone: '', defaultNote: '', farms: []
};

// Fixed slots with a known timing. "Custom" is handled separately — it has
// no fixed timing, the admin types a start/end time per booking instead.
export const TIME_SLOTS = {
  Morning: { label: 'Morning', timing: '10:00 AM – 4:00 PM', start: 10 },
  Evening: { label: 'Evening', timing: '5:00 PM – 11:00 PM', start: 17 },
  Night: { label: 'Night', timing: '12:00 AM – 6:00 AM', start: 0 }
};

export const DEFAULT_SLOT_RATE = 65000;
export const NIGHT_EXTRA = 5000;

export function slotPricing(base = DEFAULT_SLOT_RATE) {
  const rate = Number(base);
  if (!Number.isInteger(rate) || rate < 1 || rate + NIGHT_EXTRA > 99999999) {
    throw new TypeError('Enter a positive base price in whole rupees.');
  }
  return { morning: rate, evening: rate, night: rate + NIGHT_EXTRA };
}

export function rateFor(pricing, slot) {
  if (!pricing?.evening || !Object.hasOwn(TIME_SLOTS, slot)) return null;
  return pricing[slot.toLowerCase()];
}

export const CUSTOM_SLOT_KEY = 'Custom';

export function slotTimingLabel(booking) {
  if (!booking) return '';
  if (booking.slot === CUSTOM_SLOT_KEY) {
    return booking.customStart && booking.customEnd ? `${booking.customStart} - ${booking.customEnd}` : 'Custom timing';
  }
  // Slips issued before the midnight schedule keep their original night hours.
  if (booking.slot === 'Night' && booking.createdAt && !booking.midnightStart) return '1:00 AM - 6:00 AM';
  return TIME_SLOTS[booking.slot]?.timing || '';
}

// Reservation categories shared across the directory.
export const EVENT_TYPES = [
  'Mehndi',
  'Barat',
  'Walima',
  'Nikkah',
  'Family Gathering',
  'Birthday Party',
  'Pool Party',
  'Corporate Event',
  'Friends Get-together',
  'Other'
];
