import { FiImage } from 'react-icons/fi';

/**
 * A deliberately obvious "no photo yet" placeholder — soft gradient +
 * camera icon, never a real (copyrighted) stock photo. Swapped out
 * automatically the moment the admin uploads real photos via
 * Settings → Gallery.
 */
export default function PlaceholderImage({ className = '', label = 'Photo coming soon', iconSize = 28 }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-stone-100 to-stone-200 text-stone-400 ${className}`}
    >
      <FiImage size={iconSize} />
      {label && <span className="text-[11px] font-medium text-stone-400 text-center px-2">{label}</span>}
    </div>
  );
}
