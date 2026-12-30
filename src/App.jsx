import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { publicPageView } from './services/analytics';
import { DataProvider } from './context/DataContext';

// Layouts load eagerly — they're tiny and every route needs one of them.
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import RequireAdmin from './components/RequireAdmin';
import NotFound from './pages/NotFound';

// Everything else is lazy-loaded per route. This is the single biggest
// speed win available here: a public visitor checking availability never
// downloads the admin dashboard's code (charts, PDF export, etc.), and an
// admin logging in never re-downloads the public site's code — each route
// only pulls in what it actually needs, and the browser caches each chunk
// after the first visit.
const Home = lazy(() => import('./pages/public/Home'));
const Gallery = lazy(() => import('./pages/public/Gallery'));
const Facilities = lazy(() => import('./pages/public/Facilities'));
const Pricing = lazy(() => import('./pages/public/Pricing'));
const Location = lazy(() => import('./pages/public/Location'));
const Availability = lazy(() => import('./pages/public/Availability'));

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
    <div className="min-h-[40vh] flex items-center justify-center">
      <div className="w-7 h-7 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
    </div>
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
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/facilities" element={<Facilities />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/location" element={<Location />} />
              <Route path="/availability" element={<Availability />} />
            </Route>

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
