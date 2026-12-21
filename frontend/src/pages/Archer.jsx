import { useEffect, useId, useRef, useState } from "react";

/* =====================================================================
   Archer.jsx  -  everything "Archer" in one file (CSS embedded)

   <Archer />               "Powered by Archer" badge: logo + portfolio link
   <Archer size="sm" />     smaller badge
   <Rings />                revolving orbit rings (hero halo)
   <Rings variant="cta" />  calmer version for the closing section

   Rings: pointer parallax, twist with page scroll, radar sweep, comet
          trails and a pulsing core. Pure SVG + CSS, no canvas.
   Badge: tilts toward the pointer, light sweep on hover, spinning
          gradient ring, and a monogram if the logo can't load.
   Both respect prefers-reduced-motion.
   ===================================================================== */

const PORTFOLIO = "https://abdulbasit-archer.vercel.app";
const LOGO = "https://abdulbasit-archer.vercel.app/logo.png";

const CSS = /* css */ `
/* ================= rings ================= */
.rs-rings{position:absolute;left:50%;top:50%;width:min(940px,130vw);aspect-ratio:1;
  transform:translate(-50%,-50%);pointer-events:none;z-index:0;
  -webkit-mask-image:radial-gradient(circle,#000 55%,transparent 72%);
  mask-image:radial-gradient(circle,#000 55%,transparent 72%)}
.rs-rings .rs-par{position:absolute;inset:0;will-change:transform}
.rs-rings .rs-par.a{transform:translate3d(calc(var(--px,0)*18px),calc(var(--py,0)*12px),0) rotate(calc(var(--sy,0)*.035deg))}
.rs-rings .rs-par.b{transform:translate3d(calc(var(--px,0)*-26px),calc(var(--py,0)*-16px),0)}
.rs-rings svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}

.rs-ring{transform-box:fill-box;transform-origin:center;animation:archer-spin 60s linear infinite}
.rs-ring.slow{animation-duration:140s}
.rs-ring.mid{animation-duration:48s}
.rs-ring.fast{animation-duration:26s}
.rs-ring.rev{animation-duration:80s;animation-direction:reverse}
@keyframes archer-spin{to{transform:rotate(360deg)}}
.rs-planet{filter:drop-shadow(0 0 8px currentColor)}
.rs-rings-flat{animation:archer-breathe 7s ease-in-out infinite}
@keyframes archer-breathe{50%{opacity:.72;transform:scale(1.025)}}

/* pulsing core glow behind everything */
.rs-core{position:absolute;inset:22%;border-radius:50%;
  background:radial-gradient(circle,rgba(138,99,255,.34),rgba(255,79,154,.12) 45%,transparent 70%);
  filter:blur(18px);animation:archer-core 5s ease-in-out infinite}
@keyframes archer-core{50%{transform:scale(1.14);opacity:.65}}

/* radar sweep */
.rs-sweep{position:absolute;inset:11%;border-radius:50%;
  background:conic-gradient(from 0deg,transparent 0 292deg,rgba(61,232,255,.0) 292deg,rgba(61,232,255,.28) 358deg,rgba(61,232,255,.7) 360deg);
  -webkit-mask-image:radial-gradient(circle,transparent 58%,#000 59%,#000 69%,transparent 70%);
  mask-image:radial-gradient(circle,transparent 58%,#000 59%,#000 69%,transparent 70%);
  animation:archer-spin 7s linear infinite}

/* tilted orbital disc that appears to circle the card */
.rs-orbit-tilt{position:absolute;inset:0;transform:rotateX(72deg);opacity:.92}
.rs-orbit-tilt svg{filter:drop-shadow(0 0 10px rgba(138,99,255,.55))}

.rs-stage .rs-persp,.rs-stage .rs-dchip{z-index:2}
.rs-cta{position:relative}
.rs-cta .rs-rings.cta{width:min(760px,120vw);z-index:-1;opacity:.55;
  -webkit-mask-image:radial-gradient(circle,#000 45%,transparent 70%);
  mask-image:radial-gradient(circle,#000 45%,transparent 70%)}
.rs-cta .rs-orbit-tilt,.rs-cta .rs-sweep{display:none}
@media (max-width:760px){.rs-orbit-tilt{display:none}.rs-sweep{opacity:.6}}

/* ================= badge ================= */
.rs-archer{--r:40px;--rx:0deg;--ry:0deg;position:relative;display:inline-flex;align-items:center;gap:12px;
  padding:7px 18px 7px 8px;border-radius:999px;overflow:hidden;isolation:isolate;
  color:var(--ink,#f4f1ff);text-decoration:none;
  background:rgba(255,255,255,.05);border:1px solid var(--line,rgba(255,255,255,.12));
  -webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);
  transform:perspective(500px) rotateX(var(--rx)) rotateY(var(--ry));
  transition:transform .25s cubic-bezier(.2,.8,.2,1),border-color .3s,box-shadow .3s,background .3s}
.rs-archer.sm{--r:30px;gap:9px;padding:5px 14px 5px 6px}
.rs-archer:hover{border-color:rgba(138,99,255,.75);background:rgba(138,99,255,.1);
  box-shadow:0 14px 36px -12px rgba(138,99,255,.8),0 0 0 1px rgba(138,99,255,.25)}
.rs-archer:focus-visible{outline:2px solid var(--lime,#c8ff3d);outline-offset:4px}
/* light sweep */
.rs-archer::after{content:"";position:absolute;top:0;bottom:0;left:-60%;width:45%;z-index:-1;
  background:linear-gradient(100deg,transparent,rgba(255,255,255,.22),transparent);
  transform:skewX(-20deg);transition:left .8s cubic-bezier(.2,.8,.2,1)}
.rs-archer:hover::after{left:130%}

.rs-archer-logo{position:relative;flex:none;display:grid;place-items:center;width:var(--r);
  height:var(--r);border-radius:50%;isolation:isolate}
.rs-archer-logo::before{content:"";position:absolute;inset:-3px;border-radius:50%;z-index:-2;
  background:conic-gradient(from 0deg,#8a63ff,#ff4f9a,#ffb84d,#3de8ff,#8a63ff);
  animation:archer-spin 4s linear infinite}
.rs-archer:hover .rs-archer-logo::before{animation-duration:1.4s}
.rs-archer-logo::after{content:"";position:absolute;inset:-1px;border-radius:50%;z-index:-1;background:#0d0820}
.rs-archer-logo img,.rs-archer-mono{width:calc(var(--r) - 4px);height:calc(var(--r) - 4px);border-radius:50%;
  object-fit:cover;display:block;transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.rs-archer-mono{display:grid;place-items:center;font-weight:700;font-size:calc(var(--r)*.46);
  background:var(--spectrum,linear-gradient(100deg,#8a63ff,#ff4f9a,#ffb84d));color:#14082e}
.rs-archer:hover .rs-archer-logo img{transform:rotate(-12deg) scale(1.08)}
.rs-archer-text{display:grid;line-height:1.1;text-align:left}
.rs-archer-text small{margin:0!important;font-size:.7rem;letter-spacing:.08em;text-transform:uppercase;
  color:var(--muted,#a8a2c9)}
.rs-archer-text strong{font-size:1.08rem;letter-spacing:-.01em;
  background:var(--spectrum,linear-gradient(100deg,#8a63ff,#ff4f9a,#ffb84d));
  -webkit-background-clip:text;background-clip:text;color:transparent}
.rs-archer.sm .rs-archer-text small{font-size:.62rem}
.rs-archer.sm .rs-archer-text strong{font-size:.95rem}
.rs-archer-arrow{color:var(--muted,#a8a2c9);transition:transform .3s,color .3s}
.rs-archer:hover .rs-archer-arrow{color:var(--lime,#c8ff3d);transform:translate(2px,-2px)}

@media (prefers-reduced-motion:reduce){
  .rs-ring,.rs-rings-flat,.rs-core,.rs-sweep,.rs-archer-logo::before{animation:none}
  .rs-archer{transform:none!important}
  .rs-archer::after{display:none}
}
`;

