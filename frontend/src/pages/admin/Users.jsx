import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { animate, stagger } from "animejs";
import {
  ArrowUpDown,
  Ban,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Pause,
  RefreshCw,
  Search,
  Undo2,
  Users as UsersIcon,
  X,
} from "lucide-react";
import { api } from "../../api.js";
import { Button } from "../../components/Buttons.jsx";

/* ============================================================
   Internal CSS, scoped with "usr-".
   ============================================================ */
const css = `
.usr-page {
  --violet: #6d3dff; --pink: #e8337f; --amber: #f59e0b; --cyan: #0ea5e9;
  --green: #10b981; --red: #e11d48;
  --ink: #1b1236; --muted: #6b6590;
  --line: rgba(60, 30, 140, 0.12); --soft: rgba(109, 61, 255, 0.07);
  --grad: linear-gradient(100deg, #6d3dff 0%, #e8337f 55%, #f59e0b 100%);
  display: flex; flex-direction: column; gap: 18px;
  color: var(--ink); font-family: inherit;
}
.usr-page *, .usr-page *::before, .usr-page *::after { box-sizing: border-box; }
.usr-page h2, .usr-page h3, .usr-page p { margin: 0; }
.usr-muted { color: var(--muted); font-size: 0.92rem; line-height: 1.5; }

/* hero */
.usr-hero {
  position: relative; overflow: hidden;
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 18px;
  padding: 24px 28px; border-radius: 24px; border: 1px solid var(--line);
  background: linear-gradient(120deg, rgba(109,61,255,0.12), rgba(232,51,127,0.07) 55%, rgba(245,158,11,0.08)), #fff;
  box-shadow: 0 18px 40px -26px rgba(60, 30, 140, 0.4);
}
.usr-hero::after { content: ""; position: absolute; right: -60px; top: -80px; width: 240px; height: 240px; border-radius: 50%; background: radial-gradient(circle, rgba(232,51,127,0.16), transparent 70%); pointer-events: none; }
.usr-hero-main { position: relative; z-index: 1; display: flex; align-items: center; gap: 16px; }
.usr-logo { flex: none; display: grid; place-items: center; width: 52px; height: 52px; border-radius: 16px; color: #fff; background: var(--grad); box-shadow: 0 14px 28px -10px rgba(109,61,255,0.7); }
.usr-hero h2 { font-size: clamp(1.45rem, 3vw, 1.9rem); letter-spacing: -0.03em; line-height: 1.1; }
.usr-hero .usr-muted { margin-top: 5px; }
.usr-hero-act { position: relative; z-index: 1; }

/* banner */
.usr-banner { display: flex; align-items: center; gap: 12px; padding: 12px 14px 12px 16px; border-radius: 14px; font-size: 0.93rem; background: rgba(225,29,72,0.08); border: 1px solid rgba(225,29,72,0.25); color: #be123c; animation: usr-drop 0.35s cubic-bezier(0.2,0.8,0.2,1); }
.usr-banner span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.usr-x { display: grid; place-items: center; width: 28px; height: 28px; border: 0; border-radius: 8px; background: transparent; color: inherit; cursor: pointer; opacity: 0.7; }
.usr-x:hover { opacity: 1; background: rgba(0,0,0,0.06); }
@keyframes usr-drop { from { opacity: 0; transform: translateY(-8px); } }

/* toolbar */
.usr-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
.usr-seg { display: inline-flex; flex-wrap: wrap; gap: 4px; padding: 5px; border-radius: 16px; background: var(--soft); border: 1px solid var(--line); }
.usr-seg button { height: 38px; padding: 0 16px; border: 0; border-radius: 12px; background: transparent; color: var(--muted); font-family: inherit; font-weight: 600; font-size: 0.9rem; cursor: pointer; transition: all 0.25s; }
.usr-seg button:hover { color: var(--ink); }
.usr-seg button[aria-pressed="true"] { color: #fff; background: var(--grad); box-shadow: 0 10px 20px -10px rgba(109,61,255,0.9); }
.usr-seg button:focus-visible, .usr-chip:focus-visible, .usr-act button:focus-visible, .usr-th:focus-visible, .usr-pg:focus-visible { outline: 3px solid rgba(109,61,255,0.4); outline-offset: 2px; }
.usr-search { position: relative; flex: 1; min-width: 220px; max-width: 360px; }
.usr-search svg { position: absolute; left: 14px; top: 50%; translate: 0 -50%; color: var(--muted); pointer-events: none; }
.usr-search input { width: 100%; height: 44px; padding: 0 40px 0 42px; border-radius: 14px; border: 1.5px solid var(--line); background: #fff; color: var(--ink); font: inherit; font-size: 0.94rem; transition: border-color 0.2s, box-shadow 0.2s; }
.usr-search input:focus { outline: none; border-color: var(--violet); box-shadow: 0 0 0 4px rgba(109,61,255,0.12); }
.usr-search button { position: absolute; right: 8px; top: 50%; translate: 0 -50%; display: grid; place-items: center; width: 28px; height: 28px; border: 0; border-radius: 8px; background: transparent; color: var(--muted); cursor: pointer; }
.usr-search button:hover { background: var(--soft); color: var(--ink); }

/* status chips */
.usr-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.usr-chip { display: inline-flex; align-items: center; gap: 8px; height: 36px; padding: 0 14px; border-radius: 999px; border: 1.5px solid var(--line); background: #fff; color: var(--muted); font-family: inherit; font-weight: 600; font-size: 0.86rem; cursor: pointer; transition: all 0.2s; }
.usr-chip i { width: 9px; height: 9px; border-radius: 50%; background: var(--c, #94a3b8); }
.usr-chip b { padding: 1px 8px; border-radius: 999px; font-size: 0.76rem; background: var(--soft); color: var(--ink); }
.usr-chip:hover { color: var(--ink); border-color: rgba(109,61,255,0.4); }
.usr-chip[aria-pressed="true"] { color: var(--ink); border-color: var(--c, var(--violet)); background: color-mix(in srgb, var(--c, var(--violet)) 9%, #fff); }

/* table card */
.usr-card { background: #fff; border: 1px solid var(--line); border-radius: 22px; box-shadow: 0 14px 34px -26px rgba(60,30,140,0.45); overflow: hidden; }
.usr-scroll { overflow-x: auto; }
.usr-table { width: 100%; border-collapse: collapse; min-width: 720px; }
.usr-table thead th { position: sticky; top: 0; padding: 0; text-align: left; background: #faf8ff; border-bottom: 1px solid var(--line); }
.usr-th { display: inline-flex; align-items: center; gap: 6px; width: 100%; padding: 14px 18px; border: 0; background: transparent; color: var(--muted); font-family: inherit; font-size: 0.74rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; cursor: pointer; }
.usr-th:hover { color: var(--violet); }
.usr-th.on { color: var(--violet); }
.usr-plain { display: block; padding: 14px 18px; color: var(--muted); font-size: 0.74rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; }
.usr-table td { padding: 14px 18px; border-bottom: 1px solid rgba(60,30,140,0.07); vertical-align: middle; font-size: 0.93rem; }
.usr-table tbody tr { transition: background 0.2s; }
.usr-table tbody tr:hover { background: rgba(109,61,255,0.04); }
.usr-table tbody tr:last-child td { border-bottom: 0; }
.usr-who { display: flex; align-items: center; gap: 12px; min-width: 0; }
.usr-av { flex: none; display: grid; place-items: center; width: 38px; height: 38px; border-radius: 12px; color: #fff; font-weight: 700; font-size: 0.85rem; background: var(--bg, var(--grad)); }
.usr-who strong { display: block; font-size: 0.95rem; }
.usr-email { color: var(--muted); overflow-wrap: anywhere; }
.usr-role { display: inline-flex; padding: 4px 12px; border-radius: 999px; font-size: 0.8rem; font-weight: 600; text-transform: capitalize; background: var(--soft); color: var(--violet); }
.usr-role.recruiter { background: rgba(14,165,233,0.12); color: #0369a1; }
.usr-role.admin { background: rgba(245,158,11,0.15); color: #b45309; }
.usr-badge { display: inline-flex; align-items: center; gap: 7px; padding: 4px 12px; border-radius: 999px; font-size: 0.8rem; font-weight: 600; text-transform: capitalize; background: color-mix(in srgb, var(--c) 13%, #fff); color: color-mix(in srgb, var(--c) 70%, #000); }
.usr-badge i { width: 7px; height: 7px; border-radius: 50%; background: var(--c); }

/* status switch */
.usr-act { display: inline-flex; padding: 3px; border-radius: 12px; background: var(--soft); border: 1px solid var(--line); }
.usr-act button { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 11px; border: 0; border-radius: 9px; background: transparent; color: var(--muted); font-family: inherit; font-weight: 600; font-size: 0.8rem; text-transform: capitalize; cursor: pointer; transition: all 0.2s; }
.usr-act button:hover:not(:disabled):not([aria-pressed="true"]) { color: var(--ink); background: rgba(255,255,255,0.8); }
.usr-act button[aria-pressed="true"] { color: #fff; background: var(--c); box-shadow: 0 8px 16px -8px var(--c); cursor: default; }
.usr-act button:disabled { opacity: 0.55; cursor: not-allowed; }
.usr-act.busy { opacity: 0.6; pointer-events: none; }
.usr-dash { color: var(--muted); }

/* footer / pager */
.usr-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 18px; border-top: 1px solid var(--line); background: #faf8ff; }
.usr-pager { display: flex; align-items: center; gap: 6px; }
.usr-pg { min-width: 36px; height: 36px; padding: 0 8px; border-radius: 11px; border: 1px solid var(--line); background: #fff; color: var(--muted); font-family: inherit; font-weight: 600; font-size: 0.88rem; cursor: pointer; transition: all 0.2s; display: inline-grid; place-items: center; }
.usr-pg:hover:not(:disabled) { color: var(--violet); border-color: rgba(109,61,255,0.5); }
.usr-pg.on { color: #fff; border-color: transparent; background: var(--grad); }
.usr-pg:disabled { opacity: 0.45; cursor: not-allowed; }

/* empty / skeleton */
.usr-empty { display: grid; justify-items: center; gap: 10px; padding: 48px 20px; text-align: center; }
.usr-empty .ic { display: grid; place-items: center; width: 54px; height: 54px; border-radius: 17px; background: var(--soft); color: var(--violet); }
.usr-skel-row td { padding: 16px 18px; }
.usr-skel { position: relative; overflow: hidden; height: 16px; border-radius: 8px; background: #ebe6fb; }
.usr-skel::after { content: ""; position: absolute; inset: 0; background: linear-gradient(100deg, transparent 20%, rgba(255,255,255,0.75) 50%, transparent 80%); transform: translateX(-100%); animation: usr-shim 1.4s infinite; }
@keyframes usr-shim { to { transform: translateX(100%); } }

/* toast */
.usr-toast { position: fixed; z-index: 90; left: 50%; bottom: 24px; translate: -50% 0; display: flex; align-items: center; gap: 12px; max-width: min(92vw, 520px); padding: 12px 14px 12px 18px; border-radius: 16px; background: rgba(20,9,46,0.95); color: #fff; font-size: 0.92rem; box-shadow: 0 24px 44px -14px rgba(20,9,46,0.6); animation: usr-up 0.4s cubic-bezier(0.2,0.8,0.2,1); }
.usr-toast svg { flex: none; color: #6ee7b7; }
.usr-toast button.undo { display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 12px; border: 0; border-radius: 10px; background: rgba(255,255,255,0.14); color: #fff; font-family: inherit; font-weight: 600; font-size: 0.84rem; cursor: pointer; }
.usr-toast button.undo:hover { background: rgba(255,255,255,0.24); }
@keyframes usr-up { from { opacity: 0; transform: translateY(14px); } }

/* confirm dialog */
.usr-veil { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; padding: 20px; background: rgba(30,20,60,0.4); -webkit-backdrop-filter: blur(5px); backdrop-filter: blur(5px); animation: usr-fade 0.2s; }
@keyframes usr-fade { from { opacity: 0; } }
.usr-dialog { width: min(440px, 100%); padding: 26px; border-radius: 24px; background: #fff; box-shadow: 0 40px 80px -30px rgba(40,20,100,0.55); animation: usr-pop 0.35s cubic-bezier(0.2,0.8,0.2,1); }
@keyframes usr-pop { from { opacity: 0; transform: scale(0.94) translateY(10px); } }
.usr-dialog .ic { display: grid; place-items: center; width: 50px; height: 50px; margin-bottom: 14px; border-radius: 16px; color: var(--c); background: color-mix(in srgb, var(--c) 14%, #fff); }
.usr-dialog h3 { font-size: 1.25rem; letter-spacing: -0.02em; }
.usr-dialog p { margin-top: 8px; color: var(--muted); line-height: 1.55; }
.usr-dialog p b { color: var(--ink); }
.usr-dialog-act { display: flex; justify-content: flex-end; gap: 10px; margin-top: 22px; }

@media (max-width: 760px) {
  .usr-table { min-width: 0; }
  .usr-table thead { display: none; }
  .usr-table, .usr-table tbody, .usr-table tr, .usr-table td { display: block; width: 100%; }
  .usr-table tr { padding: 14px 16px; border-bottom: 1px solid rgba(60,30,140,0.08); }
  .usr-table td { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 6px 0; border: 0; }
  .usr-table td::before { content: attr(data-label); color: var(--muted); font-size: 0.72rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
  .usr-table td.who::before { display: none; }
  .usr-hero { padding: 20px; }
}
@media (prefers-reduced-motion: reduce) {
  .usr-banner, .usr-toast, .usr-veil, .usr-dialog { animation: none; }
  .usr-skel::after { animation: none; }
}
`;

