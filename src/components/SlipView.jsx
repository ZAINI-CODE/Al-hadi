import { forwardRef } from 'react';
import { TIME_SLOTS, CUSTOM_SLOT_KEY, slotTimingLabel } from '../services/constants';
import { formatMoney, formatDateLong, dayOfWeek } from '../utils/format';
import Logo from './Logo';

// Rendered once, reused for on-screen preview, print, and PDF export.
// Kept deliberately compact — no scrolling on a phone screen, and it must
// fit a single A4 page when printed or exported.
const SlipView = forwardRef(({ booking, settings }, ref) => {
  if (!booking) return null;
  const slotLabel = booking.slot === CUSTOM_SLOT_KEY ? 'Custom' : TIME_SLOTS[booking.slot]?.label || booking.slot;
  const slotTiming = slotTimingLabel(booking);

  return (
    <div
      ref={ref}
      id="booking-slip"
      className="bg-[#0B1220] border border-surface-border rounded-2xl overflow-hidden text-gray-100 w-full max-w-[560px] mx-auto"
    >
      {/* Header */}
      <div className="bg-gradient-to-br from-[#0B1220] to-[#132033] px-7 py-6 border-b border-emerald-500/20 relative">
        <div className="flex items-center gap-3">
          <Logo settings={settings} size={48} rounded="rounded-xl" />
          <div>
            <div className="font-bold text-lg tracking-tight text-white leading-tight">
              {booking.farmName || settings.businessName || 'Fun_Farmhouses'}
            </div>
            <div className="text-[10px] uppercase tracking-[0.16em] text-emerald-400 mt-0.5">
              Fun_Farmhouses · Booking Confirmation
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="px-7 py-5">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-dashed border-surface-border">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-gray-500">Booking ID</div>
            <div className="text-emerald-400 font-semibold text-sm">{booking.id}</div>
            {booking.createdAt && (
              <div className="text-[10px] text-gray-500 mt-0.5">Issued {formatDateLong(new Date(booking.createdAt).toISOString().slice(0, 10))}</div>
            )}
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-gray-500">Event Type</div>
            <div className="text-white font-semibold text-sm">{booking.eventType || '—'}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-3 mb-4">
          <Field label="Customer Name" value={booking.customerName} />
          <Field label="Phone Number" value={booking.phone} />
          {booking.address && <Field label="Address" value={booking.address} />}
          <Field label="Booking Date" value={`${formatDateLong(booking.date)}`} sub={dayOfWeek(booking.date)} />
          <Field label="Time Slot" value={slotLabel} sub={slotTiming} />
          <Field label="Number of Guests" value={booking.guests} />
        </div>

        {/* Payment summary — no status/paid badge, just the numbers */}
        <div className="bg-white/[0.03] border border-surface-border rounded-xl px-4 py-3 mb-4">
          <Row label="Total Amount" value={formatMoney(booking.total)} />
          <Row label="Advance Paid" value={formatMoney(booking.advance)} />
          <Row
            label="Remaining Payment"
            value={formatMoney(booking.remaining)}
            emphasis
          />
        </div>

        {booking.notes && (
          <div className="text-[11px] text-gray-400 italic mb-4 leading-relaxed">Note: {booking.notes}</div>
        )}

        <div className="bg-amber-500/[0.06] border border-amber-500/20 rounded-xl px-4 py-3 mb-4">
          <p className="text-[10.5px] text-amber-200/80 leading-relaxed">
            {settings.defaultNote}
          </p>
        </div>

        <div className="flex items-center justify-center gap-5 flex-wrap pt-3 border-t border-dashed border-surface-border text-[11px] text-gray-400">
          {settings.address && <span>{settings.address}</span>}
          {settings.phone && <span>{settings.phone}</span>}
          {settings.whatsapp && <span>WhatsApp: {settings.whatsapp}</span>}
        </div>
      </div>
    </div>
  );
});

function Field({ label, value, sub }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-gray-500 mb-0.5">{label}</div>
      <div className="text-sm font-medium text-white">{value || '—'}</div>
      {sub && <div className="text-[10.5px] text-emerald-400/80">{sub}</div>}
    </div>
  );
}

function Row({ label, value, emphasis }) {
  return (
    <div className={`flex items-center justify-between py-1 ${emphasis ? 'mt-1 pt-2 border-t border-surface-border' : ''}`}>
      <span className={`text-xs ${emphasis ? 'text-gray-300 font-medium' : 'text-gray-400'}`}>{label}</span>
      <span className={emphasis ? 'text-emerald-400 font-bold text-base' : 'text-white text-sm font-medium'}>
        {value}
      </span>
    </div>
  );
}

SlipView.displayName = 'SlipView';
export default SlipView;
