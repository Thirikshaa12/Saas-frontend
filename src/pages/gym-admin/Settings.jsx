import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../lib/api";

export default function GASettings() {
  const { user } = useAuth();
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwError(""); setPwSuccess("");
    if (pwForm.newPassword !== pwForm.confirm) { setPwError("Passwords do not match"); return; }
    if (pwForm.newPassword.length < 6) { setPwError("Password must be at least 6 characters"); return; }
    setLoading(true);
    try {
      await api.post("/auth/change-password", { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      setPwSuccess("Password changed successfully");
      setPwForm({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (err) {
      setPwError(err.response?.data?.message || "Failed to change password");
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header"><h1>Settings</h1></div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
        {/* Account info */}
        <div className="card">
          <h3 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "1rem" }}>Account Info</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {[
              ["Name", user?.name],
              ["Email", user?.email],
              ["Role", user?.role],
              ["Gym", user?.gym?.name || "—"],
            ].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", padding: "0.5rem 0", borderBottom: "1px solid var(--border)" }}>
                <span style={{ color: "var(--text-3)" }}>{k}</span>
                <span style={{ fontWeight: 500 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Change password */}
        <div className="card">
          <h3 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "1rem" }}>Change Password</h3>
          <form onSubmit={handlePasswordChange}>
            <div className="form-group"><label>Current Password</label><input type="password" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} required /></div>
            <div className="form-group"><label>New Password</label><input type="password" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} required /></div>
            <div className="form-group"><label>Confirm New Password</label><input type="password" value={pwForm.confirm} onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })} required /></div>
            {pwError && <div className="alert alert-danger">{pwError}</div>}
            {pwSuccess && <div className="alert alert-success">{pwSuccess}</div>}
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? "Updating..." : "Update Password"}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
