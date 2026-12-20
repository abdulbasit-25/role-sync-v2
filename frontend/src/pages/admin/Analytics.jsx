import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, stagger } from "animejs";
import {
  Activity,
  Briefcase,
  Check,
  CircleAlert,
  FileText,
  RefreshCw,
  TrendingUp,
  Trophy,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { Button } from "../../components/Buttons.jsx";
import { api } from "../../api.js";

/* ============================================================
   Internal CSS, scoped with "ana-". No external stylesheet needed.
   ============================================================ */
const css = `
.ana-page {
  --violet: #6d3dff;
  --pink: #e8337f;
  --amber: #f59e0b;
  --cyan: #0ea5e9;
  --green: #10b981;
  --red: #e11d48;
  --ink: #1b1236;
  --muted: #6b6590;
  --line: rgba(60, 30, 140, 0.12);
  --soft: rgba(109, 61, 255, 0.07);
  --grad: linear-gradient(100deg, #6d3dff 0%, #e8337f 55%, #f59e0b 100%);

  display: flex;
  flex-direction: column;
  gap: 20px;
  color: var(--ink);
  font-family: inherit;
}
.ana-page *, .ana-page *::before, .ana-page *::after { box-sizing: border-box; }
.ana-page h2, .ana-page h3, .ana-page p { margin: 0; }
.ana-muted { color: var(--muted); font-size: 0.92rem; line-height: 1.5; }
.ana-spin { animation: ana-rot 0.8s linear infinite; }
@keyframes ana-rot { to { transform: rotate(360deg); } }

/* ---------- hero ---------- */
.ana-hero {
  position: relative; overflow: hidden;
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px;
  padding: 26px 28px;
  border-radius: 24px;
  border: 1px solid var(--line);
  background:
    linear-gradient(120deg, rgba(109,61,255,0.12), rgba(232,51,127,0.07) 55%, rgba(245,158,11,0.08)),
    #fff;
  box-shadow: 0 18px 40px -26px rgba(60, 30, 140, 0.4);
}
.ana-hero::after {
  content: ""; position: absolute; right: -60px; top: -80px;
  width: 260px; height: 260px; border-radius: 50%;
  background: radial-gradient(circle, rgba(14,165,233,0.18), transparent 70%);
  pointer-events: none;
}
.ana-hero-main { position: relative; z-index: 1; display: flex; align-items: center; gap: 18px; min-width: 0; }
.ana-logo {
  flex: none; display: grid; place-items: center;
  width: 56px; height: 56px; border-radius: 18px; color: #fff;
  background: var(--grad);
  box-shadow: 0 14px 28px -10px rgba(109, 61, 255, 0.7);
}
.ana-hero h2 { font-size: clamp(1.5rem, 3vw, 2rem); letter-spacing: -0.03em; line-height: 1.1; }
.ana-hero .ana-muted { margin-top: 6px; }
.ana-stamp { display: inline-flex; align-items: center; gap: 7px; margin-top: 10px; padding: 4px 12px; border-radius: 999px; background: rgba(255,255,255,0.8); border: 1px solid var(--line); font-size: 0.8rem; font-weight: 600; color: var(--muted); }
.ana-stamp i { width: 8px; height: 8px; border-radius: 50%; background: var(--green); box-shadow: 0 0 0 3px rgba(16,185,129,0.2); }
.ana-hero-act { position: relative; z-index: 1; }

/* ---------- banner ---------- */
.ana-banner {
  display: flex; align-items: center; gap: 12px;
  padding: 12px 14px 12px 16px; border-radius: 14px; font-size: 0.93rem;
  background: rgba(225,29,72,0.08); border: 1px solid rgba(225,29,72,0.25); color: #be123c;
  animation: ana-drop 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.ana-banner span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.ana-x { display: grid; place-items: center; width: 28px; height: 28px; border: 0; border-radius: 8px; background: transparent; color: inherit; cursor: pointer; opacity: 0.7; }
.ana-x:hover { opacity: 1; background: rgba(0,0,0,0.06); }
@keyframes ana-drop { from { opacity: 0; transform: translateY(-8px); } }

/* ---------- stats ---------- */
.ana-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; }
.ana-stat {
  position: relative; overflow: hidden;
  padding: 20px; border-radius: 22px;
  background: #fff; border: 1px solid var(--line);
  box-shadow: 0 14px 34px -26px rgba(60, 30, 140, 0.45);
  transition: translate 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.3s;
}
.ana-stat:hover { translate: 0 -4px; box-shadow: 0 22px 40px -24px rgba(109, 61, 255, 0.5); }
.ana-stat::after {
  content: ""; position: absolute; right: -30px; bottom: -30px;
  width: 110px; height: 110px; border-radius: 50%;
  background: var(--tint); filter: blur(6px);
}
.ana-ic { display: grid; place-items: center; width: 42px; height: 42px; border-radius: 13px; margin-bottom: 16px; }
.ana-stat .num { position: relative; z-index: 1; font-size: 2rem; font-weight: 700; letter-spacing: -0.03em; line-height: 1.1; }
.ana-stat .lbl { position: relative; z-index: 1; margin-top: 6px; color: var(--muted); font-size: 0.87rem; }
.ana-delta { position: relative; z-index: 1; display: inline-flex; align-items: center; gap: 4px; margin-top: 10px; padding: 3px 10px; border-radius: 999px; font-size: 0.74rem; font-weight: 600; }
.ana-delta.up { background: rgba(16,185,129,0.13); color: #047857; }
.ana-delta.down { background: rgba(225,29,72,0.1); color: #be123c; }

/* ---------- panels ---------- */
.ana-panel {
  background: #fff; border: 1px solid var(--line);
  border-radius: 22px; padding: 24px;
  box-shadow: 0 14px 34px -26px rgba(60, 30, 140, 0.45);
}
.ana-panel-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; flex-wrap: wrap; margin-bottom: 18px; }
.ana-panel h3 { font-size: 1.1rem; letter-spacing: -0.02em; }
.ana-panel-head .ana-muted { margin-top: 3px; }
.ana-two { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }

/* ---------- chart ---------- */
.ana-toggles { display: flex; gap: 8px; flex-wrap: wrap; }
.ana-toggle {
  display: inline-flex; align-items: center; gap: 8px;
  height: 36px; padding: 0 14px; border-radius: 999px;
  border: 1.5px solid var(--line); background: #fff; color: var(--muted);
  font-family: inherit; font-weight: 600; font-size: 0.86rem; cursor: pointer;
  transition: all 0.25s;
}
.ana-toggle i { width: 10px; height: 10px; border-radius: 50%; background: var(--c); }
.ana-toggle:hover { border-color: var(--c); color: var(--ink); }
.ana-toggle[aria-pressed="true"] { color: var(--ink); border-color: var(--c); background: color-mix(in srgb, var(--c) 9%, #fff); }
.ana-toggle[aria-pressed="false"] i { background: transparent; border: 2px solid var(--c); }
.ana-toggle:focus-visible { outline: 3px solid rgba(109,61,255,0.4); outline-offset: 2px; }
.ana-chart-wrap { position: relative; }
.ana-chart { display: block; width: 100%; height: auto; touch-action: pan-y; cursor: crosshair; }
.ana-grid { stroke: rgba(60,30,140,0.1); stroke-dasharray: 4 5; }
.ana-axis { fill: var(--muted); font-size: 11px; font-family: inherit; }
.ana-line { fill: none; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.ana-cross { stroke: rgba(109,61,255,0.4); stroke-width: 1.5; }
.ana-tip {
  position: absolute; z-index: 5; top: 6px;
  min-width: 150px; padding: 10px 12px;
  border-radius: 14px; background: rgba(20,9,46,0.94); color: #fff;
  font-size: 0.82rem; pointer-events: none;
  box-shadow: 0 18px 34px -14px rgba(20,9,46,0.6);
  transform: translateX(-50%);
}
.ana-tip b { display: block; margin-bottom: 6px; font-size: 0.8rem; color: #cfc6ff; }
.ana-tip div { display: flex; align-items: center; justify-content: space-between; gap: 14px; margin-top: 3px; }
.ana-tip span { display: inline-flex; align-items: center; gap: 7px; }
.ana-tip span::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
.ana-sumrow { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin-top: 18px; }
.ana-sum { padding: 12px 14px; border-radius: 14px; background: var(--soft); }
.ana-sum small { display: block; color: var(--muted); font-size: 0.72rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; }
.ana-sum b { display: block; margin-top: 3px; font-size: 1.2rem; letter-spacing: -0.02em; }

/* ---------- distribution ---------- */
.ana-dist { display: grid; grid-template-columns: auto 1fr; gap: 24px; align-items: center; }
.ana-donut { position: relative; width: 148px; height: 148px; }
.ana-donut svg { display: block; width: 100%; height: 100%; }
.ana-donut-in { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; font-size: 1.7rem; font-weight: 700; letter-spacing: -0.03em; line-height: 1.1; }
.ana-donut-in small { color: var(--muted); font-size: 0.72rem; font-weight: 600; letter-spacing: 0.06em; }
.ana-legend { display: grid; gap: 4px; }
.ana-leg { display: flex; align-items: center; gap: 10px; padding: 7px 8px; border-radius: 10px; font-size: 0.9rem; text-transform: capitalize; transition: background 0.2s; cursor: default; }
.ana-leg:hover, .ana-leg.on { background: var(--soft); }
.ana-leg i { flex: none; width: 10px; height: 10px; border-radius: 3px; background: var(--c); }
.ana-leg span { flex: 1; }
.ana-leg b { font-variant-numeric: tabular-nums; }
.ana-leg small { min-width: 42px; text-align: right; color: var(--muted); font-size: 0.8rem; }

/* ---------- top jobs ---------- */
.ana-top { display: grid; gap: 6px; }
.ana-job { display: grid; grid-template-columns: 38px 1fr auto; gap: 4px 14px; align-items: center; padding: 12px 10px; border-radius: 16px; transition: background 0.2s; }
.ana-job:hover { background: var(--soft); }
.ana-rank { grid-row: span 2; display: grid; place-items: center; width: 38px; height: 38px; border-radius: 12px; background: var(--soft); color: var(--violet); font-weight: 700; }
.ana-job:nth-child(1) .ana-rank { background: linear-gradient(135deg, #fbbf24, #f59e0b); color: #fff; box-shadow: 0 10px 20px -10px rgba(245,158,11,0.9); }
.ana-job:nth-child(2) .ana-rank { background: linear-gradient(135deg, #cbd5e1, #94a3b8); color: #fff; }
.ana-job:nth-child(3) .ana-rank { background: linear-gradient(135deg, #fdba74, #ea8a3a); color: #fff; }
.ana-job-t strong { display: block; font-size: 0.97rem; }
.ana-job-t span { color: var(--muted); font-size: 0.85rem; }
.ana-job-n { font-size: 1.3rem; font-weight: 700; letter-spacing: -0.02em; }
.ana-job-n small { display: block; text-align: right; color: var(--muted); font-size: 0.7rem; font-weight: 600; letter-spacing: 0.06em; }
.ana-track { grid-column: 2 / -1; height: 9px; border-radius: 99px; background: #eee9ff; overflow: hidden; }
.ana-track span { display: block; height: 100%; border-radius: 99px; background: var(--grad); transition: width 1.1s cubic-bezier(0.2, 0.8, 0.2, 1); }

/* ---------- people split ---------- */
.ana-people { display: grid; grid-template-columns: auto 1fr; gap: 18px; align-items: center; }
.ana-people-bar { display: flex; height: 12px; border-radius: 99px; overflow: hidden; background: #eee9ff; }
.ana-people-bar i { display: block; height: 100%; transition: width 1s cubic-bezier(0.2, 0.8, 0.2, 1); }
.ana-people-leg { display: flex; flex-wrap: wrap; gap: 6px 20px; margin-top: 10px; font-size: 0.88rem; color: var(--muted); }
.ana-people-leg b { color: var(--ink); }
.ana-people-leg span::before { content: ""; display: inline-block; width: 9px; height: 9px; margin-right: 7px; border-radius: 3px; background: var(--c); }

/* ---------- empty / skeleton ---------- */
.ana-empty { display: grid; justify-items: center; gap: 10px; padding: 30px 16px; text-align: center; border: 1.5px dashed rgba(109,61,255,0.28); border-radius: 18px; background: var(--soft); }
.ana-empty .ana-ic { margin: 0; background: #fff; color: var(--violet); }
.ana-skel { position: relative; overflow: hidden; border-radius: 22px; background: #ebe6fb; min-height: 130px; }
.ana-skel::after { content: ""; position: absolute; inset: 0; background: linear-gradient(100deg, transparent 20%, rgba(255,255,255,0.7) 50%, transparent 80%); transform: translateX(-100%); animation: ana-shim 1.4s infinite; }
@keyframes ana-shim { to { transform: translateX(100%); } }

@media (max-width: 900px) { .ana-two { grid-template-columns: 1fr; } }
@media (max-width: 560px) {
  .ana-hero { padding: 20px; }
  .ana-panel { padding: 18px; }
  .ana-dist, .ana-people { grid-template-columns: 1fr; justify-items: center; }
  .ana-legend { width: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  .ana-spin, .ana-skel::after { animation: none; }
  .ana-banner { animation: none; }
  .ana-track span, .ana-people-bar i { transition: none; }
}
`;

/* ---------- helpers ---------- */
const noMotion = () =>
  typeof matchMedia !== "undefined" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

const STATUS_COLORS = {
  applied: "#6d3dff",
  pending: "#6d3dff",
  reviewing: "#0ea5e9",
  reviewed: "#0ea5e9",
  shortlisted: "#f59e0b",
  interview: "#e8337f",
  interviewing: "#e8337f",
  offered: "#14b8a6",
  hired: "#10b981",
  accepted: "#10b981",
  open: "#10b981",
  active: "#10b981",
  rejected: "#e11d48",
  closed: "#94a3b8",
  draft: "#f59e0b",
};
const FALLBACK = [
  "#6d3dff",
  "#e8337f",
  "#f59e0b",
  "#0ea5e9",
  "#10b981",
  "#8b5cf6",
];
const statusColor = (status, i) =>
  STATUS_COLORS[String(status).toLowerCase()] || FALLBACK[i % FALLBACK.length];
const label = (s) => String(s).replace(/_/g, " ");
const fmtDay = (iso) => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? iso.slice(5)
    : d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
};
const sumOf = (arr, key) => arr.reduce((t, d) => t + (d[key] || 0), 0);

