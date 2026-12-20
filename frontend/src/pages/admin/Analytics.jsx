import { useEffect, useState } from "react";
import { Button } from "../../components/Buttons.jsx";
import { api } from "../../api.js";
import { Alert } from "../../components/ui.jsx";
import "./Analytics.css";

function Stat({ label, value }) {
  return (
    <div className="analytics-stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function ActivityChart({ data }) {
  const width = 760;
  const height = 260;
  const left = 44;
  const right = 18;
  const top = 18;
  const bottom = 34;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const maximum = Math.max(
    1,
    ...data.flatMap((item) => [item.applications, item.jobs]),
  );
  const point = (index, value) => ({
    x: left + (data.length > 1 ? (index / (data.length - 1)) * plotWidth : 0),
    y: top + plotHeight - (value / maximum) * plotHeight,
  });
  const line = (key) =>
    data.map((item, index) => {
      const { x, y } = point(index, item[key]);
      return `${index === 0 ? "M" : "L"}${x},${y}`;
    }).join(" ");
  const labels = data.filter((_, index) => index % 7 === 0 || index === data.length - 1);

  return (
    <div className="analytics-chart-wrap">
      <div className="analytics-legend">
        <span><i className="applications-key" /> Applications</span>
        <span><i className="jobs-key" /> Jobs posted</span>
      </div>
      <svg
        className="analytics-chart"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Applications and jobs posted each day over the last 30 days"
      >
        {[0, 0.5, 1].map((fraction) => {
          const y = top + plotHeight * fraction;
          const value = Math.round(maximum * (1 - fraction));
          return (
            <g key={fraction}>
              <line x1={left} x2={width - right} y1={y} y2={y} className="analytics-gridline" />
              <text x={left - 10} y={y + 4} textAnchor="end" className="analytics-axis-label">
                {value}
              </text>
            </g>
          );
        })}
        <path d={line("applications")} className="analytics-line applications-line" />
        <path d={line("jobs")} className="analytics-line jobs-line" />
        {labels.map((item) => {
          const index = data.indexOf(item);
          const { x } = point(index, 0);
          return (
            <text key={item.date} x={x} y={height - 8} textAnchor="middle" className="analytics-axis-label">
              {item.date.slice(5)}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

function Distribution({ title, items, emptyMessage }) {
  const maximum = Math.max(1, ...items.map((item) => item.count));
  return (
    <section className="analytics-panel">
      <h3>{title}</h3>
      {!items.some((item) => item.count > 0) ? (
        <p className="muted">{emptyMessage}</p>
      ) : (
        <div className="analytics-distribution">
          {items.map((item) => (
            <div className="analytics-distribution-row" key={item.status}>
              <div className="analytics-distribution-label">
                <span>{item.status.replace(/_/g, " ")}</span>
                <strong>{item.count}</strong>
              </div>
              <div
                className="analytics-track"
                role="img"
                aria-label={`${item.count} ${item.status.replace(/_/g, " ")}`}
              >
                <span style={{ width: `${(item.count / maximum) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function Analytics() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setErr("");
    setLoading(true);
    try {
      setData(await api("/admin/analytics"));
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const summary = data?.summary;

  return (
    <div className="stack analytics-page">
      <div className="analytics-heading">
        <div>
          <h2>Platform analytics</h2>
          <p className="muted">Applications, jobs, and platform activity</p>
        </div>
        <Button variant="outline" size="sm" onClick={load} disabled={loading}>
          {loading ? "Refreshing…" : "Refresh"}
        </Button>
      </div>
      <Alert>{err}</Alert>
      {loading && !data && <p className="muted">Loading analytics…</p>}
      {summary && (
        <>
          <div className="analytics-stats">
            <Stat label="Applications" value={summary.applications.toLocaleString()} />
            <Stat label="Jobs" value={summary.jobs.toLocaleString()} />
            <Stat label="Open jobs" value={summary.open_jobs.toLocaleString()} />
            <Stat label="Unique applicants" value={summary.unique_applicants.toLocaleString()} />
            <Stat label="Users" value={summary.users.toLocaleString()} />
            <Stat label="Applications per job" value={summary.average_applications_per_job.toLocaleString()} />
          </div>

          <section className="analytics-panel">
            <div className="analytics-panel-heading">
              <div>
                <h3>Activity over the last 30 days</h3>
                <p className="muted">Daily applications and jobs posted</p>
              </div>
            </div>
            <ActivityChart data={data.daily_activity} />
          </section>

          <div className="analytics-distributions">
            <Distribution
              title="Applications by status"
              items={data.applications_by_status}
              emptyMessage="No applications have been submitted yet."
            />
            <Distribution
              title="Jobs by status"
              items={data.jobs_by_status}
              emptyMessage="No jobs have been posted yet."
            />
          </div>

          <section className="analytics-panel">
            <h3>Jobs with the most applications</h3>
            {data.top_jobs.length === 0 ? (
              <p className="muted">No job applications to rank yet.</p>
            ) : (
              <div className="analytics-top-jobs">
                {data.top_jobs.map((job) => (
                  <div className="analytics-top-job" key={job.id}>
                    <div className="analytics-top-job-label">
                      <div>
                        <strong>{job.title}</strong>
                        <span className="muted">{job.company}</span>
                      </div>
                      <b>{job.applications}</b>
                    </div>
                    <div className="analytics-track">
                      <span style={{
                        width: `${(job.applications / data.top_jobs[0].applications) * 100}%`,
                      }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <p className="muted analytics-secondary-counts">
            {summary.job_seekers.toLocaleString()} job seekers · {summary.recruiters.toLocaleString()} recruiters
          </p>
        </>
      )}
    </div>
  );
}
