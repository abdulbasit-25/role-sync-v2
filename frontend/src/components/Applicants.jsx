import { useEffect, useState } from "react";
import { api } from "../api.js";
import { Alert, Skills, StatusBadge } from "./ui.jsx";

const STATUSES = ["applied", "reviewing", "shortlisted", "interview", "rejected", "hired"];

export default function Applicants({ jobId }) {
  const [apps, setApps] = useState(null);
  const [err, setErr] = useState("");

  const load = () => api(`/jobs/${jobId}/applicants`).then(setApps).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, [jobId]);

  const setStatus = async (id, status) => {
    try { await api(`/applications/${id}/status`, { method: "PATCH", body: { status } }); load(); }
    catch (e) { setErr(e.message); }
  };

  if (err) return <Alert>{err}</Alert>;
  if (!apps) return <p className="muted">Loading applicants…</p>;
  if (!apps.length) return <p className="muted">No applicants yet.</p>;
  return (
    <div className="stack">
      {apps.map((a) => (
        <div className="card inner" key={a.id}>
          <div className="row between">
            <div>
              <strong>{a.applicant.name}</strong> <span className="muted">{a.applicant.email}</span>
              <div className="muted">{a.applicant.headline}</div>
            </div>
            <div className="row">
              <strong>{a.score}%</strong> <StatusBadge status={a.status} />
              <select className="liquid-glass" value={a.status} onChange={(e) => setStatus(a.id, e.target.value)}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <p><b>Matched:</b> <Skills items={a.matched_skills} tone="green" /></p>
          <p><b>Missing:</b> <Skills items={a.missing_skills} tone="red" /></p>
          {a.cover_note && <p><b>Note:</b> {a.cover_note}</p>}
          <details><summary>View résumé</summary><pre className="resume">{a.applicant.resume_text}</pre></details>
        </div>
      ))}
    </div>
  );
}
