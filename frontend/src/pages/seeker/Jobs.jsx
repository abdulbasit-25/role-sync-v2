import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api.js";
import { Alert, MatchResult, Skills } from "../../components/ui.jsx";

export default function Jobs() {
  const [q, setQ] = useState("");
  const [jobs, setJobs] = useState([]);
  const [results, setResults] = useState({});
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setErr("");
    setLoading(true);
    return api(`/jobs?q=${encodeURIComponent(q)}`)
      .then(setJobs)
      .catch((e) => setErr(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const check = async (id) => {
    setErr("");
    try { const r = await api("/analyze/match", { method: "POST", body: { job_id: id } }); setResults((s) => ({ ...s, [id]: r })); }
    catch (e) { setErr(e.message); }
  };
  const apply = async (id) => {
    setErr(""); setMsg("");
    try { await api(`/jobs/${id}/apply`, { method: "POST", body: { cover_note: "" } }); setMsg("Application sent"); load(); }
    catch (e) { setErr(e.message); }
  };

  return (
    <div className="stack">
      <h2>Open jobs</h2>
      <form className="row" onSubmit={(e) => { e.preventDefault(); load(); }}>
        <input className="liquid-glass" placeholder="Search title or company" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="liquid-glass liquid-primary" type="submit">Search</button>
      </form>
      <Alert>{err}</Alert><Alert kind="ok">{msg}</Alert>
      {!loading && !err && !jobs.length && (
        <div className="card">
          <p className="muted">No RoleSync postings found. Jooble listings are under Discover.</p>
          <Link className="btn" to="/seeker/discover">Search Jooble jobs</Link>
        </div>
      )}
      {jobs.map((j) => (
        <div className="card" key={j.id}>
          <div className="row between">
            <div><h3>{j.title}</h3><div className="muted">{j.company} · {j.location} · {j.work_mode} · {j.employment_type}</div></div>
            <div className="row">
              <button className="ghost liquid-glass" onClick={() => check(j.id)}>Check my match</button>
              <button className="liquid-glass liquid-primary" disabled={j.applied} onClick={() => apply(j.id)}>{j.applied ? "Applied" : "Apply"}</button>
            </div>
          </div>
          <p>{j.description}</p>
          <p><b>Skills:</b> <Skills items={j.skills} /></p>
          <MatchResult r={results[j.id]} />
        </div>
      ))}
    </div>
  );
}
