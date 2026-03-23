import { useEffect, useState } from "react";
import api from "../../lib/api";

export default function GAPayments() {
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState(null);
  const [members, setMembers] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ memberId: "", amount: "", paymentMode: "cash", paymentDate: "", notes: "" });
  const [filter, setFilter] = useState({ from: "", to: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = () => {
    const p = new URLSearchParams();
    if (filter.from) p.append("from", filter.from);
    if (filter.to) p.append("to", filter.to);
    api.get(`/payments?${p}`).then((r) => setPayments(r.data));
    api.get("/payments/summary").then((r) => setSummary(r.data));
  };

  useEffect(() => { api.get("/members").then((r) => setMembers(r.data)); }, []);
  useEffect(() => { load(); }, [filter]);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      await api.post("/payments", form);
      setModal(false); load();
    } catch (err) { setError(err.response?.data?.message || "Error recording payment"); }
    finally { setLoading(false); }
  };

  const modeColors = { cash: "badge-success", card: "badge-info", upi: "badge-purple", bank_transfer: "badge-warning", other: "badge-warning" };

  return (
    <div>
      <div className="page-header">
        <div><h1>Payments</h1><p>Income tracking</p></div>
        <button className="btn btn-primary" onClick={() => { setForm({ memberId: "", amount: "", paymentMode: "cash", paymentDate: "", notes: "" }); setError(""); setModal(true); }}>
          + Record Payment
        </button>
      </div>

      {summary && (
        <div className="stats-grid">
          <div className="stat-card yellow">
            <div className="stat-label">This Month</div>
            <div className="stat-value" style={{ color: "var(--warning)", fontSize: "1.4rem" }}>₹{Number(summary.month.total).toLocaleString()}</div>
            <div className="stat-sub">{summary.month.count} transactions</div>
          </div>
          <div className="stat-card green">
            <div className="stat-label">This Year</div>
            <div className="stat-value" style={{ color: "var(--success)", fontSize: "1.4rem" }}>₹{Number(summary.year.total).toLocaleString()}</div>
            <div className="stat-sub">{summary.year.count} transactions</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">All Time</div>
            <div className="stat-value" style={{ fontSize: "1.4rem" }}>₹{Number(summary.allTime.total).toLocaleString()}</div>
            <div className="stat-sub">{summary.allTime.count} transactions</div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card" style={{ marginBottom: "1rem", display: "flex", gap: "1rem", alignItems: "flex-end", flexWrap: "wrap" }}>
        <div className="form-group" style={{ marginBottom: 0, minWidth: 160 }}><label>From</label><input type="date" value={filter.from} onChange={(e) => setFilter({ ...filter, from: e.target.value })} /></div>
        <div className="form-group" style={{ marginBottom: 0, minWidth: 160 }}><label>To</label><input type="date" value={filter.to} onChange={(e) => setFilter({ ...filter, to: e.target.value })} /></div>
        <button className="btn btn-outline btn-sm" onClick={() => setFilter({ from: "", to: "" })}>Clear</button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Member</th><th>Amount</th><th>Mode</th><th>Date</th><th>Notes</th></tr></thead>
            <tbody>
              {payments.length === 0 ? (
                <tr><td colSpan={5}><div className="empty-state"><div className="icon">💳</div><p>No payments found</p></div></td></tr>
              ) : payments.map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.member?.name}</strong>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-3)" }}>{p.member?.phone}</div>
                  </td>
                  <td><strong style={{ color: "var(--success)" }}>₹{Number(p.amount).toLocaleString()}</strong></td>
                  <td><span className={`badge ${modeColors[p.paymentMode] || "badge-info"}`}>{p.paymentMode.replace("_", " ")}</span></td>
                  <td>{new Date(p.paymentDate).toLocaleDateString()}</td>
                  <td style={{ color: "var(--text-3)" }}>{p.notes || "—"}</td>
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
              <h2>Record Payment</h2>
              <button className="btn-ghost" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Member *</label>
                <select value={form.memberId} onChange={(e) => setForm({ ...form, memberId: e.target.value })} required>
                  <option value="">Select member</option>
                  {members.map((m) => <option key={m.id} value={m.id}>{m.name} — {m.phone}</option>)}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Amount (₹) *</label><input type="number" min="0" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required placeholder="0.00" /></div>
                <div className="form-group">
                  <label>Payment Mode</label>
                  <select value={form.paymentMode} onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}>
                    {["cash", "card", "upi", "bank_transfer", "other"].map((m) => <option key={m} value={m}>{m.replace("_", " ")}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Date</label><input type="date" value={form.paymentDate} onChange={(e) => setForm({ ...form, paymentDate: e.target.value })} /></div>
                <div className="form-group"><label>Notes</label><input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Optional" /></div>
              </div>
              {error && <div className="alert alert-danger">{error}</div>}
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? "Saving..." : "Record Payment"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
