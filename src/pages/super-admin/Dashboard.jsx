import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../lib/api";

export default function SADashboard() {
  const [data, setData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => { api.get("/dashboard").then((r) => setData(r.data)).catch(console.error); }, []);

  if (!data) return <div className="loading-page"><span className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div><h1>Platform Dashboard</h1><p>Fit3 — Orgin3 Systems</p></div>
      </div>

      <div className="stats-grid">
        <div className="stat-card"><div className="stat-label">Total Gyms</div><div className="stat-value">{data.totalGyms}</div></div>
        <div className="stat-card green"><div className="stat-label">Active Gyms</div><div className="stat-value" style={{ color: "var(--success)" }}>{data.activeGyms}</div></div>
        <div className="stat-card blue"><div className="stat-label">Total Members</div><div className="stat-value" style={{ color: "var(--info)" }}>{data.totalMembers}</div></div>
        <div className="stat-card yellow"><div className="stat-label">Total Revenue</div><div className="stat-value" style={{ color: "var(--warning)", fontSize: "1.4rem" }}>₹{Number(data.totalRevenue).toLocaleString()}</div></div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h3 style={{ fontSize: "0.9rem", fontWeight: 700 }}>Recent Gyms</h3>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate("/admin/gyms")}>View all →</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Gym</th><th>Members</th><th>Status</th><th>Created</th></tr></thead>
            <tbody>
              {data.recentGyms.map((g) => (
                <tr key={g.id}>
                  <td>
                    <strong>{g.name}</strong>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-3)" }}>/{g.slug}</div>
                  </td>
                  <td>{g._count.members}</td>
                  <td><span className={`badge ${g.status === "active" ? "badge-success" : "badge-danger"}`}>{g.status}</span></td>
                  <td>{new Date(g.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
