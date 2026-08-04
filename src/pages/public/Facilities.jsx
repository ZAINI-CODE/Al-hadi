import { FiPhone } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { useData } from '../../context/DataContext';
import { iconForFacility } from '../../utils/facilityIcons';

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

export default function Facilities() {
  const { settings } = useData();
  const facilities = settings.facilities || [];
  const waNumber = (settings.whatsapp || '').replace(/[^0-9]/g, '');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="text-center mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 mb-3">Facilities</h1>
        <p className="text-stone-500 max-w-xl mx-auto">
          Everything included with your booking at {settings.businessName || 'Al Hadi Farmhouse'}.
        </p>
      </motion.div>

      {facilities.length > 0 ? (
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {facilities.map((f) => {
            const Icon = iconForFacility(f);
            return (
              <motion.div
                key={f}
                variants={fadeUp}
                transition={{ duration: 0.35 }}
                className="bg-stone-50 border border-stone-100 rounded-2xl p-6 flex items-start gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-green-700/10 text-green-700 flex items-center justify-center shrink-0">
                  <Icon size={20} />
                </div>
                <div>
                  <div className="font-semibold text-stone-900 mb-0.5">{f}</div>
                  <div className="text-xs text-stone-500">Included with every booking</div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      ) : (
        <p className="text-center text-stone-400">Facility details coming soon.</p>
      )}

      <div className="mt-14 bg-green-800 rounded-3xl px-6 sm:px-10 py-10 text-center">
        <h2 className="text-xl font-bold text-white mb-2">Have a question about a specific facility?</h2>
        <p className="text-green-100 mb-6">We're happy to help — reach out any time.</p>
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
