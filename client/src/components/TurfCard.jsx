import { Link } from 'react-router-dom';

export default function TurfCard({ turf }) {
  const img = turf.images?.[0];
  return (
    <Link to={`/turfs/${turf._id}`} className="card">
      <div className="turf-img" style={img ? { backgroundImage: `url(${img})` } : undefined} />
      <h3>{turf.name}</h3>
      <p className="muted">{turf.area}, {turf.city}</p>
      <div className="row" style={{ marginBottom: 8 }}>
        {turf.sports.map((s) => <span className="badge" key={s}>{s}</span>)}
      </div>
      <span className="price">₹{turf.pricePerHour}</span> <span className="muted">/ hour</span>
    </Link>
  );
}
