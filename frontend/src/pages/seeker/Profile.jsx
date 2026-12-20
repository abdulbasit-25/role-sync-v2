import { useEffect, useState } from "react";
import {
  CircleCheck,
  FileText,
  RefreshCw,
  Save,
  ScanSearch,
  ShieldAlert,
  Upload,
  UserRound,
} from "lucide-react";
import { Button } from "../../components/Buttons.jsx";
import { api } from "../../api.js";
import { Banner, Chips, Empty, Hero, SeekerStyle, useAutoClear } from "./SeekerKit.jsx";

const parseSkills = (s) =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

export default function Profile() {
  const [p, setP] = useState(null);
  const [skills, setSkills] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [drag, setDrag] = useState(false);

  const apply = (u) => {
    setP(u.profile);
    setSkills((u.profile.skills || []).join(", "));
  };
  const load = () => {
    setErr("");
    api("/profile")
      .then(apply)
      .catch((e) => setErr(e.message));
  };
  useEffect(() => {
    load();
  }, []);
  useAutoClear(msg, () => setMsg(""));

  if (!p) {
    return (
      <div className="sk">
        <SeekerStyle />
        <Hero icon={UserRound} eyebrow="Seeker · Profile" title="My profile" />
        {err ? (
          <>
            <Banner onClose={() => setErr("")}>{err}</Banner>
            <Empty
              icon={ShieldAlert}
              title="Couldn't load your profile"
              text="Check your connection and try again."
            >
              <Button onClick={load} icon={<RefreshCw size={15} />}>
                Try again
              </Button>
            </Empty>
          </>
        ) : (
          <div className="sk-card">
            <div className="sk-skel" style={{ width: "30%", height: 16 }} />
            <div className="sk-skel" style={{ width: "100%", height: 42, marginTop: 16 }} />
            <div className="sk-skel" style={{ width: "100%", height: 42, marginTop: 12 }} />
            <div className="sk-skel" style={{ width: "100%", height: 90, marginTop: 12 }} />
          </div>
        )}
      </div>
    );
  }

  const set = (k) => (e) => setP({ ...p, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setMsg("");
    setErr("");
    setSaving(true);
    try {
      apply(
        await api("/profile", {
          method: "PUT",
          body: {
            headline: p.headline,
            location: p.location,
            bio: p.bio,
            resume_text: p.resume_text,
            skills: parseSkills(skills),
          },
        }),
      );
      setMsg("Profile saved");
    } catch (e2) {
      setErr(e2.message);
    }
    setSaving(false);
  };

  const uploadFile = async (file) => {
    if (!file) return;
    setMsg("");
    setErr("");
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    try {
      apply(await api("/profile/resume", { method: "POST", form }));
      setMsg(`Résumé "${file.name}" uploaded`);
    } catch (e2) {
      setErr(e2.message);
    }
    setUploading(false);
  };
  const upload = (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    uploadFile(file);
  };

  const list = parseSkills(skills);
  const checks = [
    ["Headline", !!(p.headline || "").trim()],
    ["Location", !!(p.location || "").trim()],
    ["Skills", list.length > 0],
    ["About me", !!(p.bio || "").trim()],
    ["Résumé", (p.resume_text || "").trim().length > 50],
  ];
  const done = checks.filter(([, ok]) => ok).length;
  const pct = Math.round((done / checks.length) * 100);

  return (
    <form className="sk" onSubmit={save}>
      <SeekerStyle />
      <style>{CSS}</style>

      <Hero
        icon={UserRound}
        eyebrow="Seeker · Profile"
        title="My profile"
        text="A complete profile and résumé make your match scores far more accurate."
      />

      <Banner onClose={() => setErr("")}>{err}</Banner>
      <Banner kind="ok" onClose={() => setMsg("")}>
        {msg}
      </Banner>

      <div className="skp-layout">
        <div className="skp-main">
          <section className="sk-card skp-sec">
            <h3>Basics</h3>
            <div className="skp-two">
              <label className="sk-field">
                <span className="sk-label">Headline</span>
                <input
                  value={p.headline ?? ""}
                  onChange={set("headline")}
                  placeholder="e.g. Frontend Developer"
                />
              </label>
              <label className="sk-field">
                <span className="sk-label">Location</span>
                <input value={p.location ?? ""} onChange={set("location")} placeholder="City, country" />
              </label>
            </div>
            <label className="sk-field">
              <span className="sk-label">
                Skills <em>(comma separated)</em>
              </span>
              <input
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="React, Node.js, SQL"
              />
              {list.length > 0 && (
                <span className="skp-preview">
                  <Chips items={list} tone="teal" />
                </span>
              )}
            </label>
            <label className="sk-field">
              <span className="sk-label">About me</span>
              <textarea rows={3} value={p.bio ?? ""} onChange={set("bio")} placeholder="A short intro for recruiters" />
            </label>
          </section>

          <section className="sk-card skp-sec">
            <h3>Résumé</h3>
            <label
              className={`skp-drop ${drag ? "drag" : ""} ${uploading ? "busy" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                uploadFile(e.dataTransfer.files?.[0]);
              }}
            >
              <input type="file" accept=".pdf,.txt" onChange={upload} disabled={uploading} />
              <span className="skp-drop-icon">
                <Upload size={22} />
              </span>
              <b>{uploading ? "Uploading…" : "Upload résumé"}</b>
              <span>Drop a PDF or TXT here, or click to browse</span>
            </label>
            {p.resume_filename && (
              <div className="skp-file">
                <FileText size={16} /> Current file: <b>{p.resume_filename}</b>
              </div>
            )}
            <label className="sk-field">
              <span className="sk-label">
                Résumé text <em>(edit or paste)</em>
              </span>
              <textarea rows={10} value={p.resume_text ?? ""} onChange={set("resume_text")} />
              <span className="sk-hint">
                <span />
                <span>{(p.resume_text || "").length.toLocaleString()} characters</span>
              </span>
            </label>
          </section>

          <div className="skp-savebar">
            <span>Changes are saved to your account.</span>
            <Button type="submit" loading={saving} icon={<Save size={16} />}>
              Save profile
            </Button>
          </div>
        </div>

        <aside className="skp-side">
          <section className="sk-card skp-complete">
            <div className="skp-ring">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="42" className="bg" />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  className="fg"
                  strokeDasharray={2 * Math.PI * 42}
                  strokeDashoffset={2 * Math.PI * 42 * (1 - pct / 100)}
                  transform="rotate(-90 50 50)"
                />
              </svg>
              <strong>{pct}%</strong>
            </div>
            <h3>Profile strength</h3>
            <ul className="skp-checks">
              {checks.map(([label, ok]) => (
                <li key={label} className={ok ? "ok" : ""}>
                  <CircleCheck size={16} /> {label}
                </li>
              ))}
            </ul>
          </section>

          <section className="sk-card skp-detected">
            <h3>
              <ScanSearch size={16} /> Detected in résumé
            </h3>
            <Chips
              items={p.detected_skills}
              tone="sky"
              empty="Upload or paste a résumé to detect skills."
            />
          </section>
        </aside>
      </div>
    </form>
  );
}

const CSS = `
.skp-layout{display:grid; grid-template-columns:minmax(0,1fr) 300px; gap:18px; align-items:start}
.skp-main{display:flex; flex-direction:column; gap:18px; min-width:0}
.skp-side{display:flex; flex-direction:column; gap:18px; position:sticky; top:84px}
.skp-sec{display:flex; flex-direction:column; gap:16px}
.skp-sec h3{font-size:17px; font-weight:700}
.skp-two{display:grid; grid-template-columns:1fr 1fr; gap:14px}
.skp-preview{margin-top:4px}

.skp-drop{
  position:relative; display:flex; flex-direction:column; align-items:center; gap:4px; text-align:center; padding:24px 16px;
  border-radius:20px; border:2px dashed rgba(13,148,136,.35); background:linear-gradient(160deg,#f1fcfa,#fff); cursor:pointer;
  transition:border-color .2s, background .2s, transform .2s; font-size:13.5px; color:var(--muted);
}
.skp-drop:hover,.skp-drop.drag{border-color:var(--teal); background:#e6faf6}
.skp-drop.drag{transform:scale(1.01)}
.skp-drop.busy{opacity:.7; cursor:wait}
.skp-drop input{position:absolute; inset:0; width:100%; height:100%; opacity:0; cursor:pointer}
.skp-drop b{color:var(--ink); font-size:15px}
.skp-drop-icon{display:grid; place-items:center; width:46px; height:46px; margin-bottom:6px; border-radius:15px; color:#fff; background:linear-gradient(135deg,var(--teal),var(--sky)); box-shadow:0 10px 20px -10px rgba(13,148,136,.8)}
.skp-file{display:flex; align-items:center; gap:8px; padding:10px 14px; border-radius:14px; font-size:13.5px; color:#0f766e; background:rgba(13,148,136,.08); border:1px solid rgba(13,148,136,.18)}

.skp-savebar{
  position:sticky; bottom:12px; z-index:5; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;
  padding:12px 16px 12px 20px; border-radius:20px; font-size:13.5px; color:var(--muted);
  background:rgba(255,255,255,.88); backdrop-filter:blur(10px); border:1px solid var(--line); box-shadow:0 16px 34px -22px rgba(13,90,100,.6);
}

.skp-complete{display:flex; flex-direction:column; align-items:center; gap:10px; text-align:center}
.skp-complete h3{font-size:16px; font-weight:700}
.skp-ring{position:relative; width:112px; height:112px}
.skp-ring svg{width:100%; height:100%}
.skp-ring .bg{fill:none; stroke:rgba(13,148,136,.12); stroke-width:9}
.skp-ring .fg{fill:none; stroke:var(--teal); stroke-width:9; stroke-linecap:round; transition:stroke-dashoffset .8s cubic-bezier(.22,1,.36,1)}
.skp-ring strong{position:absolute; inset:0; display:grid; place-items:center; font-size:24px; font-weight:700; letter-spacing:-.02em}
.skp-checks{list-style:none; padding:0; width:100%; display:flex; flex-direction:column; gap:6px; text-align:left}
.skp-checks li{display:flex; align-items:center; gap:9px; padding:8px 12px; border-radius:12px; font-size:13.5px; font-weight:600; color:#8aa0a7; background:#f4f8f9}
.skp-checks li.ok{color:#047857; background:#ecfdf5}
.skp-detected{display:flex; flex-direction:column; gap:12px}
.skp-detected h3{display:flex; align-items:center; gap:8px; font-size:15px; font-weight:700}

@media (max-width:900px){
  .skp-layout{grid-template-columns:1fr}
  .skp-side{position:static; order:-1}
}
@media (max-width:560px){ .skp-two{grid-template-columns:1fr} }
`;
