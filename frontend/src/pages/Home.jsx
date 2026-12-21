import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  animate,
  stagger,
  createTimeline,
  createAnimatable,
  createDraggable,
  createSpring,
  createScope,
  onScroll,
  utils,
} from "animejs";
import { homeFor, useAuth } from "../auth.jsx";
import { Button } from "../components/Buttons.jsx";
import Scene3D from "./Scene3D.jsx";
import Archer, { Rings } from "./Archer.jsx";
import "./home.css";

/* ---------- data ---------- */
const JOBS = {
  "Frontend Developer": [
    "React",
    "TypeScript",
    "CSS",
    "Testing",
    "Git",
    "REST APIs",
    "Accessibility",
    "Vite",
  ],
  "Data Analyst": [
    "SQL",
    "Python",
    "Excel",
    "Statistics",
    "Tableau",
    "Pandas",
    "Communication",
    "Git",
  ],
  "Backend Developer": [
    "Node.js",
    "SQL",
    "REST APIs",
    "Docker",
    "Git",
    "Testing",
    "MongoDB",
    "Security",
  ],
};
const POOL = [...new Set(Object.values(JOBS).flat())].sort();
const START = ["React", "CSS", "Git"];

const FEATURES = [
  {
    id: "resume",
    cls: "wide",
    title: "Résumé analysis",
    text: "Upload a PDF or TXT résumé and see which skills it shows.",
  },
  {
    id: "match",
    cls: "tall",
    title: "Match scoring",
    text: "A local AI model scores how well you fit any job, with matched and missing skills.",
  },
  {
    id: "jobs",
    cls: "",
    title: "Job discovery",
    text: "Search live openings and check your fit before you apply.",
  },
  {
    id: "road",
    cls: "",
    title: "Career roadmap",
    text: "Get a personal improvement plan and learning roadmap from AI.",
  },
  {
    id: "apply",
    cls: "wide",
    title: "Easy applications",
    text: "Apply in one click and follow your status from applied to hired.",
  },
  {
    id: "rec",
    cls: "",
    title: "Recruiter tools",
    text: "Post jobs and review candidates ranked by how well they match.",
  },
];

const STEPS = [
  ["Create your account", "Sign up as a job seeker or a recruiter."],
  ["Add your résumé", "Upload it or paste it into your profile."],
  ["Compare with roles", "Check your match against any job."],
  ["Improve and apply", "Close skill gaps and apply with confidence."],
];

const ROLES = {
  "Job seekers": {
    lead: "Build a profile, analyze your résumé, get a roadmap and apply.",
    points: [
      "Résumé analysis from a PDF or TXT file",
      "A match score for any job",
      "An AI improvement plan and learning roadmap",
      "Status tracking from applied to hired",
    ],
  },
  Recruiters: {
    lead: "Post jobs and see the best-matched candidates first.",
    points: [
      "Post and manage your jobs",
      "Candidates ranked by match score",
      "Review every applicant in one place",
    ],
  },
  Admins: {
    lead: "Manage users, jobs and applicants across the platform.",
    points: ["Manage users", "Manage jobs", "Manage applicants"],
  },
};

const FAQ = [
  [
    "What can I upload?",
    "A PDF or TXT résumé. RoleSync reads it and shows which skills it finds.",
  ],
  [
    "How is the match calculated?",
    "The demo on this page counts how many required skills you have. In the app, a local AI model scores your fit and lists matched and missing skills.",
  ],
  [
    "Can recruiters use it too?",
    "Yes. Recruiters post jobs and review candidates ranked by how well they match.",
  ],
  [
    "Do I need an account to try it?",
    "No. The playground on this page works without one. You need an account to save a profile and apply.",
  ],
];

