import { useRef, useState } from "react";
import { Compass, ExternalLink, MapPin, Search, Target, Wallet } from "lucide-react";
import { Button } from "../../components/Buttons.jsx";
import { api } from "../../api.js";
import { MatchResult } from "../../components/ui.jsx";
import {
  Banner,
  Empty,
  Hero,
  SeekerStyle,
  SkeletonCards,
  initials,
  useReveal,
} from "./SeekerKit.jsx";

export default function Discover() {
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState("");
  const [jobs, setJobs] = useState([]);
  const [results, setResults] = useState({});
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [searched, setSearched] = useState(false);
  const [checking, setChecking] = useState(null);
  const listRef = useRef(null);

  const search = async (e) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    setJobs([]);
    setResults({});
    setSearched(false);
    try {
      setJobs(
        await api(`/jobs/discover?q=${encodeURIComponent(q)}&location=${encodeURIComponent(loc)}`),
      );
      setSearched(true);
    } catch (e2) {
      setErr(e2.message);
    }
    setBusy(false);
  };
  const check = async (j) => {
    setErr("");
    setChecking(j.id);
    try {
      const r = await api("/analyze/match", {
        method: "POST",
        body: { job_description: `${j.title}. ${j.snippet}` },
      });
      setResults((s) => ({ ...s, [j.id]: r }));
    } catch (e) {
      setErr(e.message);
    }
    setChecking(null);
  };

  useReveal(listRef, searched && jobs.length > 0);

  return (
    <div className="sk">
      <SeekerStyle />
      <style>{CSS}</style>

      <Hero
        icon={Compass}
        eyebrow="Seeker · Jooble"
        title="Discover jobs"
        text="Search live listings from Jooble, then check how well your résumé matches before you open the posting."
      />

      <form className="sk-card skd-form" onSubmit={search}>
        <label className="sk-field skd-q">
          <span className="sk-label">Keywords</span>
          <input
            placeholder="Keywords, e.g. React developer"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            required
          />
        </label>
        <label className="sk-field skd-l">
          <span className="sk-label">
            Location <em>(optional)</em>
          </span>
          <input placeholder="Location" value={loc} onChange={(e) => setLoc(e.target.value)} />
        </label>
        <Button type="submit" disabled={busy} loading={busy} icon={<Search size={16} />}>
          {busy ? "Searching…" : "Search"}
        </Button>
      </form>

      <Banner onClose={() => setErr("")}>{err}</Banner>

      {busy && <SkeletonCards />}

      {!busy && !searched && !err && (
        <Empty
          icon={Compass}
          title="Start exploring"
          text="Enter a job title or skill above to pull in fresh listings from Jooble."
        />
      )}

      {searched && jobs.length === 0 && (
        <Empty
          icon={Search}
          title="No Jooble jobs found"
          text="Try different keywords or a broader location."
        />
      )}

      {searched && jobs.length > 0 && (
        <p className="skd-count">
          <b>{jobs.length}</b> listing{jobs.length === 1 ? "" : "s"} found
        </p>
      )}

      <div className="sk-list" ref={listRef}>
        {jobs.map((j) => (
          <article className="sk-card hover sk-reveal" key={j.id + j.link}>
            <div className="skd-row">
              <div className="skd-main">
                <div className="sk-avatar">{initials(j.company || j.title)}</div>
                <div style={{ minWidth: 0 }}>
                  <h3 className="skd-title">{j.title}</h3>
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
                    {j.salary && (
                      <>
                        <i />
                        <span>
                          <Wallet size={13} /> {j.salary}
                        </span>
                      </>
                    )}
                    {j.type && (
                      <>
                        <i />
                        <span className="sk-tag sky">{j.type}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="skd-actions">
                <Button
                  variant="outline"
                  size="sm"
                  loading={checking === j.id}
                  onClick={() => check(j)}
                  icon={<Target size={15} />}
                >
                  Check my match
                </Button>
                <Button
                  as="a"
                  size="sm"
                  href={j.link}
                  target="_blank"
                  rel="noreferrer"
                  iconRight={<ExternalLink size={15} />}
                >
                  Open listing
                </Button>
              </div>
            </div>
            <p className="skd-snippet">{j.snippet}</p>
            <div className="sk-match">
              <MatchResult r={results[j.id]} />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

const CSS = `
.skd-form{display:grid; grid-template-columns:1.4fr 1fr auto; gap:14px; align-items:end}
.skd-count{font-size:13.5px; color:var(--muted); padding-left:4px}
.skd-count b{color:var(--teal)}
.skd-row{display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap}
.skd-main{display:flex; align-items:center; gap:14px; min-width:0; flex:1 1 300px}
.skd-title{font-size:17px; font-weight:700; letter-spacing:-.01em; margin-bottom:4px; overflow-wrap:anywhere}
.skd-actions{display:flex; gap:10px; flex-wrap:wrap}
.skd-snippet{margin-top:14px; font-size:14px; line-height:1.65; color:#35525b}
@media (max-width:760px){ .skd-form{grid-template-columns:1fr} }
`;
