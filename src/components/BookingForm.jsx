import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSave, FiX, FiAlertCircle } from 'react-icons/fi';
import { useData } from '../context/DataContext';
import { rateFor, slotTimingLabel, TIME_SLOTS, EVENT_TYPES, CUSTOM_SLOT_KEY } from '../services/constants';
import { formatMoney, todayStr } from '../utils/format';
import PremiumDatePicker from './PremiumDatePicker';

const emptyForm = {
  farmId: '',
  customerName: '',
  phone: '',
  address: '',
  date: '',
  slot: '',
  customStart: '',
  customEnd: '',
  eventType: '',
  guests: '',
  total: '',
  advance: '',
  notes: ''
};

export default function BookingForm({ existingBooking }) {
  const { settings, addOrUpdateBooking, checkConflict, pushToast } = useData();
  const navigate = useNavigate();
  const isEditing = !!existingBooking;

  const [form, setForm] = useState(emptyForm);
  const [conflictError, setConflictError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (existingBooking) {
      setForm({
        farmId: existingBooking.farmId || 'al-hadi',
        customerName: existingBooking.customerName || '',
        phone: existingBooking.phone || '',
        address: existingBooking.address || '',
        date: existingBooking.date || '',
        slot: existingBooking.slot || '',
        customStart: existingBooking.customStart || '',
        customEnd: existingBooking.customEnd || '',
        eventType: existingBooking.eventType || '',
        guests: existingBooking.guests ?? '',
        total: existingBooking.total ?? '',
        advance: existingBooking.advance ?? '',
        notes: existingBooking.notes || ''
      });
    }
  }, [existingBooking]);

  const update = (field) => (e) => {
    const value = e.target.value;
    setForm(f => {
      const next = { ...f, [field]: value };
      if (!isEditing && (field === 'slot' || field === 'farmId')) {
        const suggested = entry => rateFor(settings.farms.find(v => v.id === entry.farmId)?.pricing, entry.slot);
        if (!f.total || Number(f.total) === suggested(f)) next.total = suggested(next) ?? '';
      }
      return next;
    });
    if (['farmId', 'date', 'slot'].includes(field)) setConflictError('');
  };

  const setDate = (dateStr) => {
    setForm((f) => ({ ...f, date: dateStr }));
    setConflictError('');
  };

  const isCustomSlot = form.slot === CUSTOM_SLOT_KEY;
  const remaining = Math.max((Number(form.total) || 0) - (Number(form.advance) || 0), 0);

  const clientSideValidate = () => {
    if (!form.farmId || !form.customerName.trim() || !form.phone.trim() || !form.date || !form.slot || !form.guests || !form.total) {
      pushToast('Please fill in all required fields.', 'error');
      return false;
    }
    if (isCustomSlot && (!form.customStart || !form.customEnd)) {
      pushToast('Custom time slot needs both a start and end time.', 'error');
      return false;
    }
    // Instant local feedback — the server re-checks this authoritatively.
    const conflict = checkConflict({ farmId: form.farmId, date: form.date, slot: form.slot, excludeId: existingBooking?.id });
    if (conflict) {
      setConflictError('This farmhouse is already booked for this date and time slot.');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!clientSideValidate()) return;
    setSaving(true);
    const payload = {
      ...(isEditing ? { id: existingBooking.id } : {}),
      farmId: form.farmId,
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      date: form.date,
      slot: form.slot,
      customStart: isCustomSlot ? form.customStart : '',
      customEnd: isCustomSlot ? form.customEnd : '',
      eventType: form.eventType,
      guests: Number(form.guests) || 0,
      total: Number(form.total) || 0,
      advance: Number(form.advance) || 0,
      notes: form.notes.trim()
    };
    try {
      const saved = await addOrUpdateBooking(payload, { isEditing });
      pushToast(isEditing ? 'Booking updated successfully.' : 'Booking saved successfully.');
      navigate(`/admin/bookings/${saved.id}`);
    } catch (err) {
      if (err.status === 409) {
        setConflictError(err.message);
      } else {
        pushToast(err.message || 'Could not save booking.', 'error');
      }
    }
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-surface-card border border-surface-border rounded-2xl p-5 sm:p-6 shadow-card">
      {conflictError && (
        <div className="flex items-center gap-2 bg-red-950/60 border border-red-800 text-red-300 text-sm rounded-xl px-4 py-3 mb-5">
          <FiAlertCircle size={16} className="shrink-0" />
          {conflictError}
        </div>
      )}

      <SectionLabel>Farmhouse</SectionLabel>
      <select aria-label="Farmhouse" className={inputClass + ' mb-6'} value={form.farmId} onChange={update('farmId')} required>
        <option value="">Select farmhouse</option>
        {settings.farms.map(f => <option key={f.id} value={f.id}>{f.name}{f.example ? ' (example)' : ''}{!f.listed ? ' (hidden)' : ''}</option>)}
      </select>
      <SectionLabel>Guest Details</SectionLabel>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <Field label="Customer Name" required>
          <input value={form.customerName} onChange={update('customerName')} placeholder="e.g. Ahmed Raza" className={inputClass} required />
        </Field>
        <Field label="Phone Number" required>
          <input value={form.phone} onChange={update('phone')} placeholder="03xx-xxxxxxx" className={inputClass} required />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Address">
            <input value={form.address} onChange={update('address')} placeholder="Customer's address (optional)" className={inputClass} />
          </Field>
        </div>
      </div>

      <SectionLabel>Booking Details</SectionLabel>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <Field label="Booking Date" required>
          <PremiumDatePicker value={form.date} onChange={setDate} theme="dark" minDate={todayStr()} placeholder="Select booking date" />
        </Field>
        <Field label="Time Slot" required>
          <select value={form.slot} onChange={update('slot')} className={inputClass} required>
            <option value="">Select time slot</option>
            {Object.keys(TIME_SLOTS).map((key) => (
              <option key={key} value={key}>{TIME_SLOTS[key].label}</option>
            ))}
            <option value={CUSTOM_SLOT_KEY}>Custom timing</option>
          </select>
          {form.slot && !isCustomSlot && (
            <div className="text-[11px] text-emerald-400 mt-1.5">{existingBooking?.slot === form.slot && form.date === existingBooking.date && form.farmId === existingBooking.farmId
              ? slotTimingLabel(existingBooking) : TIME_SLOTS[form.slot].timing}</div>
          )}
        </Field>

        {isCustomSlot && (
          <>
            <Field label="Custom Start Time" required>
              <input type="time" value={form.customStart} onChange={update('customStart')} className={inputClass} required />
            </Field>
            <Field label="Custom End Time" required>
              <input type="time" value={form.customEnd} onChange={update('customEnd')} className={inputClass} required />
            </Field>
          </>
        )}

        <Field label="Event Type">
          <select value={form.eventType} onChange={update('eventType')} className={inputClass}>
            <option value="">Select event type (optional)</option>
            {EVENT_TYPES.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </Field>
        <Field label="Number of Guests" required>
          <input type="number" min="1" value={form.guests} onChange={update('guests')} placeholder="e.g. 25" className={inputClass} required />
        </Field>
      </div>

      <SectionLabel>Payment</SectionLabel>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Field label="Total Amount (PKR)" required>
          <input type="number" min="0" value={form.total} onChange={update('total')} placeholder="Enter the agreed total" className={inputClass} required />
        </Field>
        <Field label="Advance Paid (PKR)">
          <input type="number" min="0" value={form.advance} onChange={update('advance')} placeholder="e.g. 30000" className={inputClass} />
        </Field>
        <Field label="Remaining Payment">
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2.5 text-emerald-400 font-semibold text-sm">
            {formatMoney(remaining)}
          </div>
        </Field>
      </div>

      <SectionLabel>Notes</SectionLabel>
      <div className="mb-6">
        <textarea
          value={form.notes}
          onChange={update('notes')}
          placeholder="Optional — special requests, arrival instructions, etc."
          rows={3}
          className={inputClass}
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-border">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-300 hover:text-white"
        >
          <FiX size={15} /> Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold"
        >
          <FiSave size={15} /> {saving ? 'Saving…' : isEditing ? 'Update Booking' : 'Save Booking'}
        </button>
      </div>
    </form>
  );
}

const inputClass =
  'w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-sm text-gray-100 placeholder:text-gray-500 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition-colors';

function Field({ label, required, children }) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-300 mb-1.5 flex items-center gap-1">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {children}
    </div>
  );
}

function SectionLabel({ children }) {
  return <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-3 pb-2 border-b border-surface-border">{children}</div>;
}
