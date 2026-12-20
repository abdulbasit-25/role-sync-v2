import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { animate, stagger } from "animejs";
import {
  Briefcase,
  ChevronDown,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { Button } from "../../components/Buttons.jsx";
import { api } from "../../api.js";
import Applicants from "../../components/Applicants.jsx";
import { StatusBadge } from "../../components/ui.jsx";

const FILTERS = ["all", "open", "closed", "suspended"];
const TONES = [
  "#7c3aed",
  "#ec4899",
  "#f59e0b",
  "#0ea5e9",
  "#10b981",
  "#6366f1",
];

const reduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const initials = (s = "") =>
  s
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("") || "?";

const toneFor = (s = "") => {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TONES[h % TONES.length];
};

function Expand({ children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current || reduced()) return;
    animate(ref.current, {
      opacity: [0, 1],
      translateY: [-8, 0],
      duration: 380,
      ease: "outCubic",
    });
  }, []);
  return (
    <div className="rsj-expand" ref={ref}>
      {children}
    </div>
  );
}

export default function AdminJobs() {
  const [jobs, setJobs] = useState([]);
  const [open, setOpen] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const listRef = useRef(null);
  const animated = useRef(false);

  const load = useCallback(
    () =>
      api("/admin/jobs")
        .then(setJobs)
        .catch((e) => setErr(e.message))
        .finally(() => setLoading(false)),
    [],
  );
  useEffect(() => {
    load();
  }, [load]);

  const act = async (id, fn) => {
    setErr("");
    setBusy(id);
    try {
      await fn();
      await load();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(null);
    }
  };
  const setStatus = (j, status) =>
    act(j.id, () =>
      api(`/jobs/${j.id}/status`, { method: "PATCH", body: { status } }),
    );
  const remove = (j) =>
    window.confirm("Delete this job and its applications?") &&
    act(j.id, () => api(`/jobs/${j.id}`, { method: "DELETE" }));

  const counts = useMemo(() => {
    const c = { all: jobs.length, open: 0, closed: 0, suspended: 0 };
    jobs.forEach((j) => {
      if (c[j.status] !== undefined) c[j.status] += 1;
    });
    return c;
  }, [jobs]);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return jobs.filter(
      (j) =>
        (filter === "all" || j.status === filter) &&
        (!t ||
          [j.title, j.company, j.recruiter_name].some((v) =>
            (v || "").toLowerCase().includes(t),
          )),
    );
  }, [jobs, filter, q]);

  const totalApplicants = jobs.reduce(
    (n, j) => n + (Number(j.applicant_count) || 0),
    0,
  );

  // stagger cards in on first load only
  useEffect(() => {
    if (
      loading ||
      animated.current ||
      !jobs.length ||
      reduced() ||
      !listRef.current
    )
      return;
    animated.current = true;
    animate(listRef.current.querySelectorAll(".rsj-card"), {
      opacity: [0, 1],
      translateY: [16, 0],
      delay: stagger(50),
      duration: 560,
      ease: "outCubic",
    });
  }, [loading, jobs.length]);

  return (
    <div className="rsj">
      <style>{CSS}</style>

      <header className="rsj-hero">
        <div className="rsj-glow" aria-hidden="true" />
        <div className="rsj-hero-text">
          <span className="rsj-eyebrow">
            <Briefcase size={13} /> Admin · Moderation
          </span>
          <h2>All jobs</h2>
          <p>
            Review every posting, change its status, inspect applicants or
            remove it.
          </p>
        </div>
        <div className="rsj-hero-stats">
          <div>
            <b>{jobs.length.toLocaleString()}</b>
            <span>Jobs</span>
          </div>
          <div>
            <b>{counts.open.toLocaleString()}</b>
            <span>Open</span>
          </div>
          <div>
            <b>{totalApplicants.toLocaleString()}</b>
            <span>Applicants</span>
          </div>
        </div>
      </header>

      {err && (
        <div className="rsj-banner" role="alert">
          <span>{err}</span>
          <button type="button" aria-label="Dismiss" onClick={() => setErr("")}>
            <X size={15} />
          </button>
        </div>
      )}

      <div className="rsj-toolbar">
        <label className="rsj-search">
          <Search size={16} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search title, company or recruiter"
            aria-label="Search jobs"
          />
          {q && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQ("")}
            >
              <X size={14} />
            </button>
          )}
        </label>
        <div className="rsj-chips" role="tablist" aria-label="Filter by status">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              className={`rsj-chip ${filter === f ? "on" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f}
              <em>{counts[f]}</em>
            </button>
          ))}
        </div>
        <Button
          variant="soft"
          size="sm"
          loading={loading}
          onClick={() => {
            setLoading(true);
            load();
          }}
          icon={<RefreshCw size={15} />}
        >
          Refresh
        </Button>
      </div>

      {loading && !jobs.length && (
        <div className="rsj-list">
          {[0, 1, 2].map((i) => (
            <div className="rsj-card rsj-skelcard" key={i}>
              <div
                className="rsj-skel"
                style={{ width: 46, height: 46, borderRadius: 14 }}
              />
              <div style={{ flex: 1 }}>
                <div
                  className="rsj-skel"
                  style={{ width: "40%", height: 16 }}
                />
                <div
                  className="rsj-skel"
                  style={{ width: "65%", height: 12, marginTop: 10 }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && !jobs.length && (
        <div className="rsj-card rsj-empty">
          <div className="rsj-empty-icon">
            <Briefcase size={26} />
          </div>
          <h3>No jobs yet</h3>
          <p>Postings created by recruiters will show up here.</p>
        </div>
      )}

      {!loading && jobs.length > 0 && !shown.length && (
        <div className="rsj-card rsj-empty">
          <div className="rsj-empty-icon">
            <Search size={26} />
          </div>
          <h3>No matching jobs</h3>
          <p>Try a different search or status filter.</p>
          <Button
            variant="soft"
            size="sm"
            onClick={() => {
              setQ("");
              setFilter("all");
            }}
          >
            Clear filters
          </Button>
        </div>
      )}

      <div className="rsj-list" ref={listRef}>
        {shown.map((j) => {
          const isOpen = open === j.id;
          const c = toneFor(j.company || j.title);
          return (
            <article
              className={`rsj-card ${busy === j.id ? "busy" : ""} ${isOpen ? "expanded" : ""}`}
              key={j.id}
            >
              <div className="rsj-row">
                <div className="rsj-main">
                  <div
                    className="rsj-avatar"
                    style={{
                      background: `linear-gradient(135deg, ${c}, color-mix(in srgb, ${c} 55%, #ec4899))`,
                    }}
                  >
                    {initials(j.company || j.title)}
                  </div>
                  <div className="rsj-info">
                    <h3>
                      <span className="rsj-title">{j.title}</span>
                      <StatusBadge status={j.status} />
                    </h3>
                    <div className="rsj-meta">
                      <span>{j.company}</span>
                      <i />
                      <span>posted by {j.recruiter_name}</span>
                      <i />
                      <span className="rsj-count">
                        <Users size={13} /> {j.applicant_count} applicant
                        {Number(j.applicant_count) === 1 ? "" : "s"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rsj-actions">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setOpen(isOpen ? null : j.id)}
                    iconRight={
                      <ChevronDown
                        size={15}
                        className={`rsj-caret ${isOpen ? "up" : ""}`}
                      />
                    }
                  >
                    {isOpen ? "Hide applicants" : "Applicants"}
                  </Button>
                  <select
                    className="rsj-select"
                    value={j.status}
                    disabled={busy === j.id}
                    onChange={(e) => setStatus(j, e.target.value)}
                    aria-label={`Status for ${j.title}`}
                  >
                    <option>open</option>
                    <option>closed</option>
                    <option>suspended</option>
                  </select>
                  <Button
                    variant="danger"
                    size="sm"
                    loading={busy === j.id}
                    onClick={() => remove(j)}
                    icon={<Trash2 size={15} />}
                  >
                    Delete
                  </Button>
                </div>
              </div>

              {isOpen && (
                <Expand>
                  <Applicants jobId={j.id} />
                </Expand>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

const CSS = `
.rsj{
  --violet:#7c3aed; --pink:#ec4899; --amber:#f59e0b; --rose:#f43f5e;
  --ink:#1e1b4b; --muted:#6b6894; --line:rgba(99,82,200,.14);
  display:flex; flex-direction:column; gap:18px; color:var(--ink);
}
.rsj *{box-sizing:border-box}
.rsj h2,.rsj h3,.rsj p{margin:0}

.rsj-hero{
  position:relative; overflow:hidden; display:flex; align-items:center; justify-content:space-between; gap:20px; flex-wrap:wrap;
  padding:26px 28px; border-radius:24px; border:1px solid var(--line);
  background:linear-gradient(135deg,#fff 0%,#f5f0ff 55%,#fdf0f8 100%);
  box-shadow:0 18px 40px -26px rgba(124,58,237,.45);
}
.rsj-glow{position:absolute; right:-60px; top:-80px; width:280px; height:280px; border-radius:50%; pointer-events:none;
  background:radial-gradient(circle,rgba(236,72,153,.2),rgba(124,58,237,.12) 55%,transparent 70%)}
.rsj-hero-text{position:relative; display:flex; flex-direction:column; gap:8px; min-width:0}
.rsj-hero-text h2{
  font-size:clamp(24px,3.2vw,32px); font-weight:700; letter-spacing:-.02em; line-height:1.1;
  background:linear-gradient(90deg,var(--violet),var(--pink) 60%,var(--amber));
  -webkit-background-clip:text; background-clip:text; color:transparent;
}
.rsj-hero-text p{color:var(--muted); font-size:14.5px; line-height:1.5; max-width:480px}
.rsj-eyebrow{
  display:inline-flex; align-items:center; gap:6px; align-self:flex-start; padding:5px 11px; border-radius:999px;
  font-size:11.5px; font-weight:700; letter-spacing:.05em; text-transform:uppercase; color:var(--violet);
  background:rgba(124,58,237,.1); border:1px solid rgba(124,58,237,.18);
}
.rsj-hero-stats{position:relative; display:flex; gap:10px}
.rsj-hero-stats > div{
  display:flex; flex-direction:column; align-items:center; min-width:88px; padding:12px 16px; border-radius:16px;
  background:rgba(255,255,255,.8); border:1px solid var(--line);
}
.rsj-hero-stats b{font-size:22px; font-weight:700; letter-spacing:-.02em; font-variant-numeric:tabular-nums}
.rsj-hero-stats span{font-size:12px; color:var(--muted); font-weight:600}

.rsj-banner{
  display:flex; align-items:center; justify-content:space-between; gap:12px; padding:12px 16px; border-radius:14px;
  background:#fff1f3; border:1px solid #fecdd3; color:#be123c; font-size:14px; font-weight:500;
}
.rsj-banner button{display:grid; place-items:center; width:26px; height:26px; border-radius:8px; border:0; cursor:pointer; background:transparent; color:inherit}
.rsj-banner button:hover{background:rgba(244,63,94,.12)}

.rsj-toolbar{display:flex; align-items:center; gap:12px; flex-wrap:wrap}
.rsj-search{
  display:flex; align-items:center; gap:8px; flex:1 1 260px; min-width:0; padding:0 12px; height:40px; border-radius:12px;
  background:#fff; border:1px solid var(--line); color:var(--muted); transition:border-color .2s, box-shadow .2s;
}
.rsj-search:focus-within{border-color:var(--violet); box-shadow:0 0 0 4px rgba(124,58,237,.12)}
.rsj-search input{flex:1; min-width:0; border:0; outline:0; background:transparent; font:inherit; font-size:14px; color:var(--ink)}
.rsj-search button{display:grid; place-items:center; width:22px; height:22px; border-radius:6px; border:0; cursor:pointer; background:rgba(99,82,200,.1); color:var(--muted)}
.rsj-chips{display:flex; gap:6px; padding:4px; border-radius:14px; background:rgba(124,58,237,.06); border:1px solid var(--line); overflow-x:auto}
.rsj-chip{
  display:inline-flex; align-items:center; gap:7px; height:32px; padding:0 12px; border:0; border-radius:10px; cursor:pointer;
  font:inherit; font-size:13px; font-weight:600; text-transform:capitalize; white-space:nowrap; color:var(--muted); background:transparent;
  transition:background .2s, color .2s, box-shadow .2s;
}
.rsj-chip em{font-style:normal; font-size:11.5px; padding:1px 7px; border-radius:999px; background:rgba(99,82,200,.1)}
.rsj-chip:hover{color:var(--ink)}
.rsj-chip.on{background:#fff; color:var(--violet); box-shadow:0 4px 12px -6px rgba(124,58,237,.5)}
.rsj-chip.on em{background:rgba(124,58,237,.12)}

.rsj-list{display:flex; flex-direction:column; gap:14px}
.rsj-card{
  background:#fff; border:1px solid var(--line); border-radius:20px; padding:18px 20px;
  box-shadow:0 10px 30px -22px rgba(79,60,170,.45); transition:transform .25s, box-shadow .25s, border-color .25s, opacity .2s;
}
.rsj-card:hover{border-color:rgba(124,58,237,.3); box-shadow:0 18px 36px -24px rgba(124,58,237,.5)}
.rsj-card.expanded{border-color:rgba(124,58,237,.4)}
.rsj-card.busy{opacity:.7; pointer-events:none}
.rsj-row{display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap}
.rsj-main{display:flex; align-items:center; gap:14px; min-width:0; flex:1 1 320px}
.rsj-avatar{
  flex:none; display:grid; place-items:center; width:46px; height:46px; border-radius:14px; color:#fff;
  font-weight:700; font-size:15px; letter-spacing:.02em; box-shadow:0 8px 18px -10px rgba(124,58,237,.7);
}
.rsj-info{min-width:0}
.rsj-info h3{display:flex; align-items:center; gap:10px; flex-wrap:wrap; font-size:16.5px; font-weight:700; letter-spacing:-.01em}
.rsj-title{min-width:0; overflow-wrap:anywhere}
.rsj-meta{display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-top:5px; font-size:13px; color:var(--muted)}
.rsj-meta i{width:3px; height:3px; border-radius:50%; background:currentColor; opacity:.5}
.rsj-count{display:inline-flex; align-items:center; gap:5px; font-weight:600; color:var(--violet)}
.rsj-actions{display:flex; align-items:center; gap:10px; flex-wrap:wrap}
.rsj-caret{transition:transform .25s}
.rsj-caret.up{transform:rotate(180deg)}
.rsj-select{
  height:36px; padding:0 30px 0 12px; border-radius:11px; border:1px solid var(--line); background:#fff; color:var(--ink);
  font:inherit; font-size:13px; font-weight:600; text-transform:capitalize; cursor:pointer; appearance:none;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b6894' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat:no-repeat; background-position:right 10px center; transition:border-color .2s, box-shadow .2s;
}
.rsj-select:hover{border-color:rgba(124,58,237,.4)}
.rsj-select:focus{outline:0; border-color:var(--violet); box-shadow:0 0 0 4px rgba(124,58,237,.12)}
.rsj-select:disabled{opacity:.6; cursor:wait}
.rsj-select option{text-transform:capitalize}
.rsj-expand{margin-top:16px; padding-top:16px; border-top:1px dashed var(--line)}

.rsj-empty{display:flex; flex-direction:column; align-items:center; gap:10px; text-align:center; padding:44px 24px}
.rsj-empty h3{font-size:18px; font-weight:700}
.rsj-empty p{color:var(--muted); font-size:14px; max-width:360px; margin-bottom:4px}
.rsj-empty-icon{display:grid; place-items:center; width:58px; height:58px; border-radius:18px; color:var(--violet); background:rgba(124,58,237,.08); border:1px solid rgba(124,58,237,.18)}
.rsj-skelcard{display:flex; align-items:center; gap:14px}
.rsj-skel{border-radius:10px; background:linear-gradient(90deg,#efeafc 25%,#f8f5ff 50%,#efeafc 75%); background-size:200% 100%; animation:rsj-shimmer 1.4s infinite linear}
@keyframes rsj-shimmer{from{background-position:200% 0}to{background-position:-200% 0}}

@media (max-width:640px){
  .rsj-hero{padding:20px}
  .rsj-hero-stats{width:100%}
  .rsj-hero-stats > div{flex:1; min-width:0}
  .rsj-card{padding:16px}
  .rsj-actions{width:100%}
}
@media (prefers-reduced-motion:reduce){
  .rsj *,.rsj *::before,.rsj *::after{animation:none !important; transition:none !important}
}
`;
