import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CircleAlert,
  CircleCheck,
  Lightbulb,
  Map,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { Button } from "../../components/Buttons.jsx";
import { api } from "../../api.js";
import { MatchResult } from "../../components/ui.jsx";
import { Banner, Chips, Hero, SeekerStyle, useReveal } from "./SeekerKit.jsx";

export default function Analyzer() {
  const [role, setRole] = useState("");
  const [jd, setJd] = useState("");
  const [match, setMatch] = useState(null);
  const [ai, setAi] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");
  const matchRef = useRef(null);
  const aiRef = useRef(null);
  const resultsRef = useRef(null);

  const runMatch = async () => {
    setErr("");
    setBusy("match");
    try {
      setMatch(await api("/analyze/match", { method: "POST", body: { job_description: jd } }));
    } catch (e) {
      setErr(e.message);
    }
    setBusy("");
  };
  const runAi = async () => {
    setErr("");
    setBusy("ai");
    try {
      setAi(
        await api("/analyze/improve", {
          method: "POST",
          body: { target_role: role, job_description: jd },
        }),
      );
    } catch (e) {
      setErr(e.message);
    }
    setBusy("");
  };

  useEffect(() => {
    if (match) matchRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [match]);
  useEffect(() => {
    if (ai) aiRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [ai]);
  useReveal(resultsRef, !!ai, ".ska-reveal");

  const short = jd.trim().length < 20;

  return (
    <div className="sk">
      <SeekerStyle />
      <style>{CSS}</style>

      <Hero
        icon={Sparkles}
        eyebrow="Seeker · Career tools"
        title="AI analyzer"
        text="Paste a job description to see how your résumé stacks up, or get a personal roadmap to close the gaps."
      />

      <section className="sk-card ska-form">
        <div className="ska-fields">
          <label className="sk-field">
            <span className="sk-label">
              Target role <em>(optional)</em>
            </span>
            <input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Receptionist"
            />
          </label>
          <label className="sk-field">
            <span className="sk-label">Job description</span>
            <textarea
              rows={8}
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              placeholder="Paste the full job description here…"
            />
            <span className="sk-hint">
              <span className={jd && short ? "warn" : ""}>
                {jd && short
                  ? "Add a little more (20+ characters) to run the local match"
                  : "More detail gives a better result"}
              </span>
              <span>{jd.trim().length.toLocaleString()} characters</span>
            </span>
          </label>
        </div>

        <div className="ska-modes">
          <div className="ska-mode">
            <div className="ska-mode-icon">
              <Zap size={20} />
            </div>
            <div className="ska-mode-body">
              <h3>Quick match</h3>
              <p>Instant score from the local model: how closely your résumé fits this job.</p>
            </div>
            <Button
              onClick={runMatch}
              disabled={!!busy || short}
              loading={busy === "match"}
              icon={<Target size={16} />}
            >
              {busy === "match" ? "Scoring…" : "Local model match"}
            </Button>
          </div>
          <div className="ska-mode alt">
            <div className="ska-mode-icon">
              <Map size={20} />
            </div>
            <div className="ska-mode-body">
              <h3>Improvement roadmap</h3>
              <p>An AI career analysis with strengths, skill gaps and a phased plan to follow.</p>
            </div>
            <Button
              variant="outline"
              onClick={runAi}
              disabled={!!busy}
              loading={busy === "ai"}
              icon={<Sparkles size={16} />}
            >
              {busy === "ai" ? "Thinking…" : "Groq improvement roadmap"}
            </Button>
          </div>
        </div>
      </section>

      <Banner onClose={() => setErr("")}>{err}</Banner>

      {busy === "ai" && (
        <div className="sk-card">
          <div className="sk-skel" style={{ width: "30%", height: 18 }} />
          <div className="sk-skel" style={{ width: "100%", height: 14, marginTop: 16 }} />
          <div className="sk-skel" style={{ width: "88%", height: 14, marginTop: 10 }} />
          <div className="sk-skel" style={{ width: "70%", height: 14, marginTop: 10 }} />
        </div>
      )}

      {match && (
        <section className="sk-card" ref={matchRef}>
          <div className="ska-title">
            <span className="ska-badge">
              <Zap size={14} />
            </span>
            <h3>Local model result</h3>
          </div>
          <MatchResult r={match} />
        </section>
      )}

      {ai && (
        <div className="ska-results" ref={resultsRef}>
          <section className="sk-card ska-reveal" ref={aiRef}>
            <div className="ska-title">
              <span className="ska-badge">
                <Sparkles size={14} />
              </span>
              <h3>AI career analysis</h3>
            </div>
            <p className="ska-summary">{ai.summary}</p>
          </section>

          <div className="ska-two">
            <section className="sk-card ska-reveal">
              <h4 className="ska-h good">
                <CircleCheck size={17} /> Strengths
              </h4>
              <ul className="ska-ticks good">
                {(ai.strengths || []).map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
              {!(ai.strengths || []).length && <p className="sk-none">Nothing listed.</p>}
            </section>
            <section className="sk-card ska-reveal">
              <h4 className="ska-h gap">
                <CircleAlert size={17} /> Skill gaps
              </h4>
              <ul className="ska-ticks gap">
                {(ai.skill_gaps || []).map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
              {!(ai.skill_gaps || []).length && <p className="sk-none">Nothing listed.</p>}
            </section>
          </div>

          <section className="sk-card ska-reveal">
            <h4 className="ska-h">
              <Lightbulb size={17} /> How to improve
            </h4>
            <div className="ska-imps">
              {(ai.improvements || []).map((s, i) => (
                <div className="ska-imp" key={i}>
                  <span className="ska-num">{i + 1}</span>
                  <div>
                    <b>{s.title}</b>
                    <p>{s.detail}</p>
                  </div>
                </div>
              ))}
            </div>
            {!(ai.improvements || []).length && <p className="sk-none">Nothing listed.</p>}
          </section>

          {!!(ai.roadmap || []).length && (
            <section className="sk-card ska-reveal">
              <h4 className="ska-h">
                <Map size={17} /> Roadmap
              </h4>
              <ol className="ska-timeline">
                {ai.roadmap.map((r, i) => (
                  <li key={i}>
                    <span className="ska-dot">{i + 1}</span>
                    <div className="ska-step">
                      <div className="ska-step-head">
                        <b>{r.phase}</b>
                        {r.timeframe && <span className="sk-tag sky">{r.timeframe}</span>}
                      </div>
                      <ul className="ska-goals">
                        {(r.goals || []).map((g, k) => (
                          <li key={k}>
                            <ArrowRight size={14} />
                            {g}
                          </li>
                        ))}
                      </ul>
                      {!!(r.resources || []).length && (
                        <div className="ska-res">
                          <span>Resources</span>
                          <Chips items={r.resources} tone="gray" />
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

const CSS = `
.ska-form{display:flex; flex-direction:column; gap:20px}
.ska-fields{display:flex; flex-direction:column; gap:16px}
.ska-modes{display:grid; grid-template-columns:repeat(auto-fit,minmax(300px,1fr)); gap:14px}
.ska-mode{display:flex; flex-direction:column; align-items:flex-start; gap:12px; padding:18px; border-radius:20px;
  background:linear-gradient(160deg,#f1fcfa,#fff); border:1px solid var(--line)}
.ska-mode.alt{background:linear-gradient(160deg,#eef8ff,#fff)}
.ska-mode-icon{display:grid; place-items:center; width:42px; height:42px; border-radius:14px; color:var(--teal); background:rgba(13,148,136,.12)}
.ska-mode.alt .ska-mode-icon{color:#0369a1; background:rgba(14,165,233,.13)}
.ska-mode-body{flex:1}
.ska-mode h3{font-size:16px; font-weight:700; margin-bottom:4px}
.ska-mode p{font-size:13.5px; color:var(--muted); line-height:1.5}

.ska-title{display:flex; align-items:center; gap:10px; margin-bottom:12px}
.ska-title h3{font-size:17px; font-weight:700}
.ska-badge{display:grid; place-items:center; width:28px; height:28px; border-radius:9px; color:#fff; background:linear-gradient(135deg,var(--teal),var(--sky))}
.ska-summary{font-size:15px; line-height:1.7; padding:16px 18px; border-radius:16px; background:var(--soft); border-left:4px solid var(--teal)}
.ska-results{display:flex; flex-direction:column; gap:16px}
.ska-two{display:grid; grid-template-columns:repeat(auto-fit,minmax(280px,1fr)); gap:16px}
.ska-h{display:flex; align-items:center; gap:8px; font-size:16px; font-weight:700; margin-bottom:14px}
.ska-h.good{color:#047857} .ska-h.gap{color:#c2410c}
.ska-ticks{list-style:none; padding:0; display:flex; flex-direction:column; gap:9px}
.ska-ticks li{position:relative; padding:10px 14px 10px 38px; border-radius:14px; font-size:14px; line-height:1.5}
.ska-ticks li::before{content:""; position:absolute; left:14px; top:15px; width:10px; height:10px; border-radius:50%}
.ska-ticks.good li{background:#ecfdf5} .ska-ticks.good li::before{background:var(--mint)}
.ska-ticks.gap li{background:#fff4ec} .ska-ticks.gap li::before{background:var(--coral)}
.ska-imps{display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:12px}
.ska-imp{display:flex; gap:12px; padding:14px; border-radius:16px; border:1px solid var(--line); background:#fbfffe}
.ska-imp b{font-size:14.5px}
.ska-imp p{margin-top:4px; font-size:13.5px; color:var(--muted); line-height:1.55}
.ska-num{flex:none; display:grid; place-items:center; width:28px; height:28px; border-radius:9px; font-size:13px; font-weight:700; color:var(--teal); background:rgba(13,148,136,.12)}
.ska-timeline{list-style:none; margin:0; padding:0; display:flex; flex-direction:column}
.ska-timeline li{position:relative; display:flex; gap:16px; padding-bottom:20px}
.ska-timeline li:last-child{padding-bottom:0}
.ska-timeline li:not(:last-child)::before{content:""; position:absolute; left:15px; top:34px; bottom:2px; width:2px; background:linear-gradient(var(--teal),rgba(14,165,233,.2)); border-radius:2px}
.ska-dot{flex:none; z-index:1; display:grid; place-items:center; width:32px; height:32px; border-radius:50%; font-size:13px; font-weight:700; color:#fff; background:linear-gradient(135deg,var(--teal),var(--sky)); box-shadow:0 6px 14px -6px rgba(13,148,136,.8)}
.ska-step{flex:1; min-width:0; padding:14px 16px; border-radius:18px; background:#fbfffe; border:1px solid var(--line)}
.ska-step-head{display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px; font-size:15px}
.ska-goals{list-style:none; padding:0; display:flex; flex-direction:column; gap:7px}
.ska-goals li{display:flex; gap:8px; align-items:flex-start; font-size:14px; line-height:1.5}
.ska-goals svg{flex:none; margin-top:3px; color:var(--teal)}
.ska-res{display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-top:12px; font-size:12.5px; color:var(--muted); font-weight:600}
`;
