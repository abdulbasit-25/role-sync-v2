import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { animate } from "animejs";
import {
  Briefcase,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useAuth } from "../auth.jsx";
import { api } from "../api.js";
import Applicants from "../components/Applicants.jsx";
import { Button } from "../components/Buttons.jsx";

/* ============================================================
   Internal CSS, scoped with "aan-".
   ============================================================ */
const css = `
.aan-page {
  --violet: #6d3dff; --pink: #e8337f; --amber: #f59e0b; --cyan: #0ea5e9; --green: #10b981;
  --ink: #1b1236; --muted: #6b6590;
  --line: rgba(60, 30, 140, 0.12); --soft: rgba(109, 61, 255, 0.07);
  --grad: linear-gradient(100deg, #6d3dff 0%, #e8337f 55%, #f59e0b 100%);
  display: flex; flex-direction: column; gap: 18px;
  color: var(--ink); font-family: inherit;
}
.aan-page *, .aan-page *::before, .aan-page *::after { box-sizing: border-box; }
.aan-page h2, .aan-page h3, .aan-page p { margin: 0; }
.aan-muted { color: var(--muted); font-size: 0.92rem; line-height: 1.5; }

/* hero */
.aan-hero {
  position: relative; overflow: hidden;
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 18px;
  padding: 26px 28px; border-radius: 24px; border: 1px solid var(--line);
  background: linear-gradient(120deg, rgba(109,61,255,0.12), rgba(232,51,127,0.07) 55%, rgba(245,158,11,0.08)), #fff;
  box-shadow: 0 18px 40px -26px rgba(60, 30, 140, 0.4);
}
.aan-hero::after { content: ""; position: absolute; right: -60px; top: -80px; width: 250px; height: 250px; border-radius: 50%; background: radial-gradient(circle, rgba(14,165,233,0.16), transparent 70%); pointer-events: none; }
.aan-hero-main { position: relative; z-index: 1; display: flex; align-items: center; gap: 16px; min-width: 0; }
.aan-logo { flex: none; display: grid; place-items: center; width: 54px; height: 54px; border-radius: 17px; color: #fff; background: var(--grad); box-shadow: 0 14px 28px -10px rgba(109,61,255,0.7); }
.aan-hero h2 { font-size: clamp(1.45rem, 3vw, 1.95rem); letter-spacing: -0.03em; line-height: 1.1; }
.aan-hero .aan-muted { margin-top: 6px; max-width: 600px; }
.aan-tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.aan-tag { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 999px; font-size: 0.78rem; font-weight: 600; background: rgba(255,255,255,0.85); border: 1px solid var(--line); color: var(--muted); }
.aan-tag svg { color: var(--violet); }
.aan-hero-act { position: relative; z-index: 1; }

/* banner */
.aan-banner { display: flex; align-items: center; gap: 12px; padding: 12px 14px 12px 16px; border-radius: 14px; font-size: 0.93rem; background: rgba(225,29,72,0.08); border: 1px solid rgba(225,29,72,0.25); color: #be123c; animation: aan-drop 0.35s cubic-bezier(0.2,0.8,0.2,1); }
.aan-banner span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.aan-x { display: grid; place-items: center; width: 28px; height: 28px; border: 0; border-radius: 8px; background: transparent; color: inherit; cursor: pointer; opacity: 0.7; }
.aan-x:hover { opacity: 1; background: rgba(0,0,0,0.06); }
@keyframes aan-drop { from { opacity: 0; transform: translateY(-8px); } }

/* picker */
.aan-pick { display: flex; align-items: flex-end; gap: 10px; flex-wrap: wrap; }
.aan-field { position: relative; flex: 1; min-width: 260px; max-width: 560px; }
.aan-label { display: block; margin-bottom: 7px; font-size: 0.74rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); }
.aan-trigger { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 54px; padding: 8px 14px; border-radius: 16px; border: 1.5px solid var(--line); background: #fff; color: var(--ink); font-family: inherit; text-align: left; cursor: pointer; transition: border-color 0.2s, box-shadow 0.2s; }
.aan-trigger:hover { border-color: rgba(109,61,255,0.45); }
.aan-trigger[aria-expanded="true"] { border-color: var(--violet); box-shadow: 0 0 0 4px rgba(109,61,255,0.12); }
.aan-trigger:focus-visible, .aan-opt:focus-visible { outline: 3px solid rgba(109,61,255,0.4); outline-offset: 2px; }
.aan-trigger .t { flex: 1; min-width: 0; }
.aan-trigger strong, .aan-opt strong { display: block; font-size: 0.95rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.aan-trigger small, .aan-opt small { display: block; color: var(--muted); font-size: 0.82rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.aan-trigger > svg { flex: none; color: var(--muted); transition: transform 0.3s; }
.aan-trigger[aria-expanded="true"] > svg { transform: rotate(180deg); }
.aan-co { flex: none; display: grid; place-items: center; width: 38px; height: 38px; border-radius: 12px; color: #fff; font-weight: 700; font-size: 0.85rem; background: var(--bg, var(--grad)); }

.aan-pop { position: absolute; z-index: 40; left: 0; right: 0; top: calc(100% + 8px); padding: 8px; border-radius: 18px; background: #fff; border: 1px solid var(--line); box-shadow: 0 30px 60px -24px rgba(40,20,100,0.45); animation: aan-pop 0.22s cubic-bezier(0.2,0.8,0.2,1); }
@keyframes aan-pop { from { opacity: 0; transform: translateY(-6px) scale(0.98); } }
.aan-find { position: relative; margin-bottom: 6px; }
.aan-find svg { position: absolute; left: 12px; top: 50%; translate: 0 -50%; color: var(--muted); }
.aan-find input { width: 100%; height: 42px; padding: 0 12px 0 38px; border-radius: 12px; border: 1.5px solid var(--line); background: #fcfbff; color: var(--ink); font: inherit; font-size: 0.92rem; }
.aan-find input:focus { outline: none; border-color: var(--violet); background: #fff; }
.aan-list { max-height: 300px; overflow-y: auto; display: grid; gap: 2px; }
.aan-opt { display: flex; align-items: center; gap: 12px; width: 100%; padding: 9px 10px; border: 0; border-radius: 12px; background: transparent; color: var(--ink); font-family: inherit; text-align: left; cursor: pointer; }
.aan-opt .t { flex: 1; min-width: 0; }
.aan-opt.hi { background: var(--soft); }
.aan-opt[aria-selected="true"] { background: rgba(109,61,255,0.12); }
.aan-opt > svg { color: var(--violet); flex: none; }
.aan-none { padding: 18px; text-align: center; color: var(--muted); font-size: 0.9rem; }
.aan-nav { display: flex; align-items: center; gap: 8px; }
.aan-count { min-width: 56px; text-align: center; color: var(--muted); font-size: 0.85rem; font-weight: 600; }

/* job card */
.aan-card { background: #fff; border: 1px solid var(--line); border-radius: 22px; padding: 24px; box-shadow: 0 14px 34px -26px rgba(60,30,140,0.45); }
.aan-card-head { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; padding-bottom: 18px; border-bottom: 1px dashed var(--line); }
.aan-card-head .aan-co { width: 48px; height: 48px; border-radius: 15px; font-size: 1rem; }
.aan-card-head h3 { font-size: 1.25rem; letter-spacing: -0.02em; }
.aan-card-head .aan-muted { margin-top: 2px; }

/* empty / skeleton */
.aan-empty { display: grid; justify-items: center; gap: 10px; padding: 46px 20px; text-align: center; border: 1.5px dashed rgba(109,61,255,0.28); border-radius: 22px; background: var(--soft); }
.aan-empty .ic { display: grid; place-items: center; width: 54px; height: 54px; border-radius: 17px; background: #fff; color: var(--violet); }
.aan-skel { position: relative; overflow: hidden; border-radius: 16px; background: #ebe6fb; }
.aan-skel::after { content: ""; position: absolute; inset: 0; background: linear-gradient(100deg, transparent 20%, rgba(255,255,255,0.75) 50%, transparent 80%); transform: translateX(-100%); animation: aan-shim 1.4s infinite; }
@keyframes aan-shim { to { transform: translateX(100%); } }

@media (max-width: 640px) {
  .aan-hero { padding: 20px; }
  .aan-card { padding: 18px; }
  .aan-field { max-width: none; }
}
@media (prefers-reduced-motion: reduce) {
  .aan-banner, .aan-pop { animation: none; }
  .aan-skel::after { animation: none; }
}
`;

