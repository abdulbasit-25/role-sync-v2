import { useLayoutEffect, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/Buttons.jsx";
import { animate, createScope, stagger, utils } from "animejs";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleAlert,
  Eye,
  EyeOff,
  Hand,
  Lock,
  Mail,
  Sparkles,
  TrendingUp,
  TriangleAlert,
  X,
} from "lucide-react";
import { homeFor, useAuth } from "../auth.jsx";
import { api } from "../api.js";

/* ============================================================
   Internal CSS (scoped with "lg-"). Motion is handled by anime.js
   ============================================================ */
const css = `
.lg-root { min-height: 100vh; display: grid; grid-template-columns: 1.05fr 1fr; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #1c2333; background: #fff; overflow-x: hidden; }

/* ---------- left panel ---------- */
.lg-side { position: relative; overflow: hidden; color: #fff; padding: 44px 56px; display: flex; flex-direction: column; justify-content: space-between; cursor: crosshair;
  background: linear-gradient(145deg, #3b2fd6 0%, #6d3df0 48%, #1f8fff 100%); }
.lg-layer { position: absolute; inset: 0; pointer-events: none; }
.lg-blob { position: absolute; border-radius: 50%; opacity: .35; }
.lg-blob.b1 { width: 340px; height: 340px; background: #ff7ad9; top: -110px; right: -90px; }
.lg-blob.b2 { width: 260px; height: 260px; background: #38e0ff; bottom: -80px; left: -70px; }
.lg-blob.b3 { width: 150px; height: 150px; background: #ffd166; top: 46%; right: 8%; opacity: .22; }
.lg-dots { position: absolute; inset: 0; opacity: .12; background-image: radial-gradient(#fff 1px, transparent 1px); background-size: 26px 26px; pointer-events: none; }
.lg-p { position: absolute; border-radius: 50%; background: #fff; }
.lg-glow { position: absolute; left: 0; top: 0; width: 420px; height: 420px; margin: -210px 0 0 -210px; border-radius: 50%; pointer-events: none; opacity: 0;
  background: radial-gradient(circle, rgba(255,255,255,.28) 0%, rgba(255,255,255,0) 65%); }
.lg-side > .lg-c { position: relative; z-index: 2; }
.lg-logo { display: inline-flex; align-items: center; gap: 10px; font-weight: 800; font-size: 1.35rem; text-decoration: none; color: #fff; }
.lg-logo-mark { width: 38px; height: 38px; border-radius: 11px; background: rgba(255,255,255,.2); border: 1px solid rgba(255,255,255,.35); display: grid; place-items: center; backdrop-filter: blur(6px); }
.lg-hero { perspective: 900px; }
.lg-hero h2 { font-size: clamp(2rem, 3.4vw, 3.1rem); line-height: 1.1; margin: 0 0 14px; font-weight: 800; letter-spacing: -.02em; }
.lg-ch { display: inline-block; }
.lg-word { display: inline-block; background: linear-gradient(90deg, #ffe29f, #ffa8f0); -webkit-background-clip: text; background-clip: text; color: transparent; }
.lg-sub { margin: 0 0 26px; color: rgba(255,255,255,.85); font-size: 1.05rem; max-width: 460px; }
.lg-tilt { max-width: 400px; transform-style: preserve-3d; }
.lg-match { background: rgba(255,255,255,.14); border: 1px solid rgba(255,255,255,.3); border-radius: 18px; padding: 18px 20px; backdrop-filter: blur(14px); box-shadow: 0 20px 50px rgba(20, 10, 80, .35); }
.lg-match-top { display: flex; align-items: center; gap: 16px; }
.lg-ring { position: relative; width: 78px; height: 78px; flex: none; }
.lg-ring svg { transform: rotate(-90deg); }
.lg-ring-fg { stroke-dasharray: 214; stroke-dashoffset: 38; }
.lg-ring b { position: absolute; inset: 0; display: grid; place-items: center; font-size: 1.15rem; }
.lg-chip { display: inline-block; padding: 3px 11px; border-radius: 999px; font-size: .78rem; font-weight: 600; margin: 8px 6px 0 0; background: rgba(255,255,255,.2); border: 1px solid rgba(255,255,255,.3); cursor: pointer; user-select: none; }
.lg-chip.gap { background: rgba(255,120,120,.25); border-color: rgba(255,160,160,.5); }
.lg-points { list-style: none; padding: 0; margin: 26px 0 0; display: grid; gap: 10px; font-size: .96rem; color: rgba(255,255,255,.92); }
.lg-points li { display: flex; align-items: center; gap: 10px; }
.lg-dot { width: 22px; height: 22px; border-radius: 50%; background: rgba(255,255,255,.22); display: grid; place-items: center; flex: none; font-size: .75rem; }
.lg-foot { font-size: .82rem; color: rgba(255,255,255,.75); }

/* ---------- right: form ---------- */
.lg-main { display: grid; place-items: center; padding: 32px 24px; background: radial-gradient(circle at 80% 0%, #f1efff 0%, #fff 55%); position: relative; }
.lg-back { display: inline-flex; align-items: center; gap: 6px; position: absolute; top: 24px; right: 28px; font-size: .88rem; }
.lg-form { width: 100%; max-width: 390px; }
.lg-form h1 { font-size: 2rem; margin: 0 0 6px; letter-spacing: -.02em; }
.lg-wave { display: inline-block; transform-origin: 70% 70%; }
.lg-field { display: block; margin-bottom: 18px; font-weight: 600; font-size: .88rem; }
.lg-inwrap { position: relative; margin-top: 7px; }
.lg-icon { position: absolute; left: 13px; top: 50%; margin-top: -9px; color: #8a90a6; display: flex; pointer-events: none; transition: color .15s; }
.lg-inwrap:focus-within .lg-icon { color: #5b4df0; }
.lg-input { font: inherit; font-weight: 400; width: 100%; box-sizing: border-box; padding: 13px 14px 13px 42px; border: 1.5px solid #dfe3ee; border-radius: 12px; background: #fff; transition: border-color .15s, box-shadow .15s; }
.lg-input:focus { outline: none; border-color: #5b4df0; box-shadow: 0 0 0 4px rgba(91, 77, 240, .15); }
.lg-bar { position: absolute; left: 10px; right: 10px; bottom: 0; height: 3px; border-radius: 3px; background: linear-gradient(90deg, #4f46e5, #ec4899); transform: scaleX(0); transform-origin: left; pointer-events: none; }
.lg-toggle { display: flex; position: absolute; right: 10px; top: 50%; margin-top: -15px; background: none; border: 0; color: #5b4df0; font-weight: 700; font-size: .8rem; cursor: pointer; padding: 6px 8px; border-radius: 8px; }
.lg-toggle:hover { background: #eeecff; }
.lg-caps { display: inline-flex; align-items: center; gap: 5px; margin-top: 8px; font-size: .78rem; font-weight: 700; color: #92400e; background: #fef3c7; padding: 3px 10px; border-radius: 999px; }
.lg-btn { position: relative; overflow: hidden; width: 100%; display: flex; justify-content: center; align-items: center; gap: 8px; font: inherit; font-weight: 700; color: #fff; border: 0; border-radius: 12px; padding: 14px; cursor: pointer;
  background: linear-gradient(135deg, #4f46e5, #7c3aed); box-shadow: 0 10px 24px rgba(91, 77, 240, .35); }
.lg-btn:disabled { opacity: .8; cursor: wait; }
.lg-arrow { display: inline-flex; }
.lg-rip { position: absolute; width: 40px; height: 40px; margin: -20px 0 0 -20px; border-radius: 50%; background: rgba(255,255,255,.5); pointer-events: none; }
.lg-spin { width: 16px; height: 16px; border: 2.5px solid rgba(255,255,255,.4); border-top-color: #fff; border-radius: 50%; animation: lg-rot .7s linear infinite; }
.lg-or { display: flex; align-items: center; gap: 12px; margin: 24px 0 16px; color: #8a90a6; font-size: .82rem; }
.lg-or::before, .lg-or::after { content: ""; flex: 1; height: 1px; background: #e3e7f0; }
.lg-btn2 { display: block; text-align: center; text-decoration: none; font-weight: 700; color: #4f46e5; border: 1.5px solid #cfcaff; border-radius: 12px; padding: 12px; transition: background .15s, border-color .15s; }
.lg-btn2:hover { background: #f3f1ff; border-color: #4f46e5; }
.lg-link { color: #4f46e5; font-weight: 600; text-decoration: none; }
.lg-link:hover { text-decoration: underline; }
.lg-fx { position: fixed; inset: 0; pointer-events: none; z-index: 50; overflow: hidden; }
.lg-conf { position: absolute; display: block; }
.lg-ringfx { position: absolute; width: 20px; height: 20px; margin: -10px 0 0 -10px; border-radius: 50%; border: 2px solid rgba(255,255,255,.8); }
@keyframes lg-rot { to { transform: rotate(360deg); } }
@media (max-width: 880px) { .lg-root { grid-template-columns: 1fr; } .lg-side { display: none; } .lg-back { right: 20px; } }
`;

