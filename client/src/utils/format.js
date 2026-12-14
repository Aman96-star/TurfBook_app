export const formatSlot = (h) => `${String(h).padStart(2, '0')}:00 – ${String(h + 1).padStart(2, '0')}:00`;

export const formatDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

export const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

export const statusClass = (s) =>
  s === 'confirmed' ? 'badge-green' : s === 'pending' ? 'badge-amber' : 'badge-red';
