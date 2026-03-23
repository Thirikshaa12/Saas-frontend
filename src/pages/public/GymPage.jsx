import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../lib/api";

export default function PublicGymPage() {
  const { slug } = useParams();
  const [gym, setGym] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    api.get(`/public/gym/${slug}`).then((r) => setGym(r.data)).catch(() => setError(true));
  }, [slug]);

  if (error) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg)" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>🏋️</div>
        <h1 style={{ color: "var(--text-3)" }}>Gym not found</h1>
      </div>
    </div>
  );

  if (!gym) return <div className="loading-page"><span className="spinner" /></div>;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      {/* Hero */}
      <div style={{
        background: "linear-gradient(135deg, var(--bg-2) 0%, var(--bg-3) 100%)",
        borderBottom: "1px solid var(--border)",
        padding: "4rem 2rem",
        textAlign: "center",
      }}>
        <div style={{
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          width: 64, height: 64, borderRadius: 16,
          background: "var(--primary)", marginBottom: "1.25rem",
          fontSize: "1.8rem", fontWeight: 900, color: "#fff",
          boxShadow: "0 0 32px rgba(99,102,241,0.4)",
        }}>
          {gym.name.charAt(0)}
        </div>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 800 }}>{gym.name}</h1>
        <p style={{ color: "var(--text-3)", marginTop: "0.5rem" }}>Powered by Fit3</p>
      </div>

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "2rem" }}>
        {/* Plans */}
        <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1rem" }}>Membership Plans</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
          {gym.membershipPlans.length === 0 ? (
            <p style={{ color: "var(--text-3)" }}>No plans available</p>
          ) : gym.membershipPlans.map((p) => (
            <div key={p.id} className="card" style={{ textAlign: "center", border: "1px solid var(--primary)", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "var(--primary)" }} />
              <div style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "0.5rem" }}>{p.planName}</div>
              <div style={{ fontSize: "2rem", fontWeight: 800, color: "var(--primary)" }}>₹{Number(p.price).toLocaleString()}</div>
              <div style={{ color: "var(--text-3)", fontSize: "0.8rem", marginTop: "0.4rem" }}>{p.durationDays} days</div>
            </div>
          ))}
        </div>

        {/* Contact */}
        <div className="card">
          <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1rem" }}>Contact Us</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem", marginBottom: "1.25rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", fontSize: "0.9rem" }}>
              <span>📞</span> <span>{gym.phone}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", fontSize: "0.9rem" }}>
              <span>✉️</span> <span>{gym.email}</span>
            </div>
            {gym.address && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", fontSize: "0.9rem" }}>
                <span>📍</span> <span>{gym.address}</span>
              </div>
            )}
          </div>
          <a
            href={`https://wa.me/${gym.phone.replace(/\D/g, "")}`}
            target="_blank" rel="noreferrer"
            style={{
              display: "inline-flex", alignItems: "center", gap: "0.5rem",
              background: "#25d366", color: "#fff",
              padding: "0.65rem 1.25rem", borderRadius: "var(--radius-sm)",
              fontWeight: 600, fontSize: "0.875rem",
            }}>
            💬 Chat on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
