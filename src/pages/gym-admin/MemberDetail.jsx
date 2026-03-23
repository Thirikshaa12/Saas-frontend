import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import api from "../../lib/api";

export default function GAMemberDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [member, setMember] = useState(null);
  const [plans, setPlans] = useState([]);
  const [tab, setTab] = useState("overview");
  const [renewModal, setRenewModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [renewForm, setRenewForm] = useState({ membershipPlanId: "", amountPaid: "", paymentMode: "cash", notes: "" });
  const [editForm, setEditForm] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = () => api.get(`/members/${id}`).then((r) => setMember(r.data));
  useEffect(() => { load(); api.get("/plans").then((r) => setPlans(r.data)); }, [id]);

  const handleRenew = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      await api.post(`/members/${id}/renew`, renewForm);
      setRenewModal(false); load();
    } catch (err) { setError(err.response?.data?.message || "Renewal failed"); }
    finally { setLoading(false); }
  };

  const handleEdit = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      await api.put(`/members/${id}`, editForm);
      setEditModal(false); load();
    } catch (err) { setError(err.response?.data?.message || "Update failed"); }
    finally { setLoading(false); }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this member? This cannot be undone.")) return;
    await api.delete(`/members/${id}`);
    navigate("/gym/members");
  };

  if (!member) return <div className="loading-page"><span className="spinner" /></div>;

  const isExpired = member.expiryDate && new Date(member.expiryDate) < new Date();
  const daysLeft = member.expiryDate ? Math.ceil((new Date(member.expiryDate) - new Date()) / (1000 * 60 * 60 * 24)) : null;

  const tabs = ["overview", "attendance", "payments", "subscriptions"];

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate("/gym/members")}>← Back</button>
          <div style={{
            width: 48, height: 48, borderRadius: "50%",
            background: "var(--primary-glow)", border: "2px solid var(--primary)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "1.2rem", fontWeight: 800, color: "var(--primary)",
          }}>
            {member.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 style={{ fontSize: "1.3rem", fontWeight: 700 }}>{member.name}</h1>
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.3rem", alignItems: "center" }}>
              <span className={`badge ${isExpired ? "badge-danger" : member.status === "active" ? "badge-success" : "badge-warning"}`}>
                {isExpired ? "expired" : member.status}
              </span>
              {daysLeft !== null && !isExpired && (
                <span style={{ fontSize: "0.72rem", color: daysLeft <= 7 ? "var(--warning)" : "var(--text-3)" }}>
                  {daysLeft}d remaining
                </span>
              )}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button className="btn btn-outline btn-sm" onClick={() => { setEditForm({ name: member.name, phone: member.phone, email: member.email || "", gender: member.gender || "", status: member.status }); setError(""); setEditModal(true); }}>
            Edit
          </button>
          <button className="btn btn-success btn-sm" onClick={() => { setRenewForm({ membershipPlanId: member.membershipPlanId || "", amountPaid: "", paymentMode: "cash", notes: "" }); setError(""); setRenewModal(true); }}>
            Renew
          </button>
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>Delete</button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "0.25rem", marginBottom: "1.25rem", borderBottom: "1px solid var(--border)", paddingBottom: "0" }}>
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            style={{
              padding: "0.5rem 1rem", background: "none", border: "none",
              borderBottom: tab === t ? "2px solid var(--primary)" : "2px solid transparent",
              color: tab === t ? "var(--primary)" : "var(--text-3)",
              fontWeight: tab === t ? 600 : 400,
              fontSize: "0.82rem", cursor: "pointer", textTransform: "capitalize",
              marginBottom: "-1px",
            }}>
            {t}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === "overview" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <div className="card">
            <h3 style={{ fontSize: "0.85rem", fontWeight: 700, marginBottom: "1rem", color: "var(--text-2)" }}>MEMBER INFO</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {[
                ["Phone", member.phone],
                ["Email", member.email || "—"],
                ["Gender", member.gender || "—"],
                ["Join Date", new Date(member.joinDate).toLocaleDateString()],
                ["Plan", member.membershipPlan?.planName || "—"],
                ["Expiry", member.expiryDate ? new Date(member.expiryDate).toLocaleDateString() : "—"],
              ].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                  <span style={{ color: "var(--text-3)" }}>{k}</span>
                  <span style={{ fontWeight: 500 }}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
            <h3 style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-2)", alignSelf: "flex-start" }}>QR CODE</h3>
            <div style={{ padding: "1rem", background: "#fff", borderRadius: "var(--radius)" }}>
              <QRCodeSVG value={member.qrCode} size={150} />
            </div>
            <code style={{ fontSize: "0.7rem", color: "var(--text-3)", wordBreak: "break-all", textAlign: "center" }}>{member.qrCode}</code>
            <button className="btn btn-outline btn-sm" onClick={() => window.print()}>🖨️ Print Card</button>
          </div>
        </div>
      )}

      {/* Attendance Tab */}
      {tab === "attendance" && (
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)" }}>
            <h3 style={{ fontSize: "0.9rem", fontWeight: 700 }}>Attendance History</h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Time</th><th>Method</th></tr></thead>
              <tbody>
                {member.attendance?.length === 0 ? (
                  <tr><td colSpan={3}><div className="empty-state"><p>No attendance records</p></div></td></tr>
                ) : member.attendance?.map((a) => (
                  <tr key={a.id}>
                    <td>{new Date(a.checkinTime).toLocaleDateString()}</td>
                    <td>{new Date(a.checkinTime).toLocaleTimeString()}</td>
                    <td><span className={`badge ${a.method === "qr" ? "badge-purple" : "badge-info"}`}>{a.method}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Payments Tab */}
      {tab === "payments" && (
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)" }}>
            <h3 style={{ fontSize: "0.9rem", fontWeight: 700 }}>Payment History</h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Amount</th><th>Mode</th><th>Notes</th></tr></thead>
              <tbody>
                {member.payments?.length === 0 ? (
                  <tr><td colSpan={4}><div className="empty-state"><p>No payments recorded</p></div></td></tr>
                ) : member.payments?.map((p) => (
                  <tr key={p.id}>
                    <td>{new Date(p.paymentDate).toLocaleDateString()}</td>
                    <td><strong style={{ color: "var(--success)" }}>₹{Number(p.amount).toLocaleString()}</strong></td>
                    <td><span className="badge badge-info">{p.paymentMode}</span></td>
                    <td style={{ color: "var(--text-3)" }}>{p.notes || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Subscriptions Tab */}
      {tab === "subscriptions" && (
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)" }}>
            <h3 style={{ fontSize: "0.9rem", fontWeight: 700 }}>Subscription History</h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Start</th><th>End</th><th>Amount Paid</th></tr></thead>
              <tbody>
                {member.subscriptions?.length === 0 ? (
                  <tr><td colSpan={3}><div className="empty-state"><p>No subscriptions yet</p></div></td></tr>
                ) : member.subscriptions?.map((s) => (
                  <tr key={s.id}>
                    <td>{new Date(s.startDate).toLocaleDateString()}</td>
                    <td>{new Date(s.endDate).toLocaleDateString()}</td>
                    <td><strong style={{ color: "var(--success)" }}>₹{Number(s.amountPaid).toLocaleString()}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Renew Modal */}
      {renewModal && (
        <div className="modal-overlay" onClick={() => setRenewModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Renew Membership — {member.name}</h2>
              <button className="btn-ghost" onClick={() => setRenewModal(false)}>✕</button>
            </div>
            <form onSubmit={handleRenew}>
              <div className="form-group">
                <label>Plan *</label>
                <select value={renewForm.membershipPlanId} onChange={(e) => setRenewForm({ ...renewForm, membershipPlanId: e.target.value })} required>
                  <option value="">Select plan</option>
                  {plans.map((p) => <option key={p.id} value={p.id}>{p.planName} — ₹{p.price} ({p.durationDays}d)</option>)}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Amount Paid (₹)</label>
                  <input type="number" value={renewForm.amountPaid} onChange={(e) => setRenewForm({ ...renewForm, amountPaid: e.target.value })} placeholder="Leave blank = plan price" />
                </div>
                <div className="form-group">
                  <label>Payment Mode</label>
                  <select value={renewForm.paymentMode} onChange={(e) => setRenewForm({ ...renewForm, paymentMode: e.target.value })}>
                    {["cash", "card", "upi", "bank_transfer", "other"].map((m) => <option key={m} value={m}>{m.replace("_", " ")}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group"><label>Notes</label><input value={renewForm.notes} onChange={(e) => setRenewForm({ ...renewForm, notes: e.target.value })} placeholder="Optional" /></div>
              {error && <div className="alert alert-danger">{error}</div>}
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setRenewModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? "Processing..." : "Renew"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModal && (
        <div className="modal-overlay" onClick={() => setEditModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Member</h2>
              <button className="btn-ghost" onClick={() => setEditModal(false)}>✕</button>
            </div>
            <form onSubmit={handleEdit}>
              <div className="form-row">
                <div className="form-group"><label>Name *</label><input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required /></div>
                <div className="form-group"><label>Phone *</label><input value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} required /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Email</label><input type="email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} /></div>
                <div className="form-group">
                  <label>Gender</label>
                  <select value={editForm.gender} onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}>
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}>
                  <option value="active">Active</option>
                  <option value="expired">Expired</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
              {error && <div className="alert alert-danger">{error}</div>}
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setEditModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? "Saving..." : "Save Changes"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
