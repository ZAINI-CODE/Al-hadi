import { FiClock } from 'react-icons/fi';
import { TIME_SLOTS } from '../services/constants';

export default function SlotBadge({ slot, showTiming = true, size = 'md' }) {
  const info = TIME_SLOTS[slot];
  if (!info) return <span className="text-gray-500 text-sm">—</span>;

  const sizeClasses = size === 'sm' ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium ${sizeClasses}`}
    >
      <FiClock size={size === 'sm' ? 10 : 12} />
      {info.label}
      {showTiming && <span className="text-emerald-500/70">· {info.timing}</span>}
    </span>
  );
}
