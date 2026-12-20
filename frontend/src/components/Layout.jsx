import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { animate } from "animejs";
import { useAuth } from "../auth.jsx";

const NAV = {
  job_seeker: [
    ["/seeker/profile", "Profile", "user-round"],
    ["/seeker/jobs", "Jobs", "briefcase-business"],
    ["/seeker/discover", "Discover", "compass"],
    ["/seeker/applications", "Applications", "files"],
    ["/seeker/analyzer", "AI Analyzer", "sparkles"],
  ],
  recruiter: [
    ["/recruiter/post", "Post a job", "plus-circle"],
    ["/recruiter/jobs", "My jobs", "briefcase-business"],
  ],
  admin: [
    ["/admin", "Overview", "layout-dashboard"],
    ["/admin/model", "Model lab", "brain-circuit"],
    ["/admin/users", "Users", "users"],
    ["/admin/jobs", "Jobs", "briefcase-business"],
  ],
};

const TITLES = {
  "/seeker/profile": "My Profile",
  "/seeker/jobs": "Browse Jobs",
  "/seeker/discover": "Discover Opportunities",
  "/seeker/applications": "My Applications",
  "/seeker/analyzer": "AI Resume Analyzer",
  "/recruiter/post": "Post a Job",
  "/recruiter/jobs": "My Jobs",
  "/admin": "Dashboard Overview",
  "/admin/model": "AI Model Lab",
  "/admin/users": "User Management",
  "/admin/jobs": "Job Management",
};

function Icon({ name, size = 19 }) {
  const icons = {
    "user-round": "♙",
    "briefcase-business": "▣",
    compass: "◎",
    files: "▤",
    sparkles: "✧",
    "plus-circle": "+",
    "layout-dashboard": "▦",
    "brain-circuit": "◈",
    users: "♧",
    "log-out": "↗",
    menu: "☰",
    x: "×",
  };

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        fontSize: size,
        lineHeight: 1,
      }}
    >
      {icons[name] || "•"}
    </span>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const contentRef = useRef(null);

  const navigation = NAV[user?.role] || [];
  const title = TITLES[location.pathname] || "Workspace";

  useEffect(() => {
    if (!contentRef.current) return;

    animate(contentRef.current, {
      opacity: [0, 1],
      translateY: [12, 0],
      duration: 450,
      ease: "outQuad",
    });
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    nav("/login");
  };

  const initials = user?.name
    ?.split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="rs-layout">
      {/* SIDEBAR */}
      <aside className={`rs-sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="rs-brand">
          <div className="rs-brand-icon">R</div>
          <span>
            Role<span className="brand-highlight">Sync</span>
          </span>
        </div>

        <div className="rs-workspace">
          <span className="workspace-dot" />
          WORKSPACE
        </div>

        <nav className="rs-nav">
          {navigation.map(([to, label, icon], index) => (
            <NavLink
              key={to}
              to={to}
              end
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `rs-nav-link ${isActive ? "active" : ""}`
              }
              style={{ "--i": index }}
            >
              <Icon name={icon} />
              <span>{label}</span>
              <span className="nav-arrow">›</span>
            </NavLink>
          ))}
        </nav>

        <div className="rs-sidebar-bottom">
          <div className="rs-plan">
            <div className="plan-icon">✦</div>
            <div>
              <strong>RoleSync AI</strong>
              <small>Smart career platform</small>
            </div>
          </div>

          <button className="rs-logout" onClick={handleLogout}>
            <Icon name="log-out" />
            Sign out
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <div className="rs-main">
        <header className="rs-header">
          <div className="header-left">
            <button
              className="mobile-toggle"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              <Icon name={mobileOpen ? "x" : "menu"} />
            </button>

            <div>
              <div className="header-eyebrow">YOUR WORKSPACE</div>
              <h2>{title}</h2>
            </div>
          </div>

          <div className="rs-user">
            <div className="rs-avatar">{initials || "U"}</div>
            <div className="user-info">
              <strong>{user?.name}</strong>
              <small>{user?.role?.replace("_", " ")}</small>
            </div>
          </div>
        </header>

        <main className="rs-content" ref={contentRef}>
          <Outlet />
        </main>

        <footer className="rs-footer">
          <span>© {new Date().getFullYear()} RoleSync</span>
          <span>Connecting talent with opportunity.</span>
        </footer>
      </div>

      {/* MOBILE OVERLAY */}
      {mobileOpen && (
        <div className="rs-overlay" onClick={() => setMobileOpen(false)} />
      )}
    </div>
  );
}
