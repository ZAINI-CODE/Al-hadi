// services/constants.js
//
// Client-safe constants shared across components/pages. Actual data
// (bookings, settings) now lives on the server — see services/api.js.
// This file replaces the old storage.js, which used to own both.

export const BUSINESS_NAME = 'AL HADI FARMHOUSE';

export const DEFAULT_SETTINGS = {
  businessName: BUSINESS_NAME,
  logo: '',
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
  gallery: [],
  heroTagline: 'A premium event venue & swimming pool for your celebrations.'
};

export const TIME_SLOTS = {
  Morning: { label: 'Morning', timing: '10:00 AM - 4:00 PM' },
  Evening: { label: 'Evening', timing: '5:00 PM - 11:00 PM' },
  Night: { label: 'Night', timing: '1:00 AM - 6:00 AM' }
};

// A single farmhouse only needs to know *what kind* of event is happening,
// not *which* property — this replaces the old multi-property "Farm Name"
// field with something actually useful for a one-property business.
export const EVENT_TYPES = [
  'Birthday Party',
  'Family Gathering',
  'Pool Party',
  'Corporate Event',
  'Wedding / Function',
  'Friends Get-together',
  'Other'
];
