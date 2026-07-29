import { useData } from '../context/DataContext';

/**
 * Renders the Al Hadi Farmhouse logo consistently everywhere it appears
 * (sidebar, topbar, booking slip, settings preview).
 *
 * Design rules, applied everywhere:
 * - object-fit: contain — the logo is always shown in full, never cropped
 *   or stretched, regardless of its native aspect ratio.
 * - No forced circular mask and no hard color block behind a real logo —
 *   just a soft, subtle frame with breathing-room padding so the image
 *   reads as a business logo, not an avatar chip.
 * - Falls back to a plain lettered avatar (existing emerald treatment)
 *   only when no logo has been uploaded yet.
 *
 * Pass `settings` explicitly when the caller already has it (e.g. the
 * booking slip, which needs to match exactly what's on screen for PDF
 * export). Otherwise it reads the live value from DataContext.
 */
export default function Logo({ settings: settingsProp, size = 40, rounded = 'rounded-xl', className = '' }) {
  const { settings: contextSettings } = useData();
  const settings = settingsProp || contextSettings;
  const hasLogo = !!settings.logo;
  const padding = hasLogo ? Math.max(2, Math.round(size * 0.1)) : 0;

  return (
    <div
      className={`${rounded} shrink-0 flex items-center justify-center overflow-hidden ${
        hasLogo ? 'bg-white/[0.04] border border-white/10' : 'bg-emerald-500'
      } ${className}`}
      style={{ width: size, height: size, padding }}
    >
      {hasLogo ? (
        <img
          src={settings.logo}
          alt={`${settings.businessName || 'Business'} logo`}
          className="w-full h-full object-contain"
          draggable={false}
        />
      ) : (
        <span className="font-bold text-surface leading-none select-none" style={{ fontSize: size * 0.42 }}>
          {(settings.businessName || 'F').charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}
