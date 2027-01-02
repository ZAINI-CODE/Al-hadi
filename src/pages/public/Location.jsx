import { FiUsers } from 'react-icons/fi';

export default function Location({ capacity, rooms }) {
  return <div className="ff-location">
    <span><FiUsers aria-hidden="true" />{capacity ? `Up to ${capacity} guests` : 'Ask about group size'}</span>
    {Number.isInteger(rooms) && <span>{rooms} {rooms === 1 ? 'room' : 'rooms'}</span>}
  </div>;
}