const STATUS = {
  active: { c: "#10b981", icon: Check },
  suspended: { c: "#f59e0b", icon: Pause },
  banned: { c: "#e11d48", icon: Ban },
};
const STATUSES = ["active", "suspended", "banned"];
const ROLES = [
  ["", "All roles"],
  ["job_seeker", "Job seekers"],
  ["recruiter", "Recruiters"],
  ["admin", "Admins"],
];
const AVATARS = [
  "linear-gradient(135deg,#6d3dff,#9b7bff)",
  "linear-gradient(135deg,#e8337f,#ff7bb0)",
  "linear-gradient(135deg,#0ea5e9,#67d4ff)",
  "linear-gradient(135deg,#10b981,#6ee7b7)",
  "linear-gradient(135deg,#f59e0b,#fcd34d)",
  "linear-gradient(135deg,#8b5cf6,#e879f9)",
];
const PAGE = 10;

const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "U";
const avatarBg = (seed = "") =>
  AVATARS[[...seed].reduce((t, c) => t + c.charCodeAt(0), 0) % AVATARS.length];
const roleLabel = (r = "") => r.replace(/_/g, " ");
const noMotion = () =>
  typeof matchMedia !== "undefined" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

function Badge({ status }) {
  const meta = STATUS[status] || { c: "#94a3b8" };
  return (
    <span className="usr-badge" style={{ "--c": meta.c }}>
      <i />
      {status}
    </span>
  );
}

