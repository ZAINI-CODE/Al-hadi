import { Navigate, useLocation } from 'react-router-dom';
import { useData } from '../context/DataContext';

/**
 * Wraps every /admin/* route. Waits for the initial session check (and,
 * once authenticated, the first bookings fetch) before rendering anything —
 * this avoids a flash of "booking not found" on pages like Edit Booking
 * while data is still in flight. Unauthenticated visitors are bounced to
 * the login page and sent back to where they were headed after logging in.
 */
export default function RequireAdmin({ children }) {
  const { authChecked, isAuthenticated, bookingsLoaded, directoryState, settings, refreshSettings } = useData();
  const location = useLocation();

  if (authChecked && isAuthenticated && directoryState === 'error') {
    return <div className="text-center py-20" role="alert">Could not load venue data. <button className="underline" onClick={() => refreshSettings(true)}>Retry</button></div>;
  }
  if (!authChecked || (isAuthenticated && (!bookingsLoaded || !settings.revision))) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-gray-500">Loading admin…</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}
