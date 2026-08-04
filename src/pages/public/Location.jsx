import { FiMapPin, FiPhone, FiNavigation } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { useData } from '../../context/DataContext';

export default function Location() {
  const { settings } = useData();
  const waNumber = (settings.whatsapp || '').replace(/[^0-9]/g, '');
  const hasAddress = !!settings.address;
  const mapsUrl = hasAddress
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`
    : null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="text-center mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 mb-3">Location</h1>
        <p className="text-stone-500 max-w-xl mx-auto">Find your way to {settings.businessName || 'Al Hadi Farmhouse'}.</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* Map placeholder — becomes a real "Open in Google Maps" CTA once an address is set */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
          className="aspect-[4/3] rounded-3xl bg-stone-100 border border-stone-200 flex flex-col items-center justify-center gap-3 text-stone-400 p-8 text-center"
        >
          <FiMapPin size={36} />
          {hasAddress ? (
            <>
              <span className="text-sm font-medium text-stone-600">{settings.address}</span>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-700 hover:bg-green-800 text-white text-sm font-semibold transition-transform hover:scale-[1.03] active:scale-[0.98]"
              >
                <FiNavigation size={14} /> Open in Google Maps
              </a>
            </>
          ) : (
            <span className="text-sm">Address coming soon</span>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, delay: 0.1 }}>
          <div className="bg-stone-50 border border-stone-100 rounded-2xl p-6 mb-4">
            <div className="text-xs uppercase tracking-wider text-stone-400 font-semibold mb-2">Address</div>
            <p className="text-stone-800 font-medium">{settings.address || 'To be announced'}</p>
          </div>
          <div className="bg-stone-50 border border-stone-100 rounded-2xl p-6 mb-4">
            <div className="text-xs uppercase tracking-wider text-stone-400 font-semibold mb-2">Contact</div>
            <div className="space-y-2 text-sm">
              {settings.phone && (
                <div className="flex items-center gap-2 text-stone-700">
                  <FiPhone size={14} className="text-green-700" /> {settings.phone}
                </div>
              )}
              {waNumber && (
                <div className="flex items-center gap-2 text-stone-700">
                  <FaWhatsapp size={14} className="text-green-700" /> {settings.whatsapp}
                </div>
              )}
              {!settings.phone && !waNumber && <span className="text-stone-400">Contact details coming soon.</span>}
            </div>
          </div>
          {waNumber && (
            <a
              href={`https://wa.me/${waNumber}`}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-green-700 hover:bg-green-800 text-white text-sm font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <FaWhatsapp size={16} /> Message Us on WhatsApp
            </a>
          )}
        </motion.div>
      </div>
    </div>
  );
}
