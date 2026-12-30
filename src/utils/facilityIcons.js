export const facilities = {
  'Swimming pool': '🏊', Garden: '🌳', 'AC hall': '❄️', BBQ: '🍢', Parking: '🚗',
  Kitchen: '🍳', Bedrooms: '🛏️', Washrooms: '🚿', 'Event hall': '🎉', 'AC lounge': '🛋️',
  'Sun deck': '☀️', 'Wi-Fi': '📶', 'Sound system': '🔊', 'Kids play area': '🛝',
  'Backup power': '⚡', 'Indoor games': '🎱', 'Prayer room': '🕌', Security: '🛡️'
};

export function facilityLabel(name) {
  if (/^\p{Extended_Pictographic}/u.test(name)) return name;
  return (facilities[name] || '🌿') + ' ' + name;
}
