import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { animate, stagger, utils } from "animejs";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock,
  Cpu,
  Database,
  Eraser,
  FlaskConical,
  HardDrive,
  LayoutDashboard,
  Layers,
  Play,
  RefreshCw,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { api } from "../../api.js";
import { Button } from "../../components/Buttons.jsx";

/* ============================================================
   Internal CSS, scoped with "ml-". Nothing outside this file is
   needed except the Button component.
   ============================================================ */
const css = `
.ml-page {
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
.ml-page *, .ml-page *::before, .ml-page *::after { box-sizing: border-box; }
.ml-page h2, .ml-page h3, .ml-page p { margin: 0; }
.ml-muted { color: var(--muted); font-size: 0.92rem; line-height: 1.5; }
.ml-page code { padding: 1px 7px; border-radius: 6px; background: var(--soft); color: var(--violet); font-size: 0.86em; }
.ml-spin { animation: ml-rot 0.8s linear infinite; }
@keyframes ml-rot { to { transform: rotate(360deg); } }

/* ---------- hero ---------- */
.ml-hero {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 26px 28px;
  border-radius: 24px;
  border: 1px solid var(--line);
  background:
    linear-gradient(120deg, rgba(109,61,255,0.12), rgba(232,51,127,0.07) 55%, rgba(245,158,11,0.08)),
    #fff;
  box-shadow: 0 18px 40px -26px rgba(60, 30, 140, 0.4);
}
.ml-hero::after {
  content: "";
  position: absolute;
  right: -60px; top: -80px;
  width: 260px; height: 260px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(232,51,127,0.18), transparent 70%);
  pointer-events: none;
}
.ml-hero-main { position: relative; z-index: 1; display: flex; align-items: center; gap: 18px; min-width: 0; }
.ml-logo {
  flex: none;
  display: grid; place-items: center;
  width: 56px; height: 56px;
  border-radius: 18px;
  color: #fff;
  background: var(--grad);
  box-shadow: 0 14px 28px -10px rgba(109, 61, 255, 0.7);
}
.ml-hero h2 { font-size: clamp(1.5rem, 3vw, 2rem); letter-spacing: -0.03em; line-height: 1.1; }
.ml-hero .ml-muted { margin-top: 6px; max-width: 560px; }
.ml-pills { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.ml-pill {
  display: inline-flex; align-items: center; gap: 7px;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 0.8rem; font-weight: 600;
  background: rgba(255,255,255,0.8);
  border: 1px solid var(--line);
  color: var(--muted);
}
.ml-pill i { width: 8px; height: 8px; border-radius: 50%; background: var(--green); box-shadow: 0 0 0 3px rgba(16,185,129,0.2); }
.ml-pill.load i { background: var(--amber); box-shadow: 0 0 0 3px rgba(245,158,11,0.2); animation: ml-blink 1.2s ease-in-out infinite; }
.ml-pill.off i { background: var(--red); box-shadow: 0 0 0 3px rgba(225,29,72,0.18); }
@keyframes ml-blink { 50% { opacity: 0.3; } }
.ml-hero-act { position: relative; z-index: 1; }

/* ---------- banners ---------- */
.ml-banner {
  display: flex; align-items: center; gap: 12px;
  padding: 12px 14px 12px 16px;
  border-radius: 14px;
  font-size: 0.93rem;
  animation: ml-drop 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.ml-banner span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.ml-banner.err { background: rgba(225,29,72,0.08); border: 1px solid rgba(225,29,72,0.25); color: #be123c; }
.ml-banner.ok { background: rgba(16,185,129,0.1); border: 1px solid rgba(16,185,129,0.3); color: #047857; }
.ml-x { display: grid; place-items: center; width: 28px; height: 28px; border: 0; border-radius: 8px; background: transparent; color: inherit; cursor: pointer; opacity: 0.7; }
.ml-x:hover { opacity: 1; background: rgba(0,0,0,0.06); }
@keyframes ml-drop { from { opacity: 0; transform: translateY(-8px); } }

/* ---------- tabs ---------- */
.ml-tabs {
  position: relative;
  display: inline-flex;
  align-self: flex-start;
  max-width: 100%;
  padding: 5px;
  border-radius: 18px;
  background: var(--soft);
  border: 1px solid var(--line);
  overflow-x: auto;
  scrollbar-width: none;
}
.ml-tabs::-webkit-scrollbar { display: none; }
.ml-tab-ind {
  position: absolute; top: 5px; bottom: 5px; left: 0; width: 0;
  border-radius: 13px;
  background: var(--grad);
  box-shadow: 0 10px 22px -10px rgba(109, 61, 255, 0.9);
}
.ml-tab {
  position: relative; z-index: 1;
  display: inline-flex; align-items: center; gap: 8px;
  height: 42px; padding: 0 18px;
  border: 0; border-radius: 13px;
  background: transparent;
  color: var(--muted);
  font-family: inherit;
  font-weight: 600;
  font-size: 0.93rem;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.3s;
}
.ml-tab:hover { color: var(--ink); }
.ml-tab[aria-selected="true"] { color: #fff; }
.ml-tab:focus-visible { outline: 3px solid rgba(109,61,255,0.4); outline-offset: 1px; }
.ml-tab b { padding: 1px 8px; border-radius: 999px; font-size: 0.74rem; background: rgba(109,61,255,0.14); color: var(--violet); }
.ml-tab[aria-selected="true"] b { background: rgba(255,255,255,0.25); color: #fff; }

.ml-panel { display: flex; flex-direction: column; gap: 18px; outline: none; }

/* ---------- cards ---------- */
.ml-card {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 22px;
  padding: 24px;
  box-shadow: 0 14px 34px -26px rgba(60, 30, 140, 0.45);
}
.ml-card-head { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 18px; }
.ml-ic {
  flex: none; display: grid; place-items: center;
  width: 38px; height: 38px; border-radius: 12px;
}
.ml-card h3 { font-size: 1.1rem; letter-spacing: -0.02em; line-height: 1.25; }
.ml-card-head .ml-muted { margin-top: 3px; }

/* ---------- stats ---------- */
.ml-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
.ml-stat {
  position: relative; overflow: hidden;
  padding: 20px;
  border-radius: 22px;
  background: #fff;
  border: 1px solid var(--line);
  box-shadow: 0 14px 34px -26px rgba(60, 30, 140, 0.45);
  transition: translate 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.3s;
}
.ml-stat:hover { translate: 0 -4px; box-shadow: 0 22px 40px -24px rgba(109, 61, 255, 0.5); }
.ml-stat::after {
  content: ""; position: absolute; right: -30px; bottom: -30px;
  width: 110px; height: 110px; border-radius: 50%;
  background: var(--tint, rgba(109,61,255,0.1));
  filter: blur(6px);
}
.ml-stat .ml-ic { margin-bottom: 16px; width: 42px; height: 42px; border-radius: 13px; }
.ml-stat .num { position: relative; z-index: 1; font-size: 1.9rem; font-weight: 700; letter-spacing: -0.03em; line-height: 1.1; overflow-wrap: anywhere; }
.ml-stat .num.sm { font-size: 1.3rem; }
.ml-stat .lbl { position: relative; z-index: 1; margin-top: 6px; color: var(--muted); font-size: 0.87rem; }

/* ---------- model details ---------- */
.ml-kv-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; }
.ml-kv { padding: 14px 16px; border-radius: 14px; background: var(--soft); }
.ml-kv small { display: block; color: var(--muted); font-size: 0.74rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; }
.ml-kv b { display: block; margin-top: 4px; font-size: 1.15rem; letter-spacing: -0.02em; overflow-wrap: anywhere; }
.ml-split { margin-top: 20px; }
.ml-split-bar { display: flex; height: 12px; border-radius: 99px; overflow: hidden; background: #eee9ff; margin: 10px 0 8px; }
.ml-split-bar i { display: block; height: 100%; transition: width 1s cubic-bezier(0.2, 0.8, 0.2, 1); }
.ml-split-leg { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 0.86rem; color: var(--muted); }
.ml-split-leg b { color: var(--ink); }
.ml-split-leg span::before { content: ""; display: inline-block; width: 9px; height: 9px; margin-right: 7px; border-radius: 3px; background: var(--c); }
.ml-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.ml-chip {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 5px 12px; border-radius: 999px;
  font-size: 0.8rem; font-weight: 600;
  background: rgba(109,61,255,0.1); color: var(--violet);
}
.ml-chip.green { background: rgba(16,185,129,0.12); color: #047857; }
.ml-chip.red { background: rgba(225,29,72,0.1); color: #be123c; }
.ml-chip.gray { background: #f1eefb; color: #5b5580; text-transform: capitalize; }
.ml-subtle { margin: 20px 0 10px; font-size: 0.74rem; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted); }

/* ---------- feature importance ---------- */
.ml-feat { display: grid; grid-template-columns: 26px 1fr; gap: 0 12px; align-items: center; padding: 11px 0; }
.ml-feat + .ml-feat { border-top: 1px dashed var(--line); }
.ml-rank { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 8px; background: var(--soft); color: var(--violet); font-size: 0.78rem; font-weight: 700; }
.ml-feat-top { display: flex; justify-content: space-between; gap: 10px; font-size: 0.92rem; font-weight: 600; text-transform: capitalize; margin-bottom: 7px; }
.ml-feat-top span:last-child { color: var(--muted); font-weight: 500; }
.ml-track { height: 10px; background: #eee9ff; border-radius: 99px; overflow: hidden; }
.ml-fill { height: 100%; border-radius: 99px; transition: width 1.1s cubic-bezier(0.2, 0.8, 0.2, 1); }

/* ---------- evaluation ---------- */
.ml-rings { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 14px; }
.ml-ringcard { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 12px; padding: 22px 16px; border-radius: 22px; background: #fff; border: 1px solid var(--line); box-shadow: 0 14px 34px -26px rgba(60,30,140,0.45); }
.ml-ringcard b { font-size: 1rem; }
.ml-ringcard .ml-muted { font-size: 0.82rem; }
.ml-ring { position: relative; flex: none; }
.ml-ring svg { display: block; width: 100%; height: 100%; }
.ml-ring-in { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; font-weight: 700; letter-spacing: -0.03em; }
.ml-ring-in small { color: var(--muted); font-size: 0.74rem; font-weight: 600; letter-spacing: 0.04em; }

.ml-cm-wrap { overflow-x: auto; }
.ml-cm { display: grid; grid-template-columns: 112px repeat(2, minmax(120px, 1fr)); gap: 8px; max-width: 580px; }
.ml-cm .h { display: flex; align-items: center; justify-content: center; text-align: center; padding: 6px; color: var(--muted); font-size: 0.8rem; font-weight: 600; }
.ml-cm .c { padding: 18px 10px; border-radius: 16px; text-align: center; border: 1px solid transparent; }
.ml-cm .c.good { border-color: rgba(16,185,129,0.3); color: #047857; }
.ml-cm .c.bad { border-color: rgba(225,29,72,0.25); color: #be123c; }
.ml-cm .c b { display: block; font-size: 1.8rem; letter-spacing: -0.03em; line-height: 1.1; }
.ml-cm .c small { display: block; margin-top: 4px; font-size: 0.74rem; opacity: 0.85; }
.ml-cm-sum { margin-top: 16px; }

/* ---------- training data ---------- */
.ml-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.ml-count { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin: 22px 0 10px; }
.ml-rows { display: grid; gap: 10px; transition: opacity 0.2s; }
.ml-rows.dim { opacity: 0.45; pointer-events: none; }
.ml-row { border: 1px solid var(--line); border-radius: 16px; background: #fff; transition: border-color 0.2s, box-shadow 0.2s; }
.ml-row:hover { border-color: rgba(109,61,255,0.35); }
.ml-row[open] { border-color: rgba(109,61,255,0.45); box-shadow: 0 16px 34px -24px rgba(109,61,255,0.6); }
.ml-row summary { display: flex; align-items: center; gap: 12px; padding: 14px 16px; cursor: pointer; list-style: none; font-weight: 600; }
.ml-row summary::-webkit-details-marker { display: none; }
.ml-row summary .ml-muted { font-weight: 500; font-size: 0.85rem; margin-left: auto; }
.ml-row summary svg { flex: none; transition: transform 0.3s; color: var(--muted); }
.ml-row[open] summary svg { transform: rotate(90deg); }
.ml-row-body { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; padding: 0 16px 16px; }
.ml-row-body > div { padding: 14px; border-radius: 12px; background: var(--soft); font-size: 0.9rem; line-height: 1.55; max-height: 240px; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; }
.ml-row-body small { display: block; margin-bottom: 6px; color: var(--violet); font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; font-size: 0.7rem; }
.ml-pager { display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap; margin-top: 18px; }
.ml-pg { min-width: 38px; height: 38px; padding: 0 8px; border-radius: 12px; border: 1px solid var(--line); background: #fff; color: var(--muted); font-family: inherit; font-weight: 600; font-size: 0.9rem; cursor: pointer; transition: all 0.2s; }
.ml-pg:hover:not(:disabled) { color: var(--violet); border-color: rgba(109,61,255,0.5); }
.ml-pg.on { color: #fff; border-color: transparent; background: var(--grad); box-shadow: 0 10px 20px -10px rgba(109,61,255,0.8); }
.ml-pg:disabled { opacity: 0.45; cursor: not-allowed; }

/* ---------- playground ---------- */
.ml-examples { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 10px; margin-bottom: 20px; }
.ml-ex { text-align: left; padding: 14px 16px; border-radius: 16px; border: 1.5px solid var(--line); background: #fff; font-family: inherit; color: var(--ink); cursor: pointer; transition: all 0.25s; }
.ml-ex b { display: block; font-size: 0.95rem; }
.ml-ex span { display: block; margin-top: 3px; color: var(--muted); font-size: 0.82rem; }
.ml-ex:hover { border-color: rgba(109,61,255,0.5); translate: 0 -2px; }
.ml-ex[aria-pressed="true"] { border-color: var(--violet); background: linear-gradient(150deg, rgba(109,61,255,0.1), #fff); box-shadow: 0 14px 28px -20px rgba(109,61,255,0.8); }
.ml-ex:focus-visible { outline: 3px solid rgba(109,61,255,0.4); outline-offset: 2px; }
.ml-two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.ml-field-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 7px; }
.ml-field-top label { font-weight: 600; font-size: 0.9rem; }
.ml-link { display: inline-flex; align-items: center; gap: 5px; border: 0; background: transparent; color: var(--muted); font-family: inherit; font-weight: 600; font-size: 0.8rem; cursor: pointer; padding: 4px 6px; border-radius: 8px; }
.ml-link:hover { color: var(--violet); background: var(--soft); }
.ml-input {
  display: block; width: 100%;
  padding: 13px 15px;
  border: 1.5px solid var(--line);
  border-radius: 14px;
  background: #fcfbff;
  color: var(--ink);
  font: inherit; font-size: 0.94rem; line-height: 1.55;
  resize: vertical;
  transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
}
.ml-input:focus { outline: none; background: #fff; border-color: var(--violet); box-shadow: 0 0 0 4px rgba(109,61,255,0.12); }
.ml-counter { margin-top: 6px; display: flex; justify-content: space-between; font-size: 0.78rem; color: var(--muted); }
.ml-counter.warn { color: var(--red); }
.ml-runbar { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; margin-top: 20px; }
.ml-kbd { padding: 2px 7px; border-radius: 6px; border: 1px solid var(--line); background: #fff; font-size: 0.74rem; font-weight: 600; color: var(--muted); }

.ml-result {
  display: grid; grid-template-columns: auto 1fr; gap: 28px; align-items: center;
  margin-top: 24px; padding: 24px;
  border-radius: 20px;
  border: 1px solid var(--line);
  background: linear-gradient(150deg, rgba(109,61,255,0.06), #fff 60%);
  animation: ml-rise 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
  scroll-margin-bottom: 20px;
}
@keyframes ml-rise { from { opacity: 0; transform: translateY(14px); } }
.ml-verdict { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; }
.ml-verdict b { font-size: 1.3rem; letter-spacing: -0.02em; }
.ml-yrs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
.ml-line { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 10px; }
.ml-line > b { display: inline-flex; align-items: center; gap: 5px; min-width: 92px; font-size: 0.9rem; }
.ml-none { color: var(--muted); font-size: 0.88rem; }

/* ---------- empty / skeleton ---------- */
.ml-empty { display: grid; justify-items: center; gap: 12px; padding: 40px 20px; text-align: center; border: 1.5px dashed rgba(109,61,255,0.3); border-radius: 20px; background: var(--soft); }
.ml-empty .ml-ic { width: 52px; height: 52px; border-radius: 16px; background: #fff; color: var(--violet); }
.ml-empty b { font-size: 1.05rem; }
.ml-skel { position: relative; overflow: hidden; border-radius: 22px; background: #ebe6fb; min-height: 120px; }
.ml-skel::after { content: ""; position: absolute; inset: 0; background: linear-gradient(100deg, transparent 20%, rgba(255,255,255,0.7) 50%, transparent 80%); transform: translateX(-100%); animation: ml-shim 1.4s infinite; }
@keyframes ml-shim { to { transform: translateX(100%); } }

@media (max-width: 760px) {
  .ml-hero { padding: 20px; }
  .ml-card { padding: 18px; }
  .ml-two, .ml-row-body { grid-template-columns: 1fr; }
  .ml-result { grid-template-columns: 1fr; justify-items: center; text-align: center; }
  .ml-line { justify-content: center; }
  .ml-cm { grid-template-columns: 78px repeat(2, minmax(100px, 1fr)); }
  .ml-row summary .ml-muted { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .ml-spin, .ml-skel::after, .ml-pill.load i { animation: none; }
  .ml-banner, .ml-result { animation: none; }
  .ml-fill, .ml-split-bar i { transition: none; }
}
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

const TABS = [
  ["overview", "Overview", LayoutDashboard],
  ["evaluation", "Evaluation", Target],
  ["data", "Training data", Database],
  ["playground", "Playground", FlaskConical],
];

const FEATURE_COLORS = [
  ["#6d3dff", "#9b7bff"],
  ["#e8337f", "#ff7bb0"],
  ["#f59e0b", "#fcd34d"],
  ["#0ea5e9", "#7dd3fc"],
  ["#10b981", "#6ee7b7"],
];

const percent = (value) => `${(value * 100).toFixed(1)}%`;
const displayDate = (value) => {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString();
};
const noMotion = () =>
  typeof matchMedia !== "undefined" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

const scoreTone = (score) =>
  score >= 75 ? "#10b981" : score >= 50 ? "#f59e0b" : "#e11d48";

/* ---------- small local components ---------- */
function CountUp({ to, decimals = 0, suffix = "", duration = 1100 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof to !== "number" || !Number.isFinite(to)) {
      el.textContent = to ?? "—";
      return undefined;
    }
    const fmt = (v) =>
      v.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }) + suffix;
    if (noMotion()) {
      el.textContent = fmt(to);
      return undefined;
    }
    const o = { v: 0 };
    const a = animate(o, {
      v: to,
      duration,
      ease: "outExpo",
      onUpdate: () => {
        el.textContent = fmt(o.v);
      },
      onComplete: () => {
        el.textContent = fmt(to);
      },
    });
    return () => a.pause();
  }, [to, decimals, suffix, duration]);
  return <span ref={ref}>{typeof to === "number" ? "0" : (to ?? "—")}</span>;
}

function Ring({ value, size = 120, stroke = 10, from, to, children }) {
  const gid = useId().replace(/:/g, "");
  const arc = useRef(null);
  const r = (size - stroke) / 2;
  const C = 2 * Math.PI * r;
  const v = Math.min(Math.max(value || 0, 0), 1);

  useEffect(() => {
    const el = arc.current;
    if (!el) return undefined;
    if (noMotion()) {
      el.style.strokeDashoffset = C * (1 - v);
      return undefined;
    }
    const a = animate(el, {
      strokeDashoffset: [C, C * (1 - v)],
      duration: 1300,
      ease: "outExpo",
    });
    return () => a.pause();
  }, [v, C]);

  return (
    <div className="ml-ring" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={from} />
            <stop offset="1" stopColor={to || from} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#eee9ff"
          strokeWidth={stroke}
        />
        <circle
          ref={arc}
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${gid})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="ml-ring-in">{children}</div>
    </div>
  );
}

function Chips({ items = [], tone = "" }) {
  return items.length ? (
    <>
      {items.map((s) => (
        <span key={s} className={`ml-chip ${tone}`}>
          {s}
        </span>
      ))}
    </>
  ) : (
    <span className="ml-none">none</span>
  );
}

function Stat({ icon: Icon, color, tint, value, label, small }) {
  return (
    <div className="ml-stat" style={{ "--tint": tint }}>
      <div className="ml-ic" style={{ background: tint, color }}>
        <Icon size={20} />
      </div>
      <div className={`num${small ? " sm" : ""}`}>{value}</div>
      <div className="lbl">{label}</div>
    </div>
  );
}

function Tabs({ value, onChange, counts }) {
  const wrap = useRef(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    const place = (instant) => {
      const bar = wrap.current?.querySelector(".ml-tab-ind");
      const btn = wrap.current?.querySelector('[aria-selected="true"]');
      if (!bar || !btn) return;
      if (instant || noMotion()) {
        utils.set(bar, { x: btn.offsetLeft, width: btn.offsetWidth });
      } else {
        animate(bar, {
          x: btn.offsetLeft,
          width: btn.offsetWidth,
          duration: 650,
          ease: "outElastic(1, .85)",
        });
      }
    };
    place(first.current);
    first.current = false;
    const onResize = () => place(true);
    addEventListener("resize", onResize);
    return () => removeEventListener("resize", onResize);
  }, [value]);

  const onKey = (e) => {
    const i = TABS.findIndex((t) => t[0] === value);
    let n = i;
    if (e.key === "ArrowRight") n = (i + 1) % TABS.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + TABS.length) % TABS.length;
    else return;
    e.preventDefault();
    onChange(TABS[n][0]);
    wrap.current?.querySelectorAll("button")[n]?.focus();
  };

  return (
    <div className="ml-tabs" role="tablist" ref={wrap} onKeyDown={onKey}>
      <i className="ml-tab-ind" aria-hidden="true" />
      {TABS.map(([id, label, Icon]) => (
        <button
          key={id}
          id={`ml-tab-${id}`}
          type="button"
          role="tab"
          className="ml-tab"
          aria-selected={value === id}
          aria-controls="ml-panel"
          tabIndex={value === id ? 0 : -1}
          onClick={() => onChange(id)}
        >
          <Icon size={16} />
          {label}
          {counts?.[id] != null && <b>{counts[id]}</b>}
        </button>
      ))}
    </div>
  );
}

function MatchResult({ r }) {
  const color = scoreTone(r.score);
  return (
    <div className="ml-result">
      <Ring
        value={r.score / 100}
        size={156}
        stroke={13}
        from={color}
        to={color}
      >
        <span style={{ fontSize: "2.3rem", color }}>
          <CountUp to={r.score} suffix="%" />
        </span>
        <small>MATCH SCORE</small>
      </Ring>
      <div>
        <div className="ml-verdict">
          <b>{r.label}</b>
        </div>
        <div className="ml-yrs">
          <span className="ml-chip gray">
            <Clock size={13} /> résumé {r.resume_years ?? "?"} yrs
          </span>
          <span className="ml-chip gray">
            <Clock size={13} /> job asks {r.job_years ?? "?"} yrs
          </span>
        </div>
        <div className="ml-line">
          <b>
            <Check size={15} color="#10b981" /> Matched
          </b>
          <Chips items={r.matched_skills} tone="green" />
        </div>
        <div className="ml-line">
          <b>
            <X size={15} color="#e11d48" /> Missing
          </b>
          <Chips items={r.missing_skills} tone="red" />
        </div>
      </div>
    </div>
  );
}

/* ============================================================ */
export default function ModelLab() {
  const [info, setInfo] = useState(null);
  const [exIdx, setExIdx] = useState(0);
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
  const [tab, setTab] = useState("overview");
  const [confirming, setConfirming] = useState(false);

  const panelRef = useRef(null);
  const resultRef = useRef(null);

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

  /* notices fade away on their own */
  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(""), 8000);
    return () => clearTimeout(t);
  }, [notice]);

  /* the retrain button asks twice, then resets itself */
  useEffect(() => {
    if (!confirming) return undefined;
    const t = setTimeout(() => setConfirming(false), 4000);
    return () => clearTimeout(t);
  }, [confirming]);

  /* panels animate in on tab change and when data arrives */
  useLayoutEffect(() => {
    const root = panelRef.current;
    if (!root || noMotion()) return undefined;
    const els = root.querySelectorAll(".ml-anim, .ml-stat");
    if (!els.length) return undefined;
    const a = animate(els, {
      opacity: [0, 1],
      y: [18, 0],
      delay: stagger(60),
      duration: 650,
      ease: "outExpo",
    });
    return () => a.pause();
  }, [tab, !!info]);

  /* bring a fresh result into view */
  useEffect(() => {
    if (result)
      resultRef.current?.scrollIntoView({
        behavior: noMotion() ? "auto" : "smooth",
        block: "nearest",
      });
  }, [result]);

  const loadTrainingPage = async (page) => {
    setErr("");
    setDataLoading(true);
    try {
      const data = await api(
        `/admin/model/training-data?page=${page}&page_size=5`,
      );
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
      const seeded = await api("/admin/model/training-data/seed", {
        method: "POST",
      });
      setNotice(
        seeded.inserted
          ? `Added ${seeded.inserted} synthetic examples. ${seeded.total} examples are stored in MongoDB.`
          : `${seeded.total} training examples are already stored in MongoDB.`,
      );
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
      setNotice(
        `Model retrained from ${trained.model.training_data.rows} MongoDB examples (holdout accuracy ${percent(trained.accuracy)}).`,
      );
      await loadTrainingPage(dataPage);
    } catch (e) {
      setErr(e.message);
    } finally {
      setDataAction("");
    }
  };

  const onRetrain = () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    retrain();
  };

  const pickExample = (i) => {
    setExIdx(i);
    setResume(EXAMPLES[i].resume);
    setJob(EXAMPLES[i].job);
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

  const submitOnCtrlEnter = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  };

  const features = [...(info?.features || [])].sort(
    (a, b) => b.importance - a.importance,
  );
  const params = info?.parameters || {};
  const ev = info?.evaluation;
  const cm = ev?.confusion_matrix;
  const td = info?.training_data;
  const pageSize = trainingData?.page_size || 5;
  const totalPages = Math.max(
    1,
    Math.ceil((trainingData?.total || 0) / pageSize),
  );
  const pageWindow = (() => {
    const s = Math.max(1, Math.min(dataPage - 2, totalPages - 4));
    const e = Math.min(totalPages, s + 4);
    return Array.from({ length: e - s + 1 }, (_, i) => s + i);
  })();

  const cmTotal = cm
    ? cm.true_negative +
      cm.false_positive +
      cm.false_negative +
      cm.true_positive
    : 0;
  const cmMax = cm
    ? Math.max(
        cm.true_negative,
        cm.false_positive,
        cm.false_negative,
        cm.true_positive,
        1,
      )
    : 1;
  const heat = (v, good) =>
    good
      ? `rgba(16,185,129,${0.1 + 0.42 * (v / cmMax)})`
      : `rgba(225,29,72,${0.07 + 0.38 * (v / cmMax)})`;

  const statusPill = info ? (
    <span className="ml-pill">
      <i /> Model ready
    </span>
  ) : loadingInfo ? (
    <span className="ml-pill load">
      <i /> Loading model
    </span>
  ) : (
    <span className="ml-pill off">
      <i /> Unavailable
    </span>
  );

  const resumeShort = resume.trim().length < 20;
  const jobShort = job.trim().length < 20;

  return (
    <div className="ml-page">
      <style>{css}</style>

      {/* HERO */}
      <header className="ml-hero">
        <div className="ml-hero-main">
          <span className="ml-logo">
            <Cpu size={26} />
          </span>
          <div>
            <h2>Model lab</h2>
            <p className="ml-muted">
              Inspect the trained local résumé-to-job matching model, manage its
              training data and run demo or custom predictions.
            </p>
            <div className="ml-pills">
              {statusPill}
              {info?.algorithm && (
                <span className="ml-pill">
                  <Cpu size={13} /> {info.algorithm}
                </span>
              )}
              {info?.trained_at && (
                <span className="ml-pill">
                  <Clock size={13} /> Trained {displayDate(info.trained_at)}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="ml-hero-act">
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={loadInfo}
            loading={loadingInfo}
            icon={<RefreshCw size={15} />}
          >
            Refresh
          </Button>
        </div>
      </header>

      {err && (
        <div className="ml-banner err" role="alert">
          <CircleAlert size={18} style={{ flex: "none" }} />
          <span>{err}</span>
          <button
            type="button"
            className="ml-x"
            aria-label="Dismiss"
            onClick={() => setErr("")}
          >
            <X size={16} />
          </button>
        </div>
      )}
      {notice && (
        <div className="ml-banner ok" role="status">
          <Check size={18} style={{ flex: "none" }} />
          <span>{notice}</span>
          <button
            type="button"
            className="ml-x"
            aria-label="Dismiss"
            onClick={() => setNotice("")}
          >
            <X size={16} />
          </button>
        </div>
      )}

      <Tabs
        value={tab}
        onChange={setTab}
        counts={
          trainingData
            ? { data: trainingData.total.toLocaleString() }
            : undefined
        }
      />

      <div
        className="ml-panel"
        id="ml-panel"
        role="tabpanel"
        aria-labelledby={`ml-tab-${tab}`}
        ref={panelRef}
      >
        {/* ================= OVERVIEW ================= */}
        {tab === "overview" && (
          <>
            {!info && loadingInfo && (
              <>
                <div className="ml-grid">
                  {[0, 1, 2, 3].map((i) => (
                    <div className="ml-skel" key={i} />
                  ))}
                </div>
                <div className="ml-skel" style={{ minHeight: 200 }} />
                <div className="ml-skel" style={{ minHeight: 260 }} />
              </>
            )}

            {!info && !loadingInfo && (
              <div className="ml-empty ml-anim">
                <span className="ml-ic">
                  <CircleAlert size={24} />
                </span>
                <b>Model details could not be loaded</b>
                <p className="ml-muted">
                  Check that the API is running, then try again.
                </p>
                <Button
                  size="sm"
                  type="button"
                  onClick={loadInfo}
                  icon={<RefreshCw size={15} />}
                >
                  Try again
                </Button>
              </div>
            )}

            {info && (
              <>
                <div className="ml-grid">
                  <Stat
                    icon={Cpu}
                    color="#6d3dff"
                    tint="rgba(109,61,255,0.12)"
                    small={String(info.algorithm || "").length > 14}
                    value={info.algorithm ?? "—"}
                    label="Algorithm"
                  />
                  <Stat
                    icon={Database}
                    color="#0ea5e9"
                    tint="rgba(14,165,233,0.13)"
                    value={<CountUp to={td?.rows} />}
                    label="MongoDB training rows"
                  />
                  <Stat
                    icon={Target}
                    color="#10b981"
                    tint="rgba(16,185,129,0.14)"
                    value={
                      ev ? (
                        <CountUp
                          to={ev.accuracy * 100}
                          decimals={1}
                          suffix="%"
                        />
                      ) : (
                        "—"
                      )
                    }
                    label="Holdout accuracy"
                  />
                  <Stat
                    icon={HardDrive}
                    color="#f59e0b"
                    tint="rgba(245,158,11,0.15)"
                    value={
                      <CountUp
                        to={info.artifact_size_bytes / 1024}
                        decimals={1}
                        suffix=" KB"
                      />
                    }
                    label="Saved model artifact"
                  />
                </div>

                <section className="ml-card ml-anim">
                  <div className="ml-card-head">
                    <span
                      className="ml-ic"
                      style={{
                        background: "rgba(109,61,255,0.12)",
                        color: "#6d3dff",
                      }}
                    >
                      <Layers size={19} />
                    </span>
                    <div>
                      <h3>Trained model</h3>
                      <p className="ml-muted">
                        Last saved {displayDate(info.trained_at)} · labels: 1 =
                        match, 0 = non-match.
                      </p>
                    </div>
                  </div>

                  <div className="ml-kv-grid">
                    <div className="ml-kv">
                      <small>Trees</small>
                      <b>{params.n_estimators ?? "—"}</b>
                    </div>
                    <div className="ml-kv">
                      <small>Max depth</small>
                      <b>{params.max_depth ?? "—"}</b>
                    </div>
                    <div className="ml-kv">
                      <small>Criterion</small>
                      <b>{params.criterion ?? "—"}</b>
                    </div>
                    <div className="ml-kv">
                      <small>Random seed</small>
                      <b>{params.random_state ?? "—"}</b>
                    </div>
                  </div>

                  {td && td.matches + td.non_matches > 0 && (
                    <div className="ml-split">
                      <div className="ml-subtle" style={{ margin: 0 }}>
                        Training set balance
                      </div>
                      <div className="ml-split-bar" aria-hidden="true">
                        <i
                          style={{
                            width: barsOn
                              ? `${(td.matches / (td.matches + td.non_matches)) * 100}%`
                              : "0%",
                            background: "#10b981",
                          }}
                        />
                        <i
                          style={{
                            width: barsOn
                              ? `${(td.non_matches / (td.matches + td.non_matches)) * 100}%`
                              : "0%",
                            background: "#e8337f",
                          }}
                        />
                      </div>
                      <div className="ml-split-leg">
                        <span style={{ "--c": "#10b981" }}>
                          <b>{td.matches}</b> matches
                        </span>
                        <span style={{ "--c": "#e8337f" }}>
                          <b>{td.non_matches}</b> non-matches
                        </span>
                        <span>
                          Evaluated on a reproducible 20% holdout split
                        </span>
                      </div>
                    </div>
                  )}

                  {!!features.length && (
                    <>
                      <div className="ml-subtle">Input features</div>
                      <div className="ml-chips">
                        {features.map((f) => (
                          <span key={f.name} className="ml-chip gray">
                            {f.name.replace(/_/g, " ")}
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                </section>

                {!!features.length && (
                  <section className="ml-card ml-anim">
                    <div className="ml-card-head">
                      <span
                        className="ml-ic"
                        style={{
                          background: "rgba(232,51,127,0.12)",
                          color: "#e8337f",
                        }}
                      >
                        <Sparkles size={19} />
                      </span>
                      <div>
                        <h3>Feature importance</h3>
                        <p className="ml-muted">
                          Relative contribution reported by the trained Random
                          Forest, highest first. It is not a causal explanation.
                        </p>
                      </div>
                    </div>
                    {features.map((feature, index) => {
                      const [c1, c2] =
                        FEATURE_COLORS[index % FEATURE_COLORS.length];
                      return (
                        <div className="ml-feat" key={feature.name}>
                          <span className="ml-rank">{index + 1}</span>
                          <div>
                            <div className="ml-feat-top">
                              <span>{feature.name.replace(/_/g, " ")}</span>
                              <span>{percent(feature.importance)}</span>
                            </div>
                            <div className="ml-track">
                              <div
                                className="ml-fill"
                                style={{
                                  width: barsOn
                                    ? percent(feature.importance)
                                    : "0%",
                                  background: `linear-gradient(90deg, ${c1}, ${c2})`,
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </section>
                )}
              </>
            )}
          </>
        )}

        {/* ================= EVALUATION ================= */}
        {tab === "evaluation" && (
          <>
            {!ev && (
              <div className="ml-empty ml-anim">
                <span className="ml-ic">
                  <Target size={24} />
                </span>
                <b>No evaluation yet</b>
                <p className="ml-muted">
                  {loadingInfo
                    ? "Loading model details…"
                    : "Retrain the model from the Training data tab to produce holdout metrics."}
                </p>
              </div>
            )}

            {ev && (
              <>
                <div className="ml-rings">
                  {[
                    [
                      "Accuracy",
                      ev.accuracy,
                      "Overall share of correct predictions.",
                      "#10b981",
                      "#6ee7b7",
                    ],
                    [
                      "Precision",
                      ev.precision,
                      "When it says match, how often it is right.",
                      "#6d3dff",
                      "#9b7bff",
                    ],
                    [
                      "Recall",
                      ev.recall,
                      "Of all real matches, how many it finds.",
                      "#e8337f",
                      "#ff7bb0",
                    ],
                    [
                      "F1 score",
                      ev.f1,
                      "Balance between precision and recall.",
                      "#f59e0b",
                      "#fcd34d",
                    ],
                  ].map(([name, val, hint, c1, c2]) => (
                    <div className="ml-ringcard ml-anim" key={name}>
                      <Ring
                        value={val}
                        size={128}
                        stroke={11}
                        from={c1}
                        to={c2}
                      >
                        <span style={{ fontSize: "1.55rem" }}>
                          <CountUp to={val * 100} decimals={1} suffix="%" />
                        </span>
                      </Ring>
                      <b>{name}</b>
                      <p className="ml-muted">{hint}</p>
                    </div>
                  ))}
                </div>

                <section className="ml-card ml-anim">
                  <div className="ml-card-head">
                    <span
                      className="ml-ic"
                      style={{
                        background: "rgba(16,185,129,0.13)",
                        color: "#10b981",
                      }}
                    >
                      <Target size={19} />
                    </span>
                    <div>
                      <h3>Confusion matrix</h3>
                      <p className="ml-muted">
                        Holdout evaluation on {ev.samples} examples. Darker
                        cells hold more examples.
                      </p>
                    </div>
                  </div>
                  <div className="ml-cm-wrap">
                    <div className="ml-cm" aria-label="Confusion matrix">
                      <div className="h" />
                      <div className="h">Predicted non-match</div>
                      <div className="h">Predicted match</div>
                      <div className="h">Actual non-match</div>
                      <div
                        className="c good"
                        style={{ background: heat(cm.true_negative, true) }}
                      >
                        <b>{cm.true_negative}</b>
                        <small>true negative</small>
                      </div>
                      <div
                        className="c bad"
                        style={{ background: heat(cm.false_positive, false) }}
                      >
                        <b>{cm.false_positive}</b>
                        <small>false positive</small>
                      </div>
                      <div className="h">Actual match</div>
                      <div
                        className="c bad"
                        style={{ background: heat(cm.false_negative, false) }}
                      >
                        <b>{cm.false_negative}</b>
                        <small>false negative</small>
                      </div>
                      <div
                        className="c good"
                        style={{ background: heat(cm.true_positive, true) }}
                      >
                        <b>{cm.true_positive}</b>
                        <small>true positive</small>
                      </div>
                    </div>
                  </div>
                  {cmTotal > 0 && (
                    <p className="ml-muted ml-cm-sum">
                      <b style={{ color: "var(--ink)" }}>
                        {cm.true_negative + cm.true_positive}
                      </b>{" "}
                      of {cmTotal} holdout examples were classified correctly.
                    </p>
                  )}
                </section>
              </>
            )}
          </>
        )}

        {/* ================= TRAINING DATA ================= */}
        {tab === "data" && (
          <section className="ml-card ml-anim">
            <div className="ml-card-head">
              <span
                className="ml-ic"
                style={{
                  background: "rgba(14,165,233,0.13)",
                  color: "#0ea5e9",
                }}
              >
                <Database size={19} />
              </span>
              <div>
                <h3>Stored training data</h3>
                <p className="ml-muted">
                  Examples are persisted in MongoDB&apos;s{" "}
                  <code>model_training_data</code> collection. Retraining reads
                  this collection and updates the local model artifact.
                </p>
              </div>
            </div>

            <div className="ml-actions">
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={seedTrainingData}
                loading={dataAction === "seed"}
                disabled={
                  (dataAction !== "" && dataAction !== "seed") || loadingInfo
                }
                icon={<Database size={15} />}
              >
                {dataAction === "seed"
                  ? "Checking data…"
                  : "Ensure demo dataset"}
              </Button>
              <Button
                size="sm"
                type="button"
                variant={confirming ? "danger" : "primary"}
                onClick={onRetrain}
                loading={dataAction === "retrain"}
                disabled={
                  (dataAction !== "" && dataAction !== "retrain") ||
                  loadingInfo ||
                  !trainingData?.total
                }
                icon={<RefreshCw size={15} />}
              >
                {dataAction === "retrain"
                  ? "Training from MongoDB…"
                  : confirming
                    ? "Click again to confirm"
                    : "Retrain from MongoDB"}
              </Button>
              {confirming && (
                <span className="ml-muted">
                  This replaces the current saved model.
                </span>
              )}
            </div>

            {trainingData && (
              <>
                <div className="ml-count">
                  <span className="ml-muted">
                    <b style={{ color: "var(--ink)" }}>
                      {trainingData.total.toLocaleString()}
                    </b>{" "}
                    examples stored
                  </span>
                  <span className="ml-muted">
                    {dataLoading
                      ? "Loading…"
                      : `Page ${dataPage} of ${totalPages}`}
                  </span>
                </div>

                <div className={`ml-rows${dataLoading ? " dim" : ""}`}>
                  {trainingData.items.map((row, index) => (
                    <details className="ml-row" key={row.id}>
                      <summary>
                        <ChevronRight size={16} />
                        <span
                          className={`ml-chip ${row.label === 1 ? "green" : "red"}`}
                        >
                          {row.label === 1 ? "Match" : "Non-match"}
                        </span>
                        <span>
                          Example {(dataPage - 1) * pageSize + index + 1}
                        </span>
                        <span className="ml-muted">{row.source}</span>
                      </summary>
                      <div className="ml-row-body">
                        <div>
                          <small>Résumé</small>
                          {row.resume_text}
                        </div>
                        <div>
                          <small>Job description</small>
                          {row.job_text}
                        </div>
                      </div>
                    </details>
                  ))}
                </div>

                {!trainingData.items.length && (
                  <div className="ml-empty" style={{ marginTop: 6 }}>
                    <span className="ml-ic">
                      <Database size={22} />
                    </span>
                    <b>No training examples yet</b>
                    <p className="ml-muted">
                      Use “Ensure demo dataset” to seed MongoDB.
                    </p>
                  </div>
                )}

                {totalPages > 1 && (
                  <nav className="ml-pager" aria-label="Training data pages">
                    <button
                      type="button"
                      className="ml-pg"
                      aria-label="Previous page"
                      onClick={() => loadTrainingPage(dataPage - 1)}
                      disabled={dataLoading || dataPage <= 1}
                    >
                      <ChevronLeft size={16} />
                    </button>
                    {pageWindow.map((p) => (
                      <button
                        key={p}
                        type="button"
                        className={`ml-pg${p === dataPage ? " on" : ""}`}
                        aria-current={p === dataPage ? "page" : undefined}
                        onClick={() => loadTrainingPage(p)}
                        disabled={dataLoading}
                      >
                        {p}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="ml-pg"
                      aria-label="Next page"
                      onClick={() => loadTrainingPage(dataPage + 1)}
                      disabled={dataLoading || dataPage >= totalPages}
                    >
                      <ChevronRight size={16} />
                    </button>
                  </nav>
                )}
              </>
            )}
            {!trainingData && loadingInfo && (
              <div
                className="ml-skel"
                style={{ marginTop: 22, minHeight: 180 }}
              />
            )}
          </section>
        )}

        {/* ================= PLAYGROUND ================= */}
        {tab === "playground" && (
          <form className="ml-card ml-anim" onSubmit={runTest}>
            <div className="ml-card-head">
              <span
                className="ml-ic"
                style={{
                  background: "rgba(109,61,255,0.12)",
                  color: "#6d3dff",
                }}
              >
                <FlaskConical size={19} />
              </span>
              <div>
                <h3>Test a match</h3>
                <p className="ml-muted">
                  Examples are synthetic. Custom inputs are evaluated in memory
                  only and are not saved.
                </p>
              </div>
            </div>

            <div className="ml-subtle" style={{ margin: "0 0 10px" }}>
              Start from an example
            </div>
            <div className="ml-examples">
              {EXAMPLES.map((ex, i) => (
                <button
                  key={ex.name}
                  type="button"
                  className="ml-ex"
                  aria-pressed={exIdx === i}
                  onClick={() => pickExample(i)}
                >
                  <b>{ex.name}</b>
                  <span>{ex.job.split(" with ")[0]}</span>
                </button>
              ))}
            </div>

            <div className="ml-two">
              <div>
                <div className="ml-field-top">
                  <label htmlFor="ml-resume">Candidate résumé</label>
                  <button
                    type="button"
                    className="ml-link"
                    onClick={() => {
                      setResume("");
                      setExIdx(-1);
                      setResult(null);
                    }}
                  >
                    <Eraser size={13} /> Clear
                  </button>
                </div>
                <textarea
                  id="ml-resume"
                  className="ml-input"
                  required
                  minLength={20}
                  maxLength={10000}
                  rows={8}
                  value={resume}
                  onKeyDown={submitOnCtrlEnter}
                  onChange={(e) => {
                    setResume(e.target.value);
                    setExIdx(-1);
                    setResult(null);
                  }}
                />
                <div className={`ml-counter${resumeShort ? " warn" : ""}`}>
                  <span>
                    {resumeShort ? "At least 20 characters" : "Looks good"}
                  </span>
                  <span>{resume.length.toLocaleString()} / 10,000</span>
                </div>
              </div>

              <div>
                <div className="ml-field-top">
                  <label htmlFor="ml-job">Job description</label>
                  <button
                    type="button"
                    className="ml-link"
                    onClick={() => {
                      setJob("");
                      setExIdx(-1);
                      setResult(null);
                    }}
                  >
                    <Eraser size={13} /> Clear
                  </button>
                </div>
                <textarea
                  id="ml-job"
                  className="ml-input"
                  required
                  minLength={20}
                  maxLength={10000}
                  rows={8}
                  value={job}
                  onKeyDown={submitOnCtrlEnter}
                  onChange={(e) => {
                    setJob(e.target.value);
                    setExIdx(-1);
                    setResult(null);
                  }}
                />
                <div className={`ml-counter${jobShort ? " warn" : ""}`}>
                  <span>
                    {jobShort ? "At least 20 characters" : "Looks good"}
                  </span>
                  <span>{job.length.toLocaleString()} / 10,000</span>
                </div>
              </div>
            </div>

            <div className="ml-runbar">
              <Button
                type="submit"
                variant="glow"
                loading={testing}
                disabled={!info}
                icon={<Play size={15} />}
              >
                {testing ? "Testing…" : "Run model test"}
              </Button>
              <span className="ml-muted">
                or press <span className="ml-kbd">Ctrl</span> +{" "}
                <span className="ml-kbd">Enter</span>
              </span>
              {!info && (
                <span className="ml-muted">
                  The model needs to finish loading first.
                </span>
              )}
            </div>

            <div ref={resultRef}>{result && <MatchResult r={result} />}</div>
          </form>
        )}
      </div>
    </div>
  );
}
