import { motion } from 'framer-motion';
import { FiSun, FiBriefcase, FiStar, FiPhone } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { useData } from '../../context/DataContext';
import { formatMoney } from '../../utils/format';

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0 }
};
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };

export default function Pricing() {
  const { settings } = useData();
  const pricing = settings.pricing || {};
  const waNumber = (settings.whatsapp || '').replace(/[^0-9]/g, '');
  const hasAny = pricing.morning || pricing.weekday || pricing.weekend;

  const tiers = [
    {
      key: 'morning',
      icon: FiSun,
      label: 'Morning',
      note: 'Any day of the week · 10:00 AM – 4:00 PM',
      value: pricing.morning
    },
    {
      key: 'weekday',
      icon: FiBriefcase,
      label: 'Weekday Evening / Night',
      note: 'Monday – Friday',
      value: pricing.weekday
    },
    {
      key: 'weekend',
      icon: FiStar,
      label: 'Weekend Evening / Night',
      note: 'Saturday – Sunday',
      value: pricing.weekend,
      highlight: true
    }
  ].filter((t) => t.value);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="text-center mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 mb-3">Pricing</h1>
        <p className="text-stone-500 max-w-xl mx-auto">
          Straightforward rates at {settings.businessName || 'Al Hadi Farmhouse'} — Morning bookings are one flat rate any
          day, while Evening and Night bookings vary between weekdays and weekends.
        </p>
      </motion.div>

      {hasAny ? (
        <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-12">
          {tiers.map((t) => (
            <motion.div
              key={t.key}
              variants={fadeUp}
              transition={{ duration: 0.4 }}
              className={`rounded-3xl p-7 border ${t.highlight ? 'bg-green-800 border-green-800 text-white' : 'bg-stone-50 border-stone-100 text-stone-900'}`}
            >
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-5 ${t.highlight ? 'bg-white/15 text-white' : 'bg-green-700/10 text-green-700'}`}>
                <t.icon size={20} />
              </div>
              <div className={`text-xs font-semibold uppercase tracking-wider mb-2 ${t.highlight ? 'text-green-200' : 'text-stone-400'}`}>{t.label}</div>
              <div className="text-3xl font-bold mb-2">{formatMoney(t.value)}</div>
              <div className={`text-xs ${t.highlight ? 'text-green-200' : 'text-stone-500'}`}>{t.note}</div>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <p className="text-center text-stone-400 mb-12">Pricing details coming soon — get in touch for a quote.</p>
      )}

      <div className="bg-stone-50 border border-stone-100 rounded-2xl p-6 text-center text-sm text-stone-500 mb-10">
        Rates cover use of the venue and included facilities for your selected slot. Custom timings and package
        add-ons can be discussed directly — reach out and we'll work out the details with you.
      </div>

      <div className="bg-green-800 rounded-3xl px-6 sm:px-10 py-10 text-center">
        <h2 className="text-xl font-bold text-white mb-2">Ready to check a date?</h2>
        <p className="text-green-100 mb-6">See what's free, then get in touch to confirm your booking.</p>
        <div className="flex flex-wrap justify-center gap-3">
          {waNumber && (
            <a
              href={`https://wa.me/${waNumber}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-green-50 text-green-800 text-sm font-semibold"
            >
              <FaWhatsapp size={16} /> WhatsApp Us
            </a>
          )}
          {settings.phone && (
            <a
              href={`tel:${settings.phone}`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-green-700 hover:bg-green-600 text-white text-sm font-semibold"
            >
              <FiPhone size={16} /> Call Us
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
