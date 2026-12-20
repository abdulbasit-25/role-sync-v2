import { Link } from "react-router-dom";
import { homeFor, useAuth } from "../auth.jsx";
import "./home.css";

const FEATURES = [
  ["Résumé analysis", "Upload a PDF or TXT résumé and see which skills it shows."],
  ["Match scoring", "A local AI model scores how well you fit any job, with matched and missing skills."],
  ["Job discovery", "Search live openings and check your fit before you apply."],
  ["Career roadmap", "Get a personal improvement plan and learning roadmap from AI."],
  ["Easy applications", "Apply in one click and follow your status from applied to hired."],
  ["Recruiter tools", "Post jobs and review candidates ranked by how well they match."],
];

const STEPS = [
  ["01", "Create your account", "Sign up as a job seeker or a recruiter."],
  ["02", "Add your résumé", "Upload it or paste it into your profile."],
  ["03", "Compare with roles", "Check your match against any job."],
  ["04", "Improve and apply", "Close skill gaps and apply with confidence."],
];

export default function Home() {
  const { user } = useAuth();

  const cta = user ? (
    <Link className="btn big" to={homeFor(user.role)}>Go to my dashboard</Link>
  ) : (
    <>
      <Link className="btn big" to="/register">Create account</Link>
      <Link className="btn big outline" to="/login">Login</Link>
    </>
  );

  return (
    <div className="home">
      <header className="home-nav">
        <div className="brand">RoleSync</div>
        <div className="home-nav-actions">
          {user ? (
            <Link className="btn" to={homeFor(user.role)}>Dashboard</Link>
          ) : (
            <>
              <Link className="btn outline" to="/login">Login</Link>
              <Link className="btn" to="/register">Register</Link>
            </>
          )}
        </div>
      </header>

      <section className="hero">
        <span className="pill">Career profiles and job matching</span>
        <h1>See where your skills fit</h1>
        <p>
          Compare your experience with the roles you want, understand the gaps, and plan
          your next steps, all from one career profile.
        </p>
        <div className="hero-cta">{cta}</div>

        <div className="preview card">
          <div className="row between">
            <div>
              <strong>Frontend Developer</strong>
              <div className="muted">3 years building React interfaces</div>
            </div>
            <div className="preview-score">82%<small>Strong match</small></div>
          </div>
          <div className="bar"><div className="fill green" style={{ width: "82%" }} /></div>
          <div>
            {["React", "Vite", "TypeScript", "Testing"].map((s) => (
              <span key={s} className="badge green">{s}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="home-section">
        <h2>Everything in one place</h2>
        <div className="feature-grid">
          {FEATURES.map(([t, d]) => (
            <div className="card feature" key={t}><h3>{t}</h3><p className="muted">{d}</p></div>
          ))}
        </div>
      </section>

      <section className="home-section alt">
        <h2>How it works</h2>
        <div className="feature-grid">
          {STEPS.map(([n, t, d]) => (
            <div className="step" key={n}><span className="step-num">{n}</span><h3>{t}</h3><p className="muted">{d}</p></div>
          ))}
        </div>
      </section>

      <section className="home-section roles">
        <h2>Built for everyone hiring and applying</h2>
        <div className="feature-grid three">
          <div className="card feature"><h3>Job seekers</h3><p className="muted">Build a profile, analyze your résumé, get a roadmap and apply.</p></div>
          <div className="card feature"><h3>Recruiters</h3><p className="muted">Post jobs and see the best-matched candidates first.</p></div>
          <div className="card feature"><h3>Admins</h3><p className="muted">Manage users, jobs and applicants across the platform.</p></div>
        </div>
        {!user && <div className="hero-cta"><Link className="btn big" to="/register">Get started</Link></div>}
      </section>

      <footer className="home-footer">© {new Date().getFullYear()} RoleSync · Web Engineering &amp; AI final project</footer>
    </div>
  );
}
