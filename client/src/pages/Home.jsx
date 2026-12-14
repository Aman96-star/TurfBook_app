import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>Book your turf in minutes</h1>
        <p className="muted">Football, cricket, badminton and more near HITEC City &amp; Madhapur.</p>
        <div className="row">
          <Link to="/turfs" className="btn">Browse turfs</Link> <Link to="/register" className="btn btn-outline">Get started</Link>
        </div>
      </section>
      <div className="grid">
        <div className="card"><h3>🔍 Find</h3><p className="muted">Search turfs by sport, area and price.</p></div>
        <div className="card"><h3>📅 Book</h3><p className="muted">Pick a free slot and lock it in instantly.</p></div>
        <div className="card"><h3>⚽ Play</h3><p className="muted">Show up, play, and rate your experience.</p></div>
      </div>
    </>
  );
}
