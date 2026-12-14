import { useEffect, useState } from 'react';
import { turfApi } from '../api/turfApi';
import TurfCard from '../components/TurfCard';

const SPORTS = ['football', 'cricket', 'badminton', 'pickleball', 'basketball', 'tennis'];

export default function TurfList() {
  const [filters, setFilters] = useState({ q: '', sport: '', maxPrice: '' });
  const [turfs, setTurfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    const t = setTimeout(() => {
      turfApi.list(params)
        .then((res) => { setTurfs(res.data.turfs); setError(''); })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, 300); // debounce typing
    return () => clearTimeout(t);
  }, [filters]);

  const onChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <>
      <h2>Find a turf</h2>
      <div className="row" style={{ marginBottom: 16 }}>
        <input name="q" placeholder="Search name or area…" value={filters.q} onChange={onChange} />
        <select name="sport" value={filters.sport} onChange={onChange}>
          <option value="">All sports</option>
          {SPORTS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <input name="maxPrice" type="number" min="0" placeholder="Max ₹/hour" value={filters.maxPrice} onChange={onChange} />
      </div>
      {error && <div className="error">{error}</div>}
      {loading ? <p className="muted">Loading turfs…</p> : turfs.length === 0 ? (
        <p className="muted">No turfs match your filters.</p>
      ) : (
        <div className="grid">{turfs.map((t) => <TurfCard key={t._id} turf={t} />)}</div>
      )}
    </>
  );
}