const MARQUEE = [
  "React",
  "SQL",
  "Python",
  "TypeScript",
  "Docker",
  "Node.js",
  "Excel",
  "Testing",
  "Tableau",
  "Git",
  "MongoDB",
  "Accessibility",
];
const WORDS = [
  "Frontend developers",
  "Data analysts",
  "Backend developers",
  "Recruiters",
  "Job seekers",
];
const BURST = ["#8a63ff", "#ff4f9a", "#ffb84d", "#c8ff3d", "#3de8ff"];

/* ---------- small helpers ---------- */
const reduced = () =>
  typeof matchMedia !== "undefined" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/* talk to the 3D scene without coupling the two components */
const tell = (name, detail) =>
  window.dispatchEvent(new CustomEvent(name, { detail }));

/* arrow-key navigation for a tab list (roving tabindex) */
function tabKeys(keys, current, select) {
  return (e) => {
    const i = keys.indexOf(current);
    let n = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown")
      n = (i + 1) % keys.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp")
      n = (i - 1 + keys.length) % keys.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = keys.length - 1;
    if (n < 0) return;
    e.preventDefault();
    select(keys[n]);
    e.currentTarget.querySelectorAll('[role="tab"]')[n]?.focus();
  };
}

function bounce(el) {
  if (reduced()) return;
  animate(el, {
    y: [
      { to: -26, duration: 160, ease: "outQuad" },
      { to: 0, duration: 700, ease: "outElastic(1, .5)" },
    ],
    scaleY: [
      { to: 1.14, duration: 160 },
      { to: 1, duration: 700, ease: "outElastic(1, .5)" },
    ],
  });
}

function Letters({ text }) {
  return text.split(" ").map((w, wi) => (
    <span className="rs-word" key={wi}>
      {w.split("").map((c, i) => (
        <span
          className="rs-letter"
          key={i}
          onPointerEnter={(e) => bounce(e.currentTarget)}
        >
          {c}
        </span>
      ))}
      {"\u00A0"}
    </span>
  ));
}

function Gauge({ value, size = 180, stroke = 14, gid, delay = 0 }) {
  const r = (size - stroke) / 2;
  const C = 2 * Math.PI * r;
  const arc = useRef(null);
  const num = useRef(null);
  const prev = useRef(0);

  useEffect(() => {
    const o = { v: prev.current };
    const instant = reduced();
    const a = animate(arc.current, {
      strokeDashoffset: C * (1 - value / 100),
      duration: instant ? 1 : 1100,
      delay: instant ? 0 : delay,
      ease: "outExpo",
    });
    const b = animate(o, {
      v: value,
      duration: instant ? 1 : 1100,
      delay: instant ? 0 : delay,
      ease: "outExpo",
      onUpdate: () => {
        if (num.current) num.current.textContent = Math.round(o.v);
      },
    });
    prev.current = value;
    return () => {
      a.pause();
      b.pause();
    };
  }, [value, C, delay]);

  return (
    <div className="rs-gauge" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8a63ff" />
            <stop offset="0.55" stopColor="#ff4f9a" />
            <stop offset="1" stopColor="#ffb84d" />
          </linearGradient>
        </defs>
        <circle
          className="rs-gauge-bg"
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          ref={arc}
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          fill="none"
          stroke={`url(#${gid})`}
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="rs-gauge-num">
        <span ref={num}>0</span>
        <small>%</small>
      </div>
    </div>
  );
}

function Motif({ id }) {
  if (id === "resume")
    return (
      <div className="m-resume" aria-hidden="true">
        <i style={{ width: "72%" }} />
        <i style={{ width: "92%" }} />
        <i style={{ width: "58%" }} />
        <b>React</b>
        <b>SQL</b>
        <b>Git</b>
      </div>
    );
  if (id === "match")
    return (
      <div className="m-match" aria-hidden="true">
        {[88, 64, 41, 73].map((w, i) => (
          <i key={i} style={{ "--w": w + "%", "--i": i }} />
        ))}
      </div>
    );
  if (id === "jobs")
    return (
      <div className="m-search" aria-hidden="true">
        <span>Frontend Developer</span>
        <u />
      </div>
    );
  if (id === "road")
    return (
      <div className="m-road" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
    );
  if (id === "apply")
    return (
      <div className="m-apply" aria-hidden="true">
        <span>Applied</span>
        <em />
        <span>Hired</span>
      </div>
    );
  return (
    <div className="m-rank" aria-hidden="true">
      {[82, 74, 61].map((w, i) => (
        <i key={i} style={{ "--w": w + "%" }} />
      ))}
    </div>
  );
}

