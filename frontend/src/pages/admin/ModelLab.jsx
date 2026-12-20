import { useEffect, useState } from "react";
import {
  BarChart3,
  Check,
  CircleAlert,
  Cpu,
  Database,
  FlaskConical,
  HardDrive,
  Layers,
  Play,
  RefreshCw,
  Target,
  X,
} from "lucide-react";
import { api } from "../../api.js";

/* ============================================================
   Internal CSS (scoped with "ml-") - this page needs nothing
   from styles.css or components/ui.jsx
   ============================================================ */
const css = `
.ml-page { display: flex; flex-direction: column; gap: 18px; color: var(--admin-text, #0f172a); font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
.ml-card { background: var(--admin-surface, #fff); border: 1px solid var(--admin-border, #e2e8f0); border-radius: 16px; padding: 22px; box-shadow: 0 4px 16px rgba(15, 23, 42, .04); }
.ml-card h3 { margin: 0 0 4px; font-size: 1.08rem; display: flex; align-items: center; gap: 8px; }
.ml-muted { color: var(--admin-muted, #64748b); font-size: .9rem; margin: 0; }
.ml-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap; }
.ml-head h2 { margin: 0 0 4px; font-size: 1.7rem; letter-spacing: -.02em; display: flex; align-items: center; gap: 10px; }
.ml-logo { width: 38px; height: 38px; border-radius: 11px; display: grid; place-items: center; color: #fff; background: var(--admin-primary, #2563eb); }

.ml-btn { display: inline-flex; align-items: center; gap: 8px; font: inherit; font-weight: 600; border: 1px solid rgba(255,255,255,.74); border-radius: 11px; padding: 11px 18px; cursor: pointer; color: #fff;
  background: rgba(37,99,235,.84); box-shadow: inset 0 1px rgba(255,255,255,.32), 0 4px 12px rgba(15,23,42,.08); -webkit-backdrop-filter: blur(12px) saturate(130%); backdrop-filter: blur(12px) saturate(130%); transition: background-color .18s ease, border-color .18s ease, box-shadow .18s ease, transform .18s ease; }
.ml-btn:hover:not(:disabled) { background: var(--admin-primary-hover, #1d4ed8); box-shadow: inset 0 1px rgba(255,255,255,.38), 0 6px 16px rgba(15,23,42,.1); transform: translateY(-1px); }
.ml-btn:active:not(:disabled) { transform: translateY(0); }
.ml-btn:disabled { opacity: .6; cursor: not-allowed; }
.ml-btn.ghost { color: var(--admin-primary, #2563eb); background: rgba(239,246,255,.76); box-shadow: inset 0 1px rgba(255,255,255,.9), 0 3px 10px rgba(15,23,42,.05); }
.ml-btn.ghost:hover:not(:disabled) { background: rgba(219,234,254,.9); }
.ml-btn:focus-visible { outline: 3px solid rgba(37,99,235,.3); outline-offset: 2px; }
.ml-spin { animation: ml-rot .8s linear infinite; }
@keyframes ml-rot { to { transform: rotate(360deg); } }

.ml-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; }
.ml-stat { position: relative; overflow: hidden; background: var(--admin-surface, #fff); border: 1px solid var(--admin-border, #e2e8f0); border-radius: 16px; padding: 18px 20px; }
.ml-stat .ic { width: 36px; height: 36px; border-radius: 10px; display: grid; place-items: center; margin-bottom: 12px; }
.ml-stat .num { font-size: 1.6rem; font-weight: 800; letter-spacing: -.02em; line-height: 1.1; word-break: break-word; }
.ml-stat .lbl { color: var(--admin-muted, #64748b); font-size: .85rem; margin-top: 4px; }

.ml-chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0 4px; }
.ml-chip { display: inline-flex; align-items: center; padding: 4px 12px; border-radius: 999px; font-size: .8rem; font-weight: 600; background: #dbeafe; color: var(--admin-primary-hover, #1d4ed8); }
.ml-chip.green { background: var(--admin-success-bg, #dcfce7); color: var(--admin-success, #15803d); } .ml-chip.red { background: var(--admin-danger-bg, #fee2e2); color: var(--admin-danger, #b91c1c); } .ml-chip.gray { background: #f1f5f9; color: #475569; }

.ml-metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin: 16px 0; }
.ml-metric { background: #f1f5f9; border-radius: 12px; padding: 14px 16px; }
.ml-metric b { display: block; font-size: .8rem; color: var(--admin-muted, #64748b); text-transform: uppercase; letter-spacing: .05em; }
.ml-metric span { font-size: 1.5rem; font-weight: 800; color: var(--admin-primary, #2563eb); }

.ml-cm { display: grid; grid-template-columns: 110px 1fr 1fr; gap: 6px; max-width: 520px; font-size: .88rem; }
.ml-cm .h { color: var(--admin-muted, #64748b); font-weight: 600; display: flex; align-items: center; justify-content: center; text-align: center; padding: 6px; }
.ml-cm .c { border-radius: 12px; padding: 16px 10px; text-align: center; }
.ml-cm .c b { display: block; font-size: 1.5rem; }
.ml-cm .c small { font-size: .75rem; opacity: .8; }
.ml-cm .good { background: var(--admin-success-bg, #dcfce7); color: var(--admin-success, #15803d); } .ml-cm .bad { background: var(--admin-danger-bg, #fee2e2); color: var(--admin-danger, #b91c1c); }

.ml-feat { margin-top: 14px; }
.ml-feat-top { display: flex; justify-content: space-between; font-size: .9rem; margin-bottom: 6px; text-transform: capitalize; }
.ml-track { height: 10px; background: #e2e8f0; border-radius: 99px; overflow: hidden; }
.ml-fill { height: 100%; border-radius: 99px; background: var(--admin-chart-1, #2563eb); transition: width 1s cubic-bezier(.2, .8, .2, 1); }

.ml-label { display: block; font-weight: 600; font-size: .88rem; }
.ml-input { font: inherit; font-weight: 400; width: 100%; box-sizing: border-box; margin-top: 7px; padding: 11px 13px; border: 1px solid rgba(148,163,184,.36); border-radius: 12px; background: rgba(255,255,255,.76); color: var(--admin-text, #0f172a); -webkit-backdrop-filter: blur(12px) saturate(130%); backdrop-filter: blur(12px) saturate(130%); transition: border-color .18s ease, box-shadow .18s ease; }
.ml-input:focus { outline: none; border-color: var(--admin-primary, #2563eb); box-shadow: 0 0 0 3px rgba(37, 99, 235, .14); }
textarea.ml-input { resize: vertical; line-height: 1.5; }
.ml-two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
@media (max-width: 760px) { .ml-two { grid-template-columns: 1fr; } .ml-cm { grid-template-columns: 80px 1fr 1fr; } }

.ml-result { border: 1px solid var(--admin-border, #e2e8f0); border-radius: 14px; padding: 18px; background: #f8fafc; }
.ml-score { font-size: 2.2rem; font-weight: 800; letter-spacing: -.02em; }
.ml-err { display: flex; gap: 10px; align-items: center; background: var(--admin-danger-bg, #fee2e2); color: var(--admin-danger, #b91c1c); border: 1px solid #fecaca; padding: 11px 14px; border-radius: 12px; font-size: .92rem; }
.ml-notice { display: flex; gap: 10px; align-items: center; background: var(--admin-success-bg, #dcfce7); color: var(--admin-success, #15803d); border: 1px solid #bbf7d0; padding: 11px 14px; border-radius: 12px; font-size: .92rem; }
.ml-actions, .ml-pagination { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.ml-training-row { padding: 14px 0; border-top: 1px solid var(--admin-border, #e2e8f0); display: grid; gap: 8px; }
.ml-training-row p { margin: 4px 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.ml-training-row summary { color: var(--admin-primary, #2563eb); cursor: pointer; font-weight: 600; }
`;

