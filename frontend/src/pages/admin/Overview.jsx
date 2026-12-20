import { useCallback, useEffect, useRef, useState } from "react";
import { animate, stagger } from "animejs";
import {
  Activity,
  Briefcase,
  Building2,
  CircleCheck,
  FileText,
  RefreshCw,
  ShieldAlert,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { api } from "../../api.js";
import { Button } from "../../components/Buttons.jsx";

/* ---------- config ---------- */

const STATS = [
  {
    key: "users",
    label: "Total users",
    hint: "All registered accounts",
    icon: Users,
    tone: "violet",
  },
  {
    key: "job_seekers",
    label: "Job seekers",
    hint: "Candidates looking for roles",
    icon: UserCheck,
    tone: "sky",
  },
  {
    key: "recruiters",
    label: "Recruiters",
    hint: "Hiring accounts",
    icon: Building2,
    tone: "pink",
  },
  {
    key: "suspended_users",
    label: "Suspended / banned",
    hint: "Accounts needing attention",
    icon: ShieldAlert,
    tone: "rose",
  },
  {
    key: "jobs",
    label: "Jobs",
    hint: "Every posting ever created",
    icon: Briefcase,
    tone: "amber",
  },
  {
    key: "open_jobs",
    label: "Open jobs",
    hint: "Currently accepting applicants",
    icon: CircleCheck,
    tone: "green",
  },
  {
    key: "applications",
    label: "Applications",
    hint: "Submitted across all jobs",
    icon: FileText,
    tone: "indigo",
  },
];

const pct = (part, whole) =>
  whole > 0 ? Math.min(100, Math.max(0, (part / whole) * 100)) : 0;
const reduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/* ---------- small pieces ---------- */

function CountUp({ value, decimals = 0 }) {
  const ref = useRef(null);
  useEffect(() => {
    const n = Number(value) || 0;
    const fmt = (v) =>
      decimals ? v.toFixed(decimals) : Math.round(v).toLocaleString();
    if (!ref.current) return;
    if (reduced()) {
      ref.current.textContent = fmt(n);
      return;
    }
    const o = { v: 0 };
    const a = animate(o, {
      v: n,
      duration: 1100,
      ease: "outExpo",
      onUpdate: () => {
        if (ref.current) ref.current.textContent = fmt(o.v);
      },
    });
    return () => a.pause();
  }, [value, decimals]);
  return <span ref={ref}>0</span>;
}

function Ring({ value, id, from, to }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setOn(true), 150);
    return () => clearTimeout(t);
  }, []);
  const r = 40;
  const c = 2 * Math.PI * r;
  const shown = on ? value : 0;
  return (
    <svg
      className="rso-ring"
      viewBox="0 0 100 100"
      role="img"
      aria-label={`${Math.round(value)} percent`}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r={r} className="rso-ring-bg" />
      <circle
        cx="50"
        cy="50"
        r={r}
        className="rso-ring-fg"
        stroke={`url(#${id})`}
        strokeDasharray={c}
        strokeDashoffset={c * (1 - shown / 100)}
        transform="rotate(-90 50 50)"
      />
      <text x="50" y="56" textAnchor="middle" className="rso-ring-text">
        {Math.round(value)}%
      </text>
    </svg>
  );
}

function SplitBar({ a, b, labelA, labelB }) {
  const total = a + b;
  const pa = pct(a, total);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setOn(true), 150);
    return () => clearTimeout(t);
  }, []);
  return (
    <div>
      <div className="rso-split" aria-hidden="true">
        <div
          className="rso-split-a"
          style={{ width: on ? `${total ? pa : 50}%` : "0%" }}
        />
        <div className="rso-split-b" />
      </div>
      <div className="rso-split-legend">
        <div>
          <i className="rso-dot a" />
          <b>{labelA}</b>
          <span>
            {a.toLocaleString()} · {Math.round(pa)}%
          </span>
        </div>
        <div>
          <i className="rso-dot b" />
          <b>{labelB}</b>
          <span>
            {b.toLocaleString()} · {total ? Math.round(100 - pa) : 0}%
          </span>
        </div>
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <>
      <div className="rso-grid">
        {STATS.map((s) => (
          <div className="rso-card rso-skel-card" key={s.key}>
            <div
              className="rso-skel"
              style={{ width: 42, height: 42, borderRadius: 14 }}
            />
            <div
              className="rso-skel"
              style={{ width: "55%", height: 32, marginTop: 18 }}
            />
            <div
              className="rso-skel"
              style={{ width: "75%", height: 12, marginTop: 12 }}
            />
          </div>
        ))}
      </div>
      <div className="rso-insights">
        {[0, 1, 2].map((i) => (
          <div className="rso-card rso-skel-card" key={i}>
            <div className="rso-skel" style={{ width: "40%", height: 14 }} />
            <div
              className="rso-skel"
              style={{ width: "100%", height: 90, marginTop: 18 }}
            />
          </div>
        ))}
      </div>
    </>
  );
}

