import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { animate, stagger, utils } from "animejs";
import { useAuth } from "../auth.jsx";
import { Button } from "./Buttons.jsx";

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
    ["/recruiter/analyzer", "AI Analyzer", "sparkles"],
  ],
  admin: [
    ["/admin", "Overview", "layout-dashboard"],
    ["/admin/analytics", "Analytics", "bar-chart-3"],
    ["/admin/model", "Model lab", "brain-circuit"],
    ["/admin/analyzer", "AI Analyzer", "sparkles"],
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
  "/recruiter/analyzer": "Application Analyzer",
  "/admin": "Dashboard Overview",
  "/admin/analytics": "Platform Analytics",
  "/admin/model": "AI Model Lab",
  "/admin/analyzer": "Application Analyzer",
  "/admin/users": "User Management",
  "/admin/jobs": "Job Management",
};

const ICONS = {
  "user-round": "♙",
  "briefcase-business": "▣",
  compass: "◎",
  files: "▤",
  sparkles: "✧",
  "plus-circle": "+",
  "layout-dashboard": "▦",
  "brain-circuit": "◈",
  "bar-chart-3": "▥",
  users: "♧",
  "log-out": "↗",
  menu: "☰",
  x: "×",
};

function Icon({ name, size = 18 }) {
  return (
    <span className="rsl-icon" style={{ width: size, fontSize: size }}>
      {ICONS[name] || "•"}
    </span>
  );
}

