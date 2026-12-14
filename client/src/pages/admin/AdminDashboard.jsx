import { useEffect, useState } from 'react';
import { dashboardApi } from '../../api/dashboardApi';
import StatsStrip from '../../components/StatsStrip';
import ConfirmDialog from '../../components/ConfirmDialog';
import { inr } from '../../utils/format';

export default function AdminDashboard() {
  const [tab, setTab] = useState('users');
  const [summary, setSummary] = useState(null);
  const [users, setUsers] = useState([]);
  const [turfs, setTurfs] = useState([]);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(null); // { kind, item, next }
  const [busy, setBusy] = useState(false);

  const load = () =>
    Promise.all([dashboardApi.adminSummary(), dashboardApi.adminUsers(), dashboardApi.adminTurfs()])
      .then(([s, u, t]) => { setSummary(s.data.summary); setUsers(u.data.users); setTurfs(t.data.turfs); })
      .catch((e) => setError(e.message));

  useEffect(() => { load(); }, []);

  const apply = async () => {
    setBusy(true);
    try {
      if (pending.kind === 'user') await dashboardApi.setUserStatus(pending.item._id, pending.next);
      else await dashboardApi.setTurfStatus(pending.item._id, pending.next);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
      setPending(null);
    }
  };

  return (
    <>
      <h2>Admin dashboard</h2>
      {error && <div className="error">{error}</div>}
      {summary && (
        <StatsStrip items={[
          { label: 'Users', value: summary.users },
          { label: 'Turfs', value: summary.turfs },
          { label: 'Confirmed bookings', value: summary.bookings },
          { label: 'Revenue', value: inr(summary.revenue) },
        ]} />
      )}
      <div className="row" style={{ marginBottom: 12 }}>
        <button className={`btn btn-sm ${tab === 'users' ? '' : 'btn-outline'}`} onClick={() => setTab('users')}>Users</button>
        <button className={`btn btn-sm ${tab === 'turfs' ? '' : 'btn-outline'}`} onClick={() => setTab('turfs')}>Turfs</button>
      </div>

      <div className="card table-wrap">
        {tab === 'users' ? (
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td><td>{u.email}</td><td><span className="badge">{u.role}</span></td>
                  <td><span className={`badge ${u.isActive ? 'badge-green' : 'badge-red'}`}>{u.isActive ? 'active' : 'disabled'}</span></td>
                  <td>
                    {u.role !== 'admin' && (
                      <button className={`btn btn-sm ${u.isActive ? 'btn-danger' : ''}`}
                        onClick={() => setPending({ kind: 'user', item: u, next: !u.isActive })}>
                        {u.isActive ? 'Disable' : 'Enable'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="table">
            <thead><tr><th>Turf</th><th>Owner</th><th>Area</th><th>Price/hr</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {turfs.map((t) => (
                <tr key={t._id}>
                  <td>{t.name}</td><td>{t.owner?.name}</td><td>{t.area}</td><td>{inr(t.pricePerHour)}</td>
                  <td><span className={`badge ${t.status === 'approved' ? 'badge-green' : 'badge-red'}`}>{t.status}</span></td>
                  <td>
                    <button className={`btn btn-sm ${t.status === 'approved' ? 'btn-danger' : ''}`}
                      onClick={() => setPending({ kind: 'turf', item: t, next: t.status === 'approved' ? 'blocked' : 'approved' })}>
                      {t.status === 'approved' ? 'Block' : 'Approve'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmDialog
        open={!!pending}
        danger={pending?.next === false || pending?.next === 'blocked'}
        loading={busy}
        title="Confirm change"
        message={pending ? `Change “${pending.item.name}” to ${String(pending.next)}?` : ''}
        confirmLabel="Apply"
        onConfirm={apply}
        onCancel={() => setPending(null)}
      />
    </>
  );
}
