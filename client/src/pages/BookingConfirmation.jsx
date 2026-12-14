import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { bookingApi } from '../api/bookingApi';
import { formatDate, formatSlot, inr, statusClass } from '../utils/format';

export default function BookingConfirmation() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    bookingApi.get(id).then((r) => setBooking(r.data.booking)).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <div className="error">{error}</div>;
  if (!booking) return <p className="muted">Loading…</p>;

  return (
    <div className="card" style={{ maxWidth: 520, margin: '0 auto' }}>
      <h2>Booking {booking.status}</h2>
      <span className={`badge ${statusClass(booking.status)}`}>{booking.status}</span>
      <p><strong>{booking.turf.name}</strong><br /><span className="muted">{booking.turf.address}</span></p>
      <p>{formatDate(booking.date)}<br />{formatSlot(booking.slot)}</p>
      <p>Amount: <strong>{inr(booking.amount)}</strong></p>
      <p className="muted">Booking ID: {booking._id}</p>
      {booking.status === 'pending' && (
        <Link to={`/checkout/${booking._id}`} className="btn" style={{ marginRight: 8 }}>Pay now</Link>
      )}
      <Link to="/dashboard" className="btn">Go to my bookings</Link>
    </div>
  );
}