function injectCss() {
  if (typeof document === "undefined") return;
  let s = document.getElementById("archer-css");
  if (!s) {
    s = document.createElement("style");
    s.id = "archer-css";
    document.head.appendChild(s);
  }
  s.textContent = CSS;
}
injectCss();

const TICKS = Array.from({ length: 72 }, (_, i) => i);
const CARDINALS = [
  [0, "N"],
  [90, "E"],
  [180, "S"],
  [270, "W"],
];

/* ---------- revolving rings ---------- */
export function Rings({ variant = "hero" }) {
  const uid = useId().replace(/:/g, "");
  const g1 = `rg1-${uid}`;
  const g2 = `rg2-${uid}`;
  const g3 = `rg3-${uid}`;
  const root = useRef(null);

  /* pointer parallax + scroll twist, written as CSS variables (no re-renders) */
  useEffect(() => {
    const el = root.current;
    if (!el) return undefined;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      return undefined;
    const fine = matchMedia("(pointer: fine)").matches;

    let raf = 0;
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;
    const tick = () => {
      px += (tx - px) * 0.08;
      py += (ty - py) * 0.08;
      el.style.setProperty("--px", px.toFixed(3));
      el.style.setProperty("--py", py.toFixed(3));
      raf =
        Math.abs(tx - px) > 0.002 || Math.abs(ty - py) > 0.002
          ? requestAnimationFrame(tick)
          : 0;
    };
    const onMove = (e) => {
      tx = e.clientX / innerWidth - 0.5;
      ty = e.clientY / innerHeight - 0.5;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onScroll = () => el.style.setProperty("--sy", scrollY.toFixed(1));

    if (fine) addEventListener("pointermove", onMove, { passive: true });
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
      removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className={"rs-rings " + variant} ref={root} aria-hidden="true">
      <div className="rs-core" />

      <div className="rs-par a">
        <svg viewBox="0 0 800 800" className="rs-rings-flat">
          <defs>
            <linearGradient id={g1} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#8a63ff" />
              <stop offset="0.5" stopColor="#ff4f9a" />
              <stop offset="1" stopColor="#ffb84d" />
            </linearGradient>
            <linearGradient id={g2} x1="1" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3de8ff" />
              <stop offset="1" stopColor="#8a63ff" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id={g3} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ff4f9a" stopOpacity="0" />
              <stop offset="1" stopColor="#ff4f9a" />
            </linearGradient>
          </defs>

          {/* outer tick dial with compass marks */}
          <g className="rs-ring slow">
            {TICKS.map((i) => (
              <line
                key={i}
                x1="400"
                y1="18"
                x2="400"
                y2={i % 6 === 0 ? 40 : 29}
                stroke="rgba(244,241,255,0.45)"
                strokeWidth={i % 6 === 0 ? 2 : 1}
                transform={`rotate(${i * 5} 400 400)`}
              />
            ))}
            {CARDINALS.map(([deg, label]) => (
              <text
                key={label}
                x="400"
                y="68"
                textAnchor="middle"
                fontSize="15"
                fontWeight="700"
                fill="rgba(244,241,255,0.6)"
                transform={`rotate(${deg} 400 400)`}
              >
                {label}
              </text>
            ))}
          </g>

          {/* dashed gradient ring, a planet and its comet trail */}
          <g className="rs-ring rev">
            <circle
              cx="400"
              cy="400"
              r="340"
              fill="none"
              stroke={`url(#${g1})`}
              strokeWidth="2"
              strokeDasharray="3 14"
              strokeLinecap="round"
            />
            <path
              d="M400 60 A340 340 0 0 0 190 106"
              fill="none"
              stroke={`url(#${g3})`}
              strokeWidth="3"
              strokeLinecap="round"
              transform="scale(-1 1) translate(-800 0)"
            />
            <circle
              cx="400"
              cy="60"
              r="7"
              fill="#ff4f9a"
              className="rs-planet"
            />
            <circle
              cx="400"
              cy="60"
              r="16"
              fill="none"
              stroke="#ff4f9a"
              strokeOpacity="0.4"
            />
          </g>

          {/* arc ring with two satellites */}
          <g className="rs-ring mid">
            <circle
              cx="400"
              cy="400"
              r="290"
              fill="none"
              stroke={`url(#${g2})`}
              strokeWidth="3"
              strokeDasharray="260 120 40 120"
              strokeLinecap="round"
            />
            <circle
              cx="690"
              cy="400"
              r="5"
              fill="#3de8ff"
              className="rs-planet"
            />
            <circle
              cx="110"
              cy="400"
              r="3.5"
              fill="#fff"
              className="rs-planet"
            />
          </g>

          {/* inner dotted ring */}
          <g className="rs-ring fast">
            <circle
              cx="400"
              cy="400"
              r="240"
              fill="none"
              stroke="rgba(200,255,61,0.55)"
              strokeWidth="1.2"
              strokeDasharray="1 9"
              strokeLinecap="round"
            />
            <circle
              cx="160"
              cy="400"
              r="4.5"
              fill="#c8ff3d"
              className="rs-planet"
            />
          </g>

          {/* tiny inner hairline */}
          <circle
            cx="400"
            cy="400"
            r="200"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
          />
        </svg>
        <div className="rs-sweep" />
      </div>

      {/* tilted orbital disc that appears to circle the card */}
      <div className="rs-par b">
        <div className="rs-orbit-tilt">
          <svg viewBox="0 0 800 800">
            <g className="rs-ring mid">
              <circle
                cx="400"
                cy="400"
                r="380"
                fill="none"
                stroke="rgba(138,99,255,0.7)"
                strokeWidth="2"
              />
              <circle
                cx="400"
                cy="20"
                r="9"
                fill="#8a63ff"
                className="rs-planet"
              />
              <circle
                cx="20"
                cy="400"
                r="5"
                fill="#3de8ff"
                className="rs-planet"
              />
            </g>
            <g className="rs-ring rev">
              <circle
                cx="400"
                cy="400"
                r="320"
                fill="none"
                stroke="rgba(255,79,154,0.55)"
                strokeWidth="1.5"
                strokeDasharray="8 10"
              />
              <circle
                cx="720"
                cy="400"
                r="7"
                fill="#ffb84d"
                className="rs-planet"
              />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}

/* ---------- "Powered by Archer" badge ---------- */
export default function Archer({ size = "md" }) {
  const [broken, setBroken] = useState(false);
  const ref = useRef(null);

  /* gentle 3D tilt toward the pointer */
  const onMove = (e) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", (x * 14).toFixed(1) + "deg");
    el.style.setProperty("--rx", (-y * 12).toFixed(1) + "deg");
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <a
      ref={ref}
      className={"rs-archer" + (size === "sm" ? " sm" : "")}
      href={PORTFOLIO}
      target="_blank"
      rel="noopener noreferrer"
      title="Visit Archer's portfolio"
      aria-label="Powered by Archer, opens the portfolio in a new tab"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <span className="rs-archer-logo">
        {broken ? (
          <span className="rs-archer-mono" aria-hidden="true">
            A
          </span>
        ) : (
          <img
            src={LOGO}
            alt=""
            width="40"
            height="40"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setBroken(true)}
          />
        )}
      </span>
      <span className="rs-archer-text">
        <small>Powered by</small>
        <strong>Archer</strong>
      </span>
      <svg
        className="rs-archer-arrow"
        viewBox="0 0 24 24"
        width="16"
        height="16"
        aria-hidden="true"
      >
        <path
          d="M7 17 17 7M9 7h8v8"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </a>
  );
}
