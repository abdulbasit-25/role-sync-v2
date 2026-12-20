import { Link } from "react-router-dom";
import { homeFor, useAuth } from "../auth.jsx";
import "./home.css";

const FEATURES = [
  {
    number: "A",
    title: "Résumé intelligence",
    description:
      "Turn your résumé into a structured career profile. Identify the skills and experience your document demonstrates.",
  },
  {
    number: "B",
    title: "Intelligent matching",
    description:
      "Compare your experience with job requirements and understand which skills align and which need improvement.",
  },
  {
    number: "C",
    title: "Career development",
    description:
      "Get an actionable learning roadmap based on your career goals and the gaps identified in your profile.",
  },
];

const STEPS = [
  ["Build your profile", "Upload your résumé or add your experience manually."],
  [
    "Explore opportunities",
    "Discover jobs and compare their requirements with your skills.",
  ],
  ["Move forward", "Improve your profile, apply and track your applications."],
];

const CAPABILITIES = [
  ["Résumé processing", "PDF and TXT uploads"],
  ["Matching engine", "AI-powered skill comparison"],
  ["Job discovery", "Search available opportunities"],
  ["Career planning", "Personalized learning roadmap"],
  ["Applications", "Application status tracking"],
  ["Recruitment", "Candidate ranking and job management"],
];

