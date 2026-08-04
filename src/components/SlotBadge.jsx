import { FiClock } from 'react-icons/fi';
import { TIME_SLOTS, CUSTOM_SLOT_KEY, slotTimingLabel } from '../services/constants';

// Pass `booking` (the full record) when you want accurate timing text for
// Custom slots too — without it, Custom slots still render correctly, just
// without a timing suffix (fine when showTiming is false anyway).
export default function SlotBadge({ slot, booking, showTiming = true, size = 'md' }) {
  const isCustom = slot === CUSTOM_SLOT_KEY;
  const info = TIME_SLOTS[slot];
  if (!info && !isCustom) return <span className="text-gray-500 text-sm">—</span>;

  const label = isCustom ? 'Custom' : info.label;
  const timing = isCustom ? (booking ? slotTimingLabel(booking) : '') : info.timing;
  const sizeClasses = size === 'sm' ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium ${sizeClasses}`}
    >
      <FiClock size={size === 'sm' ? 10 : 12} />
      {label}
      {showTiming && timing && <span className="text-emerald-500/70">· {timing}</span>}
    </span>
  );
}
