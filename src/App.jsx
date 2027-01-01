import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { publicPageView } from './services/analytics';
import { DataProvider } from './context/DataContext';

// Layouts load eagerly — they're tiny and every route needs one of them.
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import RequireAdmin from './components/RequireAdmin';
import NotFound from './pages/NotFound';

// Split the guest directory from authenticated tools and PDF exports.
const Home = lazy(() => import('./pages/public/Home'));
const Farmhouse = lazy(() => import('./pages/public/Farmhouse'));
const Support = lazy(() => import('./pages/public/Support'));
const Farmhouses = lazy(() => import('./pages/Farmhouses'));
const Feedback = lazy(() => import('./pages/Feedback'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Bookings = lazy(() => import('./pages/Bookings'));
const AddBooking = lazy(() => import('./pages/AddBooking'));
const EditBooking = lazy(() => import('./pages/EditBooking'));
const BookingDetails = lazy(() => import('./pages/BookingDetails'));
const Settings = lazy(() => import('./pages/Settings'));
const Backup = lazy(() => import('./pages/Backup'));

function RouteFallback() {
  return (
    <div className="ff-loading" role="status"><img src="/mark.svg" alt="" />Fun_Farmhouses</div>
  );
}

export default function App() {
  return (
    <DataProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            {/* ---------- Public site ---------- */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/saved" element={<Home savedOnly />} />
              {['help', 'contact', 'booking-guide', 'changes', 'privacy'].map(page =>
                <Route key={page} path={'/' + page} element={<Support page={page} />} />)}
              <Route path="/farmhouses/:id" element={<Farmhouse />} />
            </Route>
            {['gallery', 'facilities', 'pricing', 'location', 'availability'].map(path =>
              <Route key={path} path={'/' + path} element={<Navigate to="/" replace />} />)}

            {/* ---------- Admin login (unguarded) ---------- */}
            <Route path="/admin/login" element={<AdminLogin />} />

            {/* ---------- Admin dashboard (guarded) ---------- */}
            <Route
              element={
                <RequireAdmin>
                  <AdminLayout />
                </RequireAdmin>
              }
            >
              <Route path="/admin" element={<Dashboard />} />
              <Route path="/admin/bookings" element={<Bookings />} />
              <Route path="/admin/bookings/new" element={<AddBooking />} />
              <Route path="/admin/bookings/:id" element={<BookingDetails />} />
              <Route path="/admin/bookings/:id/edit" element={<EditBooking />} />
              <Route path="/admin/farmhouses" element={<Farmhouses />} />
              <Route path="/admin/feedback" element={<Feedback />} />
              <Route path="/admin/settings" element={<Settings />} />
              <Route path="/admin/backup" element={<Backup />} />
            </Route>

            {/* ---------- 404 ---------- */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        {import.meta.env.PROD && import.meta.env.VITE_ENABLE_ANALYTICS === 'true' && (
          <Analytics beforeSend={publicPageView} />
        )}
      </BrowserRouter>
    </DataProvider>
  );
}
