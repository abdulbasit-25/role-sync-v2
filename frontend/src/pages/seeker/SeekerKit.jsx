import { useEffect, useLayoutEffect } from "react";
import { animate, stagger } from "animejs";
import { CircleAlert, CircleCheck, X } from "lucide-react";

/* Shared building blocks + theme for all job-seeker pages.
   Theme: fresh teal -> sky with a warm coral accent.
   --violet / --pink are re-pointed here so the shared Button component
   automatically picks up the seeker colors inside .sk. */

export const reduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function useReveal(ref, ready, selector = ".sk-reveal") {
  useLayoutEffect(() => {
    if (!ready || reduced() || !ref.current) return;
    const els = ref.current.querySelectorAll(selector);
    if (!els.length) return;
    animate(els, {
      opacity: [0, 1],
      translateY: [16, 0],
      delay: stagger(55),
      duration: 560,
      ease: "outCubic",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);
}

export function useAutoClear(value, clear, ms = 6000) {
  useEffect(() => {
    if (!value) return;
    const t = setTimeout(clear, ms);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
}

export function SeekerStyle() {
  return <style>{SK_CSS}</style>;
}

export function Hero({ icon: Icon, eyebrow, title, text, children }) {
  return (
    <header className="sk-hero">
      <div className="sk-hero-glow" aria-hidden="true" />
      <div className="sk-hero-text">
        <span className="sk-eyebrow">
          {Icon && <Icon size={13} />} {eyebrow}
        </span>
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      {children && <div className="sk-hero-side">{children}</div>}
    </header>
  );
}

export function Banner({ kind = "err", children, onClose }) {
  if (!children) return null;
  const Icon = kind === "ok" ? CircleCheck : CircleAlert;
  return (
    <div
      className={`sk-banner ${kind}`}
      role={kind === "ok" ? "status" : "alert"}
    >
      <Icon size={17} />
      <span>{children}</span>
      {onClose && (
        <button type="button" aria-label="Dismiss" onClick={onClose}>
          <X size={15} />
        </button>
      )}
    </div>
  );
}

export function Empty({ icon: Icon, title, text, children }) {
  return (
    <div className="sk-card sk-empty">
      <div className="sk-empty-icon">{Icon && <Icon size={26} />}</div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {children}
    </div>
  );
}

export function SkeletonCards({ n = 3 }) {
  return (
    <div className="sk-list">
      {Array.from({ length: n }).map((_, i) => (
        <div className="sk-card sk-skelcard" key={i}>
          <div
            className="sk-skel"
            style={{ width: 46, height: 46, borderRadius: 15 }}
          />
          <div style={{ flex: 1 }}>
            <div className="sk-skel" style={{ width: "38%", height: 16 }} />
            <div
              className="sk-skel"
              style={{ width: "62%", height: 12, marginTop: 10 }}
            />
            <div
              className="sk-skel"
              style={{ width: "90%", height: 12, marginTop: 14 }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Chips({ items, tone = "teal", empty }) {
  const list = Array.isArray(items) ? items.filter(Boolean) : [];
  if (!list.length)
    return empty ? <span className="sk-none">{empty}</span> : null;
  return (
    <span className="sk-chips">
      {list.map((s, i) => (
        <span className={`sk-tag ${tone}`} key={`${s}-${i}`}>
          {s}
        </span>
      ))}
    </span>
  );
}

export const initials = (s = "") =>
  s
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("") || "?";

const SK_CSS = `
.sk{
  --teal:#0d9488; --sky:#0ea5e9; --coral:#f97316; --mint:#10b981; --gold:#f59e0b;
  --brand:#0d9488; --violet:#0d9488; --pink:#0ea5e9;           /* re-point shared Button colors */
  --ink:#0f2a33; --muted:#58737d; --line:rgba(13,148,136,.17); --soft:#effaf8;
  display:flex; flex-direction:column; gap:18px; color:var(--ink);
}
.sk *{box-sizing:border-box}
.sk h2,.sk h3,.sk h4,.sk p,.sk ul{margin:0}

/* hero */
.sk-hero{
  position:relative; overflow:hidden; display:flex; align-items:center; justify-content:space-between; gap:20px; flex-wrap:wrap;
  padding:26px 28px; border-radius:28px; border:1px solid var(--line);
  background:linear-gradient(135deg,#ffffff 0%,#ecfdf9 52%,#e8f5ff 100%);
  box-shadow:0 18px 40px -28px rgba(13,148,136,.55);
}
.sk-hero-glow{position:absolute; right:-70px; top:-90px; width:300px; height:300px; border-radius:50%; pointer-events:none;
  background:radial-gradient(circle,rgba(14,165,233,.22),rgba(13,148,136,.13) 55%,transparent 70%)}
.sk-hero::after{content:""; position:absolute; left:-40px; bottom:-70px; width:180px; height:180px; border-radius:50%; pointer-events:none;
  background:radial-gradient(circle,rgba(249,115,22,.14),transparent 70%)}
.sk-hero-text{position:relative; z-index:1; display:flex; flex-direction:column; gap:8px; min-width:0}
.sk-hero-text h2{
  font-size:clamp(25px,3.3vw,33px); font-weight:700; letter-spacing:-.025em; line-height:1.1;
  background:linear-gradient(90deg,var(--teal),var(--sky)); -webkit-background-clip:text; background-clip:text; color:transparent;
}
.sk-hero-text p{color:var(--muted); font-size:14.5px; line-height:1.55; max-width:520px}
.sk-hero-side{position:relative; z-index:1; display:flex; gap:10px; flex-wrap:wrap}
.sk-eyebrow{
  display:inline-flex; align-items:center; gap:6px; align-self:flex-start; padding:5px 11px; border-radius:999px;
  font-size:11.5px; font-weight:700; letter-spacing:.05em; text-transform:uppercase; color:var(--teal);
  background:rgba(13,148,136,.1); border:1px solid rgba(13,148,136,.2);
}
.sk-stat{display:flex; flex-direction:column; align-items:center; min-width:92px; padding:12px 16px; border-radius:18px; background:rgba(255,255,255,.85); border:1px solid var(--line)}
.sk-stat b{font-size:22px; font-weight:700; letter-spacing:-.02em; font-variant-numeric:tabular-nums}
.sk-stat span{font-size:12px; color:var(--muted); font-weight:600}

/* banner */
.sk-banner{display:flex; align-items:center; gap:10px; padding:12px 14px 12px 16px; border-radius:16px; font-size:14px; font-weight:500}
.sk-banner span{flex:1}
.sk-banner.err{background:#fff4ec; border:1px solid #fed7aa; color:#c2410c}
.sk-banner.ok{background:#ecfdf5; border:1px solid #a7f3d0; color:#047857}
.sk-banner button{display:grid; place-items:center; width:26px; height:26px; border-radius:8px; border:0; cursor:pointer; background:transparent; color:inherit}
.sk-banner button:hover{background:rgba(0,0,0,.07)}

/* card */
.sk-card{
  background:#fff; border:1px solid var(--line); border-radius:24px; padding:20px 22px;
  box-shadow:0 12px 32px -24px rgba(13,90,100,.5); transition:transform .25s, box-shadow .25s, border-color .25s;
}
.sk-card.hover:hover{transform:translateY(-3px); border-color:rgba(13,148,136,.38); box-shadow:0 22px 40px -26px rgba(13,148,136,.55)}
.sk-list{display:flex; flex-direction:column; gap:14px}

/* form controls */
.sk-field{display:flex; flex-direction:column; gap:7px; min-width:0}
.sk-label{font-size:13px; font-weight:700; letter-spacing:.01em}
.sk-label em{font-style:normal; font-weight:500; color:var(--muted)}
.sk-field input[type="text"],.sk-field input:not([type]),.sk-field textarea,.sk-input{
  width:100%; padding:11px 14px; border-radius:14px; border:1.5px solid var(--line); background:#fbfffe; color:var(--ink);
  font:inherit; font-size:14.5px; line-height:1.5; outline:0; transition:border-color .2s, box-shadow .2s, background .2s;
}
.sk-field textarea{resize:vertical; min-height:90px}
.sk-field input:focus,.sk-field textarea:focus,.sk-input:focus{border-color:var(--teal); background:#fff; box-shadow:0 0 0 4px rgba(13,148,136,.14)}
.sk-field input::placeholder,.sk-field textarea::placeholder,.sk-input::placeholder{color:#9ab0b6}
.sk-hint{font-size:12.5px; color:var(--muted); display:flex; justify-content:space-between; gap:10px}
.sk-hint .warn{color:#c2410c; font-weight:600}

/* chips & tags */
.sk-chips{display:inline-flex; flex-wrap:wrap; gap:6px; vertical-align:middle}
.sk-tag{padding:4px 11px; border-radius:999px; font-size:12.5px; font-weight:600; border:1px solid transparent}
.sk-tag.teal{background:rgba(13,148,136,.1); color:#0f766e; border-color:rgba(13,148,136,.2)}
.sk-tag.sky{background:rgba(14,165,233,.1); color:#0369a1; border-color:rgba(14,165,233,.22)}
.sk-tag.coral{background:rgba(249,115,22,.1); color:#c2410c; border-color:rgba(249,115,22,.24)}
.sk-tag.gray{background:#f1f5f6; color:#4b6169; border-color:#e2eaec}
.sk-none{font-size:13px; color:var(--muted)}

/* avatar / meta */
.sk-avatar{flex:none; display:grid; place-items:center; width:46px; height:46px; border-radius:15px; color:#fff; font-weight:700; font-size:15px;
  background:linear-gradient(135deg,var(--teal),var(--sky)); box-shadow:0 8px 18px -10px rgba(13,148,136,.8)}
.sk-meta{display:flex; align-items:center; gap:7px 10px; flex-wrap:wrap; font-size:13px; color:var(--muted)}
.sk-meta span{display:inline-flex; align-items:center; gap:5px}
.sk-meta i{width:3px; height:3px; border-radius:50%; background:currentColor; opacity:.5}
.sk-match{margin-top:14px}
.sk-match:empty{display:none}

/* empty / skeleton */
.sk-empty{display:flex; flex-direction:column; align-items:center; gap:10px; text-align:center; padding:46px 24px}
.sk-empty h3{font-size:18px; font-weight:700}
.sk-empty p{color:var(--muted); font-size:14px; max-width:380px; margin-bottom:4px; line-height:1.55}
.sk-empty-icon{display:grid; place-items:center; width:60px; height:60px; border-radius:20px; color:var(--teal); background:rgba(13,148,136,.09); border:1px solid rgba(13,148,136,.2)}
.sk-skelcard{display:flex; align-items:center; gap:14px}
.sk-skel{border-radius:10px; background:linear-gradient(90deg,#e4f4f1 25%,#f3fbf9 50%,#e4f4f1 75%); background-size:200% 100%; animation:sk-shimmer 1.4s infinite linear}
@keyframes sk-shimmer{from{background-position:200% 0}to{background-position:-200% 0}}
@keyframes sk-spin{to{transform:rotate(360deg)}}

@media (max-width:640px){
  .sk-hero{padding:20px; border-radius:22px}
  .sk-card{padding:16px; border-radius:20px}
  .sk-hero-side{width:100%} .sk-stat{flex:1; min-width:0}
}
@media (prefers-reduced-motion:reduce){
  .sk *,.sk *::before,.sk *::after{animation:none !important; transition:none !important}
}
`;
