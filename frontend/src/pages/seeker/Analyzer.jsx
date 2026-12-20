import { useState } from "react";
import { Button } from "../../components/Buttons.jsx";
import { api } from "../../api.js";
import { Alert, MatchResult } from "../../components/ui.jsx";

export default function Analyzer() {
  const [role, setRole] = useState("");
  const [jd, setJd] = useState("");
  const [match, setMatch] = useState(null);
  const [ai, setAi] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");

  const runMatch = async () => {
    setErr(""); setBusy("match");
    try { setMatch(await api("/analyze/match", { method: "POST", body: { job_description: jd } })); }
    catch (e) { setErr(e.message); }
    setBusy("");
  };
  const runAi = async () => {
    setErr(""); setBusy("ai");
    try { setAi(await api("/analyze/improve", { method: "POST", body: { target_role: role, job_description: jd } })); }
    catch (e) { setErr(e.message); }
    setBusy("");
  };

  return (
    <div className="stack">
      <h2>AI analyzer</h2>
      <div className="card">
        <label>Target role (optional)<input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Receptionist" /></label>
        <label>Job description (paste to compare)<textarea rows={8} value={jd} onChange={(e) => setJd(e.target.value)} /></label>
        <div className="row">
          <Button onClick={runMatch} disabled={!!busy || jd.trim().length < 20}>{busy === "match" ? "Scoring…" : "Local model match"}</Button>
          <Button variant="outline" onClick={runAi} disabled={!!busy}>{busy === "ai" ? "Thinking…" : "Groq improvement roadmap"}</Button>
        </div>
      </div>
      <Alert>{err}</Alert>
      {match && <div className="card"><h3>Local model result</h3><MatchResult r={match} /></div>}
      {ai && (
        <div className="card">
          <h3>AI career analysis</h3>
          <p>{ai.summary}</p>
          <h4>Strengths</h4><ul>{(ai.strengths || []).map((s, i) => <li key={i}>{s}</li>)}</ul>
          <h4>Skill gaps</h4><ul>{(ai.skill_gaps || []).map((s, i) => <li key={i}>{s}</li>)}</ul>
          <h4>How to improve</h4>
          <ul>{(ai.improvements || []).map((s, i) => <li key={i}><b>{s.title}:</b> {s.detail}</li>)}</ul>
          <h4>Roadmap</h4>
          {(ai.roadmap || []).map((r, i) => (
            <div className="card inner" key={i}>
              <b>{r.phase}</b> <span className="muted">{r.timeframe}</span>
              <ul>{(r.goals || []).map((g, k) => <li key={k}>{g}</li>)}</ul>
              {!!(r.resources || []).length && <p className="muted">Resources: {r.resources.join(" · ")}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
