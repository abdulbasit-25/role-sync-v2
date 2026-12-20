import { useEffect, useState } from "react";
import { api } from "../../api.js";
import { Alert, Skills, StatusBadge } from "../../components/ui.jsx";

export default function Applications() {
  const [apps, setApps] = useState([]);
  const [err, setErr] = useState("");
  useEffect(() => { api("/applications/mine").then(setApps).catch((e) => setErr(e.message)); }, []);
  return (
    <div className="stack">
      <h2>My applications</h2>
      <Alert>{err}</Alert>
      {!apps.length && <p className="muted">You haven't applied to any jobs yet.</p>}
      {apps.map((a) => (
        <div className="card" key={a.id}>
          <div className="row between">
            <div><h3>{a.job.title}</h3><div className="muted">{a.job.company} · {a.job.location}</div></div>
            <div className="row"><strong>{a.score}%</strong><StatusBadge status={a.status} /></div>
          </div>
          <p><b>Missing skills:</b> <Skills items={a.missing_skills} tone="red" /></p>
        </div>
      ))}
    </div>
  );
}
