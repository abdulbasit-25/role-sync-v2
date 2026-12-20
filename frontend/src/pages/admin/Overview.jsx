import { useEffect, useState } from "react";
import { api } from "../../api.js";
import { Alert } from "../../components/ui.jsx";

const LABELS = { users: "Total users", job_seekers: "Job seekers", recruiters: "Recruiters", suspended_users: "Suspended / banned",
  jobs: "Jobs", open_jobs: "Open jobs", applications: "Applications" };

export default function Overview() {
  const [s, setS] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => { api("/admin/stats").then(setS).catch((e) => setErr(e.message)); }, []);
  return (
    <div className="stack">
      <h2>Platform overview</h2>
      <Alert>{err}</Alert>
      {s && <div className="grid">{Object.keys(LABELS).map((k) => (
        <div className="card stat" key={k}><div className="num">{s[k]}</div><div className="muted">{LABELS[k]}</div></div>))}</div>}
    </div>
  );
}