function CountUp({ to, decimals = 0 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const num = Number(to);
    if (!Number.isFinite(num)) {
      el.textContent = "—";
      return undefined;
    }
    const fmt = (v) =>
      v.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
    if (noMotion()) {
      el.textContent = fmt(num);
      return undefined;
    }
    const o = { v: 0 };
    const a = animate(o, {
      v: num,
      duration: 1100,
      ease: "outExpo",
      onUpdate: () => {
        el.textContent = fmt(o.v);
      },
      onComplete: () => {
        el.textContent = fmt(num);
      },
    });
    return () => a.pause();
  }, [to, decimals]);
  return <span ref={ref}>0</span>;
}

function Stat({
  icon: Icon,
  color,
  tint,
  label: text,
  value,
  decimals,
  delta,
}) {
  return (
    <div className="ana-stat ana-anim" style={{ "--tint": tint }}>
      <div className="ana-ic" style={{ background: tint, color }}>
        <Icon size={20} />
      </div>
      <div className="num">
        <CountUp to={value} decimals={decimals} />
      </div>
      <div className="lbl">{text}</div>
      {delta && (
        <span className={`ana-delta ${delta.up ? "up" : "down"}`}>
          {delta.up ? "▲" : "▼"} {delta.text}
        </span>
      )}
    </div>
  );
}

