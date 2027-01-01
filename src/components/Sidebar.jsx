import { NavLink, useNavigate } from 'react-router-dom';
import {
  FiGrid,
  FiHome,
  FiMessageSquare,
  FiList,
  FiPlusCircle,
  FiSettings,
  FiDatabase,
  FiX,
  FiLogOut,
  FiExternalLink
} from 'react-icons/fi';
import { useData } from '../context/DataContext';
import Logo from './Logo';
import MiniCalendar from './MiniCalendar';

const links = [
  { to: '/admin', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/admin/bookings', label: 'Bookings', icon: FiList },
  { to: '/admin/bookings/new', label: 'Add Booking', icon: FiPlusCircle },
  { to: '/admin/farmhouses', label: 'Farmhouses', icon: FiHome },
  { to: '/admin/feedback', label: 'Guest Feedback', icon: FiMessageSquare },
  { to: '/admin/settings', label: 'Contact & Settings', icon: FiSettings },
  { to: '/admin/backup', label: 'Backup', icon: FiDatabase }
];

export default function Sidebar({ open, onClose }) {
  const { settings, logout, pushToast } = useData();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      pushToast('Signed out.');
      navigate('/admin/login', { replace: true });
    } catch (err) {
      pushToast(err.message || 'Could not sign out.', 'error');
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden print:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-72 overflow-y-auto bg-surface-card border-r border-surface-border
        flex flex-col z-50 transition-transform duration-200 print:hidden
        ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b border-surface-border">
          <div className="flex items-center gap-3 min-w-0">
            <Logo size={42} rounded="rounded-xl" />
            <div className="min-w-0">
              <div className="font-bold text-sm truncate text-white">
                {settings.businessName || 'Fun_Farmhouses'}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-gray-500">
                VenueHub Admin
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="lg:hidden w-8 h-8 rounded-lg bg-surface flex items-center justify-center text-gray-400 hover:text-white"
          >
            <FiX size={16} />
          </button>
        </div>

        <nav className="px-3 pt-4 space-y-1">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                }`
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex-1 min-h-64 px-3 py-4">
          <div className="px-2 mb-2 text-[10px] uppercase tracking-wider text-gray-500 font-semibold">
            Booking Calendar
          </div>
          <div className="bg-surface border border-surface-border rounded-xl px-2 py-3">
            <MiniCalendar onNavigate={onClose} />
          </div>
        </div>

        <div className="px-3 py-4 border-t border-surface-border space-y-1">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5"
          >
            <FiExternalLink size={16} />
            View Public Site
          </a>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-red-400 hover:bg-red-500/5"
          >
            <FiLogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
