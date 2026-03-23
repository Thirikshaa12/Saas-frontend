import { useEffect, useState } from "react";
import api from "../../lib/api";

export default function SAUsers() {
  const [gyms, setGyms] = useState([]);
  const [users, setUsers] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "gym_admin", gymId: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const gymsRes = await api.get("/gyms");
    setGyms(gymsRes.data);
    const all = await Promise.all(gymsRes.data.map((g) => api.get(`/gyms/${g.id}`)));
    const allUsers = all.flatMap((res) =>
      (res.data.users || []).map((u) => ({ ...u, gymName: res.data.name }))
    );
    setUsers(allUsers);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      await api.post("/auth/register", { ...form, gymId: form.gymId || null });
      setModal(false); load();
    } catch (err) { setError(err.response?.data?.message || "Error creating user"); }
    finally { setLoading(false); }
  };

  const roleColors = { super_admin: "badge-danger", gym_admin: "badge-purple", staff: "badge-info" };

  return (
    <div>
      <div className="page-header">
        <div><h1>Users</h1><p>{users.length} total</p></div>
        <button className="btn btn-primary" onClick={() => { setForm({ name: "", email: "", password: "", role: "gym_admin", gymId: "" }); setError(""); setModal(true); }}>
          + Add User
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Gym</th></tr></thead>
            <tbody>
              {users.length === 0 ? (
                <tr><td colSpan={4}><div className="empty-state"><div className="icon">👥</div><p>No users found</p></div></td></tr>
              ) : users.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong></td>
                  <td style={{ color: "var(--text-3)" }}>{u.email}</td>
                  <td><span className={`badge ${roleColors[u.role] || "badge-info"}`}>{u.role.replace("_", " ")}</span></td>
                  <td>{u.gymName || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add User</h2>
              <button className="btn-ghost" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group"><label>Name *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
                <div className="form-group"><label>Email *</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
              </div>
              <div className="form-group"><label>Password *</label><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></div>
              <div className="form-row">
                <div className="form-group">
                  <label>Role</label>
                  <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                    <option value="gym_admin">Gym Admin</option>
                    <option value="staff">Staff</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Assign to Gym</label>
                  <select value={form.gymId} onChange={(e) => setForm({ ...form, gymId: e.target.value })}>
                    <option value="">— No gym —</option>
                    {gyms.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                  </select>
                </div>
              </div>
              {error && <div className="alert alert-danger">{error}</div>}
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? "Creating..." : "Create User"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
