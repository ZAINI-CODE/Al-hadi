import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { FaWhatsapp } from 'react-icons/fa';
import { FiChevronDown } from 'react-icons/fi';
import { useData } from '../context/DataContext';

export function Enquiry({ farm, guests }) {
  const { settings } = useData();
  if (!settings.whatsapp) return null;
  const venue = farm ? farm.name + (farm.area ? ' (' + farm.area + ')' : '') : 'a farmhouse';
  const message = 'Hello Fun_Farmhouses! I’d like to ask about ' + venue +
    (guests > 0 ? ' for ' + guests + ' guests' : '') + '. ' +
    (farm?.example ? 'I saw this example. Do you have a similar venue?' : 'Could you share the details and confirm the price?');
  return <a className="ff-button ff-wa" target="_blank" rel="noopener noreferrer"
    href={'https://wa.me/' + settings.whatsapp + '?text=' + encodeURIComponent(message)}>
    <FaWhatsapp aria-hidden="true" size={19} /> WhatsApp<span> enquiry</span>
  </a>;
}

export default function PublicLayout() {
  const { settings, directoryState, refreshSettings, isAuthenticated } = useData();
  const { pathname } = useLocation();
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('ff-theme') || 'garden'; } catch { return 'garden'; }
  });
  useEffect(() => {
    try { localStorage.setItem('ff-theme', theme); } catch { /* Private browsing. */ }
  }, [theme]);
  const farms = settings.farms.filter(f => f.listed);
  const farm = farms.find(f => pathname === '/farmhouses/' + f.id);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    const original = document.title;
    document.title = farm ? farm.name + ' | Fun_Farmhouses' : 'Fun_Farmhouses | Explore farmhouses';
    return () => { document.title = original; };
  }, [farm?.name]);

  return <div className="venue-site" data-theme={theme}>
    <header className="ff-wrap ff-header">
      <Link className="ff-brand" to="/"><img src={settings.logo || '/mark.svg'} alt="" />Fun_Farmhouses</Link>
      <div className="ff-theme">
        <select aria-label="Colour theme" value={theme} onChange={e => setTheme(e.target.value)}>
          <option value="garden">Garden</option><option value="clay">Terracotta</option><option value="night">Midnight</option>
        </select><FiChevronDown aria-hidden="true" />
      </div>
      <Enquiry farm={farm} />
    </header>
    <main className="ff-wrap">
      {directoryState === 'loading' ? <div className="ff-loading" role="status"><img src="/mark.svg" alt="" />Loading farmhouses…</div>
        : directoryState === 'error' ? <div className="ff-empty" role="alert"><h2>Couldn’t load the directory</h2>
          <button className="ff-button" onClick={() => refreshSettings(isAuthenticated === true)}>Try again</button></div>
        : <Outlet context={farms} />}
    </main>
    <footer className="ff-wrap ff-footer">
      <Link to="/">© {new Date().getFullYear()} Fun_Farmhouses</Link>
      <Link to="/admin">Staff sign in ↗</Link>
    </footer>
  </div>;
}