const EXAMPLES = [
  {
    name: "Strong frontend match",
    resume:
      "Frontend developer with 5 years of experience. Skills: React, TypeScript, JavaScript, HTML, CSS, Vite, Jest, Git. Built and shipped accessible React applications.",
    job: "Frontend Developer with 3 years of experience. Required skills: React, TypeScript, JavaScript, HTML, CSS, Jest, Git.",
  },
  {
    name: "Partial backend match",
    resume:
      "Backend developer with 2 years of experience. Skills: Python, FastAPI, SQL, PostgreSQL, Docker, Git. Built REST APIs and database-backed services.",
    job: "Backend Developer with 4 years of experience. Required skills: Python, FastAPI, PostgreSQL, Docker, Redis, AWS, Git.",
  },
  {
    name: "Different role",
    resume:
      "UI/UX designer with 4 years of experience. Skills: Figma, UX research, prototyping, wireframing, HTML, CSS. Designed user-centered mobile experiences.",
    job: "DevOps Engineer with 5 years of experience. Required skills: Docker, Kubernetes, AWS, Terraform, Linux, Jenkins, Bash.",
  },
];

const percent = (value) => `${(value * 100).toFixed(1)}%`;
const displayDate = (value) => new Date(value).toLocaleString();

/* ---------- small local components (no outside CSS needed) ---------- */
const Alert = ({ children }) =>
  children ? (
    <div className="ml-err" role="alert">
      <CircleAlert size={18} style={{ flex: "none" }} /> {children}
    </div>
  ) : null;