/* ============================================================ */
export default function Users() {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [st, setSt] = useState("");
  const [sort, setSort] = useState({ key: "name", dir: 1 });
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState("");
  const [toast, setToast] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const bodyRef = useRef(null);
  const confirmBtn = useRef(null);

  const load = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      setUsers(await api(`/admin/users?role=${role}`));
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErr("");
    api(`/admin/users?role=${role}`)
      .then((r) => active && setUsers(r))
      .catch((e) => active && setErr(e.message))
      .finally(() => active && setLoading(false));
    setPage(1);
    return () => {
      active = false;
    };
  }, [role]);

  useEffect(() => setPage(1), [q, st, sort]);

  /* toast timer */
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 7000);
    return () => clearTimeout(t);
  }, [toast]);

  /* confirm dialog: focus and Escape */
  useEffect(() => {
    if (!confirm) return undefined;
    confirmBtn.current?.focus();
    const onKey = (e) => e.key === "Escape" && setConfirm(null);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [confirm]);

  const counts = useMemo(
    () => ({
      "": users.length,
      active: users.filter((u) => u.status === "active").length,
      suspended: users.filter((u) => u.status === "suspended").length,
      banned: users.filter((u) => u.status === "banned").length,
    }),
    [users],
  );

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = users.filter(
      (u) =>
        (!st || u.status === st) &&
        (!needle || `${u.name} ${u.email}`.toLowerCase().includes(needle)),
    );
    const k = sort.key;
    return [...list].sort(
      (a, b) =>
        String(a[k] ?? "").localeCompare(String(b[k] ?? ""), undefined, {
          sensitivity: "base",
        }) * sort.dir,
    );
  }, [users, q, st, sort]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, totalPages);
  const pageRows = rows.slice((current - 1) * PAGE, current * PAGE);

  /* rows slide in whenever the visible set changes */
  useLayoutEffect(() => {
    const root = bodyRef.current;
    if (!root || noMotion() || loading) return undefined;
    const els = root.querySelectorAll("tr");
    if (!els.length) return undefined;
    const a = animate(els, {
      opacity: [0, 1],
      y: [10, 0],
      delay: stagger(35),
      duration: 450,
      ease: "outExpo",
    });
    return () => a.pause();
  }, [current, role, st, q, sort, loading]);

  const applyStatus = async (u, status, previous) => {
    setErr("");
    setBusyId(u.id);
    try {
      await api(`/admin/users/${u.id}/status`, {
        method: "PATCH",
        body: { status },
      });
      setUsers((list) =>
        list.map((x) => (x.id === u.id ? { ...x, status } : x)),
      );
      setToast({
        msg: (
          <>
            <b>{u.name}</b> is now {status}.
          </>
        ),
        undo: previous
          ? () => {
              setToast(null);
              applyStatus(u, previous, null);
            }
          : null,
      });
      load(true);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusyId("");
    }
  };

  const requestStatus = (u, status) => {
    if (status === u.status) return;
    if (status === "active") applyStatus(u, status, u.status);
    else setConfirm({ user: u, status });
  };

  const toggleSort = (key) =>
    setSort((s) => (s.key === key ? { key, dir: -s.dir } : { key, dir: 1 }));

  const SortTh = ({ k, children }) => (
    <th
      aria-sort={
        sort.key === k ? (sort.dir === 1 ? "ascending" : "descending") : "none"
      }
    >
      <button
        type="button"
        className={`usr-th${sort.key === k ? " on" : ""}`}
        onClick={() => toggleSort(k)}
      >
        {children}
        <ArrowUpDown size={13} />
      </button>
    </th>
  );

  const cMeta = confirm ? STATUS[confirm.status] : null;

  return (
    <div className="usr-page">
      <style>{css}</style>

      <header className="usr-hero">
        <div className="usr-hero-main">
          <span className="usr-logo">
            <UsersIcon size={24} />
          </span>
          <div>
            <h2>Users</h2>
            <p className="usr-muted">
              Search accounts and manage who can access the platform.
            </p>
          </div>
        </div>
        <div className="usr-hero-act">
          <Button
            variant="outline"
            size="sm"
            type="button"
            loading={loading}
            onClick={() => load()}
            icon={<RefreshCw size={15} />}
          >
            Refresh
          </Button>
        </div>
      </header>

      {err && (
        <div className="usr-banner" role="alert">
          <CircleAlert size={18} style={{ flex: "none" }} />
          <span>{err}</span>
          <button
            type="button"
            className="usr-x"
            aria-label="Dismiss"
            onClick={() => setErr("")}
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="usr-bar">
        <div className="usr-seg" role="group" aria-label="Filter by role">
          {ROLES.map(([value, text]) => (
            <button
              key={value || "all"}
              type="button"
              aria-pressed={role === value}
              onClick={() => setRole(value)}
            >
              {text}
            </button>
          ))}
        </div>
        <div className="usr-search">
          <Search size={17} />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name or email"
            aria-label="Search users"
          />
          {q && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQ("")}
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      <div className="usr-chips" role="group" aria-label="Filter by status">
        {[
          ["", "All"],
          ...STATUSES.map((s) => [s, s[0].toUpperCase() + s.slice(1)]),
        ].map(([value, text]) => (
          <button
            key={value || "all"}
            type="button"
            className="usr-chip"
            style={{ "--c": STATUS[value]?.c }}
            aria-pressed={st === value}
            onClick={() => setSt(value)}
          >
            {value && <i />}
            {text}
            <b>{counts[value]}</b>
          </button>
        ))}
      </div>

      <section className="usr-card">
        <div className="usr-scroll">
          <table className="usr-table">
            <thead>
              <tr>
                <SortTh k="name">Name</SortTh>
                <SortTh k="email">Email</SortTh>
                <SortTh k="role">Role</SortTh>
                <SortTh k="status">Status</SortTh>
                <th>
                  <span className="usr-plain">Change status</span>
                </th>
              </tr>
            </thead>
            <tbody ref={bodyRef}>
              {loading &&
                [0, 1, 2, 3, 4].map((i) => (
                  <tr className="usr-skel-row" key={i}>
                    {[0, 1, 2, 3, 4].map((j) => (
                      <td key={j}>
                        <div
                          className="usr-skel"
                          style={{ width: j === 0 ? "70%" : "55%" }}
                        />
                      </td>
                    ))}
                  </tr>
                ))}

              {!loading &&
                pageRows.map((u) => (
                  <tr key={u.id}>
                    <td className="who" data-label="Name">
                      <div className="usr-who">
                        <span
                          className="usr-av"
                          style={{ "--bg": avatarBg(u.email || u.name) }}
                        >
                          {initials(u.name)}
                        </span>
                        <strong>{u.name}</strong>
                      </div>
                    </td>
                    <td data-label="Email" className="usr-email">
                      {u.email}
                    </td>
                    <td data-label="Role">
                      <span className={`usr-role ${u.role}`}>
                        {roleLabel(u.role)}
                      </span>
                    </td>
                    <td data-label="Status">
                      <Badge status={u.status} />
                    </td>
                    <td data-label="Change status">
                      {u.role === "admin" ? (
                        <span className="usr-dash">—</span>
                      ) : (
                        <div
                          className={`usr-act${busyId === u.id ? " busy" : ""}`}
                          role="group"
                          aria-label={`Status for ${u.name}`}
                        >
                          {STATUSES.map((s) => {
                            const Icon = STATUS[s].icon;
                            return (
                              <button
                                key={s}
                                type="button"
                                style={{ "--c": STATUS[s].c }}
                                aria-pressed={u.status === s}
                                disabled={busyId === u.id}
                                onClick={() => requestStatus(u, s)}
                              >
                                <Icon size={13} />
                                {s}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {!loading && rows.length === 0 && (
          <div className="usr-empty">
            <span className="ic">
              <UsersIcon size={24} />
            </span>
            <b>No users found</b>
            <p className="usr-muted">
              {q || st
                ? "Nothing matches your filters."
                : "There are no accounts for this role yet."}
            </p>
            {(q || st) && (
              <Button
                size="sm"
                variant="soft"
                type="button"
                onClick={() => {
                  setQ("");
                  setSt("");
                }}
              >
                Clear filters
              </Button>
            )}
          </div>
        )}

        {!loading && rows.length > 0 && (
          <div className="usr-foot">
            <span className="usr-muted">
              Showing {(current - 1) * PAGE + 1}–
              {Math.min(current * PAGE, rows.length)} of {rows.length}
            </span>
            {totalPages > 1 && (
              <nav className="usr-pager" aria-label="Pages">
                <button
                  type="button"
                  className="usr-pg"
                  aria-label="Previous page"
                  disabled={current <= 1}
                  onClick={() => setPage(current - 1)}
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="usr-pg on" aria-current="page">
                  {current}
                </span>
                <span className="usr-muted">of {totalPages}</span>
                <button
                  type="button"
                  className="usr-pg"
                  aria-label="Next page"
                  disabled={current >= totalPages}
                  onClick={() => setPage(current + 1)}
                >
                  <ChevronRight size={16} />
                </button>
              </nav>
            )}
          </div>
        )}
      </section>

      {toast && (
        <div className="usr-toast" role="status">
          <Check size={18} />
          <span>{toast.msg}</span>
          {toast.undo && (
            <button type="button" className="undo" onClick={toast.undo}>
              <Undo2 size={14} /> Undo
            </button>
          )}
        </div>
      )}

      {confirm && (
        <div className="usr-veil" onClick={() => setConfirm(null)}>
          <div
            className="usr-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="usr-dlg-t"
            style={{ "--c": cMeta.c }}
            onClick={(e) => e.stopPropagation()}
          >
            <span className="ic">
              {confirm.status === "banned" ? (
                <Ban size={24} />
              ) : (
                <Pause size={24} />
              )}
            </span>
            <h3 id="usr-dlg-t">
              {confirm.status === "banned" ? "Ban" : "Suspend"}{" "}
              {confirm.user.name}?
            </h3>
            <p>
              <b>{confirm.user.email}</b> will be marked as{" "}
              <b>{confirm.status}</b>.{" "}
              {confirm.status === "banned"
                ? "They will lose access to their account."
                : "They will be blocked until you reactivate them."}{" "}
              You can change this back at any time.
            </p>
            <div className="usr-dialog-act">
              <Button
                variant="ghost"
                size="sm"
                type="button"
                onClick={() => setConfirm(null)}
              >
                Cancel
              </Button>
              <button
                ref={confirmBtn}
                type="button"
                style={{ display: "none" }}
                aria-hidden="true"
                tabIndex={-1}
              />
              <Button
                variant="danger"
                size="sm"
                type="button"
                onClick={() => {
                  const { user, status } = confirm;
                  setConfirm(null);
                  applyStatus(user, status, user.status);
                }}
              >
                {confirm.status === "banned" ? "Ban user" : "Suspend user"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
