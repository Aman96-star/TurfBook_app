import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { bookingApi } from '../api/bookingApi';
import { paymentApi } from '../api/paymentApi';
import { formatDate, formatSlot, inr } from '../utils/format';

const loadGateway = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = resolve;
    s.onerror = () => reject(new Error('Could not load the payment gateway'));
    document.body.appendChild(s);
  });

export default function Checkout() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    bookingApi.get(bookingId)
      .then((r) => {
        if (r.data.booking.status === 'confirmed') navigate(`/bookings/${bookingId}/confirmation`, { replace: true });
        else setBooking(r.data.booking);
      })
      .catch((e) => setError(e.message));
  }, [bookingId, navigate]);

  const done = () => navigate(`/bookings/${bookingId}/confirmation`);

  const pay = async () => {
    setError('');
    setBusy(true);
    try {
      const { data: order } = await paymentApi.createOrder(bookingId);

      if (order.mock) {
        // Dev mode without gateway keys: verify immediately
        await paymentApi.verify({ bookingId, orderId: order.orderId });
        return done();
      }

      await loadGateway();
      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount * 100,
        currency: order.currency,
        order_id: order.orderId,
        name: 'TurfConnect',
        description: `${booking.turf.name} · ${booking.date}`,
        theme: { color: '#16a34a' },
        handler: async (resp) => {
          try {
            await paymentApi.verify({
              bookingId,
              orderId: resp.razorpay_order_id,
              paymentId: resp.razorpay_payment_id,
              signature: resp.razorpay_signature,
            });
            done();
          } catch (e) {
            setError(e.message);
            setBusy(false);
          }
        },
        modal: {
          ondismiss: () => {
            paymentApi.fail({ bookingId, orderId: order.orderId }).catch(() => {});
            setError('Payment was cancelled. Your slot is held for 10 minutes – you can try again.');
            setBusy(false);
          },
        },
      });
      checkout.on('payment.failed', (r) => setError(r.error?.description || 'Payment failed. Please try again.'));
      checkout.open();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  if (!booking) return error ? <div className="error">{error}</div> : <p className="muted">Loading…</p>;

  return (
    <div className="card" style={{ maxWidth: 520, margin: '0 auto' }}>
      <h2>Complete your payment</h2>
      {error && <div className="error" style={{ marginBottom: 12 }}>{error}</div>}
      <p><strong>{booking.turf.name}</strong><br /><span className="muted">{booking.turf.address}</span></p>
      <p>{formatDate(booking.date)} · {formatSlot(booking.slot)}</p>
      <p>Total: <span className="price">{inr(booking.amount)}</span></p>
      <p className="muted">Your slot is held for 10 minutes while you pay.</p>
      <button className="btn" onClick={pay} disabled={busy}>{busy ? 'Processing…' : `Pay ${inr(booking.amount)}`}</button>
    </div>
  );
}
