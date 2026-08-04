import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiCalendar, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function pad(n) {
  return String(n).padStart(2, '0');
}
function toDateStr(y, m, d) {
  return `${y}-${pad(m + 1)}-${pad(d)}`;
}

const THEMES = {
  dark: {
    trigger: 'bg-surface border border-surface-border text-gray-100 focus-within:border-emerald-500/50',
    placeholder: 'text-gray-500',
    panel: 'bg-surface-card border border-surface-border shadow-2xl',
    headerBtn: 'text-gray-500 hover:text-white hover:bg-white/5',
    monthLabel: 'text-gray-200',
    weekday: 'text-gray-600',
    day: 'text-gray-300 hover:bg-white/5',
    daySelected: 'bg-emerald-500 text-surface font-bold',
    dayToday: 'ring-1 ring-emerald-500/50',
    dayDisabled: 'text-gray-700 cursor-not-allowed hover:bg-transparent',
    dot: 'bg-emerald-400'
  },
  light: {
    trigger: 'bg-white border border-stone-200 text-stone-800 focus-within:border-green-500',
    placeholder: 'text-stone-400',
    panel: 'bg-white border border-stone-200 shadow-2xl',
    headerBtn: 'text-stone-400 hover:text-stone-800 hover:bg-stone-100',
    monthLabel: 'text-stone-800',
    weekday: 'text-stone-400',
    day: 'text-stone-700 hover:bg-stone-100',
    daySelected: 'bg-green-700 text-white font-bold',
    dayToday: 'ring-1 ring-green-400',
    dayDisabled: 'text-stone-300 cursor-not-allowed hover:bg-transparent',
    dot: 'bg-green-600'
  }
};

/**
 * A premium month-grid date picker, used in place of native
 * <input type="date"> throughout the app. Controlled: value is a
 * 'YYYY-MM-DD' string (or ''), onChange receives the same format.
 *
 * markedDates (optional): a Set of 'YYYY-MM-DD' strings to dot-mark —
 * used on the public Availability page to hint which dates already have
 * at least one booking.
 */
export default function PremiumDatePicker({
  value,
  onChange,
  theme = 'dark',
  minDate,
  placeholder = 'Select a date',
  markedDates
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const t = THEMES[theme] || THEMES.dark;

  const selected = value ? new Date(value + 'T00:00:00') : null;
  const [cursor, setCursor] = useState(() => selected || new Date());

  useEffect(() => {
    if (selected) setCursor(selected);
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const monthLabel = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = toDateStr(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
  const minStr = minDate || null;

  const cells = useMemo(() => {
    const arr = [];
    for (let i = 0; i < firstDayIndex; i++) arr.push(null);
    for (let d = 1; d <= daysInMonth; d++) arr.push(d);
    return arr;
  }, [firstDayIndex, daysInMonth]);

  const displayLabel = selected
    ? selected.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    : '';

  return (
    <div className="relative" ref={wrapRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`w-full flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm transition-colors ${t.trigger}`}
      >
        <FiCalendar size={15} className="shrink-0 opacity-70" />
        <span className={displayLabel ? '' : t.placeholder}>{displayLabel || placeholder}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className={`absolute z-30 mt-2 w-72 rounded-2xl p-4 ${t.panel}`}
          >
            <div className="flex items-center justify-between mb-3">
              <button
                type="button"
                onClick={() => setCursor(new Date(year, month - 1, 1))}
                className={`w-7 h-7 rounded-lg flex items-center justify-center ${t.headerBtn}`}
              >
                <FiChevronLeft size={14} />
              </button>
              <AnimatePresence mode="wait">
                <motion.span
                  key={monthLabel}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.12 }}
                  className={`text-sm font-semibold ${t.monthLabel}`}
                >
                  {monthLabel}
                </motion.span>
              </AnimatePresence>
              <button
                type="button"
                onClick={() => setCursor(new Date(year, month + 1, 1))}
                className={`w-7 h-7 rounded-lg flex items-center justify-center ${t.headerBtn}`}
              >
                <FiChevronRight size={14} />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-y-1.5">
              {WEEKDAYS.map((w, i) => (
                <div key={i} className={`text-[10px] font-medium text-center ${t.weekday}`}>
                  {w}
                </div>
              ))}
              {cells.map((day, idx) => {
                if (!day) return <div key={idx} />;
                const dateStr = toDateStr(year, month, day);
                const isSelected = dateStr === value;
                const isToday = dateStr === todayStr;
                const isDisabled = minStr && dateStr < minStr;
                const isMarked = markedDates && markedDates.has(dateStr);
                return (
                  <button
                    type="button"
                    key={idx}
                    disabled={isDisabled}
                    onClick={() => {
                      onChange(dateStr);
                      setOpen(false);
                    }}
                    className={`relative w-9 h-9 mx-auto flex items-center justify-center text-xs rounded-xl transition-colors ${
                      isDisabled ? t.dayDisabled : isSelected ? t.daySelected : `${t.day} ${isToday ? t.dayToday : ''}`
                    }`}
                  >
                    {day}
                    {isMarked && !isSelected && (
                      <span className={`absolute bottom-1 w-1 h-1 rounded-full ${t.dot}`} />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
