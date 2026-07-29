import BookingForm from '../components/BookingForm';

export default function AddBooking() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Add Booking</h1>
        <p className="text-sm text-gray-400 mt-1">Remaining balance is calculated automatically.</p>
      </div>
      <BookingForm />
    </div>
  );
}
