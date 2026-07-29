import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useData } from '../context/DataContext';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function pad(n) {
  return String(n).padStart(2, '0');
}

/**
 * Compact month calendar for the sidebar. Any date with at least one
 * booking gets a small dot; today is highlighted solid. Clicking a date
 * navigates to /bookings?date=YYYY-MM-DD, which the Bookings page reads
 * to pre-fill its date filter — so "check a date" is a single click.
 */
export default function MiniCalendar({ onNavigate }) {
  const { bookings } = useData();
  const navigate = useNavigate();
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const bookingDates = useMemo(() => new Set(bookings.map((b) => b.date)), [bookings]);
  const todayStr = new Date().toISOString().slice(0, 10);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const cells = [];
  for (let i = 0; i < firstDayIndex; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const goPrev = () => setCursor(new Date(year, month - 1, 1));
  const goNext = () => setCursor(new Date(year, month + 1, 1));
  const goToday = () => setCursor(new Date(new Date().getFullYear(), new Date().getMonth(), 1));

  const handleDayClick = (day) => {
    const dateStr = `${year}-${pad(month + 1)}-${pad(day)}`;
    navigate(`/admin/bookings?date=${dateStr}`);
    onNavigate?.();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2 px-1">
        <button
          type="button"
          onClick={goPrev}
          className="w-6 h-6 flex items-center justify-center rounded-md text-gray-500 hover:text-white hover:bg-white/5"
          aria-label="Previous month"
        >
          <FiChevronLeft size={13} />
        </button>
        <button
          type="button"
          onClick={goToday}
          className="text-[11px] font-semibold text-gray-300 hover:text-emerald-400"
          title="Jump to this month"
        >
          {monthLabel}
        </button>
        <button
          type="button"
          onClick={goNext}
          className="w-6 h-6 flex items-center justify-center rounded-md text-gray-500 hover:text-white hover:bg-white/5"
          aria-label="Next month"
        >
          <FiChevronRight size={13} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-y-1">
        {WEEKDAYS.map((w, i) => (
          <div key={i} className="text-[9px] text-gray-600 font-medium text-center">
            {w}
          </div>
        ))}
        {cells.map((day, idx) => {
          if (!day) return <div key={idx} />;
          const dateStr = `${year}-${pad(month + 1)}-${pad(day)}`;
          const hasBooking = bookingDates.has(dateStr);
          const isToday = dateStr === todayStr;
          return (
            <button
              type="button"
              key={idx}
              onClick={() => handleDayClick(day)}
              className={`relative w-7 h-7 mx-auto flex items-center justify-center text-[10.5px] rounded-lg transition-colors ${
                isToday ? 'bg-emerald-500 text-surface font-bold' : 'text-gray-300 hover:bg-white/5'
              }`}
              title={hasBooking ? 'Has bookings — click to view' : 'No bookings — click to view'}
            >
              {day}
              {hasBooking && !isToday && (
                <span className="absolute bottom-0.5 w-1 h-1 rounded-full bg-emerald-400" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
