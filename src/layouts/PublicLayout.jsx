import { useEffect, useLayoutEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate, useNavigationType, useOutletContext } from 'react-router-dom';
import { FaWhatsapp } from 'react-icons/fa';
import { FiArrowLeft, FiCheck, FiCompass, FiHeart, FiHelpCircle, FiMenu, FiMessageCircle } from 'react-icons/fi';
import { publicFarms } from '../services/publicFarms';
import { useData } from '../context/DataContext';
import Footer from '../pages/public/Footer';

const pages = { '/': 'Explore farmhouses', '/saved': 'Saved farmhouses', '/help': 'Help centre',
  '/about': 'About us', '/safety': 'Guest safety', '/menu': 'Menu and themes',
  '/search': 'Search and filters', '/saved/search': 'Search saved places', '/contact': 'Contact support', '/booking-guide': 'How to book', '/changes': 'Changes and cancellations', '/privacy': 'Privacy' };
const themes = { garden: 'Garden', clay: 'Terracotta', night: 'Midnight' };

export function Enquiry({ message, children }) {
  const { settings, directoryState, refreshSettings, isAuthenticated } = useData();
  if (!settings.whatsapp) return directoryState === 'loading' ? <span role="status">Loading contact…</span>
    : <button type="button" className="ff-button" onClick={() => refreshSettings(isAuthenticated === true)}>Retry loading contact</button>;
  return <a className="ff-button ff-wa" target="_blank" rel="noopener noreferrer"
    href={'https://wa.me/' + settings.whatsapp + '?text=' + encodeURIComponent(message)}>
    <FaWhatsapp size={20} aria-hidden="true" />{children || 'Enquire on WhatsApp'}
  </a>;
}

function Brand({ logo }) {
  return <Link className="ff-brand" to="/"><img src={logo || '/mark.svg'} alt="" />Fun_Farmhouses</Link>;
}

export function Save({ farm, compact }) {
  const { saved, toggle } = useOutletContext();
  const active = saved.includes(farm.id);
  return <button className={'ff-save' + (compact ? ' compact' : '')} aria-pressed={active}
    aria-label={(active ? 'Remove from saved places, ' : 'Save ') + farm.name} onClick={() => toggle(farm.id)}>
    <FiHeart aria-hidden="true" />{!compact && <span>{active ? 'Saved' : 'Save'}</span>}
  </button>;
}

function Navigation({ mobile }) {
  return <nav className={mobile ? 'ff-mobile-nav' : 'ff-nav'} aria-label={mobile ? 'Mobile navigation' : 'Main navigation'}>
    <NavLink to="/" end><FiCompass />Explore</NavLink>
    <NavLink to="/saved"><FiHeart />Saved</NavLink>
    <NavLink to="/help"><FiHelpCircle />{mobile ? 'Help' : 'Help centre'}</NavLink>
    {mobile && <NavLink to="/contact"><FiMessageCircle />Contact</NavLink>}
  </nav>;
}

function readSaved() {
  try {
    const list = JSON.parse(localStorage.getItem('ff-saved'));
    if (Array.isArray(list)) return list.filter(id => typeof id === 'string');
  } catch { /* Storage may be unavailable. */ }
  return [];
}

export function Menu() {
  const { theme, setTheme } = useOutletContext();
  const navigate = useNavigate();
  const { state } = useLocation();
  return <section className="ff-wrap ff-support ff-menu">
    {state?.fromPage ? <button className="ff-back" onClick={() => navigate(-1)}><FiArrowLeft />Back</button>
      : <Link className="ff-back" to="/"><FiArrowLeft />All farmhouses</Link>}
    <h1>Menu</h1>
    <nav className="ff-menu-links" aria-label="Browse and plan">
      <Link to="/">Explore farmhouses</Link><Link to="/saved">Saved places</Link>
      <Link to="/booking-guide">How to book</Link><Link to="/help">Help centre</Link>
      <Link to="/contact">Contact support</Link><Link to="/about">About us</Link>
    </nav>
    <h2>Colour theme</h2>
    {Object.entries(themes).map(([value, label]) => <button className="ff-swatch" key={value}
      aria-pressed={theme === value} onClick={() => setTheme(value)}>
      <i data-swatch={value} />{label}{value === theme && <FiCheck />}</button>)}
  </section>;
}

export default function PublicLayout() {
  const { settings, directoryState, refreshSettings, isAuthenticated } = useData();
  const { pathname, key } = useLocation();
  const navigation = useNavigationType();
  const [saved, setSaved] = useState(readSaved);
  const [theme, setTheme] = useState(() => {
    try {
      const color = localStorage.getItem('ff-theme');
      if (Object.hasOwn(themes, color)) return color;
    } catch { /* Private browsing. */ }
    return 'garden';
  });

  function toggle(id) {
    const next = saved.includes(id) ? saved.filter(item => item !== id) : [...saved, id];
    setSaved(next);
    try { localStorage.setItem('ff-saved', JSON.stringify(next)); } catch { /* Keep in memory. */ }
  }

  useEffect(() => {
    try { localStorage.setItem('ff-theme', theme); } catch { /* Private browsing. */ }
  }, [theme]);
  useEffect(() => {
    const sync = e => { if (e.key === 'ff-saved' || e.key === null) setSaved(readSaved()); };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  const farms = publicFarms(settings.farms);
  const [, section, id, view] = pathname.split('/');
  const farm = section === 'farmhouses' && farms.find(f => f.id === id);
  const purpose = { photos: 'Gallery', enquire: 'Plan your visit', share: 'Share farmhouse' }[view];
  const title = farm ? [purpose, farm.name].filter(Boolean).join(' · ') : pages[pathname] || 'Page unavailable';
  // Footer links may revisit the current page. Keep the viewport stable within a gallery.
  const scrollKey = view === 'photos' ? pathname : key;
  useLayoutEffect(() => {
    if (navigation !== 'POP') window.scrollTo(0, 0);
  }, [scrollKey]);
  useEffect(() => {
    const original = document.title;
    document.title = title + ' | Fun_Farmhouses';
    return () => { document.title = original; };
  }, [title]);

  const directory = pathname === '/' || ['/saved','/search','/saved/search'].includes(pathname) || section === 'farmhouses';
  return <div className="venue-site" data-theme={theme}>
    <header className="ff-top">
      <div className="ff-wrap ff-header">
        <Brand logo={settings.logo} />
        <Navigation />
        <div className="ff-actions">
          <Link to="/contact" className="ff-contact"><FiMessageCircle />Contact us</Link>
          <Link className="ff-circle" to="/menu" state={{ fromPage: true }} aria-label="Menu and colour themes"><FiMenu /></Link>
        </div>
      </div>
    </header>
    <main>
      {directory && directoryState === 'loading' ? <div className="ff-loading" role="status"><img src="/mark.svg" alt="" />Loading farmhouses…</div>
        : directory && directoryState === 'error' ? <div className="ff-empty" role="alert"><h2>Couldn’t load the directory</h2>
          <button className="ff-button" onClick={() => refreshSettings(isAuthenticated === true)}>Try again</button> <Link to="/help">Get help</Link></div>
        : <Outlet context={{ farms, saved, toggle, theme, setTheme }} />}
    </main>
    <Footer settings={settings}><Brand logo={settings.logo} /></Footer>
    {(!farm || view) && <Navigation mobile />}
  </div>;
}
