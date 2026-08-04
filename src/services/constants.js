// services/constants.js
//
// Client-safe constants shared across components/pages. Actual data
// (bookings, settings) now lives on the server — see services/api.js.

export const BUSINESS_NAME = 'AL HADI FARMHOUSE';

export const DEFAULT_SETTINGS = {
  businessName: BUSINESS_NAME,
  logo: '',
  heroImage: '', // the big homepage banner photo — separate from the gallery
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
  gallery: [], // photos: [{ id, src, caption }]
  galleryVideos: [], // videos: [{ id, src, caption }]
  heroTagline: 'A premium event venue & swimming pool for your celebrations.',
  pricing: {
    morning: '',
    weekday: '',
    weekend: ''
  }
};

// Fixed slots with a known timing. "Custom" is handled separately — it has
// no fixed timing, the admin types a start/end time per booking instead.
export const TIME_SLOTS = {
  Morning: { label: 'Morning', timing: '10:00 AM - 4:00 PM' },
  Evening: { label: 'Evening', timing: '5:00 PM - 11:00 PM' },
  Night: { label: 'Night', timing: '1:00 AM - 6:00 AM' }
};

export const CUSTOM_SLOT_KEY = 'Custom';

export function slotTimingLabel(booking) {
  if (!booking) return '';
  if (booking.slot === CUSTOM_SLOT_KEY) {
    return booking.customStart && booking.customEnd ? `${booking.customStart} - ${booking.customEnd}` : 'Custom timing';
  }
  return TIME_SLOTS[booking.slot]?.timing || '';
}

// A single farmhouse only needs to know *what kind* of event is happening,
// not *which* property. Categories match what's actually booked at a
// Pakistani farmhouse venue rather than generic corporate-event defaults.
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