/* ---------- internal CSS ---------- */
const CSS = `
@import url("https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap");

.rsl-layout {
  --bg: #f5f3ff;
  --panel: rgba(255, 255, 255, 0.7);
  --panel-2: rgba(109, 61, 255, 0.08);
  --line: rgba(60, 30, 140, 0.12);
  --ink: #1b1236;
  --muted: #6b6590;
  --violet: #6d3dff;
  --pink: #e8337f;
  --amber: #f59e0b;
  --lime: #10b981; /* accent green (was neon lime on dark) */
  --cyan: #0ea5e9;
  --spectrum: linear-gradient(100deg, #6d3dff 0%, #e8337f 55%, #f59e0b 100%);
  --side: 264px;

  position: relative;
  display: flex;
  min-height: 100vh;
  background: var(--bg);
  color: var(--ink);
  font-family: "Space Grotesk", system-ui, -apple-system, "Segoe UI", sans-serif;
  -webkit-font-smoothing: antialiased;
  overflow-x: clip;
}
.rsl-layout *,
.rsl-layout *::before,
.rsl-layout *::after { box-sizing: border-box; }
.rsl-layout h2, .rsl-layout p { margin: 0; }
.rsl-layout button { font-family: inherit; }
.rsl-layout a { color: inherit; text-decoration: none; }
.rsl-layout a:focus-visible,
.rsl-layout button:focus-visible {
  outline: 2px solid var(--lime);
  outline-offset: 2px;
}

/* ambient background */
.rsl-glow {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background:
    radial-gradient(700px circle at 12% -8%, rgba(109, 61, 255, 0.16), transparent 60%),
    radial-gradient(600px circle at 100% 20%, rgba(255, 61, 139, 0.1), transparent 60%),
    radial-gradient(700px circle at 40% 115%, rgba(31, 182, 255, 0.1), transparent 60%);
}
.rsl-glow::after {
  content: "";
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(60,30,140,0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(60,30,140,0.05) 1px, transparent 1px);
  background-size: 48px 48px;
  -webkit-mask-image: radial-gradient(ellipse at 50% 0%, #000 0%, transparent 70%);
  mask-image: radial-gradient(ellipse at 50% 0%, #000 0%, transparent 70%);
}

/* ---------- sidebar ---------- */
.rsl-sidebar {
  position: fixed;
  z-index: 40;
  top: 0;
  left: 0;
  bottom: 0;
  width: var(--side);
  display: flex;
  flex-direction: column;
  padding: 22px 16px 16px;
  background: rgba(255, 255, 255, 0.78);
  box-shadow: 8px 0 40px -24px rgba(60, 30, 140, 0.25);
  -webkit-backdrop-filter: blur(20px);
  backdrop-filter: blur(20px);
  border-right: 1px solid var(--line);
  transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.rsl-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 8px;
  font-weight: 700;
  font-size: 1.3rem;
  letter-spacing: -0.02em;
}
.rsl-brand-icon {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: var(--spectrum);
  color: #fff;
  font-weight: 700;
  box-shadow: 0 8px 24px -8px rgba(109, 61, 255, 0.6);
}
.rsl-hl {
  background: var(--spectrum);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.rsl-workspace {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 30px 10px 10px;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: var(--muted);
}
.rsl-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--lime);
  box-shadow: 0 0 8px var(--lime);
  animation: rsl-pulse 2.4s ease-in-out infinite;
}
@keyframes rsl-pulse { 50% { opacity: 0.35; } }

.rsl-nav {
  position: relative;
  display: grid;
  gap: 4px;
  align-content: start;
  flex: 1;
  overflow-y: auto;
}
.rsl-pill {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 44px;
  border-radius: 14px;
  background: linear-gradient(100deg, rgba(109,61,255,0.14), rgba(232,51,127,0.08));
  border: 1px solid rgba(109, 61, 255, 0.35);
  box-shadow: 0 10px 26px -16px rgba(109, 61, 255, 0.7);
  opacity: 0;
  pointer-events: none;
}
.rsl-pill::before {
  content: "";
  position: absolute;
  left: -1px;
  top: 10px;
  bottom: 10px;
  width: 3px;
  border-radius: 3px;
  background: var(--violet);
  box-shadow: 0 0 10px rgba(109, 61, 255, 0.5);
}
.rsl-link {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  height: 44px;
  padding: 0 14px;
  border-radius: 14px;
  color: var(--muted);
  font-weight: 500;
  font-size: 0.97rem;
  transition: color 0.25s, background 0.25s;
}
.rsl-link:hover { color: var(--ink); background: var(--panel); }
.rsl-link.active { color: var(--ink); background: transparent; }
.rsl-link.active .rsl-icon { color: var(--violet); }
.rsl-link.active { font-weight: 600; }
.rsl-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  transition: color 0.25s, transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.rsl-link:hover .rsl-icon { transform: scale(1.18) rotate(-6deg); }
.rsl-arrow {
  margin-left: auto;
  opacity: 0;
  transform: translateX(-6px);
  transition: opacity 0.25s, transform 0.25s;
}
.rsl-link:hover .rsl-arrow,
.rsl-link.active .rsl-arrow { opacity: 1; transform: none; }

.rsl-bottom { display: grid; gap: 12px; padding-top: 14px; }
.rsl-plan {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  border-radius: 16px;
  background: linear-gradient(150deg, rgba(109,61,255,0.1), rgba(255,255,255,0.85));
  border: 1px solid var(--line);
}
.rsl-plan-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 36px;
  height: 36px;
  border-radius: 11px;
  background: var(--spectrum);
  color: #fff;
}
.rsl-plan strong { display: block; font-size: 0.93rem; }
.rsl-plan small { color: var(--muted); font-size: 0.78rem; }
.rsl-logout {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 42px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: transparent;
  color: var(--muted);
  font-weight: 600;
  font-size: 0.93rem;
  cursor: pointer;
  transition: color 0.25s, border-color 0.25s, background 0.25s;
}
.rsl-logout:hover {
  color: #e11d48;
  border-color: rgba(225, 29, 72, 0.4);
  background: rgba(225, 29, 72, 0.06);
}

/* ---------- main ---------- */
.rsl-main {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  min-height: 100vh;
  margin-left: var(--side);
}
.rsl-header {
  position: sticky;
  top: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px clamp(18px, 3vw, 40px);
  background: rgba(245, 243, 255, 0.78);
  -webkit-backdrop-filter: blur(16px);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--line);
}
.rsl-hleft { display: flex; align-items: center; gap: 14px; min-width: 0; }
.rsl-eyebrow {
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: var(--muted);
}
.rsl-header h2 {
  font-size: clamp(1.25rem, 2.4vw, 1.75rem);
  letter-spacing: -0.03em;
  line-height: 1.15;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.rsl-toggle {
  display: none;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--panel);
  color: var(--ink);
  cursor: pointer;
}
.rsl-user {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 5px 16px 5px 5px;
  border-radius: 999px;
  background: var(--panel);
  border: 1px solid var(--line);
  box-shadow: 0 6px 20px -12px rgba(60, 30, 140, 0.35);
}
.rsl-avatar {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: var(--spectrum);
  color: #fff;
  font-weight: 700;
  font-size: 0.9rem;
}
.rsl-uinfo { line-height: 1.2; }
.rsl-uinfo strong { display: block; font-size: 0.92rem; }
.rsl-uinfo small {
  color: var(--muted);
  font-size: 0.76rem;
  text-transform: capitalize;
}

.rsl-content {
  flex: 1;
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: clamp(18px, 3vw, 40px);
}
.rsl-footer {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 18px clamp(18px, 3vw, 40px);
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 0.82rem;
}
.rsl-overlay {
  position: fixed;
  inset: 0;
  z-index: 35;
  background: rgba(30, 20, 60, 0.35);
  -webkit-backdrop-filter: blur(4px);
  backdrop-filter: blur(4px);
}

/* ---------- responsive ---------- */
@media (max-width: 900px) {
  .rsl-sidebar { transform: translateX(-102%); width: min(300px, 84vw); }
  .rsl-sidebar.open { transform: none; box-shadow: 30px 0 80px rgba(40,20,100,0.25); }
  .rsl-main { margin-left: 0; }
  .rsl-toggle { display: grid; }
}
@media (max-width: 560px) {
  .rsl-uinfo { display: none; }
  .rsl-user { padding: 5px; }
}
@media (prefers-reduced-motion: reduce) {
  .rsl-dot { animation: none; }
  .rsl-sidebar { transition: none; }
}
`;

