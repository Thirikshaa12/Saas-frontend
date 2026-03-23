import { useEffect, useState } from "react";
import api from "../../lib/api";

const EMPTY = { planName: "", durationDays: "", price: "" };

export default function GAPlans() {
  const [plans, setPlans] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = () => api.get("/plans").then((r) => setPlans(r.data));
  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(EMPTY); setEditing(null); setError(""); setModal(true); };
  const openEdit = (p) => { setForm({ planName: p.planName, durationDays: String(p.durationDays), price: String(p.price) }); setEditing(p.id); setError(""); setModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      if (editing) await api.put(`/plans/${editing}`, form);
      else await api.post("/plans", form);
      setModal(false); load();
    } catch (err) { setError(err.response?.data?.message || "Error saving plan"); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this plan?")) return;
    try { await api.delete(`/plans/${id}`); load(); }
    catch (err) { alert(err.response?.data?.message || "Cannot delete plan"); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h1>Membership Plans</h1><p>{plans.length} plans configured</p></div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Plan</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "1rem" }}>
        {plans.length === 0 ? (
          <div className="card" style={{ gridColumn: "1/-1" }}>
            <div className="empty-state"><div className="icon">📋</div><p>No plans yet. Add your first membership plan.</p></div>
          </div>
        ) : plans.map((p) => (
          <div key={p.id} className="card" style={{ position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "var(--primary)" }} />
            <div style={{ marginBottom: "0.75rem" }}>
              <div style={{ fontWeight: 700, fontSize: "1rem" }}>{p.planName}</div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-3)", marginTop: "0.2rem" }}>{p.durationDays} days</div>
            </div>
            <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--primary)", marginBottom: "1rem" }}>
              ₹{Number(p.price).toLocaleString()}
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={() => openEdit(p)}>Edit</button>
              <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editing ? "Edit Plan" : "Add Plan"}</h2>
              <button className="btn-ghost" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label>Plan Name *</label><input value={form.planName} onChange={(e) => setForm({ ...form, planName: e.target.value })} required placeholder="e.g. Monthly, Quarterly" /></div>
              <div className="form-row">
                <div className="form-group"><label>Duration (days) *</label><input type="number" min="1" value={form.durationDays} onChange={(e) => setForm({ ...form, durationDays: e.target.value })} required placeholder="30" /></div>
                <div className="form-group"><label>Price (₹) *</label><input type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required placeholder="999" /></div>
              </div>
              {error && <div className="alert alert-danger">{error}</div>}
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? "Saving..." : "Save Plan"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
