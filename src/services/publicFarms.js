// The stored area can contain a full street address. Never return part of the input.
export function publicRoad(area) {
  if (/\bbedian\s+(?:road|rd)\b/i.test(area)) return 'Bedian Road';
  if (/\bb[au]rki\s+(?:road|rd)\b/i.test(area)) return 'Barki Road';
  return '';
}

export function publicArea(area) {
  const road = publicRoad(area);
  return road ? road + ', Lahore' : '';
}

const publicMedia = ({ src, caption }) => ({ src, caption });

// Reuse the guest projection when a signed-in editor opens the public site.
export function publicFarms(farms) {
  return farms.filter(f => f.listed).map(f => ({
    id: f.id, name: f.name, area: publicArea(f.area), listed: true, example: f.example,
    description: f.description, facilities: f.facilities, capacity: f.capacity, ...(Number.isInteger(f.rooms) ? { rooms: f.rooms } : {}), pricing: f.pricing,
    photos: f.photos.map(publicMedia), videos: f.videos.map(publicMedia)
  }));
}
