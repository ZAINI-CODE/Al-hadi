export const BUSINESS_NAME = 'Fun_Farmhouses';
export const DEFAULT_SETTINGS = {
  businessName: BUSINESS_NAME, logo: '', whatsapp: '', phone: '', defaultNote: '', farms: []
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
