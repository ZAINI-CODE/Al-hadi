import { useState } from 'react';
import { NavLink, useOutlet, useLocation, Link } from 'react-router-dom';
import { FiMenu, FiX, FiPhone, FiMapPin } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { AnimatePresence, motion } from 'framer-motion';
import { useData } from '../context/DataContext';
import Logo from '../components/Logo';

const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/gallery', label: 'Gallery' },
  { to: '/facilities', label: 'Facilities' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/location', label: 'Location' },
  { to: '/availability', label: 'Check Availability' }
];

export default function PublicLayout() {
  const { settings } = useData();
  const [menuOpen, setMenuOpen] = useState(false);
  const waNumber = (settings.whatsapp || '').replace(/[^0-9]/g, '');
  const outlet = useOutlet();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-white text-stone-800 flex flex-col">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 min-w-0">
            <PublicLogo settings={settings} />
            <span className="font-bold text-stone-900 tracking-tight truncate">
              {settings.businessName || 'AL HADI FARMHOUSE'}
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-green-50 text-green-800' : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2">
            {waNumber && (
              <a
                href={`https://wa.me/${waNumber}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-700 hover:bg-green-800 text-white text-sm font-semibold"
              >
                <FaWhatsapp size={15} /> Enquire
              </a>
            )}
          </div>

          <button
            onClick={() => setMenuOpen(true)}
            className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center text-stone-600 hover:bg-stone-100"
          >
            <FiMenu size={20} />
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 lg:hidden" onClick={() => setMenuOpen(false)}>
          <div className="bg-white w-72 h-full ml-auto shadow-xl flex flex-col p-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <span className="font-bold text-stone-900">Menu</span>
              <button onClick={() => setMenuOpen(false)} className="w-8 h-8 rounded-lg flex items-center justify-center text-stone-500 hover:bg-stone-100">
                <FiX size={18} />
              </button>
            </div>
            <nav className="flex flex-col gap-1">
              {navLinks.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `px-3.5 py-3 rounded-lg text-sm font-medium ${
                      isActive ? 'bg-green-50 text-green-800' : 'text-stone-700 hover:bg-stone-50'
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
            </nav>
            {waNumber && (
              <a
                href={`https://wa.me/${waNumber}`}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-green-700 text-white text-sm font-semibold"
              >
                <FaWhatsapp size={16} /> Enquire on WhatsApp
              </a>
            )}
          </div>
        </div>
      )}

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {outlet}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="bg-stone-900 text-stone-300">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <PublicLogo settings={settings} dark />
              <span className="font-bold text-white">{settings.businessName || 'AL HADI FARMHOUSE'}</span>
            </div>
            <p className="text-sm text-stone-400 leading-relaxed">{settings.heroTagline}</p>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-stone-500 font-semibold mb-3">Contact</div>
            <div className="space-y-2 text-sm">
              {settings.address && (
                <div className="flex items-start gap-2 text-stone-400">
                  <FiMapPin size={14} className="mt-0.5 shrink-0" /> {settings.address}
                </div>
              )}
              {settings.phone && (
                <div className="flex items-center gap-2 text-stone-400">
                  <FiPhone size={14} className="shrink-0" /> {settings.phone}
                </div>
              )}
              {waNumber && (
                <div className="flex items-center gap-2 text-stone-400">
                  <FaWhatsapp size={14} className="shrink-0" /> {settings.whatsapp}
                </div>
              )}
            </div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-stone-500 font-semibold mb-3">Explore</div>
            <div className="flex flex-col gap-2 text-sm">
              {navLinks.map((l) => (
                <Link key={l.to} to={l.to} className="text-stone-400 hover:text-white w-fit">
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-stone-800 py-4 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
            <span>© {new Date().getFullYear()} {settings.businessName || 'AL HADI FARMHOUSE'}. All rights reserved.</span>
            <Link to="/admin/login" className="text-stone-600 hover:text-stone-400">
              Staff Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function PublicLogo({ settings, dark }) {
  if (settings.logo) {
    return (
      <div className="w-9 h-9 rounded-lg overflow-hidden bg-white/5 border border-stone-200/20 flex items-center justify-center shrink-0">
        <img src={settings.logo} alt={`${settings.businessName} logo`} className="w-full h-full object-contain p-0.5" />
      </div>
    );
  }
  return (
    <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 font-bold ${dark ? 'bg-green-800 text-white' : 'bg-green-700 text-white'}`}>
      {(settings.businessName || 'A').charAt(0)}
    </div>
  );
}
