import { FiMapPin, FiUsers } from 'react-icons/fi';

export default function Location({ farm, directions = false }) {
  const address = farm.area || 'Ask for location';
  return <div className="ff-location">
    <span><FiMapPin aria-hidden="true" />{directions && farm.area && !farm.example
      ? <a target="_blank" rel="noopener noreferrer" href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(farm.name + ', ' + farm.area)}>{address} ↗</a>
      : address}</span>
    {farm.capacity && <span><FiUsers aria-hidden="true" />Up to {farm.capacity} guests</span>}
  </div>;
}