/* hero line that cycles through who the product is for */
function RotatingWord() {
  const [i, setI] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % WORDS.length), 2600);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (ref.current && !reduced())
      animate(ref.current, {
        opacity: [0, 1],
        y: [16, 0],
        duration: 700,
        ease: "outExpo",
      });
  }, [i]);
  return (
    <p className="rs-roleline rs-in">
      Made for{" "}
      <span ref={ref} className="rs-rot">
        {WORDS[i]}
      </span>
    </p>
  );
}

/* number that counts up when it scrolls into view */
function Stat({ to, label, suffix = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (reduced()) {
      el.textContent = to + suffix;
      return undefined;
    }
    const o = { v: 0 };
    let anim;
    const io = new IntersectionObserver(
      ([en]) => {
        if (!en.isIntersecting) return;
        io.disconnect();
        anim = animate(o, {
          v: to,
          duration: 1600,
          ease: "outExpo",
          onUpdate: () => {
            el.textContent = Math.round(o.v) + suffix;
          },
        });
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      anim?.pause();
    };
  }, [to, suffix]);
  return (
    <div className="rs-stat" data-rv>
      <b ref={ref}>0{suffix}</b>
      <span>{label}</span>
    </div>
  );
}

/* floating back-to-top button with a scroll-progress ring */
function ToTop() {
  const [show, setShow] = useState(false);
  const arc = useRef(null);
  const C = 2 * Math.PI * 18;
  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(scrollY / max, 1) : 0;
      setShow(scrollY > 600);
      if (arc.current) arc.current.style.strokeDashoffset = C * (1 - p);
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, [C]);
  return (
    <button
      type="button"
      className={"rs-top" + (show ? " show" : "")}
      aria-label="Back to top"
      tabIndex={show ? 0 : -1}
      onClick={() =>
        scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" })
      }
    >
      <svg viewBox="0 0 44 44" aria-hidden="true">
        <circle
          className="bg"
          cx="22"
          cy="22"
          r="18"
          fill="none"
          strokeWidth="3"
        />
        <circle
          ref={arc}
          cx="22"
          cy="22"
          r="18"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C}
          transform="rotate(-90 22 22)"
        />
      </svg>
      <span aria-hidden="true">↑</span>
    </button>
  );
}

