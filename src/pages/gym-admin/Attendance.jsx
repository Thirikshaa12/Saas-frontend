import { useEffect, useRef, useState } from "react";
import api from "../../lib/api";

export default function GAAttendance() {
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState(null);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [manualId, setManualId] = useState("");
  const [tab, setTab] = useState("scanner");
  const scannerRef = useRef(null);
  const scannerInstanceRef = useRef(null);

  const load = () => {
    api.get(`/attendance?date=${date}`).then((r) => setRecords(r.data));
    api.get("/attendance/stats").then((r) => setStats(r.data));
  };

  useEffect(() => { load(); }, [date]);

  useEffect(() => {
    if (!scanning) {
      if (scannerInstanceRef.current) {
        scannerInstanceRef.current.clear().catch(() => {});
        scannerInstanceRef.current = null;
      }
      return;
    }

    // Dynamically import to avoid SSR issues
    import("html5-qrcode").then(({ Html5QrcodeScanner }) => {
      if (scannerInstanceRef.current) return;
      const scanner = new Html5QrcodeScanner("qr-reader", { fps: 10, qrbox: { width: 250, height: 250 } }, false);
      scanner.render(
        async (decodedText) => {
          scanner.clear().catch(() => {});
          scannerInstanceRef.current = null;
          setScanning(false);
          setScanResult(null);
          try {
            const res = await api.post("/attendance/checkin", { qrCode: decodedText, method: "qr" });
            setScanResult({ success: true, name: res.data.attendance?.member?.name });
            load();
          } catch (err) {
            setScanResult({ success: false, message: err.response?.data?.message || "Check-in failed" });
          }
        },
        () => {}
      );
      scannerInstanceRef.current = scanner;
    });

    return () => {
      if (scannerInstanceRef.current) {
        scannerInstanceRef.current.clear().catch(() => {});
        scannerInstanceRef.current = null;
      }
    };
  }, [scanning]);

  const handleManual = async (e) => {
    e.preventDefault();
    setScanResult(null);
    try {
      const res = await api.post("/attendance/checkin", { memberId: manualId, method: "manual" });
      setScanResult({ success: true, name: res.data.attendance?.member?.name });
      setManualId("");
      load();
    } catch (err) {
      setScanResult({ success: false, message: err.response?.data?.message || "Check-in failed" });
    }
  };

  return (
    <div>
      <div className="page-header"><h1>Attendance</h1></div>

      {/* Stats */}
      {stats && (
        <div className="stats-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
          <div className="stat-card blue"><div className="stat-label">Today</div><div className="stat-value" style={{ color: "var(--info)" }}>{stats.today}</div></div>
          <div className="stat-card"><div className="stat-label">This Week</div><div className="stat-value">{stats.week}</div></div>
          <div className="stat-card green"><div className="stat-label">This Month</div><div className="stat-value" style={{ color: "var(--success)" }}>{stats.month}</div></div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: "1rem" }}>
        {/* Check-in panel */}
        <div className="card">
          <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.25rem" }}>
            {["scanner", "manual"].map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`btn btn-sm ${tab === t ? "btn-primary" : "btn-outline"}`}
                style={{ textTransform: "capitalize" }}>
                {t === "scanner" ? "📷 QR Scanner" : "✏️ Manual"}
              </button>
            ))}
          </div>

          {tab === "scanner" && (
            <div>
              {!scanning ? (
                <button className="btn btn-primary" style={{ width: "100%" }} onClick={() => { setScanResult(null); setScanning(true); }}>
                  📷 Start Camera
                </button>
              ) : (
                <button className="btn btn-outline" style={{ width: "100%", marginBottom: "0.75rem" }} onClick={() => setScanning(false)}>
                  ⏹ Stop Scanner
                </button>
              )}
              <div id="qr-reader" style={{ marginTop: "0.75rem", borderRadius: "var(--radius)", overflow: "hidden" }} />
            </div>
          )}

          {tab === "manual" && (
            <form onSubmit={handleManual}>
              <div className="form-group">
                <label>Member ID</label>
                <input value={manualId} onChange={(e) => setManualId(e.target.value)} placeholder="Paste member UUID" required />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>Check In</button>
            </form>
          )}

          {scanResult && (
            <div className={`alert ${scanResult.success ? "alert-success" : "alert-danger"}`} style={{ marginTop: "1rem" }}>
              {scanResult.success
                ? `✅ ${scanResult.name} checked in successfully!`
                : `❌ ${scanResult.message}`}
            </div>
          )}
        </div>

        {/* Log */}
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <h3 style={{ fontSize: "0.9rem", fontWeight: 700 }}>Attendance Log</h3>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ width: "auto" }} />
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Member</th><th>Phone</th><th>Time</th><th>Method</th></tr></thead>
              <tbody>
                {records.length === 0 ? (
                  <tr><td colSpan={4}><div className="empty-state"><p>No check-ins for this date</p></div></td></tr>
                ) : records.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.member?.name}</strong></td>
                    <td>{r.member?.phone}</td>
                    <td>{new Date(r.checkinTime).toLocaleTimeString()}</td>
                    <td><span className={`badge ${r.method === "qr" ? "badge-purple" : "badge-info"}`}>{r.method}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
