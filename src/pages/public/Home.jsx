import { Link } from 'react-router-dom';
import { FiArrowRight, FiMapPin, FiCalendar } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { useData } from '../../context/DataContext';
import PlaceholderImage from '../../components/PlaceholderImage';
import { iconForFacility } from '../../utils/facilityIcons';

export default function Home() {
  const { settings } = useData();
  const waNumber = (settings.whatsapp || '').replace(/[^0-9]/g, '');
  const facilities = (settings.facilities || []).slice(0, 6);
  const gallery = (settings.gallery || []).slice(0, 6);

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-gradient-to-b from-green-50 to-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-16 sm:pt-20 sm:pb-24 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-green-700 bg-green-100 px-3 py-1 rounded-full mb-4">
              Premium Event Venue
            </span>
            <h1 className="text-4xl sm:text-5xl font-bold text-stone-900 leading-tight mb-4">
              {settings.businessName || 'AL HADI FARMHOUSE'}
            </h1>
            <p className="text-lg text-stone-600 mb-8 max-w-md">
              {settings.heroTagline || 'A premium event venue & swimming pool for your celebrations.'}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/availability"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-green-700 hover:bg-green-800 text-white text-sm font-semibold"
              >
                <FiCalendar size={16} /> Check Availability
              </Link>
              {waNumber && (
                <a
                  href={`https://wa.me/${waNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-stone-200 hover:border-green-300 text-stone-700 text-sm font-semibold"
                >
                  <FaWhatsapp size={16} className="text-green-700" /> Enquire on WhatsApp
                </a>
              )}
            </div>
          </div>
          <PlaceholderImage className="rounded-3xl aspect-[4/3] w-full" label="Farmhouse photo coming soon" iconSize={40} />
        </div>
      </section>

      {/* Facilities preview */}
      {facilities.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="flex items-end justify-between mb-8 flex-wrap gap-3">
            <h2 className="text-2xl font-bold text-stone-900">What's included</h2>
            <Link to="/facilities" className="text-sm font-semibold text-green-700 hover:text-green-800 inline-flex items-center gap-1">
              All facilities <FiArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {facilities.map((f) => {
              const Icon = iconForFacility(f);
              return (
                <div key={f} className="flex items-center gap-3 bg-stone-50 border border-stone-100 rounded-2xl p-4">
                  <div className="w-10 h-10 rounded-xl bg-green-700/10 text-green-700 flex items-center justify-center shrink-0">
                    <Icon size={18} />
                  </div>
                  <span className="text-sm font-medium text-stone-700">{f}</span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Gallery preview */}
      <section className="bg-stone-50 py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-8 flex-wrap gap-3">
            <h2 className="text-2xl font-bold text-stone-900">A glimpse of the venue</h2>
            <Link to="/gallery" className="text-sm font-semibold text-green-700 hover:text-green-800 inline-flex items-center gap-1">
              Full gallery <FiArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {gallery.length > 0
              ? gallery.map((p) => (
                  <div key={p.id} className="rounded-2xl overflow-hidden aspect-square bg-white">
                    <img src={p.src} alt={p.caption || 'Al Hadi Farmhouse'} className="w-full h-full object-cover" />
                  </div>
                ))
              : Array.from({ length: 6 }).map((_, i) => (
                  <PlaceholderImage key={i} className="rounded-2xl aspect-square" label="" iconSize={22} />
                ))}
          </div>
        </div>
      </section>

      {/* Location teaser */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-green-800 rounded-3xl px-6 sm:px-10 py-10 sm:py-14 text-center">
          <FiMapPin size={28} className="text-green-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Find us</h2>
          <p className="text-green-100 mb-6 max-w-md mx-auto">
            {settings.address || 'Address coming soon — get in touch for directions.'}
          </p>
          <Link
            to="/location"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-green-50 text-green-800 text-sm font-semibold"
          >
            Get Directions <FiArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
}
