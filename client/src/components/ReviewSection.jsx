import { useEffect, useState } from 'react';
import { reviewApi } from '../api/reviewApi';
import { useAuth } from '../context/AuthContext';
import StarRating from './StarRating';

export default function ReviewSection({ turfId }) {
  const { user } = useAuth();
  const [data, setData] = useState({ reviews: [], average: 0, count: 0 });
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => reviewApi.forTurf(turfId).then((r) => setData(r.data)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [turfId]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!rating) return setError('Please choose a star rating');
    setSaving(true);
    try {
      await reviewApi.create({ turfId, rating, comment });
      setRating(0);
      setComment('');
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section style={{ marginTop: 24 }}>
      <h3>Reviews {data.count > 0 && <span className="muted">· {data.average} / 5 ({data.count})</span>}</h3>
      {user?.role === 'customer' && (
        <form className="card" onSubmit={submit} style={{ marginBottom: 16 }}>
          <StarRating value={rating} onChange={setRating} />
          <textarea rows="2" placeholder="How was your game? (optional)" value={comment} onChange={(e) => setComment(e.target.value)} style={{ width: '100%', margin: '8px 0' }} />
          {error && <div className="error" style={{ marginBottom: 8 }}>{error}</div>}
          <button className="btn btn-sm" disabled={saving}>{saving ? 'Posting…' : 'Post review'}</button>
        </form>
      )}
      {data.reviews.length === 0 ? <p className="muted">No reviews yet.</p> : data.reviews.map((r) => (
        <div className="card" key={r._id} style={{ marginBottom: 8 }}>
          <StarRating value={r.rating} /> <strong>{r.user?.name}</strong>
          {r.comment && <p style={{ margin: '6px 0 0' }}>{r.comment}</p>}
        </div>
      ))}
    </section>
  );
}
