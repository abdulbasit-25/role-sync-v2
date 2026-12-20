import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, createAnimatable, utils } from "animejs";

/* ============================================================
   Button system. CSS is injected once, from this file.

   <Button>Save</Button>
   <Button variant="outline" size="lg" iconRight="→">Continue</Button>
   <Button variant="glow" loading>Analyzing</Button>
   <Button as={Link} to="/register">Register</Button>

   variants: primary | outline | soft | ghost | dark | glow | success | danger
   sizes:    sm | md | lg
   props:    icon, iconRight, loading, pill, block, iconOnly,
             magnetic (default true), ripple (default true)
   ============================================================ */

const CSS = `
.rsb {
  --b-violet: var(--violet, #6d3dff);
  --b-pink: var(--pink, #e8337f);
  --b-amber: var(--amber, #f59e0b);
  --b-ink: var(--ink, #1b1236);
  --b-line: var(--line, rgba(60, 30, 140, 0.14));
  --b-grad: linear-gradient(100deg, #6d3dff 0%, #e8337f 50%, #f59e0b 100%);
  --b-r: 14px;

  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 46px;
  padding: 0 24px;
  border: 1.5px solid transparent;
  border-radius: var(--b-r);
  font: 600 0.98rem/1 "Space Grotesk", system-ui, -apple-system, sans-serif;
  letter-spacing: -0.005em;
  white-space: nowrap;
  text-decoration: none;
  cursor: pointer;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  overflow: hidden;
  transition:
    box-shadow 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
    background-color 0.25s,
    color 0.25s,
    border-color 0.25s,
    transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.rsb *, .rsb *::before, .rsb *::after { box-sizing: border-box; }
.rsb:focus-visible { outline: 3px solid rgba(109, 61, 255, 0.45); outline-offset: 3px; }
.rsb:active:not(:disabled):not([aria-busy="true"]) { transform: scale(0.965); }
.rsb:disabled, .rsb[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; box-shadow: none !important; }

/* sizes */
.rsb.sm { height: 36px; padding: 0 16px; font-size: 0.86rem; gap: 8px; --b-r: 11px; }
.rsb.lg { height: 58px; padding: 0 34px; font-size: 1.1rem; gap: 12px; --b-r: 18px; }
.rsb.pill { --b-r: 999px; }
.rsb.block { display: flex; width: 100%; }
.rsb.icon-only { padding: 0; width: 46px; }
.rsb.icon-only.sm { width: 36px; }
.rsb.icon-only.lg { width: 58px; }

/* content layers */
.rsb-label { position: relative; z-index: 2; display: inline-flex; align-items: center; gap: inherit; transition: opacity 0.2s, transform 0.3s; }
.rsb-ico { display: inline-flex; font-size: 1.1em; line-height: 1; transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1); }
.rsb:hover:not(:disabled) .rsb-ico.right { transform: translateX(5px); }
.rsb:hover:not(:disabled) .rsb-ico.left { transform: rotate(-12deg) scale(1.15); }

/* ripple */
.rsb-ripple {
  position: absolute;
  z-index: 1;
  width: 20px; height: 20px;
  margin: -10px 0 0 -10px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.28;
  pointer-events: none;
}

/* shine sweep (shared) */
.rsb::after {
  content: "";
  position: absolute;
  z-index: 1;
  top: 0; bottom: 0; left: -70%;
  width: 45%;
  background: linear-gradient(100deg, transparent, rgba(255,255,255,0.55), transparent);
  transform: skewX(-20deg);
  opacity: 0;
  pointer-events: none;
}
.rsb:hover:not(:disabled)::after { animation: rsb-shine 0.9s ease; }
@keyframes rsb-shine {
  0% { left: -70%; opacity: 1; }
  100% { left: 130%; opacity: 1; }
}

/* ---------- primary ---------- */
.rsb.primary {
  color: #fff;
  background: var(--b-grad);
  background-size: 180% 100%;
  background-position: 0% 0;
  box-shadow:
    0 1px 0 rgba(255,255,255,0.4) inset,
    0 12px 28px -10px rgba(109, 61, 255, 0.65),
    0 4px 10px -4px rgba(232, 51, 127, 0.4);
}
.rsb.primary:hover:not(:disabled) {
  background-position: 100% 0;
  box-shadow:
    0 1px 0 rgba(255,255,255,0.4) inset,
    0 18px 38px -10px rgba(109, 61, 255, 0.75),
    0 6px 16px -4px rgba(232, 51, 127, 0.5);
}

/* ---------- outline: gradient border ---------- */
.rsb.outline {
  color: var(--b-ink);
  border-color: transparent;
  background:
    linear-gradient(#fff, #fff) padding-box,
    var(--b-grad) border-box;
  box-shadow: 0 8px 20px -14px rgba(109, 61, 255, 0.6);
}
.rsb.outline:hover:not(:disabled) {
  color: #fff;
  background:
    var(--b-grad) padding-box,
    var(--b-grad) border-box;
  box-shadow: 0 14px 30px -12px rgba(109, 61, 255, 0.6);
}

/* ---------- soft ---------- */
.rsb.soft {
  color: var(--b-violet);
  background: rgba(109, 61, 255, 0.1);
}
.rsb.soft:hover:not(:disabled) {
  background: rgba(109, 61, 255, 0.18);
  box-shadow: 0 10px 22px -14px rgba(109, 61, 255, 0.8);
}

/* ---------- ghost ---------- */
.rsb.ghost {
  color: var(--b-ink);
  background: transparent;
  border-color: var(--b-line);
}
.rsb.ghost:hover:not(:disabled) {
  background: rgba(109, 61, 255, 0.06);
  border-color: rgba(109, 61, 255, 0.45);
  color: var(--b-violet);
}

/* ---------- dark ---------- */
.rsb.dark {
  color: #fff;
  background: linear-gradient(160deg, #2a1c57, #14092e);
  box-shadow:
    0 1px 0 rgba(255,255,255,0.18) inset,
    0 14px 28px -12px rgba(20, 9, 46, 0.7);
}
.rsb.dark:hover:not(:disabled) {
  box-shadow:
    0 1px 0 rgba(255,255,255,0.25) inset,
    0 0 0 3px rgba(109, 61, 255, 0.25),
    0 18px 34px -12px rgba(20, 9, 46, 0.8);
}

/* ---------- glow: spinning conic border ---------- */
@property --rsb-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.rsb.glow {
  color: #fff;
  border: 0;
  background: #170c36;
  box-shadow: 0 14px 34px -12px rgba(109, 61, 255, 0.7);
}
.rsb.glow::before {
  content: "";
  position: absolute;
  inset: -2px;
  z-index: 0;
  border-radius: inherit;
  background: conic-gradient(from var(--rsb-a), #6d3dff, #e8337f, #f59e0b, #0ea5e9, #6d3dff);
  animation: rsb-spin 3.2s linear infinite;
}
.rsb.glow .rsb-fill {
  position: absolute;
  inset: 2px;
  z-index: 1;
  border-radius: calc(var(--b-r) - 2px);
  background: linear-gradient(160deg, #281a56, #13082c);
  transition: background 0.3s;
}
.rsb.glow:hover:not(:disabled) .rsb-fill { background: linear-gradient(160deg, #3a2580, #1c0f45); }
.rsb.glow:hover:not(:disabled) { box-shadow: 0 18px 44px -10px rgba(232, 51, 127, 0.65); }
@keyframes rsb-spin { to { --rsb-a: 360deg; } }

/* ---------- success / danger ---------- */
.rsb.success {
  color: #fff;
  background: linear-gradient(135deg, #10b981, #059669);
  box-shadow: 0 1px 0 rgba(255,255,255,0.35) inset, 0 12px 26px -12px rgba(16, 185, 129, 0.8);
}
.rsb.success:hover:not(:disabled) { box-shadow: 0 1px 0 rgba(255,255,255,0.35) inset, 0 18px 36px -12px rgba(16, 185, 129, 0.9); }
.rsb.danger {
  color: #e11d48;
  background: rgba(225, 29, 72, 0.08);
  border-color: rgba(225, 29, 72, 0.25);
}
.rsb.danger:hover:not(:disabled) {
  color: #fff;
  background: linear-gradient(135deg, #f43f5e, #e11d48);
  border-color: transparent;
  box-shadow: 0 14px 28px -12px rgba(225, 29, 72, 0.8);
}

/* ---------- loading ---------- */
.rsb[aria-busy="true"] { cursor: progress; }
.rsb[aria-busy="true"] .rsb-label { opacity: 0.0; transform: translateY(8px); }
.rsb-spin {
  position: absolute;
  z-index: 3;
  width: 20px; height: 20px;
  border-radius: 50%;
  border: 2.5px solid currentColor;
  border-right-color: transparent;
  animation: rsb-rot 0.7s linear infinite;
}
@keyframes rsb-rot { to { transform: rotate(360deg); } }

@media (prefers-reduced-motion: reduce) {
  .rsb, .rsb * { transition: none !important; }
  .rsb::after, .rsb.glow::before { animation: none !important; }
}

/* ---------- showcase layout ---------- */
.rsb-demo {
  font-family: "Space Grotesk", system-ui, sans-serif;
  color: #1b1236;
  background: #f5f3ff;
  padding: clamp(20px, 4vw, 56px);
  border-radius: 28px;
}
.rsb-demo h2 { margin: 0 0 6px; font-size: clamp(1.6rem, 3vw, 2.2rem); letter-spacing: -0.03em; }
.rsb-demo > p { margin: 0 0 34px; color: #6b6590; }
.rsb-demo h3 {
  margin: 34px 0 14px;
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #6b6590;
}
.rsb-row { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; }
.rsb-dark-panel {
  padding: 28px;
  border-radius: 22px;
  background: linear-gradient(160deg, #1a0f3d, #0c0620);
}

/* ---------- segmented control ---------- */
.rsb-seg {
  position: relative;
  display: inline-flex;
  padding: 5px;
  border-radius: 16px;
  background: rgba(109, 61, 255, 0.08);
  border: 1px solid rgba(60, 30, 140, 0.12);
}
.rsb-seg-ind {
  position: absolute;
  top: 5px; bottom: 5px; left: 0;
  width: 0;
  border-radius: 12px;
  background: linear-gradient(100deg, #6d3dff, #e8337f);
  box-shadow: 0 8px 18px -8px rgba(109, 61, 255, 0.8);
}
.rsb-seg button {
  position: relative;
  z-index: 1;
  height: 40px;
  padding: 0 20px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  font: 600 0.94rem "Space Grotesk", system-ui, sans-serif;
  color: #6b6590;
  cursor: pointer;
  transition: color 0.3s;
}
.rsb-seg button[aria-pressed="true"] { color: #fff; }

/* ---------- floating action button ---------- */
.rsb-fab {
  position: relative;
  display: inline-grid;
  place-items: center;
  width: 64px; height: 64px;
  border: 0;
  border-radius: 50%;
  color: #fff;
  font-size: 1.8rem;
  line-height: 1;
  cursor: pointer;
  background: linear-gradient(135deg, #6d3dff, #e8337f);
  box-shadow: 0 16px 34px -10px rgba(109, 61, 255, 0.8);
}
.rsb-fab::before, .rsb-fab::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2px solid rgba(109, 61, 255, 0.5);
  animation: rsb-ring 2.4s ease-out infinite;
}
.rsb-fab::after { animation-delay: 1.2s; }
@keyframes rsb-ring { from { transform: scale(1); opacity: 0.8; } to { transform: scale(1.7); opacity: 0; } }
.rsb-fab span { transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1); }
.rsb-fab:hover span { transform: rotate(90deg); }
@media (prefers-reduced-motion: reduce) { .rsb-fab::before, .rsb-fab::after { animation: none; } }
`;

