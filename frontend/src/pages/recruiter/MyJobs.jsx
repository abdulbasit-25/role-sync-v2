import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api.js";
import Applicants from "../../components/Applicants.jsx";
import { Alert, Skills, StatusBadge } from "../../components/ui.jsx";

export default function MyJobs() {
  const [jobs, setJobs] = useState([]);
  const [open, setOpen] = useState(null);
  const [err, setErr] = useState("");

  const load = () => api("/jobs/mine").then(setJobs).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  const act = async (fn) => { setErr(""); try { await fn(); load(); } catch (e) { setErr(e.message); } };
  const toggle = (j) => act(() => api(`/jobs/${j.id}/status`, { method: "PATCH", body: { status: j.status === "open" ? "closed" : "open" } }));
  const remove = (j) => window.confirm("Delete this job and its applications?") && act(() => api(`/jobs/${j.id}`, { method: "DELETE" }));

  return (
    <div className="stack">
      <div className="row between"><h2>My jobs</h2><Link className="btn" to="/recruiter/post">+ Post a job</Link></div>
      <Alert>{err}</Alert>
      {!jobs.length && <p className="muted">You haven't posted any jobs yet.</p>}
      {jobs.map((j) => (
        <div className="card" key={j.id}>
          <div className="row between">
            <div><h3>{j.title} <StatusBadge status={j.status} /></h3><div className="muted">{j.company} · {j.location} · {j.applicant_count} applicant(s)</div></div>
            <div className="row">
              <button className="ghost" onClick={() => setOpen(open === j.id ? null : j.id)}>{open === j.id ? "Hide applicants" : "Applicants"}</button>
              {j.status !== "suspended" && <button className="ghost" onClick={() => toggle(j)}>{j.status === "open" ? "Close" : "Reopen"}</button>}
              <button className="danger" onClick={() => remove(j)}>Delete</button>
            </div>
          </div>
          <p><b>Skills:</b> <Skills items={j.skills} /></p>
          {open === j.id && <Applicants jobId={j.id} />}
        </div>
      ))}
    </div>
  );
}
