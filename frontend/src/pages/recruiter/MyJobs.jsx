import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { animate, stagger } from "animejs";
import { api } from "../../api.js";
import { Button } from "../../components/Buttons.jsx";
import Applicants from "../../components/Applicants.jsx";
import { Alert, Skills, StatusBadge } from "../../components/ui.jsx";
import "./recruiter.css";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* panel that eases in when it mounts */
function Reveal({ children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!calm())
      animate(ref.current, {
        opacity: [0, 1],
        y: [-14, 0],
        duration: 650,
        ease: "outExpo",
      });
  }, []);
  return (
    <div ref={ref} className="rj-reveal">
      {children}
    </div>
  );
}

export default function MyJobs() {
  const [jobs, setJobs] = useState([]);
  const [open, setOpen] = useState(null);
  const [err, setErr] = useState("");
  const root = useRef(null);
  const intro = useRef(true);

  const load = () =>
    api("/jobs/mine")
      .then(setJobs)
      .catch((e) => setErr(e.message));
  useEffect(() => {
    load();
  }, []);

  /* cards stagger in once, not on every refresh */
  useEffect(() => {
    if (!jobs.length || !intro.current) return;
    intro.current = false;
    if (calm()) return;
    animate(root.current.querySelectorAll(".rj-card"), {
      opacity: [0, 1],
      y: [34, 0],
      delay: stagger(90),
      duration: 800,
      ease: "outExpo",
    });
  }, [jobs]);

  /* returns true when the action worked */
  const act = async (fn) => {
    setErr("");
    try {
      await fn();
      load();
      return true;
    } catch (e) {
      setErr(e.message);
      return false;
    }
  };

  const toggle = (j) =>
    act(() =>
      api(`/jobs/${j.id}/status`, {
        method: "PATCH",
        body: { status: j.status === "open" ? "closed" : "open" },
      }),
    );

  const remove = async (j, e) => {
    if (!window.confirm("Delete this job and its applications?")) return;
    const card = e.currentTarget.closest(".rj-card");
    if (card && !calm()) {
      await new Promise((done) =>
        animate(card, {
          opacity: 0,
          x: 70,
          scale: 0.96,
          duration: 380,
          ease: "inQuad",
          onComplete: done,
        }),
      );
    }
    const ok = await act(() => api(`/jobs/${j.id}`, { method: "DELETE" }));
    if (!ok && card)
      animate(card, {
        opacity: 1,
        x: 0,
        scale: 1,
        duration: 350,
        ease: "outExpo",
      });
  };

  const openCount = jobs.filter((j) => j.status === "open").length;
  const applicants = jobs.reduce((n, j) => n + (j.applicant_count || 0), 0);

  return (
    <div className="rj stack" ref={root}>
      <div className="rj-head">
        <div>
          <h2>My jobs</h2>
          <p className="rj-sub">
            {jobs.length} posted, {openCount} open, {applicants} applicant(s) in
            total
          </p>
        </div>
        <Button as={Link} to="/recruiter/post" size="sm">
          Post a job
        </Button>
      </div>

      <Alert>{err}</Alert>
      {!jobs.length && (
        <p className="rj-empty">You haven't posted any jobs yet.</p>
      )}

      {jobs.map((j) => (
        <div className="rj-card" key={j.id}>
          <div className="rj-card-top">
            <div>
              <h3>
                {j.title} <StatusBadge status={j.status} />
              </h3>
              <div className="rj-meta">
                <span>{j.company}</span>
                <span>{j.location}</span>
                <span>{j.applicant_count} applicant(s)</span>
              </div>
            </div>
            <div className="rj-actions">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setOpen(open === j.id ? null : j.id)}
              >
                {open === j.id ? "Hide applicants" : "Applicants"}
              </Button>
              {j.status !== "suspended" && (
                <Button variant="outline" size="sm" onClick={() => toggle(j)}>
                  {j.status === "open" ? "Close" : "Reopen"}
                </Button>
              )}
              <Button variant="danger" size="sm" onClick={(e) => remove(j, e)}>
                Delete
              </Button>
            </div>
          </div>
          <p className="rj-skills">
            <b>Skills</b> <Skills items={j.skills} />
          </p>
          {open === j.id && (
            <Reveal>
              <Applicants jobId={j.id} />
            </Reveal>
          )}
        </div>
      ))}
    </div>
  );
}
