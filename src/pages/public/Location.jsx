import { FiMapPin, FiUsers } from 'react-icons/fi';

export default function Location({ farm, directions = false }) {
  const address = farm.area || 'Ask for location';
  const approximate = /^bedian-road-farmhouse-\d+$/.test(farm.id) && address === 'Bedian Road, Lahore';
  return <div className="ff-location">
    <span><FiMapPin aria-hidden="true" />{directions && farm.area && !farm.example && !approximate
      ? <a target="_blank" rel="noopener noreferrer" href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(farm.name + ', ' + farm.area)}>{address} ↗</a>
      : address}{directions && approximate && ' · Ask for the map pin on WhatsApp'}</span>
    {directions && !farm.capacity && <span><FiUsers aria-hidden="true" />Ask about group size</span>}
    {farm.capacity && <span><FiUsers aria-hidden="true" />Up to {farm.capacity} guests</span>}
  </div>;
}