/* ---------- smooth area/line chart with hover ---------- */
const SERIES = [
  { key: "applications", name: "Applications", color: "#6d3dff" },
  { key: "jobs", name: "Jobs posted", color: "#e8337f" },
];

function niceStep(raw) {
  if (raw <= 1) return 1;
  const p = 10 ** Math.floor(Math.log10(raw));
  const f = raw / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
}

function smoothPath(pts, floor) {
  if (!pts.length) return "";
  if (pts.length === 1) return `M${pts[0].x},${pts[0].y}`;
  const clamp = (y) => Math.min(y, floor);
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const t = 0.18;
    d += ` C${p1.x + (p2.x - p0.x) * t},${clamp(p1.y + (p2.y - p0.y) * t)} ${p2.x - (p3.x - p1.x) * t},${clamp(p2.y - (p3.y - p1.y) * t)} ${p2.x},${p2.y}`;
  }
  return d;
}

function ActivityChart({ data }) {
  const [on, setOn] = useState({ applications: true, jobs: true });
  const [hover, setHover] = useState(null);
  const svgRef = useRef(null);
  const width = 760;
  const height = 280;
  const left = 44;
  const right = 18;
  const top = 18;
  const bottom = 34;
  const pw = width - left - right;
  const ph = height - top - bottom;

  const visible = SERIES.filter((s) => on[s.key]);
  const rawMax = Math.max(
    1,
    ...data.flatMap((d) => visible.map((s) => d[s.key] || 0)),
  );
  const step = niceStep(rawMax / 4);
  const maximum = step * 4;
  const px = (i) =>
    left + (data.length > 1 ? (i / (data.length - 1)) * pw : pw / 2);
  const py = (v) => top + ph - (v / maximum) * ph;
  const floor = top + ph;

  const paths = SERIES.map((s) => {
    const pts = data.map((d, i) => ({ x: px(i), y: py(d[s.key] || 0) }));
    const line = smoothPath(pts, floor);
    const area = pts.length
      ? `${line} L${pts[pts.length - 1].x},${floor} L${pts[0].x},${floor} Z`
      : "";
    return { ...s, line, area };
  });

  /* lines draw themselves whenever data or visibility changes */
  useEffect(() => {
    if (noMotion() || !svgRef.current) return undefined;
    const els = svgRef.current.querySelectorAll(".ana-line");
    const fills = svgRef.current.querySelectorAll(".ana-area");
    const a = animate(els, {
      strokeDashoffset: [1, 0],
      duration: 1400,
      delay: stagger(150),
      ease: "outExpo",
    });
    const b = animate(fills, {
      opacity: [0, 1],
      duration: 900,
      delay: 500,
      ease: "outQuad",
    });
    return () => {
      a.pause();
      b.pause();
    };
  }, [data, on.applications, on.jobs]);

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width || data.length < 1) return;
    const x = ((e.clientX - r.left) / r.width) * width;
    const i = Math.round(((x - left) / pw) * (data.length - 1));
    setHover(Math.min(Math.max(i, 0), data.length - 1));
  };

  const ticks = [0, 1, 2, 3, 4].map((n) => n * step);
  const labels = data
    .map((d, i) => ({ d, i }))
    .filter(({ i }) => i % 7 === 0 || i === data.length - 1);
  const hd = hover != null ? data[hover] : null;

  const totalA = sumOf(data, "applications");
  const totalJ = sumOf(data, "jobs");
  const peak = data.reduce(
    (best, d) => (d.applications > (best?.applications ?? -1) ? d : best),
    null,
  );
  const avgA = data.length ? totalA / data.length : 0;

  return (
    <>
      <div className="ana-panel-head" style={{ marginBottom: 12 }}>
        <div className="ana-toggles" role="group" aria-label="Chart series">
          {SERIES.map((s) => (
            <button
              key={s.key}
              type="button"
              className="ana-toggle"
              style={{ "--c": s.color }}
              aria-pressed={on[s.key]}
              onClick={() => setOn((o) => ({ ...o, [s.key]: !o[s.key] }))}
            >
              <i /> {s.name}
            </button>
          ))}
        </div>
      </div>

      <div className="ana-chart-wrap">
        <svg
          ref={svgRef}
          className="ana-chart"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Applications and jobs posted each day over the last 30 days"
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
        >
          <defs>
            {SERIES.map((s) => (
              <linearGradient
                key={s.key}
                id={`ana-g-${s.key}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0" stopColor={s.color} stopOpacity="0.28" />
                <stop offset="1" stopColor={s.color} stopOpacity="0" />
              </linearGradient>
            ))}
          </defs>

          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={left}
                x2={width - right}
                y1={py(t)}
                y2={py(t)}
                className="ana-grid"
              />
              <text
                x={left - 10}
                y={py(t) + 4}
                textAnchor="end"
                className="ana-axis"
              >
                {t}
              </text>
            </g>
          ))}

          {paths
            .filter((p) => on[p.key])
            .map((p) => (
              <g key={p.key}>
                <path
                  d={p.area}
                  fill={`url(#ana-g-${p.key})`}
                  className="ana-area"
                />
                <path
                  d={p.line}
                  className="ana-line"
                  stroke={p.color}
                  pathLength="1"
                  strokeDasharray="1"
                  strokeDashoffset="0"
                />
              </g>
            ))}

          {labels.map(({ d, i }) => (
            <text
              key={d.date}
              x={px(i)}
              y={height - 8}
              textAnchor="middle"
              className="ana-axis"
            >
              {fmtDay(d.date)}
            </text>
          ))}

          {hd && (
            <g>
              <line
                x1={px(hover)}
                x2={px(hover)}
                y1={top}
                y2={floor}
                className="ana-cross"
              />
              {visible.map((s) => (
                <circle
                  key={s.key}
                  cx={px(hover)}
                  cy={py(hd[s.key] || 0)}
                  r="5.5"
                  fill="#fff"
                  stroke={s.color}
                  strokeWidth="3"
                />
              ))}
            </g>
          )}
        </svg>

        {hd && (
          <div
            className="ana-tip"
            style={{
              left: `${Math.min(Math.max((px(hover) / width) * 100, 12), 88)}%`,
            }}
          >
            <b>{fmtDay(hd.date)}</b>
            {visible.map((s) => (
              <div key={s.key} style={{ "--c": s.color }}>
                <span>{s.name}</span>
                <strong>{hd[s.key] || 0}</strong>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="ana-sumrow">
        <div className="ana-sum">
          <small>Applications</small>
          <b>{totalA.toLocaleString()}</b>
        </div>
        <div className="ana-sum">
          <small>Jobs posted</small>
          <b>{totalJ.toLocaleString()}</b>
        </div>
        <div className="ana-sum">
          <small>Daily average</small>
          <b>{avgA.toLocaleString(undefined, { maximumFractionDigits: 1 })}</b>
        </div>
        <div className="ana-sum">
          <small>Busiest day</small>
          <b>{peak && peak.applications > 0 ? fmtDay(peak.date) : "—"}</b>
        </div>
      </div>
    </>
  );
}

/* ---------- donut + legend ---------- */
function Distribution({ title, subtitle, items, emptyMessage }) {
  const [active, setActive] = useState(null);
  const total = items.reduce((t, i) => t + i.count, 0);
  const size = 148;
  const stroke = 20;
  const r = (size - stroke) / 2;
  const C = 2 * Math.PI * r;
  const ref = useRef(null);

  let offset = 0;
  const segs = items.map((item, i) => {
    const frac = total ? item.count / total : 0;
    const seg = {
      ...item,
      color: statusColor(item.status, i),
      len: frac * C,
      off: offset,
      frac,
    };
    offset += frac * C;
    return seg;
  });

  useEffect(() => {
    if (noMotion() || !ref.current) return undefined;
    const a = animate(ref.current.querySelectorAll(".ana-seg"), {
      opacity: [0, 1],
      duration: 700,
      delay: stagger(110),
      ease: "outQuad",
    });
    return () => a.pause();
  }, [total, items.length]);

  return (
    <section className="ana-panel ana-anim">
      <div className="ana-panel-head" style={{ marginBottom: 16 }}>
        <div>
          <h3>{title}</h3>
          {subtitle && <p className="ana-muted">{subtitle}</p>}
        </div>
      </div>
      {total === 0 ? (
        <div className="ana-empty">
          <span className="ana-ic">
            <Activity size={20} />
          </span>
          <p className="ana-muted">{emptyMessage}</p>
        </div>
      ) : (
        <div className="ana-dist">
          <div className="ana-donut" ref={ref}>
            <svg
              viewBox={`0 0 ${size} ${size}`}
              role="img"
              aria-label={`${title}: ${total} total`}
            >
              <circle
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke="#eee9ff"
                strokeWidth={stroke}
              />
              {segs.map(
                (s, i) =>
                  s.count > 0 && (
                    <circle
                      key={s.status}
                      className="ana-seg"
                      cx={size / 2}
                      cy={size / 2}
                      r={r}
                      fill="none"
                      stroke={s.color}
                      strokeWidth={active === i ? stroke + 5 : stroke}
                      strokeDasharray={`${Math.max(s.len - 2, 0)} ${C}`}
                      strokeDashoffset={-s.off}
                      transform={`rotate(-90 ${size / 2} ${size / 2})`}
                      style={{
                        transition: "stroke-width 0.2s, opacity 0.2s",
                        opacity: active == null || active === i ? 1 : 0.35,
                      }}
                    />
                  ),
              )}
            </svg>
            <div className="ana-donut-in">
              <span>{total.toLocaleString()}</span>
              <small>TOTAL</small>
            </div>
          </div>
          <div className="ana-legend">
            {segs.map((s, i) => (
              <div
                key={s.status}
                className={`ana-leg${active === i ? " on" : ""}`}
                style={{ "--c": s.color }}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
              >
                <i />
                <span>{label(s.status)}</span>
                <b>{s.count.toLocaleString()}</b>
                <small>{Math.round(s.frac * 100)}%</small>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

/* ============================================================ */
export default function Analytics() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [updated, setUpdated] = useState(null);
  const [barsOn, setBarsOn] = useState(false);
  const rootRef = useRef(null);

  const load = async () => {
    setErr("");
    setLoading(true);
    setBarsOn(false);
    try {
      setData(await api("/admin/analytics"));
      setUpdated(new Date());
      setTimeout(() => setBarsOn(true), 80);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  /* cards rise in once data arrives */
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !data || noMotion()) return undefined;
    const els = root.querySelectorAll(".ana-anim");
    if (!els.length) return undefined;
    const a = animate(els, {
      opacity: [0, 1],
      y: [18, 0],
      delay: stagger(70),
      duration: 650,
      ease: "outExpo",
    });
    return () => a.pause();
  }, [!!data]);

  const summary = data?.summary;
  const daily = data?.daily_activity || [];

  const delta = (key) => {
    if (daily.length < 14) return null;
    const cur = sumOf(daily.slice(-7), key);
    const prev = sumOf(daily.slice(-14, -7), key);
    if (!prev) return cur ? { text: "new this week", up: true } : null;
    const p = Math.round(((cur - prev) / prev) * 100);
    return { text: `${p >= 0 ? "+" : ""}${p}% vs prior 7 days`, up: p >= 0 };
  };

  const topMax = data?.top_jobs?.[0]?.applications || 1;
  const seekers = summary?.job_seekers || 0;
  const recruiters = summary?.recruiters || 0;
  const peopleTotal = seekers + recruiters;

  return (
    <div className="ana-page" ref={rootRef}>
      <style>{css}</style>

      <header className="ana-hero">
        <div className="ana-hero-main">
          <span className="ana-logo">
            <TrendingUp size={26} />
          </span>
          <div>
            <h2>Platform analytics</h2>
            <p className="ana-muted">
              Applications, jobs, and platform activity
            </p>
            {updated && (
              <span className="ana-stamp">
                <i /> Updated {updated.toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>
        <div className="ana-hero-act">
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={load}
            loading={loading}
            icon={<RefreshCw size={15} />}
          >
            Refresh
          </Button>
        </div>
      </header>

      {err && (
        <div className="ana-banner" role="alert">
          <CircleAlert size={18} style={{ flex: "none" }} />
          <span>{err}</span>
          <button
            type="button"
            className="ana-x"
            aria-label="Dismiss"
            onClick={() => setErr("")}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {loading && !data && (
        <>
          <div className="ana-stats">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div className="ana-skel" key={i} />
            ))}
          </div>
          <div className="ana-skel" style={{ minHeight: 360 }} />
          <div className="ana-two">
            <div className="ana-skel" style={{ minHeight: 240 }} />
            <div className="ana-skel" style={{ minHeight: 240 }} />
          </div>
        </>
      )}

      {!data && !loading && (
        <div className="ana-empty">
          <span className="ana-ic">
            <CircleAlert size={22} />
          </span>
          <b>Analytics could not be loaded</b>
          <p className="ana-muted">
            Check that the API is running, then try again.
          </p>
          <Button
            size="sm"
            type="button"
            onClick={load}
            icon={<RefreshCw size={15} />}
          >
            Try again
          </Button>
        </div>
      )}

      {summary && (
        <>
          <div className="ana-stats">
            <Stat
              icon={FileText}
              color="#6d3dff"
              tint="rgba(109,61,255,0.13)"
              label="Applications"
              value={summary.applications}
              delta={delta("applications")}
            />
            <Stat
              icon={Briefcase}
              color="#e8337f"
              tint="rgba(232,51,127,0.13)"
              label="Jobs"
              value={summary.jobs}
              delta={delta("jobs")}
            />
            <Stat
              icon={Check}
              color="#10b981"
              tint="rgba(16,185,129,0.14)"
              label="Open jobs"
              value={summary.open_jobs}
            />
            <Stat
              icon={UserCheck}
              color="#0ea5e9"
              tint="rgba(14,165,233,0.14)"
              label="Unique applicants"
              value={summary.unique_applicants}
            />
            <Stat
              icon={Users}
              color="#f59e0b"
              tint="rgba(245,158,11,0.16)"
              label="Users"
              value={summary.users}
            />
            <Stat
              icon={TrendingUp}
              color="#8b5cf6"
              tint="rgba(139,92,246,0.14)"
              label="Applications per job"
              value={summary.average_applications_per_job}
              decimals={1}
            />
          </div>

          <section className="ana-panel ana-anim">
            <div className="ana-panel-head">
              <div>
                <h3>Activity over the last 30 days</h3>
                <p className="ana-muted">
                  Daily applications and jobs posted. Hover the chart for exact
                  numbers, or toggle a series.
                </p>
              </div>
            </div>
            {daily.length ? (
              <ActivityChart data={daily} />
            ) : (
              <div className="ana-empty">
                <span className="ana-ic">
                  <Activity size={20} />
                </span>
                <p className="ana-muted">No activity recorded yet.</p>
              </div>
            )}
          </section>

          <div className="ana-two">
            <Distribution
              title="Applications by status"
              subtitle="Where candidates are in the pipeline"
              items={data.applications_by_status || []}
              emptyMessage="No applications have been submitted yet."
            />
            <Distribution
              title="Jobs by status"
              subtitle="Open versus closed postings"
              items={data.jobs_by_status || []}
              emptyMessage="No jobs have been posted yet."
            />
          </div>

          <section className="ana-panel ana-anim">
            <div className="ana-panel-head">
              <div>
                <h3>Jobs with the most applications</h3>
                <p className="ana-muted">
                  Top postings ranked by applicant volume
                </p>
              </div>
              <span
                className="ana-ic"
                style={{
                  margin: 0,
                  background: "rgba(245,158,11,0.15)",
                  color: "#f59e0b",
                }}
              >
                <Trophy size={20} />
              </span>
            </div>
            {!data.top_jobs?.length ? (
              <div className="ana-empty">
                <span className="ana-ic">
                  <Briefcase size={20} />
                </span>
                <p className="ana-muted">No job applications to rank yet.</p>
              </div>
            ) : (
              <div className="ana-top">
                {data.top_jobs.map((job, i) => (
                  <div className="ana-job" key={job.id}>
                    <span className="ana-rank">{i + 1}</span>
                    <div className="ana-job-t">
                      <strong>{job.title}</strong>
                      <span>{job.company}</span>
                    </div>
                    <div className="ana-job-n">
                      {job.applications.toLocaleString()}
                      <small>APPLICATIONS</small>
                    </div>
                    <div className="ana-track">
                      <span
                        style={{
                          width: barsOn
                            ? `${(job.applications / topMax) * 100}%`
                            : "0%",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="ana-panel ana-anim">
            <div className="ana-panel-head" style={{ marginBottom: 14 }}>
              <div>
                <h3>Community</h3>
                <p className="ana-muted">Who is using the platform</p>
              </div>
            </div>
            {peopleTotal > 0 ? (
              <div>
                <div className="ana-people-bar" aria-hidden="true">
                  <i
                    style={{
                      width: barsOn
                        ? `${(seekers / peopleTotal) * 100}%`
                        : "0%",
                      background: "#6d3dff",
                    }}
                  />
                  <i
                    style={{
                      width: barsOn
                        ? `${(recruiters / peopleTotal) * 100}%`
                        : "0%",
                      background: "#f59e0b",
                    }}
                  />
                </div>
                <div className="ana-people-leg">
                  <span style={{ "--c": "#6d3dff" }}>
                    <b>{seekers.toLocaleString()}</b> job seekers
                  </span>
                  <span style={{ "--c": "#f59e0b" }}>
                    <b>{recruiters.toLocaleString()}</b> recruiters
                  </span>
                </div>
              </div>
            ) : (
              <p className="ana-muted">No job seekers or recruiters yet.</p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
