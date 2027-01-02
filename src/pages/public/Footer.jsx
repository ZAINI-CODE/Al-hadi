import { Link } from 'react-router-dom';
import { FaFacebookF, FaInstagram, FaWhatsapp } from 'react-icons/fa';
import { FiMail } from 'react-icons/fi';
import { FaXTwitter } from 'react-icons/fa6';
import { networks, socialProfiles, supportEmail } from '../../services/socials';

const icons = { instagram: FaInstagram, facebook: FaFacebookF, x: FaXTwitter };
const groups = [
  ['Explore', [['All farmhouses', '/'], ['Bedian Road', '/?q=Bedian+Road'], ['Barki Road', '/?q=Barki+Road'], ['Saved places', '/saved']]],
  ['Guest support', [['Farmhouse assistant', '/assistant'], ['Help centre', '/help'], ['How to book', '/booking-guide'], ['Booking changes', '/changes'], ['Contact us', '/contact']]]
];

export default function Footer({ settings, children }) {
  const profiles = socialProfiles(settings.socials ?? (settings.revision ? undefined : {}));
  const whatsapp = settings.whatsapp;
  return <footer className="ff-footer">
    <div className="ff-wrap">
      <div className="ff-foot-main">
        <div className="ff-foot-info">
          {children}
          <a className="ff-mail" href={'mailto:' + supportEmail}><FiMail />{supportEmail}</a>
          {(whatsapp || Object.keys(profiles).length > 0) && <nav className="ff-social" aria-label="Social profiles">
            {whatsapp && <a href={'https://wa.me/' + whatsapp} target="_blank" rel="noopener noreferrer"
              aria-label="WhatsApp" title="WhatsApp"><FaWhatsapp /></a>}
            {Object.entries(profiles).map(([key, url]) => {
              const Icon = icons[key];
              return <a key={key} href={url} aria-label={networks[key].label} title={networks[key].label}
                target="_blank" rel="noopener noreferrer"><Icon /></a>;
            })}
          </nav>}
        </div>
        {groups.map(([heading, items]) => <nav key={heading} aria-label={heading + ' links'}>
          <h2>{heading}</h2>
          {items.map(([label, path]) => <Link key={path} to={path}>{label}</Link>)}
        </nav>)}
      </div>
      <div className="ff-foot-base">
        <small>© {new Date().getFullYear()} Fun_Farmhouses</small>
        <nav aria-label="About and policies">
          <Link to="/about">About us</Link>
          <Link to="/safety">Safety</Link>
          <Link to="/privacy">Privacy</Link>
        </nav>
      </div>
    </div>
  </footer>;
}
