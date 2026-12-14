import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardApi } from '../../api/dashboardApi';
import { turfApi } from '../../api/turfApi';
import StatsStrip from '../../components/StatsStrip';
import { formatDate, formatSlot, inr, statusClass } from '../../utils/format';

export default function OwnerDashboard() {
  const [summary, setSummary] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [turfs, setTurfs] = useState([]);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([dashboardApi.ownerSummary(), dashboardApi.ownerBookings(), turfApi.mine()])
      .then(([s, b, t]) => { setSummary(s.data.summary); setBookings(b.data.bookings); setTurfs(t.data.turfs); })
      .catch((e) => setError(e.message));
  }, []);

  const loadStats = (id) =>
    dashboardApi.turfStats(id).then((r) => setStats(r.data)).catch((e) => setError(e.message));

  if (!summary && !error) return <p className="muted">Loading…</p>;

  return (
    <>
      <div className="row spread" style={{ marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Owner dashboard</h2>
        <Link to="/owner/turfs" className="btn btn-outline">Manage turfs</Link>
      </div>
      {error && <div className="error">{error}</div>}
      {summary && (
        <StatsStrip items={[
          { label: 'My turfs', value: summary.turfs },
          { label: 'Confirmed bookings', value: summary.bookings },
          { label: 'Upcoming', value: summary.upcoming },
          { label: 'Revenue', value: inr(summary.revenue) },
        ]} />
      )}

      <h3>Turf performance</h3>
      <div className="row" style={{ marginBottom: 12 }}>
        {turfs.map((t) => (
          <button key={t._id} className="btn btn-outline btn-sm" onClick={() => loadStats(t._id)}>{t.name}</button>
        ))}
      </div>
      {stats && (
        <>
          <p className="muted">Stats for <strong>{stats.turf.name}</strong></p>
          <StatsStrip items={[
            { label: 'Confirmed', value: stats.totals.confirmed },
            { label: 'Pending payment', value: stats.totals.pending },
            { label: 'Cancelled', value: stats.totals.cancelled },
            { label: 'Revenue', value: inr(stats.totals.revenue) },
          ]} />
        </>
      )}

      <h3>Recent bookings</h3>
      <div className="card table-wrap">
        <table className="table">
          <thead><tr><th>Turf</th><th>Customer</th><th>Date</th><th>Slot</th><th>Amount</th><th>Status</th></tr></thead>
          <tbody>
            {bookings.length === 0 && <tr><td colSpan="6" className="muted">No bookings yet.</td></tr>}
            {bookings.map((b) => (
              <tr key={b._id}>
                <td>{b.turf?.name}</td>
                <td>{b.user?.name}<br /><span className="muted">{b.user?.phone}</span></td>
                <td>{formatDate(b.date)}</td><td>{formatSlot(b.slot)}</td><td>{inr(b.amount)}</td>
                <td><span className={`badge ${statusClass(b.status)}`}>{b.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
