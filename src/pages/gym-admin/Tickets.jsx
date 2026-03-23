import { useEffect, useState } from "react";
import api from "../../lib/api";

const statusColors = { open: "badge-warning", in_progress: "badge-info", resolved: "badge-success", closed: "badge-danger" };

export default function GATickets() {
  const [tickets, setTickets] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ subject: "", description: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = () => api.get("/tickets").then((r) => setTickets(r.data));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      await api.post("/tickets", form);
      setModal(false); setForm({ subject: "", description: "" }); load();
    } catch (err) { setError(err.response?.data?.message || "Error submitting ticket"); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h1>Support Tickets</h1><p>Contact platform support</p></div>
        <button className="btn btn-primary" onClick={() => { setForm({ subject: "", description: "" }); setError(""); setModal(true); }}>
          + New Ticket
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Subject</th><th>Status</th><th>Created</th></tr></thead>
            <tbody>
              {tickets.length === 0 ? (
                <tr><td colSpan={3}><div className="empty-state"><div className="icon">🎫</div><p>No tickets yet</p></div></td></tr>
              ) : tickets.map((t) => (
                <tr key={t.id}>
                  <td>
                    <strong>{t.subject}</strong>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-3)", marginTop: "0.2rem" }}>{t.description.slice(0, 80)}{t.description.length > 80 ? "..." : ""}</div>
                  </td>
                  <td><span className={`badge ${statusColors[t.status]}`}>{t.status.replace("_", " ")}</span></td>
                  <td>{new Date(t.createdAt).toLocaleDateString()}</td>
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
              <h2>Submit Support Ticket</h2>
              <button className="btn-ghost" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label>Subject *</label><input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required placeholder="Brief description of the issue" /></div>
              <div className="form-group"><label>Description *</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required rows={4} placeholder="Describe your issue in detail..." /></div>
              {error && <div className="alert alert-danger">{error}</div>}
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? "Submitting..." : "Submit Ticket"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
