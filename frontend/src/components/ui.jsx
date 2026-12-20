export const Alert = ({ children, kind = "error" }) =>
  children ? <div className={`alert ${kind}`}>{children}</div> : null;

export const Badge = ({ children, tone = "gray" }) => <span className={`badge ${tone}`}>{children}</span>;

const TONES = { open: "green", active: "green", hired: "green", shortlisted: "green", interview: "blue",
  reviewing: "blue", applied: "gray", closed: "gray", rejected: "red", suspended: "red", banned: "red" };
export const StatusBadge = ({ status }) => <Badge tone={TONES[status] || "gray"}>{status}</Badge>;

export function Skills({ items = [], tone = "gray" }) {
  if (!items.length) return <span className="muted">none</span>;
  return <span>{items.map((s) => <Badge key={s} tone={tone}>{s}</Badge>)}</span>;
}

export function MatchResult({ r }) {
  if (!r) return null;
  const tone = r.score >= 75 ? "green" : r.score >= 50 ? "amber" : "red";
  return (
    <div className="match">
      <div className="row">
        <strong className={`score ${tone}`}>{r.score}%</strong>
        <span>{r.label}</span>
        <span className="muted">(résumé {r.resume_years ?? "?"} yrs · job asks {r.job_years ?? "?"} yrs)</span>
      </div>
      <div className="bar"><div className={`fill ${tone}`} style={{ width: `${r.score}%` }} /></div>
      <p><b>Matched:</b> <Skills items={r.matched_skills} tone="green" /></p>
      <p><b>Missing:</b> <Skills items={r.missing_skills} tone="red" /></p>
    </div>
  );
}
