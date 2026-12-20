import { useState } from "react";
import { api } from "../../api.js";
import { Alert, MatchResult } from "../../components/ui.jsx";

export default function Discover() {
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState("");
  const [jobs, setJobs] = useState([]);
  const [results, setResults] = useState({});
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [searched, setSearched] = useState(false);

  const search = async (e) => {
    e.preventDefault(); setErr(""); setBusy(true); setJobs([]); setResults({}); setSearched(false);
    try {
      setJobs(await api(`/jobs/discover?q=${encodeURIComponent(q)}&location=${encodeURIComponent(loc)}`));
      setSearched(true);
    }
    catch (e2) { setErr(e2.message); }
    setBusy(false);
  };
  const check = async (j) => {
    setErr("");
    try {
      const r = await api("/analyze/match", { method: "POST", body: { job_description: `${j.title}. ${j.snippet}` } });
      setResults((s) => ({ ...s, [j.id]: r }));
    } catch (e) { setErr(e.message); }
  };

  return (
    <div className="stack">
      <h2>Discover jobs (Jooble)</h2>
      <form className="row" onSubmit={search}>
        <input className="liquid-glass" placeholder="Keywords, e.g. React developer" value={q} onChange={(e) => setQ(e.target.value)} required />
        <input className="liquid-glass" placeholder="Location" value={loc} onChange={(e) => setLoc(e.target.value)} />
        <button className="liquid-glass liquid-primary" type="submit" disabled={busy}>{busy ? "Searching…" : "Search"}</button>
      </form>
      <Alert>{err}</Alert>
      {searched && jobs.length === 0 && <p className="muted">No Jooble jobs found. Try different keywords or a broader location.</p>}
      {jobs.map((j) => (
        <div className="card" key={j.id + j.link}>
          <div className="row between">
            <div><h3>{j.title}</h3><div className="muted">{j.company} · {j.location} {j.salary && `· ${j.salary}`} {j.type && `· ${j.type}`}</div></div>
            <div className="row">
              <button className="ghost liquid-glass" onClick={() => check(j)}>Check my match</button>
              <a className="btn liquid-glass liquid-primary" href={j.link} target="_blank" rel="noreferrer">Open listing</a>
            </div>
          </div>
          <p>{j.snippet}</p>
          <MatchResult r={results[j.id]} />
        </div>
      ))}
    </div>
  );
}
