import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FiPrinter, FiDownload, FiShare2, FiEdit2, FiArrowLeft, FiTrash2, FiLoader } from 'react-icons/fi';
import { useData } from '../context/DataContext';
import SlipView from '../components/SlipView';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';

export default function BookingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { bookings, settings, removeBooking, refreshBookings, pushToast } = useData();
  const booking = bookings.find((b) => b.id === id);
  const slipRef = useRef(null);
  const [busy, setBusy] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Right after creating a booking we navigate straight here. If this page's
  // first render happens to land a beat before the fresh bookings list has
  // reached context, `booking` would be briefly undefined — which used to
  // show a scary "not found / may have been deleted" message even though
  // the save genuinely succeeded. Give it one retry before believing that.
  const [retrying, setRetrying] = useState(!booking);
  const hasRetried = useRef(false);

  useEffect(() => {
    if (!booking && !hasRetried.current) {
      hasRetried.current = true;
      setRetrying(true);
      refreshBookings().finally(() => setRetrying(false));
    } else if (booking) {
      setRetrying(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booking, id]);

  if (!booking) {
    if (retrying) {
      return (
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-gray-400">
          <FiLoader className="animate-spin" size={20} />
          <span className="text-sm">Loading booking…</span>
        </div>
      );
    }
    return (
      <EmptyState
        message="That booking could not be found. It may have been deleted."
        action={
          <Link to="/admin/bookings" className="text-sm text-emerald-400 font-medium">
            Back to all bookings
          </Link>
        }
      />
    );
  }

  const handlePrint = () => window.print();

  const handleDownloadPdf = async () => {
    setBusy('pdf');
    try {
      const html2pdf = (await import('html2pdf.js')).default;
      await html2pdf()
        .set({
          margin: 10,
          filename: `${booking.id}-confirmation.pdf`,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, backgroundColor: '#0B1220', useCORS: true },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        })
        .from(slipRef.current)
        .save();
      pushToast('PDF downloaded.');
    } catch (err) {
      console.error(err);
      pushToast('Could not generate PDF. Try Print instead.', 'error');
    }
    setBusy('');
  };

  const handleShare = async () => {
    setBusy('share');
    const shareText = `Booking confirmation for ${booking.customerName} at ${booking.farmName || settings.businessName || 'Fun_Farmhouses'} — ${booking.date}`;
    try {
      const html2pdf = (await import('html2pdf.js')).default;
      const blob = await html2pdf()
        .set({
          margin: 10,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, backgroundColor: '#0B1220', useCORS: true },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        })
        .from(slipRef.current)
        .outputPdf('blob');

      const file = new File([blob], `${booking.id}-confirmation.pdf`, { type: 'application/pdf' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Booking Confirmation', text: shareText });
        pushToast('Share sheet opened.');
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${booking.id}-confirmation.pdf`;
        a.click();
        URL.revokeObjectURL(url);
        const waNumber = (settings.whatsapp || '').replace(/[^0-9]/g, '');
        const waUrl = waNumber
          ? `https://wa.me/${waNumber}?text=${encodeURIComponent(shareText)}`
          : `https://wa.me/?text=${encodeURIComponent(shareText)}`;
        window.open(waUrl, '_blank');
        pushToast('PDF downloaded — attach it in WhatsApp to send.');
      }
    } catch (err) {
      if (err && err.name === 'AbortError') { setBusy(''); return; }
      console.error(err);
      pushToast('Could not share. Try Download PDF instead.', 'error');
    }
    setBusy('');
  };

  const handleDelete = async () => {
    try {
      await removeBooking(booking.id);
      pushToast('Booking deleted.');
      navigate('/admin/bookings');
    } catch (err) {
      pushToast(err.message || 'Could not delete booking.', 'error');
      setConfirmDelete(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 print:hidden">
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">
          <FiArrowLeft size={15} /> Back
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/admin/bookings/${booking.id}/edit`}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface-card border border-surface-border text-sm text-gray-200 hover:border-emerald-500/30"
          >
            <FiEdit2 size={14} /> Edit
          </Link>
          <button
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface-card border border-surface-border text-sm text-red-400 hover:border-red-500/30"
          >
            <FiTrash2 size={14} /> Delete
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 mb-6 print:hidden">
        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-card border border-surface-border text-sm text-gray-200 hover:border-emerald-500/30"
        >
          <FiPrinter size={15} /> Print
        </button>
        <button
          onClick={handleDownloadPdf}
          disabled={busy === 'pdf'}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-medium"
        >
          <FiDownload size={15} /> {busy === 'pdf' ? 'Generating…' : 'Download PDF'}
        </button>
        <button
          onClick={handleShare}
          disabled={busy === 'share'}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-card border border-surface-border text-sm text-gray-200 hover:border-emerald-500/30 disabled:opacity-50"
        >
          <FiShare2 size={15} /> {busy === 'share' ? 'Preparing…' : 'Share'}
        </button>
      </div>

      <div id="print-area">
        <SlipView ref={slipRef} booking={booking} settings={{ ...settings, address: settings.farms.find(f => f.id === (booking.farmId || 'al-hadi'))?.area }} />
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this booking?"
        message="This will permanently remove the booking. This can't be undone."
        confirmLabel="Delete booking"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