function ProductPreview() {
  return (
    <div className="product-window">
      <div className="window-top">
        <div className="window-brand">
          <span className="brand-mark">R</span>
          <span>RoleSync</span>
        </div>
        <div className="window-profile">
          <span className="profile-avatar">AB</span>
          <span>Career profile</span>
        </div>
      </div>

      <div className="window-body">
        <aside className="preview-sidebar">
          <span className="sidebar-active">Overview</span>
          <span>My résumé</span>
          <span>Job matches</span>
          <span>Applications</span>
          <span>Career roadmap</span>
        </aside>

        <div className="preview-main">
          <div className="preview-heading">
            <div>
              <span className="preview-muted">CAREER OVERVIEW</span>
              <h3>Your next opportunity.</h3>
            </div>
            <span className="preview-avatar">AB</span>
          </div>

          <div className="profile-panel">
            <div className="profile-panel-top">
              <div>
                <span className="preview-muted">PROFILE STATUS</span>
                <h4>Career profile</h4>
              </div>
              <span className="profile-tag">Résumé added</span>
            </div>

            <div className="profile-progress">
              <span />
            </div>

            <div className="profile-bottom">
              <span>Experience and skills</span>
              <span>Profile overview</span>
            </div>
          </div>

          <div className="preview-columns">
            <div className="preview-box">
              <span className="preview-muted">SKILL MATCH</span>
              <h4>Frontend Developer</h4>
              <div className="skill-list">
                <span>React</span>
                <span>TypeScript</span>
                <span>JavaScript</span>
                <span>CSS</span>
              </div>
            </div>

            <div className="preview-box">
              <span className="preview-muted">NEXT STEPS</span>
              <h4>Skills to develop</h4>
              <div className="roadmap-item">
                <span className="roadmap-dot" />
                Testing
              </div>
              <div className="roadmap-item">
                <span className="roadmap-dot" />
                System design
              </div>
              <div className="roadmap-item">
                <span className="roadmap-dot" />
                Accessibility
              </div>
            </div>
          </div>

          <div className="preview-footer">
            <span className="footer-indicator" />
            Your career workspace
            <span>RoleSync</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();

  const dashboard = user ? homeFor(user.role) : "/register";

  return (
    <main className="home">
      {/* Navigation */}
      <header className="home-nav">
        <Link to="/" className="home-brand">
          <span className="brand-symbol">R</span>
          <span>
            RoleSync<span className="brand-period">.</span>
          </span>
        </Link>

        <nav className="nav-links">
          <a href="#platform">Platform</a>
          <a href="#process">How it works</a>
          <a href="#capabilities">Capabilities</a>
        </nav>

        <div className="nav-actions">
          {user ? (
            <Link className="nav-cta" to={dashboard}>
              Dashboard
            </Link>
          ) : (
            <>
              <Link className="nav-login" to="/login">
                Log in
              </Link>
              <Link className="nav-cta" to="/register">
                Get started
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero */}
      <section className="hero">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="hero-context">
              A smarter approach to career development
            </p>

            <h1 className="hero-title">
              Your career.
              <br />
              <span>In sync.</span>
            </h1>

            <p className="hero-description">
              Your experience has potential. Discover where your skills fit,
              understand what employers need and build a path towards your next
              opportunity.
            </p>

            <div className="hero-actions">
              <Link to={dashboard} className="primary-button">
                {user ? "Open dashboard" : "Build your career profile"}
                <span className="button-symbol">↗</span>
              </Link>
              <a href="#platform" className="secondary-button">
                Explore the platform
              </a>
            </div>

            <div className="hero-note">
              <span className="note-line" />
              One workspace for your career journey.
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-label visual-label-left">
              <span>YOUR EXPERIENCE</span>
              <strong>Skills and expertise</strong>
            </div>

            <ProductPreview />

            <div className="visual-label visual-label-right">
              <span>YOUR NEXT MOVE</span>
              <strong>Opportunities and growth</strong>
            </div>
          </div>
        </div>

        <div className="hero-bottom">
          <span>CAREER DEVELOPMENT</span>
          <span>JOB MATCHING</span>
          <span>AI-POWERED INSIGHTS</span>
          <span>RECRUITMENT</span>
        </div>
      </section>

      {/* Thesis */}
      <section className="thesis" id="platform">
        <p>
          Finding the right opportunity starts with understanding what you bring
          to the table.
        </p>
      </section>

      {/* Product dissection */}
      <section className="platform-section">
        <div className="section-heading">
          <span className="section-index">THE PLATFORM</span>
          <h2>
            More than a résumé.
            <br />
            <span>A career system.</span>
          </h2>
        </div>

        <div className="platform-layout">
          <div className="platform-sticky">
            <ProductPreview />
            <p className="sticky-caption">
              Your experience, opportunities and progress in one place.
            </p>
          </div>

          <div className="platform-chapters">
            {FEATURES.map((feature) => (
              <article className="chapter" key={feature.number}>
                <span className="chapter-number">{feature.number}</span>
                <div className="chapter-line" />
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Full-width product showcase */}
      <section className="showcase">
        <div className="showcase-inner">
          <div className="showcase-copy">
            <span>UNDERSTAND YOUR POTENTIAL</span>
            <h2>
              Know what you bring.
              <br />
              Know what comes next.
            </h2>
          </div>

          <div className="showcase-skills">
            <span>YOUR SKILLS</span>
            <div className="showcase-skill-row">
              <strong>React</strong>
              <span>Frontend development</span>
            </div>
            <div className="showcase-skill-row">
              <strong>Python</strong>
              <span>Programming</span>
            </div>
            <div className="showcase-skill-row">
              <strong>TypeScript</strong>
              <span>Application development</span>
            </div>
            <div className="showcase-skill-row">
              <strong>Testing</strong>
              <span>Further development</span>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="process-section" id="process">
        <div className="process-heading">
          <div>
            <span className="section-index">YOUR JOURNEY</span>
            <h2>
              From profile
              <br />
              to possibility.
            </h2>
          </div>
          <p>
            A straightforward process that connects your experience with
            opportunities and helps you take the next step.
          </p>
        </div>

        <div className="process-list">
          {STEPS.map(([title, description], index) => (
            <article className="process-step" key={title}>
              <span className="process-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3>{title}</h3>
              <p>{description}</p>
              <span className="process-mark">+</span>
            </article>
          ))}
        </div>
      </section>

      {/* Capabilities */}
      <section className="capabilities-section" id="capabilities">
        <div className="capabilities-heading">
          <span className="section-index">WHAT YOU CAN DO</span>
          <h2>Everything connected.</h2>
          <p>
            From the first résumé upload to the final hiring decision, every
            part of the process has a place.
          </p>
        </div>

        <div className="capabilities-table">
          {CAPABILITIES.map(([name, description]) => (
            <div className="capability-row" key={name}>
              <span>{name}</span>
              <strong>{description}</strong>
            </div>
          ))}
        </div>
      </section>

      {/* Product philosophy */}
      <section className="statement-section">
        <span className="statement-mark">“</span>
        <blockquote>
          The right career move begins when you understand where you stand and
          know where you want to go.
        </blockquote>
        <p>THE ROLESYNC APPROACH</p>
      </section>

      {/* Final conversion */}
      <section className="conversion-section">
        <div>
          <span className="section-index">YOUR NEXT CHAPTER</span>
          <h2>
            Make your next move
            <br />
            <span>count.</span>
          </h2>
          <p>
            Build your profile, discover opportunities and take control of your
            career direction.
          </p>
        </div>

        <Link to={dashboard} className="primary-button conversion-button">
          {user ? "Go to dashboard" : "Get started with RoleSync"}
          <span className="button-symbol">↗</span>
        </Link>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <div className="footer-top">
          <Link to="/" className="home-brand footer-brand">
            <span className="brand-symbol">R</span>
            <span>
              RoleSync<span className="brand-period">.</span>
            </span>
          </Link>
          <span>Connecting skills with opportunities.</span>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} RoleSync. All rights reserved.
          </span>
          <span>Web Engineering & AI Final Project</span>
        </div>
      </footer>
    </main>
  );
}
