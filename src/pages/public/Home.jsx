import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiMapPin, FiCalendar, FiTag } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { useData } from '../../context/DataContext';
import PlaceholderImage from '../../components/PlaceholderImage';
import { iconForFacility } from '../../utils/facilityIcons';
import { formatMoney } from '../../utils/format';

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0 }
};
const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } }
};

export default function Home() {
  const { settings } = useData();
  const waNumber = (settings.whatsapp || '').replace(/[^0-9]/g, '');
  const facilities = (settings.facilities || []).slice(0, 6);
  const gallery = (settings.gallery || []).slice(0, 6);
  const pricing = settings.pricing || {};
  const hasPricing = pricing.morning || pricing.weekday || pricing.weekend;

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-gradient-to-b from-green-50 to-white overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-16 sm:pt-20 sm:pb-24 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <motion.div variants={stagger} initial="hidden" animate="show">
            <motion.span
              variants={fadeUp}
              transition={{ duration: 0.5 }}
              className="inline-block text-xs font-semibold uppercase tracking-wider text-green-700 bg-green-100 px-3 py-1 rounded-full mb-4"
            >
              Welcome to
            </motion.span>
            <motion.h1
              variants={fadeUp}
              transition={{ duration: 0.55 }}
              className="text-4xl sm:text-5xl font-bold text-stone-900 leading-tight mb-4"
            >
              {settings.businessName || 'AL HADI FARMHOUSE'}
            </motion.h1>
            <motion.p variants={fadeUp} transition={{ duration: 0.5 }} className="text-lg text-stone-600 mb-8 max-w-md">
              {settings.heroTagline || 'A premium event venue & swimming pool for your celebrations.'}
            </motion.p>
            <motion.div variants={fadeUp} transition={{ duration: 0.5 }} className="flex flex-wrap gap-3">
              <Link
                to="/availability"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-green-700 hover:bg-green-800 text-white text-sm font-semibold transition-transform hover:-translate-y-0.5"
              >
                <FiCalendar size={16} /> Check Availability
              </Link>
              {waNumber && (
                <a
                  href={`https://wa.me/${waNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-stone-200 hover:border-green-300 text-stone-700 text-sm font-semibold transition-transform hover:-translate-y-0.5"
                >
                  <FaWhatsapp size={16} className="text-green-700" /> Enquire on WhatsApp
                </a>
              )}
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            {settings.heroImage ? (
              <div className="rounded-3xl overflow-hidden aspect-[4/3] w-full shadow-xl">
                <img src={settings.heroImage} alt={settings.businessName} className="w-full h-full object-cover" />
              </div>
            ) : (
              <PlaceholderImage className="rounded-3xl aspect-[4/3] w-full" label="Farmhouse photo coming soon" iconSize={40} />
            )}
          </motion.div>
        </div>
      </section>

      {/* Facilities preview */}
      {facilities.length > 0 && (
        <Reveal className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="flex items-end justify-between mb-8 flex-wrap gap-3">
            <h2 className="text-2xl font-bold text-stone-900">What's included</h2>
            <Link to="/facilities" className="text-sm font-semibold text-green-700 hover:text-green-800 inline-flex items-center gap-1">
              All facilities <FiArrowRight size={14} />
            </Link>
          </div>
          <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {facilities.map((f) => {
              const Icon = iconForFacility(f);
              return (
                <motion.div
                  key={f}
                  variants={fadeUp}
                  transition={{ duration: 0.35 }}
                  className="flex items-center gap-3 bg-stone-50 border border-stone-100 rounded-2xl p-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-green-700/10 text-green-700 flex items-center justify-center shrink-0">
                    <Icon size={18} />
                  </div>
                  <span className="text-sm font-medium text-stone-700">{f}</span>
                </motion.div>
              );
            })}
          </motion.div>
        </Reveal>
      )}

      {/* Pricing preview */}
      {hasPricing && (
        <section className="bg-stone-50 py-16">
          <Reveal className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="flex items-end justify-between mb-8 flex-wrap gap-3">
              <h2 className="text-2xl font-bold text-stone-900">Pricing</h2>
              <Link to="/pricing" className="text-sm font-semibold text-green-700 hover:text-green-800 inline-flex items-center gap-1">
                Full pricing <FiArrowRight size={14} />
              </Link>
            </div>
            <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {pricing.morning && <PriceCard label="Morning" value={pricing.morning} note="Any day of the week" />}
              {pricing.weekday && <PriceCard label="Weekday" value={pricing.weekday} note="Evening / Night, Mon–Fri" />}
              {pricing.weekend && <PriceCard label="Weekend" value={pricing.weekend} note="Evening / Night, Sat–Sun" highlight />}
            </motion.div>
          </Reveal>
        </section>
      )}

      {/* Gallery preview */}
      <Reveal className={`${hasPricing ? '' : 'bg-stone-50'} py-16`} wrapperClassName={hasPricing ? 'bg-white' : 'bg-stone-50'}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-8 flex-wrap gap-3">
            <h2 className="text-2xl font-bold text-stone-900">A glimpse of the venue</h2>
            <Link to="/gallery" className="text-sm font-semibold text-green-700 hover:text-green-800 inline-flex items-center gap-1">
              Full gallery <FiArrowRight size={14} />
            </Link>
          </div>
          <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }} className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {gallery.length > 0
              ? gallery.map((p) => (
                  <motion.div key={p.id} variants={fadeUp} transition={{ duration: 0.4 }} className="rounded-2xl overflow-hidden aspect-square bg-white">
                    <img src={p.src} alt={p.caption || 'Al Hadi Farmhouse'} loading="lazy" className="w-full h-full object-cover" />
                  </motion.div>
                ))
              : Array.from({ length: 6 }).map((_, i) => (
                  <PlaceholderImage key={i} className="rounded-2xl aspect-square" label="" iconSize={22} />
                ))}
          </motion.div>
        </div>
      </Reveal>

      {/* Location teaser */}
      <Reveal className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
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
      </Reveal>
    </div>
  );
}

function PriceCard({ label, value, note, highlight }) {
  return (
    <motion.div
      variants={fadeUp}
      transition={{ duration: 0.35 }}
      className={`rounded-2xl p-6 border ${highlight ? 'bg-green-800 border-green-800 text-white' : 'bg-white border-stone-100 text-stone-900'}`}
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${highlight ? 'bg-white/15 text-white' : 'bg-green-700/10 text-green-700'}`}>
        <FiTag size={18} />
      </div>
      <div className={`text-xs font-semibold uppercase tracking-wider mb-1 ${highlight ? 'text-green-200' : 'text-stone-400'}`}>{label}</div>
      <div className="text-2xl font-bold mb-1">{formatMoney(value)}</div>
      <div className={`text-xs ${highlight ? 'text-green-200' : 'text-stone-500'}`}>{note}</div>
    </motion.div>
  );
}

// Simple scroll-reveal wrapper for whole sections (fades + rises into view once).
function Reveal({ children, className = '', wrapperClassName = '' }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5 }}
      className={wrapperClassName}
    >
      <div className={className}>{children}</div>
    </motion.section>
  );
}