const Chips = ({ items = [], tone }) =>
  items.length ? (
    <span>
      {items.map((s) => (
        <span
          key={s}
          className={`ml-chip ${tone}`}
          style={{ margin: "3px 6px 3px 0" }}
        >
          {s}
        </span>
      ))}
    </span>
  ) : (
    <span className="ml-muted">none</span>
  );

function MatchResult({ r }) {
  const color =
    r.score >= 75
      ? "var(--admin-success)"
      : r.score >= 50
        ? "var(--admin-warning)"
        : "var(--admin-danger)";
  return (
    <div className="ml-result">
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <span className="ml-score" style={{ color }}>
          {r.score}%
        </span>
        <b>{r.label}</b>
        <span className="ml-muted">
          résumé {r.resume_years ?? "?"} yrs · job asks {r.job_years ?? "?"} yrs
        </span>
      </div>
      <div className="ml-track" style={{ margin: "10px 0 14px" }}>
        <div
          style={{
            width: `${r.score}%`,
            height: "100%",
            background: color,
            borderRadius: 99,
            transition: "width .8s ease",
          }}
        />
      </div>
      <p style={{ margin: "6px 0" }}>
        <b style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          <Check size={14} color="var(--admin-success)" /> Matched:
        </b>{" "}
        <Chips items={r.matched_skills} tone="green" />
      </p>
      <p style={{ margin: "6px 0" }}>
        <b style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          <X size={14} color="var(--admin-danger)" /> Missing:
        </b>{" "}
        <Chips items={r.missing_skills} tone="red" />
      </p>
    </div>
  );
}

function Stat({ icon: Icon, color, bg, value, label }) {
  return (
    <div className="ml-stat">
      <div className="ic" style={{ background: bg, color }}>
        <Icon size={19} />
      </div>
      <div className="num">{value}</div>
      <div className="lbl">{label}</div>
    </div>
  );
}

