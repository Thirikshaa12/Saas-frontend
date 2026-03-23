import { useEffect, useState } from "react";
import api from "../../lib/api";

// Simple bar chart component
function BarChart({ data, valueKey, color = "var(--primary)", prefix = "", height = 140 }) {
  if (!data?.length) return null;
  const max = Math.max(...data.map((d) => d[valueKey]), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: "4px", height, paddingTop: "1rem" }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
          <div style={{ fontSize: "0.6rem", color: "var(--text-3)" }}>
            {d[valueKey] > 0 ? `${prefix}${d[valueKey] > 999 ? (d[valueKey]/1000).toFixed(1)+"k" : d[valueKey]}` : ""}
          </div>
          <div style={{
            width: "100%",
            height: `${Math.max((d[valueKey] / max) * (height - 30), d[valueKey] > 0 ? 4 : 0)}px`,
            background: color,
            borderRadius: "3px 3px 0 0",
            opacity: 0.85,
            transition: "height 0.3s",
          }} />
          <div style={{ fontSize: "0.6rem", color: "var(--text-3)", whiteSpace: "nowrap" }}>{d.month}</div>
        </div>
      ))}
    </div>
  );
}

export default function GAReports() {
  const year = new Date().getFullYear();
  const [revenue, setRevenue] = useState([]);
  const [members, setMembers] = useState([]);
  const [attendance, setAttendance] = useState([]);

  useEffect(() => {
    api.get(`/reports/revenue?year=${year}`).then((r) => setRevenue(r.data));
    api.get(`/reports/members?year=${year}`).then((r) => setMembers(r.data));
    api.get(`/reports/attendance?year=${year}`).then((r) => setAttendance(r.data));
  }, []);

  const totalRevenue = revenue.reduce((s, d) => s + d.revenue, 0);
  const totalNewMembers = members.reduce((s, d) => s + d.count, 0);
  const totalAttendance = attendance.reduce((s, d) => s + d.count, 0);

  return (
    <div>
      <div className="page-header">
        <div><h1>Reports</h1><p>Year {year} overview</p></div>
      </div>

      <div className="stats-grid" style={{ marginBottom: "1.5rem" }}>
        <div className="stat-card yellow">
          <div className="stat-label">Total Revenue {year}</div>
          <div className="stat-value" style={{ color: "var(--warning)", fontSize: "1.4rem" }}>₹{totalRevenue.toLocaleString()}</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">New Members {year}</div>
          <div className="stat-value" style={{ color: "var(--success)" }}>{totalNewMembers}</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-label">Total Check-ins {year}</div>
          <div className="stat-value" style={{ color: "var(--info)" }}>{totalAttendance}</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
        <div className="card">
          <h3 style={{ fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.5rem" }}>Monthly Revenue</h3>
          <p style={{ fontSize: "0.72rem", color: "var(--text-3)", marginBottom: "0.5rem" }}>₹ collected per month</p>
          <BarChart data={revenue} valueKey="revenue" color="var(--warning)" prefix="₹" />
        </div>

        <div className="card">
          <h3 style={{ fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.5rem" }}>New Members</h3>
          <p style={{ fontSize: "0.72rem", color: "var(--text-3)", marginBottom: "0.5rem" }}>Registrations per month</p>
          <BarChart data={members} valueKey="count" color="var(--success)" />
        </div>

        <div className="card" style={{ gridColumn: "1 / -1" }}>
          <h3 style={{ fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.5rem" }}>Attendance</h3>
          <p style={{ fontSize: "0.72rem", color: "var(--text-3)", marginBottom: "0.5rem" }}>Check-ins per month</p>
          <BarChart data={attendance} valueKey="count" color="var(--info)" height={160} />
        </div>
      </div>
    </div>
  );
}
