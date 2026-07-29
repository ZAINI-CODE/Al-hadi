import { useParams, Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import BookingForm from '../components/BookingForm';
import EmptyState from '../components/EmptyState';

export default function EditBooking() {
  const { id } = useParams();
  const { bookings } = useData();
  const booking = bookings.find((b) => b.id === id);

  if (!booking) {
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

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Edit Booking</h1>
        <p className="text-sm text-gray-400 mt-1">{booking.id} — {booking.customerName}</p>
      </div>
      <BookingForm existingBooking={booking} />
    </div>
  );
}