const COLORS = [
  "linear-gradient(135deg,#6d3dff,#9b7bff)",
  "linear-gradient(135deg,#e8337f,#ff7bb0)",
  "linear-gradient(135deg,#0ea5e9,#67d4ff)",
  "linear-gradient(135deg,#10b981,#6ee7b7)",
  "linear-gradient(135deg,#f59e0b,#fcd34d)",
  "linear-gradient(135deg,#8b5cf6,#e879f9)",
];
const bgFor = (s = "") =>
  COLORS[[...s].reduce((t, c) => t + c.charCodeAt(0), 0) % COLORS.length];
const mark = (s = "") =>
  s
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "J";
const noMotion = () =>
  typeof matchMedia !== "undefined" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- searchable job picker ---------- */
function JobPicker({ jobs, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [hi, setHi] = useState(0);
  const wrap = useRef(null);
  const input = useRef(null);
  const listRef = useRef(null);

  const selected = jobs.find((j) => j.id === value);
  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    return n
      ? jobs.filter((j) => `${j.title} ${j.company}`.toLowerCase().includes(n))
      : jobs;
  }, [jobs, q]);

  useEffect(() => {
    if (!open) return undefined;
    input.current?.focus();
    const onDown = (e) => !wrap.current?.contains(e.target) && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(() => setHi(0), [q, open]);

  useEffect(() => {
    listRef.current?.children[hi]?.scrollIntoView({ block: "nearest" });
  }, [hi]);

  const choose = (job) => {
    if (job) onChange(job.id);
    setOpen(false);
    setQ("");
  };

  const onKey = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHi((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHi((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(filtered[hi]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const index = jobs.findIndex((j) => j.id === value);

  return (
    <div className="aan-pick">
      <div className="aan-field" ref={wrap}>
        <span className="aan-label" id="aan-job-label">
          Job
        </span>
        <button
          type="button"
          className="aan-trigger"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby="aan-job-label"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="aan-co" style={{ "--bg": bgFor(selected?.company) }}>
            {mark(selected?.company)}
          </span>
          <span className="t">
            <strong>{selected?.title || "Select a job"}</strong>
            <small>{selected?.company || ""}</small>
          </span>
          <ChevronDown size={18} />
        </button>

        {open && (
          <div className="aan-pop">
            <div className="aan-find">
              <Search size={16} />
              <input
                ref={input}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={onKey}
                placeholder="Search jobs or companies"
                aria-label="Search jobs"
                role="combobox"
                aria-expanded="true"
                aria-controls="aan-listbox"
              />
            </div>
            <div
              className="aan-list"
              id="aan-listbox"
              role="listbox"
              ref={listRef}
            >
              {filtered.map((job, i) => (
                <button
                  key={job.id}
                  type="button"
                  role="option"
                  aria-selected={job.id === value}
                  className={`aan-opt${i === hi ? " hi" : ""}`}
                  onPointerEnter={() => setHi(i)}
                  onClick={() => choose(job)}
                >
                  <span
                    className="aan-co"
                    style={{ "--bg": bgFor(job.company) }}
                  >
                    {mark(job.company)}
                  </span>
                  <span className="t">
                    <strong>{job.title}</strong>
                    <small>{job.company}</small>
                  </span>
                  {job.id === value && <Check size={16} />}
                </button>
              ))}
              {!filtered.length && (
                <div className="aan-none">No jobs match “{q}”.</div>
              )}
            </div>
          </div>
        )}
      </div>

      {jobs.length > 1 && (
        <div className="aan-nav">
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            pill
            type="button"
            aria-label="Previous job"
            disabled={index <= 0}
            magnetic={false}
            onClick={() => onChange(jobs[index - 1].id)}
          >
            <ChevronLeft size={16} />
          </Button>
          <span className="aan-count">
            {index + 1} / {jobs.length}
          </span>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            pill
            type="button"
            aria-label="Next job"
            disabled={index >= jobs.length - 1}
            magnetic={false}
            onClick={() => onChange(jobs[index + 1].id)}
          >
            <ChevronRight size={16} />
          </Button>
        </div>
      )}
    </div>
  );
}

/* ============================================================ */
export default function ApplicationAnalyzer() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  const cardRef = useRef(null);

  useEffect(() => {
    let active = true;
    const loadJobs = async () => {
      setLoading(true);
      setErr("");
      try {
        const path = user?.role === "admin" ? "/admin/jobs" : "/jobs/mine";
        const result = await api(path);
        if (active) {
          setJobs(result);
          setSelectedJobId((current) =>
            result.some((job) => job.id === current)
              ? current
              : result[0]?.id || "",
          );
        }
      } catch (e) {
        if (active) setErr(e.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadJobs();
    return () => {
      active = false;
    };
  }, [user?.role, reload]);

  const selectedJob = jobs.find((job) => job.id === selectedJobId);

  /* the job card fades up whenever you switch jobs */
  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el || noMotion()) return undefined;
    const a = animate(el, {
      opacity: [0, 1],
      y: [16, 0],
      duration: 550,
      ease: "outExpo",
    });
    return () => a.pause();
  }, [selectedJobId]);

  return (
    <div className="aan-page">
      <style>{css}</style>

      <header className="aan-hero">
        <div className="aan-hero-main">
          <span className="aan-logo">
            <Sparkles size={25} />
          </span>
          <div>
            <h2>Application analyzer</h2>
            <p className="aan-muted">
              Review applicants and run the local model or Groq analysis against
              each applicant&apos;s résumé and the job description.
            </p>
            <div className="aan-tags">
              <span className="aan-tag">
                <Check size={13} /> Local model
              </span>
              <span className="aan-tag">
                <Check size={13} /> Groq analysis
              </span>
              {jobs.length > 0 && (
                <span className="aan-tag">
                  <Briefcase size={13} /> {jobs.length}{" "}
                  {jobs.length === 1 ? "job" : "jobs"}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="aan-hero-act">
          <Button
            variant="outline"
            size="sm"
            type="button"
            loading={loading}
            onClick={() => setReload((n) => n + 1)}
            icon={<RefreshCw size={15} />}
          >
            Refresh jobs
          </Button>
        </div>
      </header>

      {err && (
        <div className="aan-banner" role="alert">
          <CircleAlert size={18} style={{ flex: "none" }} />
          <span>{err}</span>
          <button
            type="button"
            className="aan-x"
            aria-label="Dismiss"
            onClick={() => setErr("")}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {loading && jobs.length === 0 && (
        <>
          <div className="aan-skel" style={{ height: 54, maxWidth: 560 }} />
          <div className="aan-skel" style={{ height: 320 }} />
        </>
      )}

      {jobs.length > 0 && (
        <JobPicker
          jobs={jobs}
          value={selectedJobId}
          onChange={setSelectedJobId}
        />
      )}

      {!loading && !err && jobs.length === 0 && (
        <div className="aan-empty">
          <span className="ic">
            <Briefcase size={24} />
          </span>
          <b>No jobs to analyze yet</b>
          <p className="aan-muted">
            Once a job is posted, its applicants will show up here.
          </p>
        </div>
      )}

      {selectedJob && (
        <section className="aan-card" ref={cardRef}>
          <div className="aan-card-head">
            <span
              className="aan-co"
              style={{ "--bg": bgFor(selectedJob.company) }}
            >
              {mark(selectedJob.company)}
            </span>
            <div>
              <h3>{selectedJob.title}</h3>
              <p className="aan-muted">{selectedJob.company}</p>
            </div>
          </div>
          <Applicants key={selectedJob.id} jobId={selectedJob.id} />
        </section>
      )}
    </div>
  );
}
