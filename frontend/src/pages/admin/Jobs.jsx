import { useEffect, useState } from "react";
import { Button } from "../../components/Buttons.jsx";
import { api } from "../../api.js";
import Applicants from "../../components/Applicants.jsx";
import { Alert, StatusBadge } from "../../components/ui.jsx";

export default function AdminJobs() {
  const [jobs, setJobs] = useState([]);
  const [open, setOpen] = useState(null);
  const [err, setErr] = useState("");

  const load = () => api("/admin/jobs").then(setJobs).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  const act = async (fn) => { setErr(""); try { await fn(); load(); } catch (e) { setErr(e.message); } };
  const setStatus = (j, status) => act(() => api(`/jobs/${j.id}/status`, { method: "PATCH", body: { status } }));
  const remove = (j) => window.confirm("Delete this job and its applications?") && act(() => api(`/jobs/${j.id}`, { method: "DELETE" }));

  return (
    <div className="stack">
      <h2>All jobs</h2>
      <Alert>{err}</Alert>
      {!jobs.length && <p className="muted">No jobs yet.</p>}
      {jobs.map((j) => (
        <div className="card" key={j.id}>
          <div className="row between">
            <div><h3>{j.title} <StatusBadge status={j.status} /></h3>
              <div className="muted">{j.company} · posted by {j.recruiter_name} · {j.applicant_count} applicant(s)</div></div>
            <div className="row">
              <Button variant="outline" onClick={() => setOpen(open === j.id ? null : j.id)}>{open === j.id ? "Hide applicants" : "Applicants"}</Button>
              <select className="liquid-glass" value={j.status} onChange={(e) => setStatus(j, e.target.value)}>
                <option>open</option><option>closed</option><option>suspended</option>
              </select>
              <Button variant="danger" onClick={() => remove(j)}>Delete</Button>
            </div>
          </div>
          {open === j.id && <Applicants jobId={j.id} />}
        </div>
      ))}
    </div>
  );
}
