import { useEffect, useState } from "react";
import { api } from "../api.js";
import { Button } from "./Buttons.jsx";
import { Alert, MatchResult, Skills, StatusBadge } from "./ui.jsx";

const STATUSES = ["applied", "reviewing", "shortlisted", "interview", "rejected", "hired"];

export default function Applicants({ jobId }) {
  const [apps, setApps] = useState(null);
  const [err, setErr] = useState("");
  const [analyses, setAnalyses] = useState({});

  const load = () => api(`/jobs/${jobId}/applicants`).then(setApps).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, [jobId]);

  const setStatus = async (id, status) => {
    try { await api(`/applications/${id}/status`, { method: "PATCH", body: { status } }); load(); }
    catch (e) { setErr(e.message); }
  };

  const runAnalysis = async (applicationId, kind) => {
    setAnalyses((current) => ({
      ...current,
      [applicationId]: { ...current[applicationId], busy: kind, error: "" },
    }));
    try {
      const result = await api(`/analyze/applications/${applicationId}/${kind}`, {
        method: "POST",
      });
      setAnalyses((current) => ({
        ...current,
        [applicationId]: {
          ...current[applicationId],
          [kind]: result,
          busy: "",
        },
      }));
    } catch (e) {
      setAnalyses((current) => ({
        ...current,
        [applicationId]: {
          ...current[applicationId],
          busy: "",
          error: e.message,
        },
      }));
    }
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
          <div className="row">
            <Button
              size="sm"
              variant="outline"
              onClick={() => runAnalysis(a.id, "match")}
              disabled={Boolean(analyses[a.id]?.busy)}
            >
              {analyses[a.id]?.busy === "match" ? "Analyzing locally…" : "Local analysis"}
            </Button>
            <Button
              size="sm"
              onClick={() => runAnalysis(a.id, "improve")}
              disabled={Boolean(analyses[a.id]?.busy)}
            >
              {analyses[a.id]?.busy === "improve" ? "Analyzing with Groq…" : "Groq analysis"}
            </Button>
          </div>
          {analyses[a.id]?.error && <Alert>{analyses[a.id].error}</Alert>}
          {analyses[a.id]?.match && (
            <div>
              <h4>Local model result</h4>
              <MatchResult r={analyses[a.id].match} />
            </div>
          )}
          {analyses[a.id]?.improve && (
            <div className="card inner">
              <h4>Groq analysis</h4>
              <p>{analyses[a.id].improve.summary}</p>
              <h5>Strengths</h5>
              <ul>{(analyses[a.id].improve.strengths || []).map((item, index) => <li key={index}>{item}</li>)}</ul>
              <h5>Skill gaps</h5>
              <ul>{(analyses[a.id].improve.skill_gaps || []).map((item, index) => <li key={index}>{item}</li>)}</ul>
              <h5>Suggested improvements</h5>
              <ul>{(analyses[a.id].improve.improvements || []).map((item, index) => (
                <li key={index}><b>{item.title}:</b> {item.detail}</li>
              ))}</ul>
            </div>
          )}
          <details><summary>View résumé</summary><pre className="resume">{a.applicant.resume_text}</pre></details>
        </div>
      ))}
    </div>
  );
}
