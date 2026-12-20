import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CircleCheck, FileText, MapPin, Search, Trophy } from "lucide-react";
import { Button } from "../../components/Buttons.jsx";
import { api } from "../../api.js";
import { StatusBadge } from "../../components/ui.jsx";
import {
  Banner,
  Chips,
  Empty,
  Hero,
  SeekerStyle,
  SkeletonCards,
  initials,
  useReveal,
} from "./SeekerKit.jsx";

const tone = (n) => (n >= 70 ? "#0d9488" : n >= 40 ? "#f59e0b" : "#f97316");

function Score({ value }) {
  const n = Math.max(0, Math.min(100, Number(value) || 0));
  const [on, setOn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setOn(true), 150);
    return () => clearTimeout(t);
  }, []);
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <div className="skap-score" title={`${n}% match`}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r={r} className="bg" />
        <circle
          cx="32"
          cy="32"
          r={r}
          className="fg"
          stroke={tone(n)}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - (on ? n : 0) / 100)}
          transform="rotate(-90 32 32)"
        />
      </svg>
      <strong>{value}%</strong>
    </div>
  );
}

export default function Applications() {
  const [apps, setApps] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const listRef = useRef(null);

  useEffect(() => {
    api("/applications/mine")
      .then(setApps)
      .catch((e) => setErr(e.message))
      .finally(() => setLoading(false));
  }, []);
  useReveal(listRef, !loading && apps.length > 0);

  const scores = apps.map((a) => Number(a.score) || 0);
  const avg = scores.length ? Math.round(scores.reduce((x, y) => x + y, 0) / scores.length) : 0;
  const best = scores.length ? Math.max(...scores) : 0;

  return (
    <div className="sk">
      <SeekerStyle />
      <style>{CSS}</style>

      <Hero
        icon={FileText}
        eyebrow="Seeker · Tracker"
        title="My applications"
        text="Every job you've applied to, with your match score and the skills you could still add."
      >
        <div className="sk-stat">
          <b>{apps.length}</b>
          <span>Applied</span>
        </div>
        <div className="sk-stat">
          <b>{avg}%</b>
          <span>Avg match</span>
        </div>
        <div className="sk-stat">
          <b>{best}%</b>
          <span>Best match</span>
        </div>
      </Hero>

      <Banner onClose={() => setErr("")}>{err}</Banner>

      {loading && <SkeletonCards />}

      {!loading && !err && !apps.length && (
        <Empty
          icon={Search}
          title="No applications yet"
          text="You haven't applied to any jobs yet. Browse openings and your applications will show up here."
        >
          <Button as={Link} to="/seeker/discover" variant="outline" size="sm">
            Discover jobs
          </Button>
        </Empty>
      )}

      <div className="sk-list" ref={listRef}>
        {apps.map((a) => {
          const missing = Array.isArray(a.missing_skills) ? a.missing_skills.filter(Boolean) : [];
          return (
            <article className="sk-card hover sk-reveal" key={a.id}>
              <div className="skap-row">
                <div className="skap-main">
                  <div className="sk-avatar">{initials(a.job.company || a.job.title)}</div>
                  <div style={{ minWidth: 0 }}>
                    <h3 className="skap-title">{a.job.title}</h3>
                    <div className="sk-meta">
                      <span>{a.job.company}</span>
                      {a.job.location && (
                        <>
                          <i />
                          <span>
                            <MapPin size={13} /> {a.job.location}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="skap-side">
                  <StatusBadge status={a.status} />
                  <Score value={a.score} />
                </div>
              </div>

              <div className="skap-skills">
                <b>Missing skills</b>
                {missing.length ? (
                  <Chips items={missing} tone="coral" />
                ) : (
                  <span className="skap-good">
                    <CircleCheck size={15} /> Nothing missing — strong fit
                  </span>
                )}
              </div>
              {Number(a.score) >= 70 && (
                <span className="skap-top">
                  <Trophy size={13} /> Top match
                </span>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

const CSS = `
.skap-row{display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap}
.skap-main{display:flex; align-items:center; gap:14px; min-width:0; flex:1 1 280px}
.skap-title{font-size:17px; font-weight:700; letter-spacing:-.01em; margin-bottom:4px; overflow-wrap:anywhere}
.skap-side{display:flex; align-items:center; gap:14px}
.skap-score{position:relative; width:64px; height:64px; flex:none}
.skap-score svg{width:100%; height:100%}
.skap-score .bg{fill:none; stroke:rgba(13,148,136,.12); stroke-width:6}
.skap-score .fg{fill:none; stroke-width:6; stroke-linecap:round; transition:stroke-dashoffset 1.1s cubic-bezier(.22,1,.36,1)}
.skap-score strong{position:absolute; inset:0; display:grid; place-items:center; font-size:14px; font-weight:700; font-variant-numeric:tabular-nums}
.skap-skills{display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-top:16px; padding-top:14px; border-top:1px dashed var(--line); font-size:13.5px}
.skap-skills > b{font-weight:700}
.skap-good{display:inline-flex; align-items:center; gap:6px; color:#047857; font-weight:600; font-size:13px}
.skap-top{display:inline-flex; align-items:center; gap:5px; margin-top:12px; padding:4px 10px; border-radius:999px; font-size:12px; font-weight:700; color:#b45309; background:#fffbeb; border:1px solid #fde68a}
`;
