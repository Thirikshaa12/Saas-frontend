import { useEffect, useState } from "react";
import api from "../../lib/api";

export default function SAPayments() {
  const [gyms, setGyms] = useState([]);
  const [payments, setPayments] = useState([]);
  const [selectedGym, setSelectedGym] = useState("");
  const [summary, setSummary] = useState(null);

  useEffect(() => { api.get("/gyms").then((r) => setGyms(r.data)); }, []);

  useEffect(() => {
    if (!selectedGym) return;
    api.get(`/payments?gymId=${selectedGym}`).then((r) => setPayments(r.data));
    api.get(`/payments/summary?gymId=${selectedGym}`).then((r) => setSummary(r.data));
  }, [selectedGym]);

  const modeColors = { cash: "badge-success", card: "badge-info", upi: "badge-purple", bank_transfer: "badge-warning", other: "badge-warning" };

  return (
    <div>
      <div className="page-header"><h1>Payments</h1></div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <div className="form-group" style={{ maxWidth: 320, marginBottom: 0 }}>
          <label>Select Gym</label>
          <select value={selectedGym} onChange={(e) => setSelectedGym(e.target.value)}>
            <option value="">— Choose a gym —</option>
            {gyms.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </div>
      </div>

      {selectedGym && summary && (
        <div className="stats-grid" style={{ marginBottom: "1rem" }}>
          <div className="stat-card yellow"><div className="stat-label">This Month</div><div className="stat-value" style={{ color: "var(--warning)", fontSize: "1.4rem" }}>₹{Number(summary.month.total).toLocaleString()}</div></div>
          <div className="stat-card green"><div className="stat-label">This Year</div><div className="stat-value" style={{ color: "var(--success)", fontSize: "1.4rem" }}>₹{Number(summary.year.total).toLocaleString()}</div></div>
          <div className="stat-card"><div className="stat-label">All Time</div><div className="stat-value" style={{ fontSize: "1.4rem" }}>₹{Number(summary.allTime.total).toLocaleString()}</div></div>
        </div>
      )}

      {selectedGym && (
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Member</th><th>Amount</th><th>Mode</th><th>Date</th><th>Notes</th></tr></thead>
              <tbody>
                {payments.length === 0 ? (
                  <tr><td colSpan={5}><div className="empty-state"><p>No payments found</p></div></td></tr>
                ) : payments.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.member?.name}</strong><div style={{ fontSize: "0.72rem", color: "var(--text-3)" }}>{p.member?.phone}</div></td>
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
      )}
    </div>
  );
}
