import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../lib/api";
import { useAuth } from "../../context/AuthContext";

export default function GADashboard() {
  const [data, setData] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/dashboard").then((r) => setData(r.data)).catch(console.error);
  }, []);

  if (!data) return <div className="loading-page"><span className="spinner" /></div>;

  const daysUntil = (date) => Math.ceil((new Date(date) - new Date()) / (1000 * 60 * 60 * 24));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back, {user?.name}</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate("/gym/members")}>
          + Add Member
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Members</div>
          <div className="stat-value">{data.totalMembers}</div>
          <div className="stat-sub">All time</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Active Members</div>
          <div className="stat-value" style={{ color: "var(--success)" }}>{data.activeMembers}</div>
          <div className="stat-sub">Current subscriptions</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-label">Today's Check-ins</div>
          <div className="stat-value" style={{ color: "var(--info)" }}>{data.todayAttendance}</div>
          <div className="stat-sub">Attendance today</div>
        </div>
        <div className="stat-card yellow">
          <div className="stat-label">Month Revenue</div>
          <div className="stat-value" style={{ color: "var(--warning)", fontSize: "1.4rem" }}>₹{Number(data.monthRevenue).toLocaleString()}</div>
          <div className="stat-sub">This month</div>
        </div>
        <div className="stat-card red">
          <div className="stat-label">Expired</div>
          <div className="stat-value" style={{ color: "var(--danger)" }}>{data.expiredMembers}</div>
          <div className="stat-sub">Need renewal</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
        {/* Expiring soon */}
        <div className="card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
            <h2 style={{ fontSize: "0.9rem", fontWeight: 700 }}>⚠️ Expiring Soon</h2>
            <span className="badge badge-warning">{data.expiringMembers.length} members</span>
          </div>
          {data.expiringMembers.length === 0 ? (
            <div className="empty-state" style={{ padding: "1.5rem" }}>
              <p>No memberships expiring in 7 days</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {data.expiringMembers.map((m) => {
                const days = daysUntil(m.expiryDate);
                return (
                  <div key={m.id}
                    onClick={() => navigate(`/gym/members/${m.id}`)}
                    style={{
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                      padding: "0.65rem 0.75rem", borderRadius: "var(--radius-sm)",
                      background: "var(--bg-3)", cursor: "pointer",
                      border: "1px solid var(--border)",
                    }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "0.85rem" }}>{m.name}</div>
                      <div style={{ fontSize: "0.72rem", color: "var(--text-3)" }}>{m.phone} · {m.membershipPlan?.planName}</div>
                    </div>
                    <span className={`badge ${days <= 2 ? "badge-danger" : "badge-warning"}`}>
                      {days === 0 ? "Today" : `${days}d`}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent members */}
        <div className="card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
            <h2 style={{ fontSize: "0.9rem", fontWeight: 700 }}>🆕 Recent Members</h2>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate("/gym/members")}>View all</button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {data.recentMembers?.map((m) => (
              <div key={m.id}
                onClick={() => navigate(`/gym/members/${m.id}`)}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "0.65rem 0.75rem", borderRadius: "var(--radius-sm)",
                  background: "var(--bg-3)", cursor: "pointer",
                  border: "1px solid var(--border)",
                }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: "0.85rem" }}>{m.name}</div>
                  <div style={{ fontSize: "0.72rem", color: "var(--text-3)" }}>{m.membershipPlan?.planName || "No plan"}</div>
                </div>
                <span className={`badge ${m.status === "active" ? "badge-success" : "badge-danger"}`}>{m.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
