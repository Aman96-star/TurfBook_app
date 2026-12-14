import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { turfApi } from '../api/turfApi';
import { bookingApi } from '../api/bookingApi';
import SlotPicker from '../components/SlotPicker';
import { formatDate, formatSlot, inr } from '../utils/format';

export default function BookingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const today = new Date().toLocaleDateString('en-CA');
  const [turf, setTurf] = useState(null);
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    turfApi.get(id).then((r) => setTurf(r.data.turf)).catch((e) => setError(e.message));
  }, [id]);

  useEffect(() => {
    setSelected(null);
    setLoadingSlots(true);
    bookingApi.availability(id, date)
      .then((r) => { setSlots(r.data.slots); setError(''); })
      .catch((e) => setError(e.message))
      .finally(() => setLoadingSlots(false));
  }, [id, date]);

  const book = async () => {
    setError('');
    setSaving(true);
    try {
      const { data } = await bookingApi.create({ turfId: id, date, slot: selected });
      navigate(`/bookings/${data.booking._id}/confirmation`);
    } catch (e) {
      setError(e.message);
      // refresh so a slot someone else just took shows as unavailable
      bookingApi.availability(id, date).then((r) => setSlots(r.data.slots)).catch(() => {});
      setSelected(null);
    } finally {
      setSaving(false);
    }
  };

  if (!turf) return error ? <div className="error">{error}</div> : <p className="muted">Loading…</p>;

  return (
    <div className="card">
      <h2>Book {turf.name}</h2>
      <p className="muted">{turf.area}, {turf.city} · {inr(turf.pricePerHour)} / hour</p>
      {error && <div className="error" style={{ marginBottom: 12 }}>{error}</div>}
      <label style={{ maxWidth: 220, marginBottom: 16 }}>Date
        <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
      {loadingSlots ? <p className="muted">Checking availability…</p> : (
        <SlotPicker slots={slots} selected={selected} onSelect={setSelected} />
      )}
      {selected !== null && (
        <div className="notice" style={{ marginTop: 16 }}>
          {formatDate(date)} · {formatSlot(selected)} · <strong>{inr(turf.pricePerHour)}</strong>
        </div>
      )}
      <button className="btn" style={{ marginTop: 16 }} disabled={selected === null || saving} onClick={book}>
        {saving ? 'Booking…' : 'Confirm booking'}
      </button>
    </div>
  );
}
