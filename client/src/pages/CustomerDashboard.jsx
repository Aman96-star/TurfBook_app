import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { bookingApi } from '../api/bookingApi';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatDate, formatSlot, inr, statusClass } from '../utils/format';

export default function CustomerDashboard() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toCancel, setToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const load = () =>
    bookingApi.mine()
      .then((r) => setBookings(r.data.bookings))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const doCancel = async () => {
    setCancelling(true);
    try {
      await bookingApi.cancel(toCancel._id);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setCancelling(false);
      setToCancel(null);
    }
  };

  return (
    <>
      <div className="row spread" style={{ marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>My bookings</h2>
        <Link to="/turfs" className="btn">Book a turf</Link>
      </div>
      {error && <div className="error">{error}</div>}
      {loading ? <p className="muted">Loading…</p> : bookings.length === 0 ? (
        <p className="muted">No bookings yet.</p>
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead><tr><th>Turf</th><th>Date</th><th>Slot</th><th>Amount</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td>{b.turf?.name || 'Deleted turf'}</td>
                  <td>{formatDate(b.date)}</td>
                  <td>{formatSlot(b.slot)}</td>
                  <td>{inr(b.amount)}</td>
                  <td><span className={`badge ${statusClass(b.status)}`}>{b.status}</span></td>
                  <td className="row">
                    {b.status === 'pending' && <Link to={`/checkout/${b._id}`} className="btn btn-sm">Pay now</Link>}
                    {b.active && <button className="btn btn-danger btn-sm" onClick={() => setToCancel(b)}>Cancel</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmDialog
        open={!!toCancel}
        danger
        loading={cancelling}
        title="Cancel this booking?"
        message="The slot will be released for other players."
        confirmLabel="Yes, cancel"
        onConfirm={doCancel}
        onCancel={() => setToCancel(null)}
      />
    </>
  );
}