/* ---------- page ---------- */

export default function Overview() {
  const [s, setS] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [updated, setUpdated] = useState(null);
  const [showErr, setShowErr] = useState(true);
  const rootRef = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    setErr("");
    setShowErr(true);
    try {
      const data = await api("/admin/stats");
      setS(data);
      setUpdated(new Date());
    } catch (e) {
      setErr(e.message || "Could not load stats");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // entrance animation once data arrives
  useEffect(() => {
    if (!s || reduced() || !rootRef.current) return;
    const els = rootRef.current.querySelectorAll(".rso-card");
    animate(els, {
      opacity: [0, 1],
      translateY: [18, 0],
      delay: stagger(55),
      duration: 650,
      ease: "outCubic",
    });
  }, [s]);

  const n = (k) => Number(s?.[k]) || 0;
  const goodStanding = pct(n("users") - n("suspended_users"), n("users"));
  const openRate = pct(n("open_jobs"), n("jobs"));
  const perJob = n("jobs") > 0 ? n("applications") / n("jobs") : 0;
  const perOpen = n("open_jobs") > 0 ? n("applications") / n("open_jobs") : 0;
  const flagged = n("suspended_users");

  return (
    <div className="rso" ref={rootRef}>
      <style>{CSS}</style>

      <header className="rso-hero">
        <div className="rso-hero-glow" aria-hidden="true" />
        <div className="rso-hero-text">
          <span className="rso-eyebrow">
            <Activity size={13} /> Admin · Live snapshot
          </span>
          <h2>Platform overview</h2>
          <p>
            A quick read on your community, your hiring activity and account
            health.
            {updated && (
              <span className="rso-updated">
                {" "}
                Updated{" "}
                {updated.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            )}
          </p>
        </div>
        <Button
          variant="soft"
          size="sm"
          loading={loading}
          onClick={load}
          icon={<RefreshCw size={15} />}
        >
          Refresh
        </Button>
      </header>

      {err && showErr && (
        <div className="rso-banner" role="alert">
          <span>{err}</span>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => setShowErr(false)}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {loading && !s && <Skeleton />}

      {!loading && !s && (
        <div className="rso-card rso-empty">
          <div className="rso-empty-icon">
            <ShieldAlert size={26} />
          </div>
          <h3>Stats are unavailable</h3>
          <p>
            We couldn't reach the admin stats endpoint. Check your connection
            and try again.
          </p>
          <Button onClick={load} icon={<RefreshCw size={15} />}>
            Try again
          </Button>
        </div>
      )}

      {s && (
        <>
          <section className="rso-grid" aria-label="Key numbers">
            {STATS.map(({ key, label, hint, icon: Icon, tone }) => (
              <article
                className={`rso-card rso-stat tone-${tone} ${key === "suspended_users" && flagged > 0 ? "flag" : ""}`}
                key={key}
              >
                <div className="rso-stat-icon">
                  <Icon size={20} />
                </div>
                <div className="rso-num">
                  <CountUp value={s[key]} />
                </div>
                <div className="rso-label">{label}</div>
                <div className="rso-hint">{hint}</div>
              </article>
            ))}
          </section>

          <section className="rso-insights" aria-label="Insights">
            <article className="rso-card rso-panel">
              <h3>Community mix</h3>
              <p className="rso-sub">Job seekers compared with recruiters.</p>
              <SplitBar
                a={n("job_seekers")}
                b={n("recruiters")}
                labelA="Job seekers"
                labelB="Recruiters"
              />
            </article>

            <article className="rso-card rso-panel rso-ringpanel">
              <div>
                <h3>Open job rate</h3>
                <p className="rso-sub">
                  {n("open_jobs").toLocaleString()} of{" "}
                  {n("jobs").toLocaleString()} postings are open.
                </p>
                <div className="rso-chip">
                  <CountUp value={perOpen} decimals={1} /> applicants per open
                  job
                </div>
              </div>
              <Ring
                value={openRate}
                id="rso-g-open"
                from="#10b981"
                to="#34d399"
              />
            </article>

            <article className="rso-card rso-panel rso-ringpanel">
              <div>
                <h3>Account health</h3>
                <p className="rso-sub">
                  {flagged === 0
                    ? "No accounts are suspended or banned."
                    : `${flagged.toLocaleString()} account${flagged === 1 ? "" : "s"} suspended or banned.`}
                </p>
                <div className="rso-chip">
                  <CountUp value={perJob} decimals={1} /> applications per job
                </div>
              </div>
              <Ring
                value={goodStanding}
                id="rso-g-health"
                from="#7c3aed"
                to="#ec4899"
              />
            </article>
          </section>
        </>
      )}
    </div>
  );
}

/* ---------- styles ---------- */

const CSS = `
.rso{
  --violet:#7c3aed; --pink:#ec4899; --amber:#f59e0b; --green:#10b981; --sky:#0ea5e9; --rose:#f43f5e; --indigo:#6366f1;
  --ink:#1e1b4b; --muted:#6b6894; --line:rgba(99,82,200,.14); --surface:#ffffff;
  display:flex; flex-direction:column; gap:20px; color:var(--ink);
}
.rso *{box-sizing:border-box}
.rso h2,.rso h3,.rso p{margin:0}

/* hero */
.rso-hero{
  position:relative; overflow:hidden; display:flex; align-items:center; justify-content:space-between; gap:18px; flex-wrap:wrap;
  padding:26px 28px; border-radius:24px; border:1px solid var(--line);
  background:linear-gradient(135deg,#ffffff 0%,#f5f0ff 55%,#fdf0f8 100%);
  box-shadow:0 18px 40px -26px rgba(124,58,237,.45);
}
.rso-hero-glow{
  position:absolute; right:-60px; top:-80px; width:280px; height:280px; border-radius:50%; pointer-events:none;
  background:radial-gradient(circle,rgba(236,72,153,.22),rgba(124,58,237,.12) 55%,transparent 70%);
}
.rso-hero-text{position:relative; display:flex; flex-direction:column; gap:8px; min-width:0}
.rso-hero-text h2{
  font-size:clamp(24px,3.2vw,32px); font-weight:700; letter-spacing:-.02em; line-height:1.1;
  background:linear-gradient(90deg,var(--violet),var(--pink) 60%,var(--amber));
  -webkit-background-clip:text; background-clip:text; color:transparent;
}
.rso-hero-text p{color:var(--muted); font-size:14.5px; line-height:1.5; max-width:560px}
.rso-updated{font-weight:600; color:var(--violet)}
.rso-eyebrow{
  display:inline-flex; align-items:center; gap:6px; align-self:flex-start; padding:5px 11px; border-radius:999px;
  font-size:11.5px; font-weight:700; letter-spacing:.05em; text-transform:uppercase; color:var(--violet);
  background:rgba(124,58,237,.1); border:1px solid rgba(124,58,237,.18);
}
.rso-hero > button, .rso-hero > a{position:relative}

/* banner */
.rso-banner{
  display:flex; align-items:center; justify-content:space-between; gap:12px; padding:12px 16px; border-radius:14px;
  background:#fff1f3; border:1px solid #fecdd3; color:#be123c; font-size:14px; font-weight:500;
}
.rso-banner button{
  display:grid; place-items:center; width:26px; height:26px; border-radius:8px; border:0; cursor:pointer;
  background:transparent; color:inherit; transition:background .2s;
}
.rso-banner button:hover{background:rgba(244,63,94,.12)}

/* cards */
.rso-card{
  background:var(--surface); border:1px solid var(--line); border-radius:20px;
  box-shadow:0 10px 30px -22px rgba(79,60,170,.45);
  transition:transform .25s ease, box-shadow .25s ease, border-color .25s ease;
}
.rso-grid{display:grid; grid-template-columns:repeat(auto-fill,minmax(210px,1fr)); gap:16px}
.rso-stat{position:relative; overflow:hidden; padding:20px; --c:var(--violet)}
.rso-stat::after{
  content:""; position:absolute; right:-34px; top:-34px; width:120px; height:120px; border-radius:50%;
  background:radial-gradient(circle,color-mix(in srgb,var(--c) 18%,transparent),transparent 70%);
  pointer-events:none; transition:transform .4s ease;
}
.rso-stat:hover{transform:translateY(-4px); border-color:color-mix(in srgb,var(--c) 40%,transparent); box-shadow:0 20px 38px -24px color-mix(in srgb,var(--c) 70%,transparent)}
.rso-stat:hover::after{transform:scale(1.25)}
.tone-violet{--c:#7c3aed} .tone-sky{--c:#0ea5e9} .tone-pink{--c:#ec4899} .tone-rose{--c:#f43f5e}
.tone-amber{--c:#f59e0b} .tone-green{--c:#10b981} .tone-indigo{--c:#6366f1}
.rso-stat-icon{
  display:grid; place-items:center; width:42px; height:42px; border-radius:14px; color:var(--c);
  background:color-mix(in srgb,var(--c) 12%,white); border:1px solid color-mix(in srgb,var(--c) 22%,transparent);
}
.rso-num{margin-top:16px; font-size:34px; font-weight:700; letter-spacing:-.03em; line-height:1; font-variant-numeric:tabular-nums}
.rso-label{margin-top:8px; font-size:14px; font-weight:600}
.rso-hint{margin-top:3px; font-size:12.5px; color:var(--muted)}
.rso-stat.flag .rso-num{color:#be123c}

/* insights */
.rso-insights{display:grid; grid-template-columns:repeat(auto-fit,minmax(290px,1fr)); gap:16px}
.rso-panel{padding:22px; display:flex; flex-direction:column; gap:14px}
.rso-panel:hover{transform:translateY(-3px); box-shadow:0 20px 38px -26px rgba(124,58,237,.5)}
.rso-panel h3{font-size:16px; font-weight:700; letter-spacing:-.01em}
.rso-sub{font-size:13px; color:var(--muted); line-height:1.5; margin-top:4px}
.rso-ringpanel{flex-direction:row; align-items:center; justify-content:space-between; gap:14px}
.rso-ringpanel > div:first-child{display:flex; flex-direction:column; gap:6px; min-width:0}
.rso-ring{width:104px; height:104px; flex:none}
.rso-ring-bg{fill:none; stroke:rgba(99,82,200,.1); stroke-width:9}
.rso-ring-fg{fill:none; stroke-width:9; stroke-linecap:round; transition:stroke-dashoffset 1.2s cubic-bezier(.22,1,.36,1)}
.rso-ring-text{font-size:19px; font-weight:700; fill:var(--ink); font-family:inherit}
.rso-chip{
  align-self:flex-start; margin-top:6px; padding:6px 11px; border-radius:999px; font-size:12px; font-weight:600;
  color:var(--violet); background:rgba(124,58,237,.08); border:1px solid rgba(124,58,237,.16);
}

/* split bar */
.rso-split{display:flex; height:14px; border-radius:999px; overflow:hidden; background:linear-gradient(90deg,#f9a8d4,var(--pink)); margin-top:6px}
.rso-split-a{height:100%; background:linear-gradient(90deg,var(--violet),#8b5cf6); border-radius:999px; transition:width 1.2s cubic-bezier(.22,1,.36,1)}
.rso-split-b{flex:1}
.rso-split-legend{display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:6px}
.rso-split-legend > div{display:flex; flex-direction:column; gap:2px; font-size:13px; position:relative; padding-left:16px}
.rso-split-legend b{font-weight:600}
.rso-split-legend span{color:var(--muted); font-size:12.5px; font-variant-numeric:tabular-nums}
.rso-dot{position:absolute; left:0; top:5px; width:9px; height:9px; border-radius:50%}
.rso-dot.a{background:var(--violet)} .rso-dot.b{background:var(--pink)}

/* empty + skeleton */
.rso-empty{display:flex; flex-direction:column; align-items:center; gap:10px; text-align:center; padding:46px 24px}
.rso-empty h3{font-size:18px; font-weight:700}
.rso-empty p{color:var(--muted); font-size:14px; max-width:380px; margin-bottom:6px}
.rso-empty-icon{display:grid; place-items:center; width:58px; height:58px; border-radius:18px; color:var(--rose); background:#fff1f3; border:1px solid #fecdd3}
.rso-skel-card{padding:20px}
.rso-skel{
  border-radius:10px; background:linear-gradient(90deg,#efeafc 25%,#f8f5ff 50%,#efeafc 75%); background-size:200% 100%;
  animation:rso-shimmer 1.4s infinite linear;
}
@keyframes rso-shimmer{from{background-position:200% 0}to{background-position:-200% 0}}

@media (max-width:560px){
  .rso-hero{padding:20px}
  .rso-grid{grid-template-columns:repeat(2,1fr); gap:12px}
  .rso-stat{padding:16px}
  .rso-num{font-size:28px}
  .rso-ringpanel{flex-direction:column; align-items:flex-start}
}
@media (prefers-reduced-motion:reduce){
  .rso *,.rso *::before,.rso *::after{animation:none !important; transition:none !important}
}
`;