let injected = false;
function ensureStyles() {
  if (injected || typeof document === "undefined") return;
  const el = document.createElement("style");
  el.setAttribute("data-rsb", "");
  el.textContent = CSS;
  document.head.appendChild(el);
  injected = true;
}

/* ---------- Button ---------- */
export function Button({
  as: Tag = "button",
  variant = "primary",
  size = "md",
  icon,
  iconRight,
  loading = false,
  pill = false,
  block = false,
  iconOnly = false,
  magnetic = true,
  ripple = true,
  disabled,
  className = "",
  children,
  onPointerDown,
  ...rest
}) {
  const ref = useRef(null);

  useLayoutEffect(ensureStyles, []);

  /* magnetic pull towards the pointer */
  useEffect(() => {
    const el = ref.current;
    if (!el || !magnetic) return undefined;
    if (
      !matchMedia("(pointer: fine)").matches ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return undefined;
    const m = createAnimatable(el, { x: 450, y: 450, ease: "out(3)" });
    const move = (e) => {
      const r = el.getBoundingClientRect();
      m.x((e.clientX - (r.left + r.width / 2)) * 0.22);
      m.y((e.clientY - (r.top + r.height / 2)) * 0.3);
    };
    const leave = () => {
      m.x(0);
      m.y(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      m.revert();
    };
  }, [magnetic]);

  const handleDown = (e) => {
    onPointerDown?.(e);
    const el = ref.current;
    if (
      !ripple ||
      !el ||
      disabled ||
      loading ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const r = el.getBoundingClientRect();
    const dot = document.createElement("span");
    dot.className = "rsb-ripple";
    dot.style.left = e.clientX - r.left + "px";
    dot.style.top = e.clientY - r.top + "px";
    el.appendChild(dot);
    const size = Math.max(r.width, r.height) * 0.2;
    animate(dot, {
      scale: [0, size],
      opacity: [0.3, 0],
      duration: 750,
      ease: "outQuart",
      onComplete: () => dot.remove(),
    });
  };

  const isButton = Tag === "button";
  const cls = [
    "rsb",
    variant,
    size,
    pill && "pill",
    block && "block",
    iconOnly && "icon-only",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Tag
      ref={ref}
      className={cls}
      aria-busy={loading || undefined}
      {...(isButton
        ? { disabled: disabled || loading, type: rest.type || "button" }
        : { "aria-disabled": disabled || loading || undefined })}
      onPointerDown={handleDown}
      {...rest}
    >
      {variant === "glow" && <span className="rsb-fill" aria-hidden="true" />}
      <span className="rsb-label">
        {icon && <span className="rsb-ico left">{icon}</span>}
        {children}
        {iconRight && <span className="rsb-ico right">{iconRight}</span>}
      </span>
      {loading && <span className="rsb-spin" aria-hidden="true" />}
    </Tag>
  );
}

/* ---------- Segmented control ---------- */
export function Segmented({ options, value, onChange }) {
  const wrap = useRef(null);
  const first = useRef(true);
  useLayoutEffect(ensureStyles, []);
  useLayoutEffect(() => {
    const bar = wrap.current?.querySelector(".rsb-seg-ind");
    const btn = wrap.current?.querySelector("button[aria-pressed='true']");
    if (!bar || !btn) return;
    if (first.current) {
      utils.set(bar, { x: btn.offsetLeft, width: btn.offsetWidth });
      first.current = false;
      return;
    }
    animate(bar, {
      x: btn.offsetLeft,
      width: btn.offsetWidth,
      duration: 650,
      ease: "outElastic(1, .75)",
    });
  }, [value]);
  return (
    <div className="rsb-seg" ref={wrap} role="group">
      <i className="rsb-seg-ind" />
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={value === o}
          onClick={() => onChange(o)}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

/* ---------- Floating action button ---------- */
export function Fab({ children = "+", ...rest }) {
  useLayoutEffect(ensureStyles, []);
  return (
    <button type="button" className="rsb-fab" {...rest}>
      <span>{children}</span>
    </button>
  );
}

/* ---------- Showcase (default export, for previewing) ---------- */
export default function ButtonShowcase() {
  const [busy, setBusy] = useState(false);
  const [seg, setSeg] = useState("Monthly");
  const [done, setDone] = useState(false);

  const fake = () => {
    setBusy(true);
    setDone(false);
    setTimeout(() => {
      setBusy(false);
      setDone(true);
    }, 1800);
  };

  return (
    <div className="rsb-demo">
      <h2>Buttons</h2>
      <p>Magnetic, ripple, shine and spring motion on every variant.</p>

      <h3>Variants</h3>
      <div className="rsb-row">
        <Button iconRight="→">Primary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="soft">Soft</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="dark">Dark</Button>
        <Button variant="success" icon="✓">Success</Button>
        <Button variant="danger">Delete</Button>
      </div>

      <h3>Glow</h3>
      <div className="rsb-row">
        <Button variant="glow" icon="✧" size="lg">Analyze résumé</Button>
        <Button variant="glow" pill>Try the match</Button>
      </div>

      <h3>Sizes and shapes</h3>
      <div className="rsb-row">
        <Button size="sm">Small</Button>
        <Button>Medium</Button>
        <Button size="lg" iconRight="→">Large</Button>
        <Button pill>Pill</Button>
        <Button variant="outline" pill size="lg">Pill outline</Button>
        <Button iconOnly pill aria-label="Add">+</Button>
        <Button iconOnly variant="soft" aria-label="Favorite">♡</Button>
      </div>

      <h3>Loading and success</h3>
      <div className="rsb-row">
        <Button loading>Saving</Button>
        <Button variant="glow" loading>Analyzing</Button>
        <Button
          variant={done ? "success" : "primary"}
          loading={busy}
          icon={done ? "✓" : undefined}
          onClick={fake}
        >
          {done ? "Applied" : "Click to apply"}
        </Button>
        <Button disabled>Disabled</Button>
      </div>

      <h3>Segmented, floating action</h3>
      <div className="rsb-row">
        <Segmented
          options={["Monthly", "Quarterly", "Yearly"]}
          value={seg}
          onChange={setSeg}
        />
        <Fab aria-label="Create" />
      </div>

      <h3>Full width</h3>
      <Button block size="lg" iconRight="→">Create account</Button>

      <h3>On a dark surface</h3>
      <div className="rsb-dark-panel">
        <div className="rsb-row">
          <Button iconRight="→">Get started</Button>
          <Button variant="glow">Glow</Button>
          <Button
            variant="ghost"
            style={{ color: "#fff", borderColor: "rgba(255,255,255,0.3)" }}
          >
            Learn more
          </Button>
        </div>
      </div>
    </div>
  );
}
