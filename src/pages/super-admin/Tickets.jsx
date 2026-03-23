import { useEffect, useState } from "react";
import api from "../../lib/api";

const statusColors = { open: "badge-warning", in_progress: "badge-info", resolved: "badge-success", closed: "badge-danger" };

export default function SATickets() {
  const [tickets, setTickets] = useState([]);
  const [filter, setFilter] = useState("open");

  const load = () => api.get("/tickets").then((r) => setTickets(r.data));
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    await api.put(`/tickets/${id}`, { status });
    load();
  };

  const filtered = filter === "all" ? tickets : tickets.filter((t) => t.status === filter);

  return (
    <div>
      <div className="page-header"><h1>Support Tickets</h1></div>

      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
        {["all", "open", "in_progress", "resolved", "closed"].map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`btn btn-sm ${filter === s ? "btn-primary" : "btn-outline"}`}
            style={{ textTransform: "capitalize" }}>
            {s.replace("_", " ")}
          </button>
        ))}
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Subject</th><th>Gym</th><th>Status</th><th>Created</th><th>Action</th></tr></thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={5}><div className="empty-state"><div className="icon">🎫</div><p>No tickets</p></div></td></tr>
              ) : filtered.map((t) => (
                <tr key={t.id}>
                  <td>
                    <strong>{t.subject}</strong>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-3)", marginTop: "0.2rem" }}>{t.description.slice(0, 80)}{t.description.length > 80 ? "..." : ""}</div>
                  </td>
                  <td style={{ color: "var(--text-3)" }}>{t.gymId || "—"}</td>
                  <td><span className={`badge ${statusColors[t.status]}`}>{t.status.replace("_", " ")}</span></td>
                  <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                  <td>
                    <select value={t.status} onChange={(e) => updateStatus(t.id, e.target.value)} style={{ width: "auto", fontSize: "0.75rem" }}>
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
