import { Navigate, Route, Routes } from "react-router-dom";
import { homeFor, useAuth } from "./auth.jsx";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Profile from "./pages/seeker/Profile.jsx";
import Jobs from "./pages/seeker/Jobs.jsx";
import Discover from "./pages/seeker/Discover.jsx";
import Applications from "./pages/seeker/Applications.jsx";
import Analyzer from "./pages/seeker/Analyzer.jsx";
import PostJob from "./pages/recruiter/PostJob.jsx";
import MyJobs from "./pages/recruiter/MyJobs.jsx";
import ApplicationAnalyzer from "./pages/ApplicationAnalyzer.jsx";
import Overview from "./pages/admin/Overview.jsx";
import Analytics from "./pages/admin/Analytics.jsx";
import ModelLab from "./pages/admin/ModelLab.jsx";
import Users from "./pages/admin/Users.jsx";
import AdminJobs from "./pages/admin/Jobs.jsx";

function Guard({ role }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="center muted">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={homeFor(user.role)} replace />;
  return role === "admin" ? <div className="admin-theme"><Layout /></div> : <Layout />;
}

function RedirectHome() {
  const { user, loading } = useAuth();
  if (loading) return <p className="center muted">Loading…</p>;
  return <Navigate to={user ? homeFor(user.role) : "/login"} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/seeker" element={<Guard role="job_seeker" />}>
        <Route path="profile" element={<Profile />} />
        <Route path="jobs" element={<Jobs />} />
        <Route path="discover" element={<Discover />} />
        <Route path="applications" element={<Applications />} />
        <Route path="analyzer" element={<Analyzer />} />
      </Route>
      <Route path="/recruiter" element={<Guard role="recruiter" />}>
        <Route path="post" element={<PostJob />} />
        <Route path="jobs" element={<MyJobs />} />
        <Route path="analyzer" element={<ApplicationAnalyzer />} />
      </Route>
      <Route path="/admin" element={<Guard role="admin" />}>
        <Route index element={<Overview />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="model" element={<ModelLab />} />
        <Route path="users" element={<Users />} />
        <Route path="jobs" element={<AdminJobs />} />
        <Route path="analyzer" element={<ApplicationAnalyzer />} />
      </Route>
      <Route path="*" element={<RedirectHome />} />
    </Routes>
  );
}
