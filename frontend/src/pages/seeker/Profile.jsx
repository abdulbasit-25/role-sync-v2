import { useEffect, useState } from "react";
import { Button } from "../../components/Buttons.jsx";
import { api } from "../../api.js";
import { Alert, Skills } from "../../components/ui.jsx";

export default function Profile() {
  const [p, setP] = useState(null);
  const [skills, setSkills] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const apply = (u) => { setP(u.profile); setSkills((u.profile.skills || []).join(", ")); };
  useEffect(() => { api("/profile").then(apply).catch((e) => setErr(e.message)); }, []);

  if (!p) return <Alert>{err}</Alert>;
  const set = (k) => (e) => setP({ ...p, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault(); setMsg(""); setErr("");
    try {
      apply(await api("/profile", { method: "PUT", body: {
        headline: p.headline, location: p.location, bio: p.bio, resume_text: p.resume_text,
        skills: skills.split(",").map((s) => s.trim()).filter(Boolean) } }));
      setMsg("Profile saved");
    } catch (e2) { setErr(e2.message); }
  };

  const upload = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    setMsg(""); setErr("");
    const form = new FormData(); form.append("file", file);
    try { apply(await api("/profile/resume", { method: "POST", form })); setMsg(`Résumé "${file.name}" uploaded`); }
    catch (e2) { setErr(e2.message); }
  };

  return (
    <form className="card" onSubmit={save}>
      <h2>My profile</h2>
      <Alert>{err}</Alert><Alert kind="ok">{msg}</Alert>
      <label>Headline<input value={p.headline} onChange={set("headline")} placeholder="e.g. Frontend Developer" /></label>
      <label>Location<input value={p.location} onChange={set("location")} /></label>
      <label>Skills (comma separated)<input value={skills} onChange={(e) => setSkills(e.target.value)} /></label>
      <label>About me<textarea rows={3} value={p.bio} onChange={set("bio")} /></label>
      <label>Upload résumé (PDF or TXT)<input type="file" accept=".pdf,.txt" onChange={upload} /></label>
      {p.resume_filename && <p className="muted">Current file: {p.resume_filename}</p>}
      <label>Résumé text (edit or paste)<textarea rows={10} value={p.resume_text} onChange={set("resume_text")} /></label>
      <p><b>Skills detected in résumé:</b> <Skills items={p.detected_skills} tone="blue" /></p>
      <Button type="submit">Save profile</Button>
    </form>
  );
}
