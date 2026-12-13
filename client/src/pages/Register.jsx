import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '', role: 'customer' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.name.trim().length < 2) return setError('Name must be at least 2 characters');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter a valid email');
    if (form.phone && !/^[6-9]\d{9}$/.test(form.phone)) return setError('Enter a valid 10-digit phone number');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    if (form.password !== form.confirm) return setError('Passwords do not match');

    setLoading(true);
    try {
      const { confirm, ...payload } = form;
      await register(payload);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="form card" onSubmit={onSubmit}>
      <h2>Create your account</h2>
      {error && <div className="error">{error}</div>}
      <label>Full name<input name="name" value={form.name} onChange={onChange} /></label>
      <label>Email<input type="email" name="email" value={form.email} onChange={onChange} /></label>
      <label>Phone (optional)<input name="phone" value={form.phone} onChange={onChange} placeholder="10-digit mobile" /></label>
      <label>I am a
        <select name="role" value={form.role} onChange={onChange}>
          <option value="customer">Customer – I want to book turfs</option>
          <option value="owner">Turf owner – I want to list turfs</option>
        </select>
      </label>
      <label>Password<input type="password" name="password" value={form.password} onChange={onChange} /></label>
      <label>Confirm password<input type="password" name="confirm" value={form.confirm} onChange={onChange} /></label>
      <button className="btn" disabled={loading}>{loading ? 'Creating…' : 'Register'}</button>
      <p className="muted">Already registered? <Link to="/login">Login</Link></p>
    </form>
  );
}
