import { useEffect, useState } from "react";
import { api } from "../../api.js";
import { Alert, MatchResult } from "../../components/ui.jsx";

const EXAMPLES = [
  {
    name: "Strong frontend match",
    resume: "Frontend developer with 5 years of experience. Skills: React, TypeScript, JavaScript, HTML, CSS, Vite, Jest, Git. Built and shipped accessible React applications.",
    job: "Frontend Developer with 3 years of experience. Required skills: React, TypeScript, JavaScript, HTML, CSS, Jest, Git.",
  },
  {
    name: "Partial backend match",
    resume: "Backend developer with 2 years of experience. Skills: Python, FastAPI, SQL, PostgreSQL, Docker, Git. Built REST APIs and database-backed services.",
    job: "Backend Developer with 4 years of experience. Required skills: Python, FastAPI, PostgreSQL, Docker, Redis, AWS, Git.",
  },
  {
    name: "Different role",
    resume: "UI/UX designer with 4 years of experience. Skills: Figma, UX research, prototyping, wireframing, HTML, CSS. Designed user-centered mobile experiences.",
    job: "DevOps Engineer with 5 years of experience. Required skills: Docker, Kubernetes, AWS, Terraform, Linux, Jenkins, Bash.",
  },
];

const percent = (value) => `${(value * 100).toFixed(1)}%`;
const displayDate = (value) => new Date(value).toLocaleString();

export default function ModelLab() {
  const [info, setInfo] = useState(null);
  const [resume, setResume] = useState(EXAMPLES[0].resume);
  const [job, setJob] = useState(EXAMPLES[0].job);
  const [result, setResult] = useState(null);
  const [err, setErr] = useState("");
  const [loadingInfo, setLoadingInfo] = useState(true);
  const [testing, setTesting] = useState(false);

  const loadInfo = () => {
    setErr("");
    setLoadingInfo(true);
    return api("/admin/model")
      .then(setInfo)
      .catch((e) => setErr(e.message))
      .finally(() => setLoadingInfo(false));
  };

  useEffect(() => { loadInfo(); }, []);

  const loadExample = (event) => {
    const example = EXAMPLES[Number(event.target.value)];
    setResume(example.resume);
    setJob(example.job);
    setResult(null);
  };

  const runTest = async (event) => {
    event.preventDefault();
    setErr("");
    setTesting(true);
    try {
      setResult(await api("/admin/model/test", {
        method: "POST",
        body: { resume_text: resume, job_description: job },
      }));
    } catch (e) {
      setErr(e.message);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="stack">
      <div className="row between">
        <div>
          <h2>Model lab</h2>
          <p className="muted">Inspect the trained local résumé-to-job matching model and run demo or custom predictions.</p>
        </div>
        <button className="ghost" type="button" onClick={loadInfo} disabled={loadingInfo}>
          {loadingInfo ? "Refreshing…" : "Refresh model info"}
        </button>
      </div>
      <Alert>{err}</Alert>

      {loadingInfo && <p className="muted">Loading model details…</p>}
      {info && (
        <>
          <div className="grid">
            <div className="card stat"><div className="num">{info.algorithm}</div><div className="muted">Algorithm</div></div>
            <div className="card stat"><div className="num">{info.training_data?.rows ?? "—"}</div><div className="muted">Synthetic training rows</div></div>
            <div className="card stat"><div className="num">{info.evaluation ? percent(info.evaluation.accuracy) : "—"}</div><div className="muted">Holdout accuracy</div></div>
            <div className="card stat"><div className="num">{(info.artifact_size_bytes / 1024).toFixed(1)} KB</div><div className="muted">Saved model artifact</div></div>
          </div>

          <section className="card stack">
            <div>
              <h3>Trained model</h3>
              <p className="muted">Last saved {displayDate(info.trained_at)} · labels: 1 = match, 0 = non-match.</p>
            </div>
            <div className="row">
              <span className="badge blue">Trees: {info.parameters.n_estimators ?? "—"}</span>
              <span className="badge blue">Max depth: {info.parameters.max_depth ?? "—"}</span>
              <span className="badge blue">Criterion: {info.parameters.criterion ?? "—"}</span>
              <span className="badge blue">Random seed: {info.parameters.random_state ?? "—"}</span>
            </div>
            {info.training_data && (
              <p className="muted">
                Training set: {info.training_data.matches} matches and {info.training_data.non_matches} non-matches.
                {" "}The evaluation uses a reproducible 20% holdout split.
              </p>
            )}
          </section>

          {info.evaluation && (
            <section className="card stack">
              <h3>Holdout evaluation ({info.evaluation.samples} examples)</h3>
              <div className="grid">
                <div><b>Precision</b><div>{percent(info.evaluation.precision)}</div></div>
                <div><b>Recall</b><div>{percent(info.evaluation.recall)}</div></div>
                <div><b>F1 score</b><div>{percent(info.evaluation.f1)}</div></div>
              </div>
              <div className="scroll">
                <table>
                  <thead><tr><th>Actual / predicted</th><th>Non-match</th><th>Match</th></tr></thead>
                  <tbody>
                    <tr><th>Non-match</th><td>{info.evaluation.confusion_matrix.true_negative}</td><td>{info.evaluation.confusion_matrix.false_positive}</td></tr>
                    <tr><th>Match</th><td>{info.evaluation.confusion_matrix.false_negative}</td><td>{info.evaluation.confusion_matrix.true_positive}</td></tr>
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {!!info.features.length && (
            <section className="card stack">
              <div>
                <h3>Model feature importance</h3>
                <p className="muted">Relative contribution reported by the trained Random Forest; it is not a causal explanation.</p>
              </div>
              {info.features.map((feature) => (
                <div key={feature.name}>
                  <div className="row between">
                    <span>{feature.name.replace(/_/g, " ")}</span>
                    <span className="muted">{percent(feature.importance)}</span>
                  </div>
                  <div className="bar"><div className="fill blue" style={{ width: percent(feature.importance) }} /></div>
                </div>
              ))}
            </section>
          )}
        </>
      )}

      <form className="card stack" onSubmit={runTest}>
        <div>
          <h3>Test a match</h3>
          <p className="muted">Examples are synthetic. Custom inputs are evaluated in memory only and are not saved.</p>
        </div>
        <div className="row">
          <select aria-label="Demo example" onChange={loadExample} defaultValue="0">
            {EXAMPLES.map((example, index) => <option key={example.name} value={index}>{example.name}</option>)}
          </select>
        </div>
        <label>
          Candidate résumé
          <textarea required minLength={20} maxLength={10000} rows={6} value={resume}
            onChange={(e) => { setResume(e.target.value); setResult(null); }} />
        </label>
        <label>
          Job description
          <textarea required minLength={20} maxLength={10000} rows={6} value={job}
            onChange={(e) => { setJob(e.target.value); setResult(null); }} />
        </label>
        <div className="row">
          <button type="submit" disabled={testing || !info}>{testing ? "Testing…" : "Run model test"}</button>
          <span className="muted">Inputs must each be 20–10,000 characters.</span>
        </div>
        {result && <MatchResult r={result} />}
      </form>

      {info && (
        <section className="card">
          <h3>Features used</h3>
          <p className="muted">{info.features.map((feature) => feature.name.replace(/_/g, " ")).join(" · ")}</p>
        </section>
      )}
    </div>
  );
}