/* ============================================================ */
export default function ModelLab() {
  const [info, setInfo] = useState(null);
  const [resume, setResume] = useState(EXAMPLES[0].resume);
  const [job, setJob] = useState(EXAMPLES[0].job);
  const [result, setResult] = useState(null);
  const [err, setErr] = useState("");
  const [loadingInfo, setLoadingInfo] = useState(true);
  const [testing, setTesting] = useState(false);
  const [barsOn, setBarsOn] = useState(false);
  const [trainingData, setTrainingData] = useState(null);
  const [dataPage, setDataPage] = useState(1);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataAction, setDataAction] = useState("");
  const [notice, setNotice] = useState("");

  const loadInfo = async () => {
    setErr("");
    setLoadingInfo(true);
    setBarsOn(false);
    try {
      const [model, data] = await Promise.all([
        api("/admin/model"),
        api("/admin/model/training-data?page=1&page_size=5"),
      ]);
      setInfo(model);
      setTrainingData(data);
      setDataPage(1);
      setTimeout(() => setBarsOn(true), 80);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoadingInfo(false);
    }
  };

  useEffect(() => {
    loadInfo();
  }, []);

  const loadTrainingPage = async (page) => {
    setErr("");
    setDataLoading(true);
    try {
      const data = await api(`/admin/model/training-data?page=${page}&page_size=5`);
      setTrainingData(data);
      setDataPage(page);
    } catch (e) {
      setErr(e.message);
    } finally {
      setDataLoading(false);
    }
  };

  const seedTrainingData = async () => {
    setErr("");
    setNotice("");
    setDataAction("seed");
    try {
      const seeded = await api("/admin/model/training-data/seed", { method: "POST" });
      setNotice(seeded.inserted
        ? `Added ${seeded.inserted} synthetic examples. ${seeded.total} examples are stored in MongoDB.`
        : `${seeded.total} training examples are already stored in MongoDB.`);
      await loadInfo();
    } catch (e) {
      setErr(e.message);
    } finally {
      setDataAction("");
    }
  };

  const retrain = async () => {
    setErr("");
    setNotice("");
    setDataAction("retrain");
    try {
      const trained = await api("/admin/model/retrain", { method: "POST" });
      setInfo(trained.model);
      setNotice(`Model retrained from ${trained.model.training_data.rows} MongoDB examples (holdout accuracy ${percent(trained.accuracy)}).`);
      await loadTrainingPage(dataPage);
    } catch (e) {
      setErr(e.message);
    } finally {
      setDataAction("");
    }
  };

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
      setResult(
        await api("/admin/model/test", {
          method: "POST",
          body: { resume_text: resume, job_description: job },
        }),
      );
    } catch (e) {
      setErr(e.message);
    } finally {
      setTesting(false);
    }
  };

  const features = info?.features || [];
  const params = info?.parameters || {};
  const ev = info?.evaluation;
  const cm = ev?.confusion_matrix;
  const totalPages = Math.max(1, Math.ceil((trainingData?.total || 0) / (trainingData?.page_size || 5)));
  const featureColors = [
    "var(--admin-chart-1)",
    "var(--admin-chart-2)",
    "var(--admin-chart-3)",
    "var(--admin-chart-4)",
    "var(--admin-chart-5)",
  ];

  return (
    <div className="ml-page">
      <style>{css}</style>

      <div className="ml-head">
        <div>
          <h2>
            <span className="ml-logo">
              <Cpu size={20} />
            </span>{" "}
            Model lab
          </h2>
          <p className="ml-muted">
            Inspect the trained local résumé-to-job matching model and run demo
            or custom predictions.
          </p>
        </div>
        <button
          className="ml-btn ghost"
          type="button"
          onClick={loadInfo}
          disabled={loadingInfo}
        >
          <RefreshCw size={16} className={loadingInfo ? "ml-spin" : ""} />{" "}
          {loadingInfo ? "Refreshing…" : "Refresh model info"}
        </button>
      </div>

      <Alert>{err}</Alert>
      {notice && <div className="ml-notice" role="status"><Check size={18} />{notice}</div>}
      {loadingInfo && !info && (
        <p className="ml-muted">Loading model details…</p>
      )}

      {info && (
        <>
          <div className="ml-grid">
            <Stat
              icon={Cpu}
              color="var(--admin-primary)"
              bg="var(--admin-primary-light)"
              value={info.algorithm}
              label="Algorithm"
            />
            <Stat
              icon={Database}
              color="var(--admin-info)"
              bg="var(--admin-info-bg)"
              value={info.training_data?.rows ?? "—"}
              label="MongoDB training rows"
            />
            <Stat
              icon={Target}
              color="var(--admin-success)"
              bg="var(--admin-success-bg)"
              value={ev ? percent(ev.accuracy) : "—"}
              label="Holdout accuracy"
            />
            <Stat
              icon={HardDrive}
              color="var(--admin-warning)"
              bg="var(--admin-warning-bg)"
              value={`${(info.artifact_size_bytes / 1024).toFixed(1)} KB`}
              label="Saved model artifact"
            />
          </div>

          <section className="ml-card">
            <h3>
              <Layers size={18} color="var(--admin-primary)" /> Trained model
            </h3>
            <p className="ml-muted">
              Last saved {displayDate(info.trained_at)} · labels: 1 = match, 0 =
              non-match.
            </p>
            <div className="ml-chips">
              <span className="ml-chip">
                Trees: {params.n_estimators ?? "—"}
              </span>
              <span className="ml-chip">
                Max depth: {params.max_depth ?? "—"}
              </span>
              <span className="ml-chip">
                Criterion: {params.criterion ?? "—"}
              </span>
              <span className="ml-chip">
                Random seed: {params.random_state ?? "—"}
              </span>
            </div>
            {info.training_data && (
              <p className="ml-muted" style={{ marginTop: 10 }}>
                Training set: <b>{info.training_data.matches}</b> matches and{" "}
                <b>{info.training_data.non_matches}</b> non-matches. The
                evaluation uses a reproducible 20% holdout split.
              </p>
            )}
          </section>

          {ev && (
            <section className="ml-card">
              <h3>
                <Target size={18} color="var(--admin-success)" /> Holdout evaluation (
                {ev.samples} examples)
              </h3>
              <div className="ml-metrics">
                <div className="ml-metric">
                  <b>Precision</b>
                  <span>{percent(ev.precision)}</span>
                </div>
                <div className="ml-metric">
                  <b>Recall</b>
                  <span>{percent(ev.recall)}</span>
                </div>
                <div className="ml-metric">
                  <b>F1 score</b>
                  <span>{percent(ev.f1)}</span>
                </div>
              </div>
              <div className="ml-cm" aria-label="Confusion matrix">
                <div className="h" />
                <div className="h">Predicted non-match</div>
                <div className="h">Predicted match</div>
                <div className="h">Actual non-match</div>
                <div className="c good">
                  <b>{cm.true_negative}</b>
                  <small>true negative</small>
                </div>
                <div className="c bad">
                  <b>{cm.false_positive}</b>
                  <small>false positive</small>
                </div>
                <div className="h">Actual match</div>
                <div className="c bad">
                  <b>{cm.false_negative}</b>
                  <small>false negative</small>
                </div>
                <div className="c good">
                  <b>{cm.true_positive}</b>
                  <small>true positive</small>
                </div>
              </div>
            </section>
          )}

          <section className="ml-card">
            <h3>
              <Database size={18} color="var(--admin-info)" /> Stored training data
            </h3>
            <p className="ml-muted" style={{ marginTop: 6 }}>
              Training examples are persisted in MongoDB&apos;s <code>model_training_data</code> collection.
              Retraining reads this collection and updates the local model artifact.
            </p>
            <div className="ml-actions" style={{ marginTop: 14 }}>
              <button
                className="ml-btn ghost"
                type="button"
                onClick={seedTrainingData}
                disabled={dataAction !== "" || loadingInfo}
              >
                <Database size={16} />
                {dataAction === "seed" ? "Checking data…" : "Ensure demo dataset"}
              </button>
              <button
                className="ml-btn"
                type="button"
                onClick={retrain}
                disabled={dataAction !== "" || loadingInfo || !trainingData?.total}
              >
                <RefreshCw size={16} className={dataAction === "retrain" ? "ml-spin" : ""} />
                {dataAction === "retrain" ? "Training from MongoDB…" : "Retrain from MongoDB"}
              </button>
            </div>
            {trainingData && (
              <>
                <p className="ml-muted" style={{ marginTop: 16 }}>
                  {trainingData.total.toLocaleString()} examples stored · page {dataPage} of {totalPages}
                </p>
                {trainingData.items.map((row, index) => (
                  <details className="ml-training-row" key={row.id}>
                    <summary>
                      <span className={`ml-chip ${row.label === 1 ? "green" : "red"}`}>
                        {row.label === 1 ? "Match" : "Non-match"}
                      </span>
                      Example {(dataPage - 1) * trainingData.page_size + index + 1}
                      <span className="ml-muted"> · {row.source}</span>
                    </summary>
                    <div className="ml-two">
                      <p><b>Résumé</b><br />{row.resume_text}</p>
                      <p><b>Job description</b><br />{row.job_text}</p>
                    </div>
                  </details>
                ))}
                {!trainingData.items.length && (
                  <p className="ml-muted" style={{ marginTop: 16 }}>
                    No training examples are stored yet. Ensure the demo dataset to seed MongoDB.
                  </p>
                )}
                <div className="ml-pagination" style={{ marginTop: 14 }}>
                  <button
                    className="ml-btn ghost"
                    type="button"
                    onClick={() => loadTrainingPage(dataPage - 1)}
                    disabled={dataLoading || dataPage <= 1}
                  >
                    Previous
                  </button>
                  <span className="ml-muted">{dataLoading ? "Loading…" : `Page ${dataPage} of ${totalPages}`}</span>
                  <button
                    className="ml-btn ghost"
                    type="button"
                    onClick={() => loadTrainingPage(dataPage + 1)}
                    disabled={dataLoading || dataPage >= totalPages}
                  >
                    Next
                  </button>
                </div>
              </>
            )}
          </section>

          {!!features.length && (
            <section className="ml-card">
              <h3>
                <BarChart3 size={18} color="var(--admin-chart-2)" /> Model feature importance
              </h3>
              <p className="ml-muted">
                Relative contribution reported by the trained Random Forest; it
                is not a causal explanation.
              </p>
              {features.map((feature, index) => (
                <div className="ml-feat" key={feature.name}>
                  <div className="ml-feat-top">
                    <span>{feature.name.replace(/_/g, " ")}</span>
                    <span className="ml-muted">
                      {percent(feature.importance)}
                    </span>
                  </div>
                  <div className="ml-track">
                    <div
                      className="ml-fill"
                      style={{
                        width: barsOn ? percent(feature.importance) : "0%",
                        background: featureColors[index % featureColors.length],
                      }}
                    />
                  </div>
                </div>
              ))}
            </section>
          )}
        </>
      )}

      <form className="ml-card" onSubmit={runTest}>
        <h3>
          <FlaskConical size={18} color="var(--admin-primary)" /> Test a match
        </h3>
        <p className="ml-muted" style={{ marginBottom: 16 }}>
          Examples are synthetic. Custom inputs are evaluated in memory only and
          are not saved.
        </p>

        <label className="ml-label" style={{ maxWidth: 320, marginBottom: 16 }}>
          Demo example
          <select
            className="ml-input"
            aria-label="Demo example"
            onChange={loadExample}
            defaultValue="0"
          >
            {EXAMPLES.map((example, index) => (
              <option key={example.name} value={index}>
                {example.name}
              </option>
            ))}
          </select>
        </label>

        <div className="ml-two">
          <label className="ml-label">
            Candidate résumé
            <textarea
              className="ml-input"
              required
              minLength={20}
              maxLength={10000}
              rows={7}
              value={resume}
              onChange={(e) => {
                setResume(e.target.value);
                setResult(null);
              }}
            />
          </label>
          <label className="ml-label">
            Job description
            <textarea
              className="ml-input"
              required
              minLength={20}
              maxLength={10000}
              rows={7}
              value={job}
              onChange={(e) => {
                setJob(e.target.value);
                setResult(null);
              }}
            />
          </label>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            flexWrap: "wrap",
            margin: "16px 0",
          }}
        >
          <button className="ml-btn" type="submit" disabled={testing || !info}>
            <Play size={16} /> {testing ? "Testing…" : "Run model test"}
          </button>
          <span className="ml-muted">
            Inputs must each be 20–10,000 characters.
          </span>
        </div>

        {result && <MatchResult r={result} />}
      </form>

      {info && (
        <section className="ml-card">
          <h3>
            <Layers size={18} color="var(--admin-primary)" /> Features used
          </h3>
          <div className="ml-chips">
            {features.map((feature) => (
              <span key={feature.name} className="ml-chip gray">
                {feature.name.replace(/_/g, " ")}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
