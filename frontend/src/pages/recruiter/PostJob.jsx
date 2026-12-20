import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api.js";
import { Alert } from "../../components/ui.jsx";

export default function PostJob() {
  const nav = useNavigate();
  const [f, setF] = useState({ title: "", company: "", location: "", description: "", skills: "",
    employment_type: "Full-time", work_mode: "On-site", min_experience: 0 });
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setErr("");
    try {
      await api("/jobs", { method: "POST", body: { ...f, min_experience: Number(f.min_experience),
        skills: f.skills.split(",").map((s) => s.trim()).filter(Boolean) } });
      nav("/recruiter/jobs");
    } catch (e2) { setErr(e2.message); }
  };

  return (
    <form className="card" onSubmit={submit}>
      <h2>Post a job</h2>
      <Alert>{err}</Alert>
      <label>Title<input value={f.title} onChange={set("title")} required /></label>
      <label>Company<input value={f.company} onChange={set("company")} required /></label>
      <label>Location<input value={f.location} onChange={set("location")} /></label>
      <label>Description (min 20 characters)<textarea rows={6} value={f.description} onChange={set("description")} required minLength={20} /></label>
      <label>Required skills (comma separated, leave blank to auto-detect)<input value={f.skills} onChange={set("skills")} /></label>
      <div className="row">
        <label>Type<select value={f.employment_type} onChange={set("employment_type")}>{["Full-time", "Part-time", "Contract", "Internship"].map((o) => <option key={o}>{o}</option>)}</select></label>
        <label>Work mode<select value={f.work_mode} onChange={set("work_mode")}>{["On-site", "Remote", "Hybrid"].map((o) => <option key={o}>{o}</option>)}</select></label>
        <label>Min. experience (years)<input type="number" min="0" max="40" value={f.min_experience} onChange={set("min_experience")} /></label>
      </div>
      <button type="submit">Publish job</button>
    </form>
  );
}
