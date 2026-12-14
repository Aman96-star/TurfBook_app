import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { turfApi } from '../../api/turfApi';
import ConfirmDialog from '../../components/ConfirmDialog';

export default function MyTurfs() {
  const [turfs, setTurfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () =>
    turfApi.mine()
      .then((res) => setTurfs(res.data.turfs))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await turfApi.remove(toDelete._id);
      setToDelete(null);
      await load();
    } catch (err) {
      setError(err.message);
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="row spread" style={{ marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>My turfs</h2>
        <Link to="/owner/turfs/new" className="btn">+ Add turf</Link>
      </div>
      {error && <div className="error">{error}</div>}
      {loading ? <p className="muted">Loading…</p> : turfs.length === 0 ? (
        <p className="muted">You haven’t listed any turfs yet.</p>
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead><tr><th>Name</th><th>Area</th><th>Price/hr</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {turfs.map((t) => (
                <tr key={t._id}>
                  <td>{t.name}</td><td>{t.area}</td><td>₹{t.pricePerHour}</td>
                  <td><span className={`badge ${t.status === 'approved' ? 'badge-green' : 'badge-red'}`}>{t.status}</span></td>
                  <td className="row">
                    <Link to={`/owner/turfs/${t._id}/edit`} className="btn btn-outline btn-sm">Edit</Link>
                    <button className="btn btn-danger btn-sm" onClick={() => setToDelete(t)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmDialog
        open={!!toDelete}
        danger
        loading={deleting}
        title="Delete turf?"
        message={`“${toDelete?.name}” will be removed permanently.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
