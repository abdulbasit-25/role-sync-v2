import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";

const NAV = {
  job_seeker: [["/seeker/profile", "Profile"], ["/seeker/jobs", "Jobs"], ["/seeker/discover", "Discover"],
    ["/seeker/applications", "Applications"], ["/seeker/analyzer", "AI Analyzer"]],
  recruiter: [["/recruiter/post", "Post a job"], ["/recruiter/jobs", "My jobs"]],
  admin: [["/admin", "Overview"], ["/admin/model", "Model lab"], ["/admin/users", "Users"], ["/admin/jobs", "Jobs"]],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <>
      <header className="topbar">
        <div className="brand">RoleSync</div>
        <nav>
          {NAV[user.role].map(([to, label]) => (
            <NavLink key={to} to={to} end>{label}</NavLink>
          ))}
        </nav>
        <div className="who">
          <span>{user.name} <small>({user.role.replace("_", " ")})</small></span>
          <button className="ghost" onClick={async () => { await logout(); nav("/login"); }}>Sign out</button>
        </div>
      </header>
      <main className="container"><Outlet /></main>
    </>
  );
}
