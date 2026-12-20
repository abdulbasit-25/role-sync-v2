import { useEffect, useState } from "react";
import { useAuth } from "../auth.jsx";
import { api } from "../api.js";
import Applicants from "../components/Applicants.jsx";
import { Alert } from "../components/ui.jsx";

export default function ApplicationAnalyzer() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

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
            result.some((job) => job.id === current) ? current : result[0]?.id || "",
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
  }, [user?.role]);

  const selectedJob = jobs.find((job) => job.id === selectedJobId);

  return (
    <div className="stack">
      <h2>Application analyzer</h2>
      <p className="muted">
        Review applicants and run the local model or Groq analysis against each
        applicant&apos;s résumé and the job description.
      </p>
      <Alert>{err}</Alert>
      {jobs.length > 0 && (
        <label>
          Job
          <select
            className="liquid-glass"
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
          >
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title} · {job.company}
              </option>
            ))}
          </select>
        </label>
      )}
      {!loading && !err && jobs.length === 0 && (
        <p className="muted">No jobs are available to analyze yet.</p>
      )}
      {loading && <p className="muted">Loading jobs…</p>}
      {selectedJob && (
        <section className="card">
          <h3>{selectedJob.title}</h3>
          <p className="muted">{selectedJob.company}</p>
          <Applicants key={selectedJob.id} jobId={selectedJob.id} />
        </section>
      )}
    </div>
  );
}
