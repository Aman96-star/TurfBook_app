import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { turfApi } from '../../api/turfApi';

const SPORTS = ['football', 'cricket', 'badminton', 'pickleball', 'basketball', 'tennis'];
const empty = { name: '', description: '', address: '', area: '', sports: [], pricePerHour: '', openHour: 6, closeHour: 23, images: '', amenities: '' };

export default function TurfForm() {
  const { id } = useParams(); // present when editing
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    turfApi.mine()
      .then((res) => {
        const t = res.data.turfs.find((x) => x._id === id);
        if (!t) return setError('Turf not found');
        setForm({ ...t, images: (t.images || []).join(', '), amenities: (t.amenities || []).join(', ') });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const toggleSport = (s) =>
    setForm({ ...form, sports: form.sports.includes(s) ? form.sports.filter((x) => x !== s) : [...form.sports, s] });
  const list = (str) => str.split(',').map((s) => s.trim()).filter(Boolean);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.name.trim().length < 3) return setError('Name must be at least 3 characters');
    if (!form.address.trim() || !form.area.trim()) return setError('Address and area are required');
    if (form.sports.length === 0) return setError('Select at least one sport');
    if (form.pricePerHour === '' || Number(form.pricePerHour) < 0) return setError('Enter a valid price');
    if (Number(form.closeHour) <= Number(form.openHour)) return setError('Closing time must be after opening time');

    const payload = {
      name: form.name, description: form.description, address: form.address, area: form.area,
      sports: form.sports, pricePerHour: Number(form.pricePerHour),
      openHour: Number(form.openHour), closeHour: Number(form.closeHour),
      images: list(form.images), amenities: list(form.amenities),
    };
    setSaving(true);
    try {
      id ? await turfApi.update(id, payload) : await turfApi.create(payload);
      navigate('/owner/turfs');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="muted">Loading…</p>;

  return (
    <form className="form form-wide card" onSubmit={onSubmit}>
      <h2>{id ? 'Edit turf' : 'Add a turf'}</h2>
      {error && <div className="error">{error}</div>}
      <label>Name<input name="name" value={form.name} onChange={onChange} /></label>
      <label>Description<textarea name="description" rows="3" value={form.description} onChange={onChange} /></label>
      <label>Address<input name="address" value={form.address} onChange={onChange} /></label>
      <label>Area<input name="area" value={form.area} onChange={onChange} placeholder="HITEC City, Madhapur…" /></label>
      <div>
        <strong style={{ fontSize: '.9rem' }}>Sports</strong>
        <div className="checks">
          {SPORTS.map((s) => (
            <label key={s}><input type="checkbox" checked={form.sports.includes(s)} onChange={() => toggleSport(s)} />{s}</label>
          ))}
        </div>
      </div>
      <div className="row">
        <label>Price / hour (₹)<input type="number" min="0" name="pricePerHour" value={form.pricePerHour} onChange={onChange} /></label>
        <label>Opens (hour)<input type="number" min="0" max="23" name="openHour" value={form.openHour} onChange={onChange} /></label>
        <label>Closes (hour)<input type="number" min="1" max="24" name="closeHour" value={form.closeHour} onChange={onChange} /></label>
      </div>
      <label>Image URLs (comma separated)<input name="images" value={form.images} onChange={onChange} /></label>
      <label>Amenities (comma separated)<input name="amenities" value={form.amenities} onChange={onChange} placeholder="Floodlights, Parking, Washroom" /></label>
      <button className="btn" disabled={saving}>{saving ? 'Saving…' : 'Save turf'}</button>
    </form>
  );
}
