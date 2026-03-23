import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../lib/api";

const EMPTY = { name: "", phone: "", email: "", gender: "", membershipPlanId: "", joinDate: "" };

export default function GAMembers() {
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const load = useCallback(() => {
    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (statusFilter) params.append("status", statusFilter);
    api.get(`/members?${params}`).then((r) => setMembers(r.data));
  }, [search, statusFilter]);

  useEffect(() => { api.get("/plans").then((r) => setPlans(r.data)); }, []);
  useEffect(() => { load(); }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await api.post("/members", form);
      setModal(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Error adding member");
    } finally { setLoading(false); }
  };

  const statusBadge = (m) => {
    if (m.expiryDate && new Date(m.expiryDate) < new Date()) return "badge-danger";
    if (m.status === "active") return "badge-success";
    return "badge-warning";
  };

  const statusLabel = (m) => {
    if (m.expiryDate && new Date(m.expiryDate) < new Date()) return "expired";
    return m.status;
  };

  return (
    <div>
      <div className="page-header">
        <div><h1>Members</h1><p>{members.length} total</p></div>
        <button className="btn btn-primary" onClick={() => { setForm(EMPTY); setError(""); setModal(true); }}>
          + Add Member
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1rem", flexWrap: "wrap" }}>
        <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
          <span className="search-icon">🔍</span>
          <input placeholder="Search name, phone, email..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ width: "auto", minWidth: 130 }}>
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="expired">Expired</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Member</th>
                <th>Phone</th>
                <th>Plan</th>
                <th>Join Date</th>
                <th>Expiry</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {members.length === 0 ? (
                <tr><td colSpan={7}><div className="empty-state"><div className="icon">👥</div><p>No members found</p></div></td></tr>
              ) : members.map((m) => (
                <tr key={m.id} style={{ cursor: "pointer" }} onClick={() => navigate(`/gym/members/${m.id}`)}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: "50%",
                        background: "var(--primary-glow)", border: "1px solid var(--primary)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "0.75rem", fontWeight: 700, color: "var(--primary)", flexShrink: 0,
                      }}>
                        {m.name.charAt(0).toUpperCase()}
                      </div>
                      <strong>{m.name}</strong>
                    </div>
                  </td>
                  <td>{m.phone}</td>
                  <td>{m.membershipPlan?.planName || <span style={{ color: "var(--text-3)" }}>—</span>}</td>
                  <td>{new Date(m.joinDate).toLocaleDateString()}</td>
                  <td>{m.expiryDate ? new Date(m.expiryDate).toLocaleDateString() : <span style={{ color: "var(--text-3)" }}>—</span>}</td>
                  <td><span className={`badge ${statusBadge(m)}`}>{statusLabel(m)}</span></td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/gym/members/${m.id}`)}>View →</button>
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
              <h2>Add New Member</h2>
              <button className="btn-ghost" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group"><label>Full Name *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="John Doe" /></div>
                <div className="form-group"><label>Phone *</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required placeholder="+91 9999999999" /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Email</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="optional" /></div>
                <div className="form-group">
                  <label>Gender</label>
                  <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Membership Plan</label>
                  <select value={form.membershipPlanId} onChange={(e) => setForm({ ...form, membershipPlanId: e.target.value })}>
                    <option value="">No plan</option>
                    {plans.map((p) => <option key={p.id} value={p.id}>{p.planName} — ₹{p.price} ({p.durationDays}d)</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Join Date</label><input type="date" value={form.joinDate} onChange={(e) => setForm({ ...form, joinDate: e.target.value })} /></div>
              </div>
              {error && <div className="alert alert-danger">{error}</div>}
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? "Adding..." : "Add Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
