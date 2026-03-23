import { useEffect, useState } from "react";
import api from "../../lib/api";

const EMPTY = { name: "", ownerName: "", phone: "", email: "", address: "" };

export default function SAGyms() {
  const [gyms, setGyms] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const load = () => api.get("/gyms").then((r) => setGyms(r.data));
  useEffect(() => { load(); }, []);

  const filtered = gyms.filter((g) =>
    g.name.toLowerCase().includes(search.toLowerCase()) ||
    g.ownerName.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => { setForm(EMPTY); setEditing(null); setError(""); setModal(true); };
  const openEdit = (g) => {
    setForm({ name: g.name, ownerName: g.ownerName, phone: g.phone, email: g.email, address: g.address || "" });
    setEditing(g.id); setError(""); setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      if (editing) await api.put(`/gyms/${editing}`, form);
      else await api.post("/gyms", form);
      setModal(false); load();
    } catch (err) { setError(err.response?.data?.message || "Error saving gym"); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this gym and all its data? This cannot be undone.")) return;
    try { await api.delete(`/gyms/${id}`); load(); }
    catch (err) { alert(err.response?.data?.message || "Cannot delete gym"); }
  };

  const toggleStatus = async (g) => {
    const status = g.status === "active" ? "inactive" : "active";
    await api.put(`/gyms/${g.id}`, { status });
    load();
  };

  return (
    <div>
      <div className="page-header">
        <div><h1>Gyms</h1><p>{gyms.length} registered</p></div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Gym</button>
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <div className="search-bar" style={{ maxWidth: 360 }}>
          <span className="search-icon">🔍</span>
          <input placeholder="Search gyms..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Gym</th><th>Owner</th><th>Phone</th><th>Members</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6}><div className="empty-state"><div className="icon">🏋️</div><p>No gyms found</p></div></td></tr>
              ) : filtered.map((g) => (
                <tr key={g.id}>
                  <td>
                    <strong>{g.name}</strong>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-3)" }}>/{g.slug}</div>
                  </td>
                  <td>{g.ownerName}</td>
                  <td>{g.phone}</td>
                  <td>{g._count?.members ?? 0}</td>
                  <td><span className={`badge ${g.status === "active" ? "badge-success" : g.status === "suspended" ? "badge-danger" : "badge-warning"}`}>{g.status}</span></td>
                  <td>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <button className="btn btn-outline btn-sm" onClick={() => openEdit(g)}>Edit</button>
                      <button className="btn btn-outline btn-sm" onClick={() => toggleStatus(g)}>
                        {g.status === "active" ? "Disable" : "Enable"}
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(g.id)}>Delete</button>
                    </div>
                  </td>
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
              <h2>{editing ? "Edit Gym" : "Add New Gym"}</h2>
              <button className="btn-ghost" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group"><label>Gym Name *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
                <div className="form-group"><label>Owner Name *</label><input value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} required /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Phone *</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></div>
                <div className="form-group"><label>Email *</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
              </div>
              <div className="form-group"><label>Address</label><input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
              {error && <div className="alert alert-danger">{error}</div>}
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? "Saving..." : "Save Gym"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
