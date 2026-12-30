import { Link } from 'react-router-dom';
import { FiEye, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { useMediaQuery } from '../hooks/useMediaQuery';
import SlotBadge from './SlotBadge';
import EmptyState from './EmptyState';
import { formatMoney, formatDateLong, dayOfWeek, todayStr } from '../utils/format';

function StatusPill({ date }) {
  const today = todayStr();
  if (date < today) return <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 text-gray-400">Past</span>;
  if (date === today) return <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400">Today</span>;
  return <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">Upcoming</span>;
}

export default function BookingList({ bookings, onDelete, emptyMessage }) {
  const isDesktop = useMediaQuery('(min-width: 900px)');

  if (!bookings.length) {
    return <EmptyState message={emptyMessage || 'No bookings found.'} />;
  }

  if (isDesktop) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[720px]">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wider text-gray-500 border-b border-surface-border">
              <th className="py-3 px-3 font-medium">Customer</th>
              <th className="py-3 px-3 font-medium">Event</th>
              <th className="py-3 px-3 font-medium">Date</th>
              <th className="py-3 px-3 font-medium">Slot</th>
              <th className="py-3 px-3 font-medium">Total</th>
              <th className="py-3 px-3 font-medium">Status</th>
              <th className="py-3 px-3"></th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id} className="border-b border-surface-border/60 hover:bg-white/[0.02]">
                <td className="py-3 px-3">
                  <div className="font-medium text-white">{b.customerName}</div>
                  <div className="text-[11px] text-gray-500">{b.id}</div>
                  <div className="text-xs text-emerald-300">{b.farmName || 'Al Hadi Farmhouse'}</div>
                </td>
                <td className="py-3 px-3 text-gray-300">{b.eventType || '—'}</td>
                <td className="py-3 px-3">
                  <div className="text-gray-200">{formatDateLong(b.date)}</div>
                  <div className="text-[11px] text-gray-500">{dayOfWeek(b.date)}</div>
                </td>
                <td className="py-3 px-3">
                  <SlotBadge slot={b.slot} showTiming={false} size="sm" />
                </td>
                <td className="py-3 px-3 text-gray-200">{formatMoney(b.total)}</td>
                <td className="py-3 px-3"><StatusPill date={b.date} /></td>
                <td className="py-3 px-3">
                  <div className="flex items-center justify-end gap-1.5">
                    <Link
                      to={`/admin/bookings/${b.id}`}
                      className="w-8 h-8 rounded-lg border border-surface-border flex items-center justify-center text-gray-400 hover:text-emerald-400 hover:border-emerald-500/30"
                      title="View / generate slip"
                    >
                      <FiEye size={14} />
                    </Link>
                    <Link
                      to={`/admin/bookings/${b.id}/edit`}
                      className="w-8 h-8 rounded-lg border border-surface-border flex items-center justify-center text-gray-400 hover:text-emerald-400 hover:border-emerald-500/30"
                      title="Edit"
                    >
                      <FiEdit2 size={14} />
                    </Link>
                    {onDelete && (
                      <button
                        onClick={() => onDelete(b)}
                        className="w-8 h-8 rounded-lg border border-surface-border flex items-center justify-center text-gray-400 hover:text-red-400 hover:border-red-500/30"
                        title="Delete"
                      >
                        <FiTrash2 size={14} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Mobile / tablet: card layout
  return (
    <div className="space-y-3">
      {bookings.map((b) => (
        <div key={b.id} className="bg-surface border border-surface-border rounded-xl p-4">
          <div className="flex items-start justify-between mb-2">
            <div>
              <div className="font-medium text-white text-sm">{b.customerName}</div>
              <div className="text-[11px] text-gray-500">{b.id}</div>
                  <div className="text-xs text-emerald-300">{b.farmName || 'Al Hadi Farmhouse'}</div>
            </div>
            <StatusPill date={b.date} />
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs mb-3">
            <div>
              <div className="text-gray-500">Event</div>
              <div className="text-gray-200">{b.eventType || '—'}</div>
            </div>
            <div>
              <div className="text-gray-500">Date</div>
              <div className="text-gray-200">{formatDateLong(b.date)}</div>
            </div>
            <div>
              <div className="text-gray-500">Slot</div>
              <SlotBadge slot={b.slot} showTiming={false} size="sm" />
            </div>
            <div>
              <div className="text-gray-500">Total</div>
              <div className="text-gray-200">{formatMoney(b.total)}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to={`/admin/bookings/${b.id}`}
              className="flex-1 text-center text-xs font-medium py-2 rounded-lg border border-surface-border text-gray-300"
            >
              View
            </Link>
            <Link
              to={`/admin/bookings/${b.id}/edit`}
              className="flex-1 text-center text-xs font-medium py-2 rounded-lg border border-surface-border text-gray-300"
            >
              Edit
            </Link>
            {onDelete && (
              <button
                onClick={() => onDelete(b)}
                className="flex-1 text-center text-xs font-medium py-2 rounded-lg border border-red-500/20 text-red-400"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
