import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const navItems = [
  { to: "/admin",          label: "Dashboard",  icon: "⬡",  end: true },
  { to: "/admin/gyms",     label: "Gyms",       icon: "🏋️" },
  { to: "/admin/users",    label: "Users",      icon: "👥" },
  { to: "/admin/payments", label: "Payments",   icon: "💳" },
  { to: "/admin/tickets",  label: "Tickets",    icon: "🎫" },
  { to: "/admin/settings", label: "Settings",   icon: "⚙️" },
];

export default function SuperAdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg)" }}>
      <aside style={{
        width: 220,
        background: "var(--bg-2)",
        borderRight: "1px solid var(--border)",
        display: "flex", flexDirection: "column", flexShrink: 0,
      }}>
        <div style={{ padding: "1.25rem", borderBottom: "1px solid var(--border)" }}>
          <div style={{ fontWeight: 800, fontSize: "1.1rem", color: "var(--primary)" }}>Fit3</div>
          <div style={{ fontSize: "0.65rem", color: "var(--text-3)", marginTop: "0.1rem" }}>Super Admin</div>
        </div>

        <nav style={{ flex: 1, padding: "0.75rem 0" }}>
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}
              style={({ isActive }) => ({
                display: "flex", alignItems: "center", gap: "0.65rem",
                padding: "0.6rem 1rem",
                fontSize: "0.82rem",
                fontWeight: isActive ? 600 : 400,
                color: isActive ? "#fff" : "var(--text-2)",
                background: isActive ? "var(--primary)" : "transparent",
                borderRadius: "0 8px 8px 0",
                marginRight: "0.5rem",
                transition: "all 0.15s",
                textDecoration: "none",
              })}>
              <span style={{ fontSize: "1rem" }}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div style={{ padding: "1rem", borderTop: "1px solid var(--border)" }}>
          <div style={{ fontSize: "0.75rem", color: "var(--text-3)", marginBottom: "0.5rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user?.name}</div>
          <button className="btn btn-outline btn-sm" style={{ width: "100%", justifyContent: "center" }} onClick={() => { logout(); navigate("/login"); }}>
            Logout
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, overflowY: "auto", padding: "1.75rem 2rem" }}>
        <Outlet />
      </main>
    </div>
  );
}
