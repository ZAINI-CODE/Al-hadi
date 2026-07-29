import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DataProvider } from './context/DataContext';
import { Analytics } from '@vercel/analytics/react';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import RequireAdmin from './components/RequireAdmin';

// Public pages
import Home from './pages/public/Home';
import Gallery from './pages/public/Gallery';
import Facilities from './pages/public/Facilities';
import Location from './pages/public/Location';
import Availability from './pages/public/Availability';

// Admin pages
import AdminLogin from './pages/AdminLogin';
import Dashboard from './pages/Dashboard';
import Bookings from './pages/Bookings';
import AddBooking from './pages/AddBooking';
import EditBooking from './pages/EditBooking';
import BookingDetails from './pages/BookingDetails';
import Settings from './pages/Settings';
import Backup from './pages/Backup';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <DataProvider>
      <BrowserRouter>
        <Routes>
          {/* ---------- Public site ---------- */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/facilities" element={<Facilities />} />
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
        <Analytics />
      </BrowserRouter>
    </DataProvider>
  );
}