/* ---------- component ---------- */
export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const contentRef = useRef(null);
  const navRef = useRef(null);
  const pillRef = useRef(null);
  const firstPill = useRef(true);

  const navigation = NAV[user?.role] || [];
  const title = TITLES[location.pathname] || "Workspace";
  const reduce =
    typeof matchMedia !== "undefined" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* sidebar links slide in once */
  useEffect(() => {
    if (reduce) return undefined;
    const a = animate(".rsl-link, .rsl-plan, .rsl-logout", {
      opacity: [0, 1],
      x: [-18, 0],
      delay: stagger(55, { start: 150 }),
      duration: 700,
      ease: "outExpo",
    });
    return () => a.pause();
  }, [reduce]);

  /* the highlight pill glides to the active link */
  useLayoutEffect(() => {
    const pill = pillRef.current;
    const active = navRef.current?.querySelector(".rsl-link.active");
    if (!pill) return;
    if (!active) {
      utils.set(pill, { opacity: 0 });
      return;
    }
    const y = active.offsetTop;
    if (firstPill.current || reduce) {
      utils.set(pill, { y, opacity: 1 });
      firstPill.current = false;
      return;
    }
    const a = animate(pill, {
      y,
      opacity: 1,
      duration: 650,
      ease: "outElastic(1, .7)",
    });
    return () => a.pause();
  }, [location.pathname, navigation.length, reduce]);

  /* page content fades up on every route change */
  useEffect(() => {
    if (!contentRef.current || reduce) return undefined;
    const a = animate(contentRef.current, {
      opacity: [0, 1],
      translateY: [14, 0],
      duration: 500,
      ease: "outQuad",
    });
    return () => a.pause();
  }, [location.pathname, reduce]);

  /* title gets a small slide on change */
  useEffect(() => {
    if (reduce) return undefined;
    const a = animate(".rsl-header h2", {
      opacity: [0, 1],
      y: [10, 0],
      duration: 550,
      ease: "outExpo",
    });
    return () => a.pause();
  }, [title, reduce]);

  /* close the drawer with Escape */
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && setMobileOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [mobileOpen]);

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
    <div className="rsl-layout">
      <style>{CSS}</style>
      <div className="rsl-glow" aria-hidden="true" />

      {/* SIDEBAR */}
      <aside className={`rsl-sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="rsl-brand">
          <div className="rsl-brand-icon">R</div>
          <span>
            Role<span className="rsl-hl">Sync</span>
          </span>
        </div>

        <div className="rsl-workspace">
          <span className="rsl-dot" />
          WORKSPACE
        </div>

        <nav className="rsl-nav" ref={navRef}>
          <i className="rsl-pill" ref={pillRef} aria-hidden="true" />
          {navigation.map(([to, label, icon]) => (
            <NavLink
              key={to}
              to={to}
              end
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `rsl-link ${isActive ? "active" : ""}`
              }
            >
              <Icon name={icon} />
              <span>{label}</span>
              <span className="rsl-arrow">›</span>
            </NavLink>
          ))}
        </nav>

        <div className="rsl-bottom">
          <div className="rsl-plan">
            <div className="rsl-plan-icon">✦</div>
            <div>
              <strong>RoleSync AI</strong>
              <small>Smart career platform</small>
            </div>
          </div>

          <Button type="button" variant="outline" size="sm" block className="rsl-logout" onClick={handleLogout}>
            <Icon name="log-out" size={16} />
            Sign out
          </Button>
        </div>
      </aside>

      {/* MAIN */}
      <div className="rsl-main">
        <header className="rsl-header">
          <div className="rsl-hleft">
            <button
              type="button"
              className="rsl-toggle"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              <Icon name={mobileOpen ? "x" : "menu"} size={20} />
            </button>

            <div>
              <div className="rsl-eyebrow">YOUR WORKSPACE</div>
              <h2>{title}</h2>
            </div>
          </div>

          <div className="rsl-user">
            <div className="rsl-avatar">{initials || "U"}</div>
            <div className="rsl-uinfo">
              <strong>{user?.name}</strong>
              <small>{user?.role?.replace("_", " ")}</small>
            </div>
          </div>
        </header>

        <main className="rsl-content" ref={contentRef}>
          <Outlet />
        </main>

        <footer className="rsl-footer">
          <span>© {new Date().getFullYear()} RoleSync</span>
          <span>Connecting talent with opportunity.</span>
        </footer>
      </div>

      {/* MOBILE OVERLAY */}
      {mobileOpen && (
        <div className="rsl-overlay" onClick={() => setMobileOpen(false)} />
      )}
    </div>
  );
}