/* ---------- little helpers ---------- */
const COLORS = [
  "#ffd166",
  "#ff7ad9",
  "#38e0ff",
  "#7dffb2",
  "#a78bfa",
  "#ffffff",
];
const reduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function burst(fx, x, y, n = 22) {
  if (!fx || reduced()) return;
  for (let i = 0; i < n; i++) {
    const el = document.createElement("i");
    el.className = "lg-conf";
    const s = utils.random(6, 11);
    el.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;background:${COLORS[Math.floor(Math.random() * COLORS.length)]};border-radius:${Math.random() > 0.5 ? "50%" : "2px"}`;
    fx.appendChild(el);
    const a = (utils.random(0, 360) * Math.PI) / 180;
    const d = utils.random(60, 230);
    animate(el, {
      x: Math.cos(a) * d,
      y: Math.sin(a) * d + utils.random(20, 100),
      rotate: utils.random(-540, 540),
      scale: [1, 0.2],
      opacity: [1, 0],
      duration: utils.random(800, 1400),
      ease: "outCubic",
      onComplete: () => el.remove(),
    });
  }
}

function pulseRing(fx, x, y) {
  if (!fx || reduced()) return;
  const el = document.createElement("i");
  el.className = "lg-ringfx";
  el.style.left = x + "px";
  el.style.top = y + "px";
  fx.appendChild(el);
  animate(el, {
    scale: [0, 14],
    opacity: [0.9, 0],
    duration: 900,
    ease: "outExpo",
    onComplete: () => el.remove(),
  });
}

function Chip({ kind, children }) {
  const hover = (e) =>
    !reduced() &&
    animate(e.currentTarget, {
      scale: [1, 1.3, 1],
      rotate: [0, -8, 0],
      duration: 550,
      ease: "outBack",
    });
  return (
    <span className={`lg-chip ${kind}`} onMouseEnter={hover}>
      {kind === "ok" && (
        <Check
          size={12}
          style={{ color: "#7dffb2", marginRight: 4, verticalAlign: "-1px" }}
        />
      )}
      {kind === "gap" && (
        <X
          size={12}
          style={{ color: "#ffb4b4", marginRight: 4, verticalAlign: "-1px" }}
        />
      )}
      {children}
    </span>
  );
}

const LINE1 = "See exactly where";
const LINE2 = "your skills ";
const WORDS = ["fit.", "grow.", "shine.", "win."];
const Letters = ({ text }) =>
  text.split("").map((c, i) => (
    <span className="lg-ch" key={i}>
      {c === " " ? "\u00A0" : c}
    </span>
  ));

/* ============================================================ */
export default function Login() {
  const { setUser } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [caps, setCaps] = useState(false);

  const rootRef = useRef(null),
    sideRef = useRef(null),
    fxRef = useRef(null),
    formRef = useRef(null),
    btnRef = useRef(null);
  const blobsRef = useRef(null),
    partsRef = useRef(null),
    tiltRef = useRef(null),
    glowRef = useRef(null);

  const particles = useMemo(
    () =>
      Array.from({ length: 26 }, () => ({
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: 2 + Math.random() * 5,
      })),
    [],
  );

  /* ----- entrance + ambient loops ----- */
  useLayoutEffect(() => {
    if (reduced()) return;
    const root = rootRef.current;
    const q = (s) => root.querySelectorAll(s);
    const counter = { v: 0 };
    const scope = createScope({ root }).add(() => {
      animate(q(".lg-logo"), {
        x: [-30, 0],
        opacity: [0, 1],
        duration: 800,
        ease: "outExpo",
      });
      animate(q(".lg-ch"), {
        y: [46, 0],
        rotate: [10, 0],
        opacity: [0, 1],
        delay: stagger(28),
        duration: 900,
        ease: "outExpo",
      });
      animate(q(".lg-word"), {
        y: [46, 0],
        opacity: [0, 1],
        delay: 700,
        duration: 900,
        ease: "outExpo",
      });
      animate(q(".lg-sub"), {
        y: [20, 0],
        opacity: [0, 1],
        delay: 600,
        duration: 800,
        ease: "outExpo",
      });
      animate(q(".lg-match"), {
        y: [60, 0],
        scale: [0.85, 1],
        opacity: [0, 1],
        delay: 650,
        duration: 1000,
        ease: "outBack",
      });
      animate(q(".lg-match"), {
        y: [0, -10],
        delay: 1800,
        duration: 3000,
        loop: true,
        alternate: true,
        ease: "inOutSine",
      });
      animate(q(".lg-ring-fg"), {
        strokeDashoffset: [214, 38],
        delay: 900,
        duration: 1700,
        ease: "outExpo",
      });
      animate(counter, {
        v: 82,
        delay: 900,
        duration: 1700,
        ease: "outExpo",
        onUpdate: () => {
          const n = q(".lg-num")[0];
          if (n) n.textContent = Math.round(counter.v) + "%";
        },
      });
      animate(q(".lg-match .lg-chip"), {
        scale: [0, 1],
        opacity: [0, 1],
        delay: stagger(110, { start: 1200 }),
        duration: 600,
        ease: "outBack",
      });
      animate(q(".lg-points li"), {
        x: [-30, 0],
        opacity: [0, 1],
        delay: stagger(140, { start: 1000 }),
        duration: 700,
        ease: "outExpo",
      });
      animate(q(".lg-foot"), { opacity: [0, 1], delay: 1700, duration: 800 });

      animate(q(".lg-fa"), {
        y: [26, 0],
        opacity: [0, 1],
        delay: stagger(90, { start: 150 }),
        duration: 800,
        ease: "outExpo",
      });
      animate(q(".lg-wave"), {
        rotate: [0, 18, -8, 14, -4, 0],
        delay: 1100,
        duration: 1400,
        ease: "inOutSine",
      });

      q(".lg-blob").forEach((b) =>
        animate(b, {
          x: [0, utils.random(-60, 60)],
          y: [0, utils.random(-60, 60)],
          scale: [1, utils.random(0.9, 1.25, 2)],
          duration: utils.random(5000, 9000),
          loop: true,
          alternate: true,
          ease: "inOutSine",
        }),
      );
      q(".lg-p").forEach((p) =>
        animate(p, {
          y: [0, utils.random(-50, 50)],
          x: [0, utils.random(-30, 30)],
          opacity: [utils.random(0.1, 0.3, 2), utils.random(0.5, 0.9, 2)],
          duration: utils.random(2500, 6000),
          delay: utils.random(0, 2000),
          loop: true,
          alternate: true,
          ease: "inOutSine",
        }),
      );
    });

    // rotating highlight word
    const wordEl = q(".lg-word")[0];
    let i = 0;
    const timer = setInterval(() => {
      animate(wordEl, {
        y: [0, -22],
        opacity: [1, 0],
        duration: 280,
        ease: "inQuad",
        onComplete: () => {
          i = (i + 1) % WORDS.length;
          wordEl.textContent = WORDS[i];
          animate(wordEl, {
            y: [22, 0],
            opacity: [0, 1],
            duration: 450,
            ease: "outBack",
          });
        },
      });
    }, 2800);

    return () => {
      clearInterval(timer);
      scope.revert();
    };
  }, []);

  /* ----- error entrance ----- */
  useEffect(() => {
    if (!err || reduced()) return;
    animate(".lg-err", {
      y: [-12, 0],
      opacity: [0, 1],
      duration: 450,
      ease: "outBack",
    });
  }, [err]);

  useEffect(() => {
    if (!caps || reduced()) return;
    animate(".lg-caps", {
      scale: [0.6, 1],
      opacity: [0, 1],
      duration: 400,
      ease: "outBack",
    });
  }, [caps]);

  /* ----- left-panel interactivity: parallax, tilt, glow, click burst ----- */
  const onSideMove = (e) => {
    if (reduced()) return;
    const r = sideRef.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    animate(blobsRef.current, {
      x: px * -50,
      y: py * -50,
      duration: 900,
      ease: "outQuad",
    });
    animate(partsRef.current, {
      x: px * -100,
      y: py * -100,
      duration: 900,
      ease: "outQuad",
    });
    animate(tiltRef.current, {
      rotateY: px * 18,
      rotateX: py * -18,
      duration: 500,
      ease: "outQuad",
    });
    animate(glowRef.current, {
      x: e.clientX - r.left,
      y: e.clientY - r.top,
      opacity: 1,
      duration: 350,
      ease: "outQuad",
    });
  };
  const onSideLeave = () => {
    if (reduced()) return;
    animate([blobsRef.current, partsRef.current], {
      x: 0,
      y: 0,
      duration: 900,
      ease: "outQuad",
    });
    animate(tiltRef.current, {
      rotateX: 0,
      rotateY: 0,
      duration: 800,
      ease: "outBack",
    });
    animate(glowRef.current, { opacity: 0, duration: 500 });
  };
  const onSideClick = (e) => {
    burst(fxRef.current, e.clientX, e.clientY, 16);
    pulseRing(fxRef.current, e.clientX, e.clientY);
  };

  /* ----- input focus effects ----- */
  const onFocus = (e) => {
    if (reduced()) return;
    const wrap = e.currentTarget.parentElement;
    animate(wrap.querySelector(".lg-icon"), {
      scale: [1, 1.4, 1],
      rotate: [0, -14, 0],
      duration: 550,
      ease: "outBack",
    });
    animate(wrap.querySelector(".lg-bar"), {
      scaleX: 1,
      duration: 500,
      ease: "outExpo",
    });
  };
  const onBlur = (e) => {
    if (reduced()) return;
    animate(e.currentTarget.parentElement.querySelector(".lg-bar"), {
      scaleX: 0,
      duration: 300,
      ease: "inQuad",
    });
  };

  /* ----- button effects ----- */
  const onBtnMove = (e) => {
    if (reduced() || busy) return;
    const r = btnRef.current.getBoundingClientRect();
    animate(btnRef.current, {
      x: (e.clientX - (r.left + r.width / 2)) * 0.12,
      y: (e.clientY - (r.top + r.height / 2)) * 0.25,
      duration: 250,
      ease: "outQuad",
    });
  };
  const onBtnEnter = () =>
    !reduced() &&
    animate(".lg-arrow", { x: [0, 8], duration: 300, ease: "outQuad" });
  const onBtnLeave = () => {
    if (reduced()) return;
    animate(btnRef.current, {
      x: 0,
      y: 0,
      scale: 1,
      duration: 700,
      ease: "outBack",
    });
    animate(".lg-arrow", { x: 0, duration: 300, ease: "outQuad" });
  };
  const onBtnDown = (e) => {
    if (reduced()) return;
    animate(btnRef.current, { scale: 0.96, duration: 120, ease: "outQuad" });
    const r = btnRef.current.getBoundingClientRect();
    const rip = document.createElement("span");
    rip.className = "lg-rip";
    rip.style.left = e.clientX - r.left + "px";
    rip.style.top = e.clientY - r.top + "px";
    btnRef.current.appendChild(rip);
    animate(rip, {
      scale: [0, 12],
      opacity: [0.6, 0],
      duration: 700,
      ease: "outExpo",
      onComplete: () => rip.remove(),
    });
  };
  const onBtnUp = () =>
    !reduced() &&
    animate(btnRef.current, { scale: 1, duration: 300, ease: "outBack" });

  /* ----- submit ----- */
  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const u = await api("/auth/login", {
        method: "POST",
        body: { email, password },
      });
      setDone(true);
      setUser(u);
      if (reduced()) return nav(homeFor(u.role));
      const r = btnRef.current.getBoundingClientRect();
      burst(fxRef.current, r.left + r.width / 2, r.top + r.height / 2, 40);
      pulseRing(fxRef.current, r.left + r.width / 2, r.top + r.height / 2);
      animate(formRef.current, {
        y: [0, -30],
        opacity: [1, 0],
        scale: [1, 0.96],
        delay: 650,
        duration: 500,
        ease: "inQuad",
        onComplete: () => nav(homeFor(u.role)),
      });
    } catch (e2) {
      setErr(e2.message);
      setBusy(false);
      if (!reduced()) {
        animate(formRef.current, {
          x: [0, -14, 14, -10, 10, -5, 5, 0],
          duration: 550,
          ease: "inOutSine",
        });
        animate(".lg-input", {
          borderColor: ["#f87171", "#dfe3ee"],
          duration: 1200,
          ease: "outQuad",
        });
      }
    }
  };

  return (
    <div className="lg-root" ref={rootRef}>
      <style>{css}</style>
      <div className="lg-fx" ref={fxRef} />

      {/* ---------- interactive brand panel ---------- */}
      <aside
        className="lg-side"
        ref={sideRef}
        onMouseMove={onSideMove}
        onMouseLeave={onSideLeave}
        onClick={onSideClick}
      >
        <div className="lg-layer" ref={blobsRef}>
          <div className="lg-blob b1" />
          <div className="lg-blob b2" />
          <div className="lg-blob b3" />
        </div>
        <div className="lg-dots" />
        <div className="lg-layer" ref={partsRef}>
          {particles.map((p, i) => (
            <span
              key={i}
              className="lg-p"
              style={{
                left: p.left + "%",
                top: p.top + "%",
                width: p.size,
                height: p.size,
                opacity: 0.4,
              }}
            />
          ))}
        </div>
        <div className="lg-glow" ref={glowRef} />

        <div className="lg-c">
          <Link to="/" className="lg-logo" onClick={(e) => e.stopPropagation()}>
            <span className="lg-logo-mark">
              <TrendingUp size={20} />
            </span>
            RoleSync
          </Link>
        </div>

        <div className="lg-c lg-hero">
          <h2>
            <Letters text={LINE1} />
            <br />
            <Letters text={LINE2} />
            <span className="lg-word">{WORDS[0]}</span>
          </h2>
          <p className="lg-sub">
            Compare your résumé with the roles you want, close the gaps and land
            the interview.
          </p>

          <div className="lg-tilt" ref={tiltRef}>
            <div className="lg-match">
              <div className="lg-match-top">
                <div className="lg-ring">
                  <svg
                    width="78"
                    height="78"
                    viewBox="0 0 78 78"
                    fill="none"
                    strokeWidth="7"
                    strokeLinecap="round"
                  >
                    <circle
                      cx="39"
                      cy="39"
                      r="34"
                      stroke="rgba(255,255,255,.25)"
                    />
                    <circle
                      className="lg-ring-fg"
                      cx="39"
                      cy="39"
                      r="34"
                      stroke="#7dffb2"
                    />
                  </svg>
                  <b className="lg-num">82%</b>
                </div>
                <div>
                  <div style={{ fontWeight: 700 }}>Frontend Developer</div>
                  <div style={{ fontSize: ".85rem", opacity: 0.85 }}>
                    Strong match · 3 yrs experience
                  </div>
                </div>
              </div>
              <div>
                <Chip kind="ok">React</Chip>
                <Chip kind="ok">Vite</Chip>
                <Chip kind="ok">TypeScript</Chip>
                <Chip kind="gap">Testing</Chip>
              </div>
            </div>
          </div>

          <ul className="lg-points">
            <li>
              <span className="lg-dot">
                <Check size={13} />
              </span>{" "}
              Local AI model scores every application
            </li>
            <li>
              <span className="lg-dot">
                <Check size={13} />
              </span>{" "}
              Personal roadmap to close your skill gaps
            </li>
            <li>
              <span className="lg-dot">
                <Check size={13} />
              </span>{" "}
              Live job search and one-click apply
            </li>
          </ul>
        </div>

        <div className="lg-c lg-foot">
          <Sparkles size={14} style={{ verticalAlign: "-2px" }} /> Move your
          mouse · click anywhere to celebrate
        </div>
      </aside>

      {/* ---------- form ---------- */}
      <main className="lg-main">
        <Link to="/" className="lg-link lg-back">
          <ArrowLeft size={15} /> Back to home
        </Link>

        <form className="lg-form" ref={formRef} onSubmit={submit}>
          <h1 className="lg-fa">
            Welcome back{" "}
            <span className="lg-wave">
              <Hand
                size={28}
                style={{ verticalAlign: "-4px", color: "#5b4df0" }}
              />
            </span>
          </h1>
          <p className="lg-fa" style={{ margin: "0 0 26px", color: "#6b7385" }}>
            Sign in to your RoleSync account.
          </p>

          {err && (
            <div
              className="lg-err"
              role="alert"
              style={{
                display: "flex",
                gap: 10,
                alignItems: "center",
                background: "#fff1f1",
                color: "#b42318",
                border: "1px solid #fecaca",
                padding: "11px 13px",
                borderRadius: 10,
                marginBottom: 18,
                fontSize: ".9rem",
              }}
            >
              <CircleAlert size={18} style={{ flex: "none" }} /> {err}
            </div>
          )}

          <label className="lg-field lg-fa">
            Email
            <div className="lg-inwrap">
              <input
                className="lg-input"
                type="email"
                value={email}
                placeholder="you@example.com"
                required
                autoComplete="email"
                onChange={(e) => setEmail(e.target.value)}
                onFocus={onFocus}
                onBlur={onBlur}
              />
              <span className="lg-icon">
                <Mail size={18} />
              </span>
              <span className="lg-bar" />
            </div>
          </label>

          <label className="lg-field lg-fa">
            Password
            <div className="lg-inwrap">
              <input
                className="lg-input"
                type={show ? "text" : "password"}
                value={password}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
                style={{ paddingRight: 64 }}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={onFocus}
                onBlur={onBlur}
                onKeyUp={(e) => setCaps(!!e.getModifierState?.("CapsLock"))}
              />
              <span className="lg-icon">
                <Lock size={18} />
              </span>
              <span className="lg-bar" />
              <button
                type="button"
                className="lg-toggle"
                aria-label={show ? "Hide password" : "Show password"}
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {caps && (
              <span className="lg-caps">
                <TriangleAlert size={13} /> Caps Lock is on
              </span>
            )}
          </label>

          <Button
            block
            ref={btnRef}
            className="lg-fa"
            type="submit"
            disabled={busy}
            style={{ marginTop: 8 }}
            onMouseMove={onBtnMove}
            onMouseEnter={onBtnEnter}
            onMouseLeave={onBtnLeave}
            onMouseDown={onBtnDown}
            onMouseUp={onBtnUp}
          >
            {done ? (
              <>
                Welcome <Check size={18} />
              </>
            ) : busy ? (
              <>
                <span className="lg-spin" /> Signing in…
              </>
            ) : (
              <>
                Sign in{" "}
                <span className="lg-arrow" aria-hidden="true">
                  <ArrowRight size={18} />
                </span>
              </>
            )}
          </Button>

          <div className="lg-or lg-fa">New to RoleSync?</div>
          <Button as={Link} to="/register" variant="outline" block className="lg-fa">
            Create a free account
          </Button>
        </form>
      </main>
    </div>
  );
}