/* ---------- page ---------- */
export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const root = useRef(null);
  const confetti = useRef(null);
  const [job, setJob] = useState("Frontend Developer");
  const [have, setHave] = useState(START);
  const [tab, setTab] = useState("Job seekers");
  const [copied, setCopied] = useState(false);
  const firstTab = useRef(true);
  const copyTimer = useRef(0);

  const need = JOBS[job];
  const matched = need.filter((s) => have.includes(s));
  const missing = need.filter((s) => !have.includes(s));
  const score = Math.round((matched.length / need.length) * 100);
  const verdict =
    score === 100
      ? "Full match"
      : score >= 70
        ? "Strong match"
        : score >= 40
          ? "Getting there"
          : "Early stage";

  const ctaTo = user ? homeFor(user.role) : "/register";
  const ctaLabel = user ? "Go to my dashboard" : "Create account";

  const burst = (x, y) => {
    tell("rs:burst", { x, y }); // the 3D scene sends a shockwave too
    const layer = confetti.current;
    if (!layer || reduced()) return;
    const els = [];
    for (let i = 0; i < 30; i++) {
      const s = document.createElement("i");
      s.style.left = x + "px";
      s.style.top = y + "px";
      s.style.background = BURST[i % BURST.length];
      layer.appendChild(s);
      els.push(s);
    }
    animate(els, {
      x: () => utils.random(-200, 200),
      y: () => utils.random(-240, 80),
      rotate: () => utils.random(-420, 420),
      scale: [1, 0],
      opacity: [1, 0],
      duration: () => utils.random(750, 1200),
      ease: "outCubic",
      onComplete: () => els.forEach((e) => e.remove()),
    });
  };

  const go = (e) => {
    let x = e?.clientX;
    let y = e?.clientY;
    if (!x && !y) {
      /* keyboard activation has no pointer position: burst from the button */
      const r = e?.currentTarget?.getBoundingClientRect?.();
      if (r) {
        x = r.left + r.width / 2;
        y = r.top + r.height / 2;
      }
    }
    if (x || y) burst(x, y);
    setTimeout(() => navigate(ctaTo), reduced() ? 0 : 520);
  };

  const toggleSkill = (s, e) => {
    setHave((h) => (h.includes(s) ? h.filter((x) => x !== s) : [...h, s]));
    if (!reduced())
      animate(e.currentTarget, {
        scale: [
          { to: 1.22, duration: 120 },
          { to: 1, duration: 500, ease: "outElastic(1, .5)" },
        ],
      });
  };

  const addNeeded = () => setHave((h) => [...new Set([...h, ...need])]);
  const resetSkills = () => setHave(START);
  const clearSkills = () => setHave([]);
  const shuffle = () => {
    const n = 3 + Math.floor(Math.random() * 4);
    setHave([...POOL].sort(() => Math.random() - 0.5).slice(0, n));
  };
  const copySummary = async () => {
    const text = `${job}: ${score}% match (${verdict})\nMatched: ${matched.join(", ") || "none"}\nMissing: ${missing.join(", ") || "none"}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  };
  useEffect(() => () => clearTimeout(copyTimer.current), []);

  /* the 3D scene glows brighter as the match improves */
  useEffect(() => {
    tell("rs:score", { score });
  }, [score]);

  /* 100 percent match gets a small celebration */
  const wasFull = useRef(false);
  useEffect(() => {
    if (score === 100 && !wasFull.current) {
      const g = root.current?.querySelector(".rs-gauge-lab");
      if (g) {
        const r = g.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2);
      }
    }
    wasFull.current = score === 100;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [score]);

  /* list items slide in whenever the result changes */
  useEffect(() => {
    const els = root.current?.querySelectorAll(
      ".rs-result li, .rs-result .rs-tag",
    );
    if (els && els.length && !reduced())
      animate(els, {
        opacity: [0, 1],
        x: [-14, 0],
        delay: stagger(40),
        duration: 600,
        ease: "outExpo",
      });
  }, [job, have]);

  /* tabs: slide the indicator and swap the panel */
  useEffect(() => {
    const bar = root.current?.querySelector(".rs-ind");
    const btn = root.current?.querySelector(".rs-tab[aria-selected='true']");
    if (!bar || !btn) return undefined;
    const place = () =>
      utils.set(bar, { x: btn.offsetLeft, width: btn.offsetWidth });
    if (firstTab.current || reduced()) {
      place();
      firstTab.current = false;
    } else {
      animate(bar, {
        x: btn.offsetLeft,
        width: btn.offsetWidth,
        duration: 600,
        ease: "outExpo",
      });
      animate(".rs-panel-in", {
        opacity: [0, 1],
        y: [24, 0],
        delay: stagger(70),
        duration: 700,
        ease: "outExpo",
      });
    }
    /* keep the pill aligned after the web font loads or the window resizes */
    let skip = true; /* the first callback fires on observe; don't cancel the slide */
    const ro = new ResizeObserver(() => {
      if (skip) {
        skip = false;
        return;
      }
      place();
    });
    ro.observe(btn.parentElement);
    document.fonts?.ready.then(place);
    return () => ro.disconnect();
  }, [tab]);

  /* everything else: one scope, one cleanup */
  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      return undefined;
    const cleanups = [];
    const on = (t, ev, fn, opt) => {
      t.addEventListener(ev, fn, opt);
      cleanups.push(() => t.removeEventListener(ev, fn, opt));
    };
    const el = root.current;
    const fine = matchMedia("(pointer: fine)").matches;

    const scope = createScope({ root }).add(() => {
      /* aurora background drifts forever */
      animate(".rs-blob", {
        x: (_, i) => [160, -180, 140][i],
        y: (_, i) => [-100, 120, -80][i],
        scale: 1.25,
        duration: (_, i) => 9000 + i * 3500,
        alternate: true,
        loop: true,
        ease: "inOutSine",
      });

      /* hero intro */
      createTimeline({ defaults: { ease: "outExpo" } })
        .add(".rs-letter", {
          y: ["120%", "0%"],
          rotate: [14, 0],
          opacity: [0, 1],
          duration: 1100,
          delay: stagger(26),
        })
        .add(
          ".rs-in",
          { y: [40, 0], opacity: [0, 1], duration: 900, delay: stagger(130) },
          "-=750",
        );

      /* card follows the pointer in 3D */
      const hero = el.querySelector(".rs-hero");
      const tilt = createAnimatable(".rs-tilt", {
        rotateX: 500,
        rotateY: 500,
        ease: "out(3)",
      });
      on(hero, "pointermove", (e) => {
        const r = hero.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        tilt.rotateY(px * 22);
        tilt.rotateX(-py * 16);
      });
      on(hero, "pointerleave", () => {
        tilt.rotateX(0);
        tilt.rotateY(0);
      });

      /* draggable skills that spring back when released */
      createDraggable(".rs-dchip", {
        container: ".rs-stage",
        releaseEase: createSpring({ stiffness: 110, damping: 7 }),
      });

      /* skill ticker */
      const mq = animate(".rs-mq-track", {
        x: "-50%",
        duration: 34000,
        ease: "linear",
        loop: true,
      });
      const mqEl = el.querySelector(".rs-marquee");
      on(mqEl, "pointerenter", () => mq.pause());
      on(mqEl, "pointerleave", () => mq.play());

      /* scroll reveals */
      utils.set(".rs-reveal", { opacity: 0, y: 50 });
      utils.set("[data-rv]", { opacity: 0, y: 30 });
      const io = new IntersectionObserver(
        (entries) =>
          entries.forEach((en) => {
            if (!en.isIntersecting) return;
            io.unobserve(en.target);
            animate(en.target, {
              opacity: [0, 1],
              y: [50, 0],
              duration: 900,
              ease: "outExpo",
            });
            const kids = en.target.querySelectorAll("[data-rv]");
            if (kids.length)
              animate(kids, {
                opacity: [0, 1],
                y: [30, 0],
                delay: stagger(80, { start: 150 }),
                duration: 850,
                ease: "outExpo",
              });
          }),
        { threshold: 0.12 },
      );
      el.querySelectorAll(".rs-reveal").forEach((n) => io.observe(n));
      cleanups.push(() => io.disconnect());

      /* page progress and the steps track are tied to scroll */
      animate(".rs-progress", {
        scaleX: [0, 1],
        ease: "linear",
        autoplay: onScroll({
          target: el,
          enter: "top top",
          leave: "bottom bottom",
          sync: true,
        }),
      });
      animate(".rs-track-fill", {
        scaleY: [0, 1],
        ease: "linear",
        autoplay: onScroll({
          target: ".rs-steps-list",
          enter: "top 70%",
          leave: "bottom 60%",
          sync: true,
        }),
      });

      /* each step lights up as it passes */
      const sio = new IntersectionObserver(
        (entries) =>
          entries.forEach((en) => {
            const live = en.isIntersecting;
            en.target.dataset.on = live ? "true" : "false";
            if (live)
              animate(en.target.querySelector(".rs-dot"), {
                scale: [
                  { to: 1.7, duration: 200 },
                  { to: 1, duration: 600, ease: "outElastic(1, .5)" },
                ],
              });
          }),
        { rootMargin: "-40% 0px -40% 0px" },
      );
      el.querySelectorAll(".rs-step").forEach((n) => sio.observe(n));
      cleanups.push(() => sio.disconnect());

      /* pointer-only touches */
      if (fine) {
        const cur = createAnimatable(".rs-cursor", {
          x: 380,
          y: 380,
          ease: "out(3)",
        });
        const ring = el.querySelector(".rs-cursor");
        on(window, "pointermove", (e) => {
          ring.classList.add("live");
          cur.x(e.clientX);
          cur.y(e.clientY);
          el.style.setProperty("--mx", e.clientX + "px");
          el.style.setProperty("--my", e.clientY + "px");
        });
        on(el, "pointerover", (e) =>
          ring.classList.toggle(
            "hot",
            !!e.target.closest?.("a, button, summary, .rs-dchip"),
          ),
        );

        el.querySelectorAll(".rs-mag").forEach((b) => {
          const m = createAnimatable(b, { x: 500, y: 500, ease: "out(3)" });
          on(b, "pointermove", (e) => {
            const r = b.getBoundingClientRect();
            m.x((e.clientX - (r.left + r.width / 2)) * 0.35);
            m.y((e.clientY - (r.top + r.height / 2)) * 0.45);
          });
          on(b, "pointerleave", () => {
            m.x(0);
            m.y(0);
          });
        });

        /* bento tiles: spotlight that follows the pointer */
        el.querySelectorAll(".rs-tile").forEach((t) => {
          on(t, "pointermove", (e) => {
            const r = t.getBoundingClientRect();
            t.style.setProperty("--tx", e.clientX - r.left + "px");
            t.style.setProperty("--ty", e.clientY - r.top + "px");
          });
        });
      }
    });

    return () => {
      cleanups.forEach((f) => f());
      scope.revert();
    };
  }, []);

  const jump = (id) => (e) => {
    e.preventDefault();
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: reduced() ? "auto" : "smooth" });
  };

  const R = ROLES[tab];

  return (
    <div className="rs" ref={root}>
      <div className="rs-aurora" aria-hidden="true">
        <i className="rs-blob b1" />
        <i className="rs-blob b2" />
        <i className="rs-blob b3" />
      </div>
      <Scene3D />
      <div className="rs-spot" aria-hidden="true" />
      <div className="rs-progress" aria-hidden="true" />
      <div className="rs-cursor" aria-hidden="true" />
      <div className="rs-confetti" ref={confetti} aria-hidden="true" />
      <ToTop />

      {/* HERO */}
      <section className="rs-hero">
        <h1 className="rs-h1" aria-label="See where your skills fit">
          <span aria-hidden="true">
            <Letters text="See where" />
            <br />
            <span className="rs-headline-line">
              <Letters text="your skills" />{" "}
              <span className="rs-grad">
                <Letters text="fit" />
              </span>
            </span>
          </span>
        </h1>
        <p className="rs-sub rs-in">
          Compare your experience with the roles you want, understand the gaps,
          and plan your next steps, all from one career profile.
        </p>
        <RotatingWord />
        <div className="rs-hero-cta rs-in">
          <Button size="lg" onClick={go}>
            {ctaLabel}
          </Button>
          <Button
            as="a"
            variant="outline"
            size="lg"
            href="#try"
            onClick={jump("try")}
          >
            Try the match
          </Button>
        </div>

        <div className="rs-stage rs-in">
          <Rings />
          <div className="rs-persp">
            <div className="rs-tilt rs-hcard">
              <div className="rs-hcard-top">
                <div>
                  <strong>Frontend Developer</strong>
                  <span>Sample result</span>
                </div>
                <em>Strong match</em>
              </div>
              <div className="rs-hcard-body">
                <Gauge
                  value={82}
                  size={150}
                  stroke={12}
                  gid="g-hero"
                  delay={900}
                />
                <div className="rs-hcard-skills">
                  <span className="rs-tag ok">React</span>
                  <span className="rs-tag ok">Vite</span>
                  <span className="rs-tag ok">TypeScript</span>
                  <span className="rs-tag ok">Testing</span>
                  <span className="rs-tag no">GraphQL</span>
                </div>
              </div>
            </div>
          </div>
          <span className="rs-dchip c1">React</span>
          <span className="rs-dchip c2">SQL</span>
          <span className="rs-dchip c3">TypeScript</span>
          <span className="rs-dchip c4">Python</span>
          <span className="rs-dchip c5">Docker</span>
          <span className="rs-dchip c6">Testing</span>
          <p className="rs-hint">
            Drag the skills. Move your pointer over the card. Click or hold the
            background.
          </p>
        </div>
      </section>

      {/* TICKER */}
      <section className="rs-marquee" aria-hidden="true">
        <div className="rs-mq-track">
          {[...MARQUEE, ...MARQUEE].map((s, i) => (
            <span key={i}>{s}</span>
          ))}
        </div>
      </section>

      {/* STATS */}
      <section className="rs-sec rs-stats rs-reveal" aria-label="At a glance">
        <Stat to={3} label="account types" />
        <Stat to={6} label="core tools" />
        <Stat to={4} label="steps to apply" />
        <Stat to={1} label="career profile" />
      </section>

      {/* PLAYGROUND */}
      <section id="try" className="rs-sec rs-try rs-reveal">
        <div className="rs-sec-head">
          <h2>Try the match</h2>
          <p>
            Pick a role, then tap the skills you have. Your score updates as you
            go.
          </p>
        </div>

        <div
          className="rs-jobs"
          role="tablist"
          aria-label="Role"
          onKeyDown={tabKeys(Object.keys(JOBS), job, setJob)}
        >
          {Object.keys(JOBS).map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={job === k}
              aria-controls="rs-lab"
              tabIndex={job === k ? 0 : -1}
              className="rs-job"
              onClick={() => setJob(k)}
            >
              {k}
            </button>
          ))}
        </div>

        <div className="rs-lab" id="rs-lab" role="tabpanel">
          <div className="rs-lab-left">
            <h3>Skills on your résumé</h3>
            <div className="rs-pool">
              {POOL.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={have.includes(s)}
                  className={
                    "rs-skill" +
                    (have.includes(s) ? " on" : "") +
                    (need.includes(s) ? " need" : "")
                  }
                  onClick={(e) => toggleSkill(s, e)}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="rs-tools">
              <button type="button" className="rs-mini" onClick={addNeeded}>
                Add all needed
              </button>
              <button type="button" className="rs-mini" onClick={shuffle}>
                Shuffle
              </button>
              <button type="button" className="rs-mini" onClick={resetSkills}>
                Reset
              </button>
              <button
                type="button"
                className="rs-mini"
                onClick={clearSkills}
                disabled={!have.length}
              >
                Clear
              </button>
              <span className="rs-count">
                {matched.length} of {need.length} required skills
              </span>
            </div>
            <p className="rs-legend">
              <b className="k lime" /> matched <b className="k dash" /> still
              missing <b className="k vio" /> you have it, this role does not
              ask
            </p>
          </div>

          <div className="rs-lab-right">
            <div className="rs-gauge-lab">
              <Gauge value={score} size={200} stroke={16} gid="g-lab" />
            </div>
            <div className="rs-result">
              <div className="rs-verdict" role="status" aria-live="polite">
                {verdict}
                <span className="rs-sr">, {score} percent match</span>
              </div>
              <h3>Matched</h3>
              <div className="rs-tags">
                {matched.length ? (
                  matched.map((s) => (
                    <span key={s} className="rs-tag ok">
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="rs-none">Nothing yet. Tap a skill.</span>
                )}
              </div>
              <h3>Missing</h3>
              <div className="rs-tags">
                {missing.length ? (
                  missing.map((s) => (
                    <span key={s} className="rs-tag no">
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="rs-none">Nothing missing.</span>
                )}
              </div>
              <h3>Roadmap (sample)</h3>
              <ul className="rs-road">
                {missing.length ? (
                  missing
                    .slice(0, 3)
                    .map((s) => (
                      <li key={s}>Build one small project that uses {s}</li>
                    ))
                ) : (
                  <li>You cover every skill this role asks for. Apply now.</li>
                )}
              </ul>
              <button
                type="button"
                className="rs-mini rs-copy"
                onClick={copySummary}
              >
                {copied ? "Copied!" : "Copy summary"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* BENTO */}
      <section id="features" className="rs-sec rs-reveal">
        <div className="rs-sec-head">
          <h2>Everything in one place</h2>
        </div>
        <div className="rs-bento">
          {FEATURES.map((f) => (
            <article key={f.id} className={"rs-tile " + f.cls} data-rv>
              <Motif id={f.id} />
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* STEPS */}
      <section className="rs-sec rs-steps">
        <div className="rs-sec-head">
          <h2>How it works</h2>
        </div>
        <div className="rs-steps-list">
          <div className="rs-track">
            <div className="rs-track-fill" />
          </div>
          {STEPS.map(([t, d]) => (
            <div className="rs-step" key={t} data-on="false">
              <span className="rs-dot" />
              <div>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ROLES */}
      <section id="roles" className="rs-sec rs-roles rs-reveal">
        <div className="rs-sec-head">
          <h2>Built for everyone hiring and applying</h2>
        </div>
        <div
          className="rs-tabs"
          role="tablist"
          aria-label="Audience"
          onKeyDown={tabKeys(Object.keys(ROLES), tab, setTab)}
        >
          <i className="rs-ind" />
          {Object.keys(ROLES).map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={tab === k}
              aria-controls="rs-panel"
              tabIndex={tab === k ? 0 : -1}
              className="rs-tab"
              onClick={() => setTab(k)}
            >
              {k}
            </button>
          ))}
        </div>
        <div className="rs-panel" id="rs-panel" role="tabpanel">
          <h3 className="rs-panel-in rs-grad">{tab}</h3>
          <p className="rs-panel-in rs-lead">{R.lead}</p>
          <ul className="rs-panel-in-list">
            {R.points.map((p) => (
              <li className="rs-panel-in" key={p}>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="rs-sec rs-faq rs-reveal">
        <div className="rs-sec-head">
          <h2>Questions</h2>
        </div>
        <div className="rs-faq-list">
          {FAQ.map(([q, a]) => (
            <details
              className="rs-q"
              key={q}
              data-rv
              onToggle={(e) => {
                if (e.currentTarget.open && !reduced())
                  animate(e.currentTarget.querySelector("p"), {
                    opacity: [0, 1],
                    y: [-8, 0],
                    duration: 450,
                    ease: "outExpo",
                  });
              }}
            >
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="rs-sec rs-cta rs-reveal">
        <Rings variant="cta" />
        <h2>Find where you fit.</h2>
        <Button size="lg" onClick={go}>
          {ctaLabel}
        </Button>
      </section>

      <footer className="rs-end">
        <div className="rs-endmark" aria-hidden="true">
          {"RoleSync".split("").map((c, i) => (
            <span key={i} onPointerEnter={(e) => bounce(e.currentTarget)}>
              {c}
            </span>
          ))}
        </div>
        <div className="rs-end-row">
          <small>
            © {new Date().getFullYear()} RoleSync. Web Engineering and AI final
            project.
          </small>
          <Archer />
        </div>
      </footer>
    </div>
  );
}
