import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiSearch, FiPlusCircle, FiX } from 'react-icons/fi';
import { useData } from '../context/DataContext';
import BookingList from '../components/BookingList';
import ConfirmDialog from '../components/ConfirmDialog';
import { TIME_SLOTS, EVENT_TYPES } from '../services/constants';

export default function Bookings() {
  const { bookings, settings, removeBooking, pushToast } = useData();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState(searchParams.get('date') || '');
  const [eventFilter, setEventFilter] = useState('');
  const [farm, setFarm] = useState('');
  const [slotFilter, setSlotFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Clicking a day on the sidebar calendar sends us here as /bookings?date=YYYY-MM-DD —
  // keep the date filter in sync if that param changes while already on this page.
  useEffect(() => {
    const d = searchParams.get('date');
    if (d) setDateFilter(d);
  }, [searchParams]);

  const clearDateFromUrl = (nextDate) => {
    setDateFilter(nextDate);
    if (searchParams.get('date')) {
      const next = new URLSearchParams(searchParams);
      next.delete('date');
      setSearchParams(next, { replace: true });
    }
  };

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return [...bookings]
      .filter((b) => {
        if (farm && (b.farmId || 'al-hadi') !== farm) return false;
        if (term) {
          const hit =
            b.id.toLowerCase().includes(term) ||
            (b.farmName || '').toLowerCase().includes(term) ||
            b.customerName.toLowerCase().includes(term) ||
            b.phone.toLowerCase().includes(term) ||
            (b.eventType || '').toLowerCase().includes(term) ||
            b.date.includes(term);
          if (!hit) return false;
        }
        if (dateFilter && b.date !== dateFilter) return false;
        if (eventFilter && b.eventType !== eventFilter) return false;
        if (slotFilter && b.slot !== slotFilter) return false;
        return true;
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [bookings, farm, search, dateFilter, eventFilter, slotFilter]);

  const hasActiveFilters = farm || search || dateFilter || eventFilter || slotFilter;
  const clearFilters = () => {
    setFarm('');
    setSearch('');
    setEventFilter('');
    setSlotFilter('');
    clearDateFromUrl('');
  };

  const confirmDelete = async () => {
    try {
      await removeBooking(deleteTarget.id);
      pushToast('Booking deleted.');
    } catch (err) {
      pushToast(err.message || 'Could not delete booking.', 'error');
    }
    setDeleteTarget(null);
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">All Bookings</h1>
          <p className="text-sm text-gray-400 mt-1">{filtered.length} of {bookings.length} bookings</p>
        </div>
        <Link
          to="/admin/bookings/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
        >
          <FiPlusCircle size={16} />
          Add Booking
        </Link>
      </div>

      <div className="bg-surface-card border border-surface-border rounded-2xl p-4 mb-6 shadow-card">
        <div className="flex items-center gap-2 bg-surface border border-surface-border rounded-xl px-3 py-2.5 mb-3">
          <FiSearch size={16} className="text-gray-500 shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID, customer, phone, event, or date..."
            className="bg-transparent outline-none text-sm text-gray-100 placeholder:text-gray-500 w-full"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <FilterSelect label="Farmhouse" value={farm} onChange={setFarm}
            options={[{ value: '', label: 'All farmhouses' }, ...settings.farms.map(f => ({ value: f.id, label: f.name }))]} />
          <FilterSelect label="Date" type="date" value={dateFilter} onChange={clearDateFromUrl} />
          <FilterSelect
            label="Event Type"
            value={eventFilter}
            onChange={setEventFilter}
            options={[{ value: '', label: 'All event types' }, ...EVENT_TYPES.map((t) => ({ value: t, label: t }))]}
          />
          <FilterSelect
            label="Time Slot"
            value={slotFilter}
            onChange={setSlotFilter}
            options={[
              { value: '', label: 'All slots' },
              ...Object.keys(TIME_SLOTS).map((s) => ({ value: s, label: TIME_SLOTS[s].label }))
            ]}
          />
        </div>

        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="mt-3 inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white"
          >
            <FiX size={13} /> Clear filters
          </button>
        )}
      </div>

      <div className="bg-surface-card border border-surface-border rounded-2xl p-5 shadow-card">
        <BookingList bookings={filtered} onDelete={setDeleteTarget} emptyMessage="No bookings match your search." />
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete this booking?"
        message={`This will permanently remove the booking for ${deleteTarget?.customerName || ''}. This can't be undone.`}
        confirmLabel="Delete booking"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function FilterSelect({ label, value, onChange, options, type = 'select' }) {
  if (type === 'date') {
    return (
      <div>
        <label className="text-[11px] text-gray-500 uppercase tracking-wider block mb-1">{label}</label>
        <input
          type="date"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2 text-sm text-gray-200 outline-none focus:border-emerald-500/50"
        />
      </div>
    );
  }
  return (
    <div>
      <label className="text-[11px] text-gray-500 uppercase tracking-wider block mb-1">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2 text-sm text-gray-200 outline-none focus:border-emerald-500/50"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}
