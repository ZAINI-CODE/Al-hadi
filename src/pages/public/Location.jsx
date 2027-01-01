import { FiUsers } from 'react-icons/fi';

export default function Location({ capacity }) {
  return <div className="ff-location">
    <span><FiUsers aria-hidden="true" />{capacity ? `Up to ${capacity} guests` : 'Ask about group size'}</span>
  </div>;
}
