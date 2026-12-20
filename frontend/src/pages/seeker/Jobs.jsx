import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Check, Compass, MapPin, Search, Send, Target } from "lucide-react";
import { Button } from "../../components/Buttons.jsx";
import { api } from "../../api.js";
import { MatchResult } from "../../components/ui.jsx";
import {
  Banner,
  Chips,
  Empty,
  Hero,
  SeekerStyle,
  SkeletonCards,
  initials,
  useAutoClear,
  useReveal,
} from "./SeekerKit.jsx";

export default function Jobs() {
  const [q, setQ] = useState("");
  const [jobs, setJobs] = useState([]);
  const [results, setResults] = useState({});
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(null);
  const [applying, setApplying] = useState(null);
  const [expanded, setExpanded] = useState({});
  const listRef = useRef(null);
  const revealed = useRef(false);

  const load = () => {
    setErr("");
    setLoading(true);
    return api(`/jobs?q=${encodeURIComponent(q)}`)
      .then(setJobs)
      .catch((e) => setErr(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useAutoClear(msg, () => setMsg(""));

  const check = async (id) => {
    setErr("");
    setChecking(id);
    try {
      const r = await api("/analyze/match", { method: "POST", body: { job_id: id } });
      setResults((s) => ({ ...s, [id]: r }));
    } catch (e) {
      setErr(e.message);
    }
    setChecking(null);
  };
  const apply = async (id) => {
    setErr("");
    setMsg("");
    setApplying(id);
    try {
      await api(`/jobs/${id}/apply`, { method: "POST", body: { cover_note: "" } });
      setMsg("Application sent");
      load();
    } catch (e) {
      setErr(e.message);
    }
    setApplying(null);
  };

  // reveal only on the first successful load so a refresh doesn't re-flash the list
  const ready = !loading && jobs.length > 0 && !revealed.current;
  useReveal(listRef, ready);
  useEffect(() => {
    if (ready) revealed.current = true;
  }, [ready]);

  const openCount = jobs.length;
  const applied = jobs.filter((j) => j.applied).length;

  return (
    <div className="sk">
      <SeekerStyle />
      <style>{CSS}</style>

      <Hero
        icon={Briefcase}
        eyebrow="Seeker · RoleSync postings"
        title="Open jobs"
        text="Roles posted directly on RoleSync. Check your match, then apply in one click."
      >
        <div className="sk-stat">
          <b>{openCount}</b>
          <span>Open roles</span>
        </div>
        <div className="sk-stat">
          <b>{applied}</b>
          <span>Applied</span>
        </div>
      </Hero>

      <form
        className="skj-search"
        onSubmit={(e) => {
          e.preventDefault();
          load();
        }}
      >
        <label className="skj-box">
          <Search size={17} />
          <input
            placeholder="Search title or company"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search jobs"
          />
        </label>
        <Button type="submit" loading={loading}>
          Search
        </Button>
      </form>

      <Banner onClose={() => setErr("")}>{err}</Banner>
      <Banner kind="ok" onClose={() => setMsg("")}>
        {msg}
      </Banner>

      {loading && !jobs.length && <SkeletonCards />}

      {!loading && !err && !jobs.length && (
        <Empty
          icon={Briefcase}
          title="No RoleSync postings found"
          text="Nothing matches right now. Jooble listings live under Discover."
        >
          <Button as={Link} to="/seeker/discover" variant="outline" size="sm" icon={<Compass size={15} />}>
            Search Jooble jobs
          </Button>
        </Empty>
      )}

      <div className="sk-list" ref={listRef}>
        {jobs.map((j) => {
          const long = (j.description || "").length > 260;
          const open = !!expanded[j.id];
          return (
            <article className="sk-card hover sk-reveal" key={j.id}>
              <div className="skj-row">
                <div className="skj-main">
                  <div className="sk-avatar">{initials(j.company || j.title)}</div>
                  <div style={{ minWidth: 0 }}>
                    <h3 className="skj-title">{j.title}</h3>
                    <div className="sk-meta">
                      <span>{j.company}</span>
                      {j.location && (
                        <>
                          <i />
                          <span>
                            <MapPin size={13} /> {j.location}
                          </span>
                        </>
                      )}
                    </div>
                    <div className="skj-tags">
                      {j.work_mode && <span className="sk-tag sky">{j.work_mode}</span>}
                      {j.employment_type && <span className="sk-tag gray">{j.employment_type}</span>}
                    </div>
                  </div>
                </div>
                <div className="skj-actions">
                  <Button
                    variant="outline"
                    size="sm"
                    loading={checking === j.id}
                    onClick={() => check(j.id)}
                    icon={<Target size={15} />}
                  >
                    Check my match
                  </Button>
                  <Button
                    size="sm"
                    disabled={j.applied}
                    loading={applying === j.id}
                    onClick={() => apply(j.id)}
                    icon={j.applied ? <Check size={15} /> : <Send size={15} />}
                  >
                    {j.applied ? "Applied" : "Apply"}
                  </Button>
                </div>
              </div>

              <p className={`skj-desc ${open ? "open" : ""}`}>{j.description}</p>
              {long && (
                <button
                  type="button"
                  className="skj-more"
                  onClick={() => setExpanded((s) => ({ ...s, [j.id]: !open }))}
                >
                  {open ? "Show less" : "Read more"}
                </button>
              )}

              <div className="skj-skills">
                <b>Skills</b>
                <Chips items={j.skills} tone="teal" empty="Not specified" />
              </div>

              <div className="sk-match">
                <MatchResult r={results[j.id]} />
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

const CSS = `
.skj-search{display:flex; gap:12px; align-items:center}
.skj-box{
  display:flex; align-items:center; gap:10px; flex:1; min-width:0; height:46px; padding:0 16px; border-radius:16px;
  background:#fff; border:1.5px solid var(--line); color:var(--muted); box-shadow:0 10px 26px -22px rgba(13,90,100,.6);
  transition:border-color .2s, box-shadow .2s;
}
.skj-box:focus-within{border-color:var(--teal); box-shadow:0 0 0 4px rgba(13,148,136,.14)}
.skj-box input{flex:1; min-width:0; border:0; outline:0; background:transparent; font:inherit; font-size:14.5px; color:var(--ink)}
.skj-row{display:flex; align-items:flex-start; justify-content:space-between; gap:16px; flex-wrap:wrap}
.skj-main{display:flex; align-items:flex-start; gap:14px; min-width:0; flex:1 1 300px}
.skj-title{font-size:17px; font-weight:700; letter-spacing:-.01em; margin-bottom:4px; overflow-wrap:anywhere}
.skj-tags{display:flex; gap:6px; flex-wrap:wrap; margin-top:9px; text-transform:capitalize}
.skj-actions{display:flex; gap:10px; flex-wrap:wrap}
.skj-desc{margin-top:14px; font-size:14px; line-height:1.65; color:#35525b; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; white-space:pre-line}
.skj-desc.open{display:block; -webkit-line-clamp:unset}
.skj-more{margin-top:6px; padding:0; border:0; background:none; cursor:pointer; font:inherit; font-size:13px; font-weight:700; color:var(--teal)}
.skj-more:hover{text-decoration:underline}
.skj-skills{display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-top:14px; padding-top:14px; border-top:1px dashed var(--line); font-size:13.5px}
.skj-skills > b{font-weight:700}
@media (max-width:560px){ .skj-search{flex-direction:column; align-items:stretch} }
`;
