import { facilityLabel } from '../../utils/facilityIcons';

export default function Facilities({ farm, compact = false }) {
  const list = farm.facilities;
  if (!list.length) return compact ? null : <p>Ask our team which facilities are included.</p>;
  return <ul className={compact ? 'ff-tags' : 'ff-amenities'} aria-label="Facilities">
    {list.slice(0, compact ? 3 : list.length).map(name => <li key={name}>{facilityLabel(name)}</li>)}
    {compact && list.length > 3 && <li>+{list.length - 3}</li>}
  </ul>;
}
