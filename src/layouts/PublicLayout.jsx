import { useEffect, useLayoutEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigationType, useOutletContext } from 'react-router-dom';
import { FaWhatsapp } from 'react-icons/fa';
import { FiCheck, FiCompass, FiHeart, FiHelpCircle, FiMenu, FiMessageCircle, FiX } from 'react-icons/fi';
import { useData } from '../context/DataContext';
import Dialog from '../pages/public/Dialog';

const pages = { '/': 'Explore farmhouses', '/saved': 'Saved farmhouses', '/help': 'Help centre',
  '/contact': 'Contact support', '/booking-guide': 'How to book', '/changes': 'Changes and cancellations', '/privacy': 'Privacy' };
const themes = { garden: 'Garden', clay: 'Terracotta', night: 'Midnight' };

export function Enquiry({ farm, guests, date, message, children }) {
  const { settings, directoryState, refreshSettings, isAuthenticated } = useData();
  if (!settings.whatsapp) return directoryState === 'loading' ? <span role="status">Loading contact…</span>
    : <button type="button" className="ff-button" onClick={() => refreshSettings(isAuthenticated === true)}>Retry loading contact</button>;
  const venue = farm ? farm.name + (farm.area ? ' (' + farm.area + ')' : '') : 'a farmhouse';
  const text = message || ('Hello Fun_Farmhouses! I’d like to ask about ' + venue +
    (guests > 0 ? ' for ' + guests + ' guests' : '') + (date ? ' on ' + date : '') + '. ' +
    (farm?.example ? 'I saw this example. Do you have a similar venue?' : 'Could you confirm the price and share the details?'));
  return <a className="ff-button ff-wa" target="_blank" rel="noopener noreferrer"
    href={'https://wa.me/' + settings.whatsapp + '?text=' + encodeURIComponent(text)}>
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

export default function PublicLayout() {
  const { settings, directoryState, refreshSettings, isAuthenticated } = useData();
  const { pathname } = useLocation();
  const navigation = useNavigationType();
  const [saved, setSaved] = useState(readSaved);
  const [menu, setMenu] = useState(false);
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
  const farms = settings.farms.filter(f => f.listed);
  const farm = farms.find(f => pathname === '/farmhouses/' + f.id);
  useLayoutEffect(() => {
    setMenu(false);
    if (navigation !== 'POP') window.scrollTo(0, 0);
  }, [pathname]);
  useEffect(() => {
    const original = document.title;
    document.title = (farm?.name || pages[pathname] || 'Farmhouse') + ' | Fun_Farmhouses';
    return () => { document.title = original; };
  }, [farm?.name, pathname]);

  const directory = pathname === '/' || pathname === '/saved' || pathname.startsWith('/farmhouses/');
  return <div className={'venue-site' + (farm ? ' ff-has-farm' : '')} data-theme={theme}>
    <header className="ff-top">
      <div className="ff-wrap ff-header">
        <Brand logo={settings.logo} />
        <Navigation />
        <div className="ff-actions">
          <Link to="/contact" className="ff-contact"><FiMessageCircle />Contact us</Link>
          <button className="ff-circle" aria-label="Open menu and colour themes" aria-expanded={menu}
            onClick={() => setMenu(true)}><FiMenu /></button>
        </div>
      </div>
    </header>
    {menu && <Dialog label="Menu" onClose={() => setMenu(false)}>
      <section className="ff-menu">
        <div className="ff-row"><h2>Menu</h2><button className="ff-circle" aria-label="Close menu" onClick={() => setMenu(false)}><FiX /></button></div>
        <div className="ff-menu-links" onClick={() => setMenu(false)}>
          <Link to="/">Explore farmhouses</Link><Link to="/saved">Saved places</Link>
          <Link to="/help">Help centre</Link><Link to="/contact">Contact support</Link>
        </div>
        <h3>Colour theme</h3>
        {Object.entries(themes).map(([value, label]) => <button className="ff-swatch" key={value}
          aria-pressed={theme === value} onClick={() => setTheme(value)}>
          <i data-swatch={value} />{label}{value === theme && <FiCheck />}</button>)}
      </section>
    </Dialog>}
    <main>
      {directory && directoryState === 'loading' ? <div className="ff-loading" role="status"><img src="/mark.svg" alt="" />Loading farmhouses…</div>
        : directory && directoryState === 'error' ? <div className="ff-empty" role="alert"><h2>Couldn’t load the directory</h2>
          <button className="ff-button" onClick={() => refreshSettings(isAuthenticated === true)}>Try again</button> <Link to="/help">Get help</Link></div>
        : <Outlet context={{ farms, saved, toggle }} />}
    </main>
    <footer className="ff-footer">
      <div className="ff-wrap">
        <div><Brand logo={settings.logo} /><p>Farmhouses in Lahore, Pakistan</p></div>
        <div><h3>Explore</h3><Link to="/">All farmhouses</Link><Link to="/?q=Bedian+Road">Bedian Road</Link>
          <Link to="/?q=Barki+Road">Barki Road</Link><Link to="/saved">Saved places</Link></div>
        <div><h3>Plan a visit</h3><Link to="/booking-guide">How to book</Link>
          <Link to="/changes">Changes and cancellations</Link><Link to="/privacy">Privacy</Link></div>
        <div><h3>Support</h3><Link to="/help">Help centre</Link><Link to="/contact">Contact us</Link>
          <Link to="/contact?topic=Safety">Report a safety concern</Link></div>
        <small>© {new Date().getFullYear()} Fun_Farmhouses · Pakistan · PKR</small>
      </div>
    </footer>
    {!farm && <Navigation mobile />}
  </div>;
}
