import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiCheckCircle, FiXCircle, FiCalendar, FiLoader } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { useData } from '../../context/DataContext';
import { fetchAvailability } from '../../services/api';
import { TIME_SLOTS, CUSTOM_SLOT_KEY } from '../../services/constants';
import { formatDateLong, dayOfWeek, todayStr } from '../../utils/format';
import PremiumDatePicker from '../../components/PremiumDatePicker';

export default function Availability() {
  const { settings } = useData();
  const [bookedSlots, setBookedSlots] = useState(null); // null = loading
  const [error, setError] = useState('');
  const [date, setDate] = useState(todayStr());
  const waNumber = (settings.whatsapp || '').replace(/[^0-9]/g, '');

  useEffect(() => {
    let cancelled = false;
    fetchAvailability()
      .then((data) => {
        if (!Array.isArray(data)) throw new Error('Invalid availability data.');
        if (!cancelled) setBookedSlots(data);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load availability right now — please try again shortly.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Dates with at least one booking get a dot on the calendar itself, so
  // visitors get a hint before even picking a specific slot.
  const markedDates = useMemo(() => {
    if (!bookedSlots) return new Set();
    return new Set(bookedSlots.map((b) => b.date));
  }, [bookedSlots]);

  const statusForSlot = useMemo(() => {
    if (!bookedSlots) return () => null;
    const booked = new Set(bookedSlots.filter((b) => b.date === date).map((b) => b.slot));
    return (slotKey) => (booked.has(slotKey) ? 'booked' : 'free');
  }, [bookedSlots, date]);

  // A Custom-slot booking still blocks the date for a general "anything free
  // today?" glance, even though there's no fixed Morning/Evening/Night card
  // for it — surface it as its own note rather than silently hiding it.
  const hasCustomBooking = useMemo(() => {
    if (!bookedSlots) return false;
    return bookedSlots.some((b) => b.date === date && b.slot === CUSTOM_SLOT_KEY);
  }, [bookedSlots, date]);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-center mb-10"
      >
        <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 mb-3">Check Availability</h1>
        <p className="text-stone-500 max-w-lg mx-auto">
          Pick a date to see which time slots are free at {settings.businessName || 'Al Hadi Farmhouse'}.
          {waNumber && ' Reach out on WhatsApp to confirm a booking.'}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="bg-stone-50 border border-stone-100 rounded-3xl p-6 sm:p-8"
      >
        <label className="flex items-center gap-2 text-sm font-semibold text-stone-700 mb-3">
          <FiCalendar size={15} className="text-green-700" /> Select a date
        </label>
        <div className="w-full sm:w-72 mb-2">
          <PremiumDatePicker
            value={date}
            onChange={setDate}
            theme="light"
            minDate={todayStr()}
            placeholder="Select a date"
            markedDates={markedDates}
          />
        </div>
        <p className="text-xs text-stone-400 mb-6">
          {formatDateLong(date)} · {dayOfWeek(date)}
        </p>

        {error ? (
          <p role="alert" className="text-sm text-red-600 mb-4">{error}</p>
        ) : bookedSlots === null ? (
          <div className="flex items-center gap-2 text-stone-400 text-sm py-8 justify-center">
            <FiLoader className="animate-spin" size={16} /> Loading availability…
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={date}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-4"
            >
              {Object.entries(TIME_SLOTS).map(([key, info], i) => {
                const status = statusForSlot(key);
                const isFree = status === 'free';
                return (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: i * 0.06 }}
                    className={`rounded-2xl p-5 border ${
                      isFree ? 'bg-white border-green-200' : 'bg-stone-100 border-stone-200'
                    }`}
                  >
                    <div className="font-semibold text-stone-900 mb-1">{info.label}</div>
                    <div className="text-xs text-stone-500 mb-4">{info.timing}</div>
                    {isFree ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-700 bg-green-50 px-2.5 py-1 rounded-full">
                        <FiCheckCircle size={13} /> Free
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 bg-stone-200 px-2.5 py-1 rounded-full">
                        <FiXCircle size={13} /> Booked
                      </span>
                    )}
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        )}

        {hasCustomBooking && (
          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 mt-4">
            There's also a custom-timed booking on this date — please confirm exact timing with us before finalizing.
          </p>
        )}
      </motion.div>

      {waNumber && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mt-8 text-center"
        >
          <a
            href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
              `Hi, I'd like to check booking availability for ${formatDateLong(date)}.`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-green-700 hover:bg-green-800 text-white text-sm font-semibold transition-transform hover:scale-[1.03] active:scale-[0.98]"
          >
            <FaWhatsapp size={17} /> Message Us to Book This Date
          </a>
        </motion.div>
      )}

      <p className="text-center text-xs text-stone-400 mt-6">
        This shows availability only — booking details and payments are handled directly with our team.
      </p>
    </div>
  );
}
