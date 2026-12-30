import { FiMenu } from 'react-icons/fi';
import { useData } from '../context/DataContext';
import Logo from './Logo';

export default function Topbar({ onMenuClick }) {
  const { settings } = useData();

  return (
    <header className="lg:hidden sticky top-0 z-30 bg-surface-card border-b border-surface-border px-4 py-3 flex items-center gap-3 print:hidden">
      <button
        onClick={onMenuClick}
        aria-label="Open menu"
        className="w-9 h-9 rounded-lg bg-surface flex items-center justify-center text-gray-300"
      >
        <FiMenu size={18} />
      </button>
      <div className="flex items-center gap-2 min-w-0">
        <Logo size={30} rounded="rounded-lg" />
        <span className="font-semibold text-sm truncate text-white">
          {settings.businessName || 'Fun_Farmhouses'}
        </span>
      </div>
    </header>
  );
}
