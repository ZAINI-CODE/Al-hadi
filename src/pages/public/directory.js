export const categories = ['All farms', 'Pools', 'Gardens', 'Weddings', 'Overnight', 'BBQ', 'Indoor games'];
export const empty = { q: '', guests: '', budget: '', category: '', sort: '', amenities: [] };
const normalize = text => text.toLowerCase().replace(/\bburki\b/g, 'barki')
  .replace(/\brd\b/g, 'road').replace(/farm\s+house/g, 'farmhouse').trim();

export function readFilters(params) {
  const filters = { ...empty, amenities: [...new Set(params.getAll('amenity').filter(Boolean))] };
  filters.q = (params.get('q') || '').slice(0, 100);
  for (const key of ['budget', 'guests']) {
    const value = params.get(key);
    if (/^[1-9]\d{0,7}$/.test(value)) filters[key] = value;
  }
  if (categories.slice(1).includes(params.get('category'))) filters.category = params.get('category');
  if (['price', 'capacity'].includes(params.get('sort'))) filters.sort = params.get('sort');
  return filters;
}

export function queryFor({ amenities, ...filters }) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
  for (const name of amenities) params.append('amenity', name);
  return params.toString();
}

export function startingRate(farm) {
  return Math.min(...Object.values(farm.pricing).filter(value => Number(value) > 0));
}

export function matchesCategory(farm, category) {
  const has = label => farm.facilities.includes(label);
  switch (category) {
    case 'Pools': return has('Swimming pool');
    case 'Gardens': return has('Garden');
    case 'Weddings': return has('Wedding marquee') || has('Bridal room') || has('Event hall') || /\bwedding/i.test(farm.description);
    case 'Overnight': return [farm.pricing.night, farm.pricing.weekday, farm.pricing.weekend].some(v => Number(v) > 0);
    case 'BBQ': case 'Indoor games': return has(category);
    default: return true;
  }
}

export function results(farms, filters) {
  const { q, budget, guests, amenities, category, sort } = filters;
  const terms = normalize(q).split(/\s+/);
  const matches = farms.filter(farm => {
    const haystack = normalize([farm.name, farm.area, ...farm.facilities].join(' '));
    return farm.listed && terms.every(word => haystack.includes(word))
      && (!guests || Number(farm.capacity) >= Number(guests))
      && (!budget || startingRate(farm) <= Number(budget))
      && matchesCategory(farm, category)
      && amenities.every(name => farm.facilities.includes(name));
  });
  if (sort === 'price') matches.sort((a, b) => startingRate(a) - startingRate(b));
  if (sort === 'capacity') matches.sort((a, b) => b.capacity - a.capacity);
  return matches;
}

export function areaFor(farm) {
  return farm.area.match(/\b(Bedian|Barki|Burki) (Road|Rd)\b/i)?.[0].replace(/burki/i, 'Barki').replace(/rd$/i, 'Road') || farm.area;
}
