import { publicArea } from './publicFarms.js';
import { TIME_SLOTS, rateFor } from './constants.js';

const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Karachi', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23'
});
const dateLabel = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'long', year: 'numeric'
});

export function lahoreNow(instant = new Date()) {
  const parts = Object.fromEntries(clock.formatToParts(instant).map(p => [p.type, p.value]));
  return { today: [parts.year, parts.month, parts.day].join('-'), hour: Number(parts.hour) };
}

export function formatVisit(day) {
  return dateLabel.format(new Date(day + 'T00:00:00Z'));
}

export function monthGrid(cursor, offset = 0) {
  const [year, month] = cursor.split('-').map(Number);
  const first = new Date(Date.UTC(year, month - 1 + offset, 1));
  const label = first.toLocaleDateString('en-GB', { timeZone: 'UTC', month: 'long', year: 'numeric' });
  const start = first.toISOString().slice(0, 10);
  const count = new Date(Date.UTC(year, month + offset, 0)).getUTCDate();
  return {
    start, label, leading: (first.getUTCDay() + 6) % 7,
    days: Array.from({ length: count }, (_, i) => start.slice(0, 8) + String(i + 1).padStart(2, '0'))
  };
}

// Only the local clock is consulted. No reservations or occupancy data are sent to a guest.
export function canRequest(date, slot, now) {
  if (!date || date < now.today) return false;
  if (slot === 'Any') return Object.keys(TIME_SLOTS).some(key => canRequest(date, key, now));
  return Object.hasOwn(TIME_SLOTS, slot) && (date > now.today || now.hour < TIME_SLOTS[slot].start);
}

export function enquiryText(farm, date, slot, guests) {
  const area = publicArea(farm.area);
  const venue = farm.name + (area ? ' (' + area + ')' : '');
  const day = formatVisit(date);
  const group = Number(guests) > 0 ? ' for ' + guests + (Number(guests) === 1 ? ' guest' : ' guests') : '';
  if (farm.example) return 'Hi! I saw the example ' + venue + '. Is a similar farmhouse available on ' + day + group + '?';
  if (slot === 'Any') return 'Hi! Which time slots are available at ' + venue + ' on ' + day + group + '?';
  const rate = rateFor(farm.pricing, slot);
  const time = TIME_SLOTS[slot].timing + (slot === 'Night' ? ', starting at midnight' : '');
  return 'Hi! Is ' + venue + ' available on ' + day + ' for the ' + slot.toLowerCase() +
    ' slot (' + time + ')' + group + '?' + (rate ? '\nListed price: Rs ' + rate.toLocaleString('en-PK') + '.' : '');
}
