import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { animate } from "animejs";
import { api } from "../../api.js";
import { Button } from "../../components/Buttons.jsx";
import { Alert } from "../../components/ui.jsx";
import "./recruiter.css";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function PostJob() {
  const nav = useNavigate();
  const [f, setF] = useState({
    title: "",
    company: "",
    location: "",
    description: "",
    skills: "",
    employment_type: "Full-time",
    work_mode: "On-site",
    min_experience: 0,
  });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const form = useRef(null);
  const prevCount = useRef(0);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const skills = f.skills
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const descPct = Math.min(100, Math.round((f.description.length / 20) * 100));

  /* the newest skill chip pops in as you type */
  useEffect(() => {
    if (skills.length > prevCount.current && !calm()) {
      const chips = form.current.querySelectorAll(".rj-chip");
      const last = chips[chips.length - 1];
      if (last)
        animate(last, {
          scale: [0.4, 1],
          opacity: [0, 1],
          duration: 600,
          ease: "outElastic(1, .6)",
        });
    }
    prevCount.current = skills.length;
  }, [skills.length]);

  /* fields rise in on first paint */
  useEffect(() => {
    if (calm()) return;
    animate(form.current.querySelectorAll(".rj-field, .rj-head, .rj-row"), {
      opacity: [0, 1],
      y: [24, 0],
      delay: (_, i) => i * 60,
      duration: 700,
      ease: "outExpo",
    });
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      await api("/jobs", {
        method: "POST",
        body: { ...f, min_experience: Number(f.min_experience), skills },
      });
      if (!calm()) {
        await new Promise((done) =>
          animate(form.current, {
            opacity: 0,
            y: -20,
            scale: 0.98,
            duration: 380,
            ease: "inQuad",
            onComplete: done,
          }),
        );
      }
      nav("/recruiter/jobs");
    } catch (e2) {
      setErr(e2.message);
      setBusy(false);
      if (!calm())
        animate(form.current, {
          x: [
            { to: -10, duration: 70 },
            { to: 10, duration: 100 },
            { to: -6, duration: 80 },
            { to: 0, duration: 80 },
          ],
        });
    }
  };

  return (
    <form className="rj rj-form" ref={form} onSubmit={submit}>
      <div className="rj-head">
        <div>
          <h2>Post a job</h2>
          <p className="rj-sub">
            Candidates are ranked against the skills you list.
          </p>
        </div>
      </div>
      <Alert>{err}</Alert>

      <label className="rj-field">
        Title
        <input value={f.title} onChange={set("title")} required />
      </label>
      <div className="rj-row">
        <label className="rj-field">
          Company
          <input value={f.company} onChange={set("company")} required />
        </label>
        <label className="rj-field">
          Location
          <input value={f.location} onChange={set("location")} />
        </label>
      </div>

      <label className="rj-field">
        Description (min 20 characters)
        <textarea
          rows={6}
          value={f.description}
          onChange={set("description")}
          required
          minLength={20}
        />
        <span className="rj-meter">
          <i style={{ width: descPct + "%" }} data-done={descPct === 100} />
        </span>
      </label>

      <label className="rj-field">
        Required skills (comma separated, leave blank to auto-detect)
        <input
          value={f.skills}
          onChange={set("skills")}
          placeholder="React, SQL, Docker"
        />
      </label>
      {skills.length > 0 && (
        <div className="rj-chips" aria-label="Skills preview">
          {skills.map((s, i) => (
            <span className="rj-chip" key={s + i}>
              {s}
            </span>
          ))}
        </div>
      )}

      <div className="rj-row three">
        <label className="rj-field">
          Type
          <select value={f.employment_type} onChange={set("employment_type")}>
            {["Full-time", "Part-time", "Contract", "Internship"].map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
        <label className="rj-field">
          Work mode
          <select value={f.work_mode} onChange={set("work_mode")}>
            {["On-site", "Remote", "Hybrid"].map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
        <label className="rj-field">
          Min. experience (years)
          <input
            type="number"
            min="0"
            max="40"
            value={f.min_experience}
            onChange={set("min_experience")}
          />
        </label>
      </div>

      <Button type="submit" size="lg" disabled={busy}>
        {busy ? "Publishing" : "Publish job"}
      </Button>
    </form>
  );
}
