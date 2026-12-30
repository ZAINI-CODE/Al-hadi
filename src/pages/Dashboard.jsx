import { Link } from 'react-router-dom';
import { FiCalendar, FiClock, FiTrendingUp, FiAlertCircle, FiList, FiPlusCircle, FiUploadCloud, FiDownloadCloud } from 'react-icons/fi';
import { useData } from '../context/DataContext';
import StatCard from '../components/StatCard';
import BookingList from '../components/BookingList';
import InstallBanner from '../components/InstallBanner';
import { formatMoney, todayStr, isWithinNextDays } from '../utils/format';

export default function Dashboard() {
  const { bookings, settings, pushToast } = useData();

  const today = todayStr();
  const todaysBookings = bookings.filter((b) => b.date === today);
  const upcomingBookings = bookings
    .filter((b) => b.date > today && isWithinNextDays(b.date, 7))
    .sort((a, b) => a.date.localeCompare(b.date));

  const totalRevenue = bookings.reduce((sum, b) => sum + (Number(b.total) || 0), 0);
  const pendingPayments = bookings.reduce((sum, b) => sum + (Number(b.remaining) || 0), 0);

  const collected = bookings.reduce((sum, booking) => sum + Number(booking.advance || 0), 0);
  const recent = [...bookings].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(bookings, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bookings.json';
    a.click();
    URL.revokeObjectURL(url);
    pushToast('bookings.json exported.');
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">{settings.businessName || 'Fun_Farmhouses'} — Dashboard</h1>
          <p className="text-sm text-gray-400 mt-1">
            {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <Link
          to="/admin/bookings/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
        >
          <FiPlusCircle size={16} />
          Add Booking
        </Link>
      </div>

      <InstallBanner />

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        <StatCard icon={FiList} label="Total Bookings" value={bookings.length} accent="emerald" />
        <StatCard icon={FiClock} label="Today's Bookings" value={todaysBookings.length} accent="sky" />
        <StatCard icon={FiCalendar} label="Upcoming (7 days)" value={upcomingBookings.length} accent="amber" />
        <StatCard icon={FiTrendingUp} label="Booking Value" value={formatMoney(totalRevenue)} accent="emerald" />
        <StatCard icon={FiTrendingUp} label="Payments Received" value={formatMoney(collected)} accent="emerald" />
        <StatCard icon={FiAlertCircle} label="Pending Payments" value={formatMoney(pendingPayments)} accent="rose" />
      </div>

      <div className="flex flex-wrap gap-3 mb-8">
        <Link to="/admin/farmhouses" className="px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-sm">
          Manage farmhouses · {settings.farms.filter(f => f.listed).length} visible
        </Link>
        <Link to="/admin/feedback" className="px-4 py-2.5 rounded-xl border border-surface-border text-sm">Review feedback</Link>
        <button
          onClick={handleExport}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-card border border-surface-border text-sm text-gray-200 hover:border-emerald-500/30"
        >
          <FiDownloadCloud size={15} className="text-emerald-400" /> Export Backup
        </button>
        <Link
          to="/admin/backup"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-card border border-surface-border text-sm text-gray-200 hover:border-emerald-500/30"
        >
          <FiUploadCloud size={15} className="text-emerald-400" /> Import Backup
        </Link>
      </div>

      <Section title="Today's Bookings" bookings={todaysBookings} empty="No bookings scheduled for today." />
      <Section title="Upcoming Bookings (next 7 days)" bookings={upcomingBookings} empty="Nothing coming up in the next 7 days." />
      <Section title="Recent Bookings" bookings={recent} empty="No bookings yet — add your first one to see it here." />
    </div>
  );
}

function Section({ title, bookings, empty }) {
  return (
    <div className="bg-surface-card border border-surface-border rounded-2xl p-5 mb-6 shadow-card">
      <h2 className="text-base font-semibold text-white mb-4">{title}</h2>
      <BookingList bookings={bookings} emptyMessage={empty} />
    </div>
  );
}
