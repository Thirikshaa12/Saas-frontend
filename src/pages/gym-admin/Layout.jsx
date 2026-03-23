import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useState } from "react";

const navItems = [
  { to: "/gym",          label: "Dashboard",        icon: "⬡",  end: true },
  { to: "/gym/members",  label: "Members",           icon: "👥" },
  { to: "/gym/plans",    label: "Plans",             icon: "📋" },
  { to: "/gym/attendance", label: "Attendance",      icon: "✅" },
  { to: "/gym/payments", label: "Payments",          icon: "💳" },
  { to: "/gym/reports",  label: "Reports",           icon: "📊" },
  { to: "/gym/tickets",  label: "Support",           icon: "🎫" },
  { to: "/gym/settings", label: "Settings",          icon: "⚙️" },
];

export default function GymAdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg)" }}>
      {/* Sidebar */}
      <aside style={{
        width: collapsed ? 60 : 220,
        background: "var(--bg-2)",
        borderRight: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
        transition: "width 0.2s",
        overflow: "hidden",
      }}>
        {/* Logo */}
        <div style={{
          padding: collapsed ? "1.25rem 0" : "1.25rem",
          borderBottom: "1px solid var(--border)",
          display: "flex", alignItems: "center",
          justifyContent: collapsed ? "center" : "space-between",
        }}>
          {!collapsed && (
            <div>
              <div style={{ fontWeight: 800, fontSize: "1.1rem", color: "var(--primary)" }}>Fit3</div>
              <div style={{ fontSize: "0.65rem", color: "var(--text-3)", marginTop: "0.1rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 140 }}>
                {user?.gym?.name || "Gym Admin"}
              </div>
            </div>
          )}
          <button className="btn-ghost" onClick={() => setCollapsed(!collapsed)} style={{ padding: "0.3rem", fontSize: "1rem" }}>
            {collapsed ? "→" : "←"}
          </button>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "0.75rem 0", overflowY: "auto" }}>
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}
              title={collapsed ? item.label : undefined}
              style={({ isActive }) => ({
                display: "flex",
                alignItems: "center",
                gap: "0.65rem",
                padding: collapsed ? "0.7rem 0" : "0.6rem 1rem",
                justifyContent: collapsed ? "center" : "flex-start",
                fontSize: "0.82rem",
                fontWeight: isActive ? 600 : 400,
                color: isActive ? "#fff" : "var(--text-2)",
                background: isActive ? "var(--primary)" : "transparent",
                borderRadius: "0 8px 8px 0",
                marginRight: "0.5rem",
                transition: "all 0.15s",
                textDecoration: "none",
              })}>
              <span style={{ fontSize: "1rem", flexShrink: 0 }}>{item.icon}</span>
              {!collapsed && item.label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div style={{ padding: collapsed ? "1rem 0" : "1rem", borderTop: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: "0.5rem", alignItems: collapsed ? "center" : "stretch" }}>
          {!collapsed && user?.gym?.slug && (
            <a href={`/g/${user.gym.slug}`} target="_blank" rel="noreferrer"
              style={{ fontSize: "0.72rem", color: "var(--primary)", display: "flex", alignItems: "center", gap: "0.3rem" }}>
              🔗 Public Page
            </a>
          )}
          {!collapsed && <div style={{ fontSize: "0.75rem", color: "var(--text-3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user?.name}</div>}
          <button className="btn btn-outline btn-sm" onClick={() => { logout(); navigate("/login"); }}
            title="Logout" style={{ justifyContent: "center" }}>
            {collapsed ? "↩" : "Logout"}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, overflowY: "auto", padding: "1.75rem 2rem" }}>
        <Outlet />
      </main>
    </div>
  );
}
