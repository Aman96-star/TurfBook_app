import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { turfApi } from '../api/turfApi';
import { useAuth } from '../context/AuthContext';
import ReviewSection from '../components/ReviewSection';

export default function TurfDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [turf, setTurf] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    turfApi.get(id).then((res) => setTurf(res.data.turf)).catch((err) => setError(err.message));
  }, [id]);

  if (error) return <div className="error">{error}</div>;
  if (!turf) return <p className="muted">Loading…</p>;

  const img = turf.images?.[0];
  return (
    <div className="card">
      <div className="turf-img turf-hero" style={img ? { backgroundImage: `url(${img})` } : undefined} />
      <h2>{turf.name}</h2>
      <p className="muted">{turf.address} · {turf.area}, {turf.city}</p>
      <div className="row" style={{ marginBottom: 12 }}>
        {turf.sports.map((s) => <span className="badge" key={s}>{s}</span>)}
      </div>
      <p>{turf.description || 'No description provided.'}</p>
      <p><span className="price">₹{turf.pricePerHour}</span> / hour · Open {turf.openHour}:00 – {turf.closeHour}:00</p>
      {turf.amenities?.length > 0 && (
        <p className="muted">Amenities: {turf.amenities.join(', ')}</p>
      )}
      {turf.owner && <p className="muted">Listed by {turf.owner.name}</p>}
      {(!user || user.role === 'customer') && (
        <Link to={`/turfs/${turf._id}/book`} className="btn" style={{ marginRight: 8 }}>Book this turf</Link>
      )}
      <Link to="/turfs" className="btn btn-outline">← Back to turfs</Link>
      <ReviewSection turfId={id} />
    </div>
  );
}
