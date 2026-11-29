// Micro-interaction UI kit. Every animated property is transform/opacity; reduced motion turns tilt, magnet and
// springs off. Import from "../ui".
import { forwardRef, useCallback, useRef, useState, type ButtonHTMLAttributes, type HTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { motion, useMotionValue, useSpring, useTransform, type HTMLMotionProps } from "motion/react";
import { Check, ChevronRight, Copy } from "lucide-react";
import { cn } from "../lib/cn";
import { spring } from "../lib/motion";
import { copyText } from "../lib/clipboard";
import { useReducedMotionPref } from "../state/hooks";

// ---------- Button: magnetic hover + physical press ----------
type Variant = "primary" | "secondary" | "ghost" | "danger";
const VARIANT: Record<Variant, string> = {
  primary: "bg-signal text-bone font-semibold hover:brightness-105 shadow-[0_1px_0_0_rgb(255_255_255/0.4)_inset,0_10px_24px_-12px_rgb(255_90_31/0.75)]",
  secondary: "bg-ink-1 text-bone border border-line-strong hover:bg-ink-2 shadow-[0_1px_2px_0_rgb(56_42_28/0.06)]",
  ghost: "text-bone-2 hover:text-bone hover:bg-ink-2",
  danger: "bg-alarm/10 text-alarm border border-alarm/30 hover:bg-alarm/15",
};
const SIZE = { sm: "h-8 px-3 text-[13px] gap-1.5 rounded-lg", md: "h-10 px-4 text-sm gap-2 rounded-[10px]", lg: "h-12 px-5 text-[15px] gap-2.5 rounded-xl" };

export interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: Variant;
  size?: keyof typeof SIZE;
  magnetic?: boolean;
  icon?: ReactNode;
  children?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "secondary", size = "md", magnetic = false, icon, className, children, onPointerMove, onPointerLeave, ...rest }, ref) {
  const reduced = useReducedMotionPref();
  const x = useSpring(0, { stiffness: 300, damping: 20 });
  const y = useSpring(0, { stiffness: 300, damping: 20 });
  return (
    <motion.button
      ref={ref}
      type="button"
      style={magnetic && !reduced ? { x, y } : undefined}
      whileTap={reduced ? undefined : { scale: 0.96, y: 1 }}
      transition={spring.snappy}
      onPointerMove={e => {
        if (magnetic && !reduced && e.pointerType === "mouse") {
          const r = e.currentTarget.getBoundingClientRect();
          // clamped pull: never far enough to touch a neighbouring button
          x.set(Math.max(-6, Math.min(6, (e.clientX - r.left - r.width / 2) * 0.15)));
          y.set(Math.max(-4, Math.min(4, (e.clientY - r.top - r.height / 2) * 0.2)));
        }
        onPointerMove?.(e);
      }}
      onPointerLeave={e => { x.set(0); y.set(0); onPointerLeave?.(e); }}
      className={cn(
        "relative inline-flex select-none items-center justify-center font-medium whitespace-nowrap transition-[background-color,color,filter] duration-150 disabled:pointer-events-none disabled:opacity-45",
        VARIANT[variant], SIZE[size], className)}
      {...rest}
    >
      {icon}
      {children}
    </motion.button>
  );
});

export const IconButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { label: string }>(function IconButton({ label, className, children, ...rest }, ref) {
  return (
    <button ref={ref} type="button" aria-label={label} title={label} className={cn("inline-flex size-8 items-center justify-center rounded-lg text-bone-2 transition-colors hover:bg-ink-2 hover:text-bone active:scale-95 disabled:opacity-40", className)} {...rest}>
      {children}
    </button>
  );
});

// ---------- TiltCard: cursor-following 3D tilt + radial spotlight ----------
export interface TiltCardProps extends HTMLAttributes<HTMLDivElement> {
  /** max tilt in degrees */
  max?: number;
  /** spotlight colour (css colour) */
  glow?: string;
  interactive?: boolean;
}

export function TiltCard({ max = 6, glow = "rgb(255 90 31 / 0.07)", className, children, interactive = true, ...rest }: TiltCardProps) {
  const reduced = useReducedMotionPref();
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5), py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [max, -max]), { stiffness: 220, damping: 22 });
  const ry = useSpring(useTransform(px, [0, 1], [-max, max]), { stiffness: 220, damping: 22 });
  const [spot, setSpot] = useState({ x: 50, y: 50, on: false });
  const move = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
    px.set(nx); py.set(ny);
    setSpot({ x: nx * 100, y: ny * 100, on: true });
  }, [px, py]);
  const leave = useCallback(() => { px.set(0.5); py.set(0.5); setSpot(s => ({ ...s, on: false })); }, [px, py]);
  const tilt = interactive && !reduced;
  return (
    <div style={{ perspective: 900 }} className="h-full">
      <motion.div
        ref={ref}
        onPointerMove={interactive ? move : undefined}
        onPointerLeave={interactive ? leave : undefined}
        style={tilt ? { rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" } : undefined}
        className={cn("surface h-full overflow-hidden", className)}
        {...(rest as HTMLMotionProps<"div">)}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{ opacity: spot.on && interactive ? 1 : 0, background: `radial-gradient(420px circle at ${spot.x}% ${spot.y}%, ${glow}, transparent 60%)` }}
        />
        {children}
      </motion.div>
    </div>
  );
}

// ---------- small atoms ----------
type Tone = "neutral" | "signal" | "live" | "think" | "alarm";
const TONE: Record<Tone, string> = {
  neutral: "bg-ink-2 text-bone-2 border-line",
  signal: "bg-signal-soft text-signal-ink border-signal/30",
  live: "bg-live/10 text-live border-live/25",
  think: "bg-think/10 text-think border-think/25",
  alarm: "bg-alarm/10 text-alarm border-alarm/30",
};
export function Badge({ tone = "neutral", className, children, ...rest }: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return <span className={cn("inline-flex h-5 items-center gap-1 rounded-md border px-1.5 text-[11px] font-medium leading-none", TONE[tone], className)} {...rest}>{children}</span>;
}

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return <kbd className={cn("inline-flex h-5 min-w-5 items-center justify-center rounded border border-line-strong bg-ink-2 px-1 font-mono text-[11px] text-bone-2 shadow-[0_1px_0_0_var(--color-line-strong)]", className)}>{children}</kbd>;
}

export const isMac = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
export function ModKey() { return <Kbd>{isMac() ? "⌘" : "Ctrl"}</Kbd>; }

export function StatusDot({ tone, pulse = false, className }: { tone: Tone; pulse?: boolean; className?: string }) {
  const c = { neutral: "bg-bone-3", signal: "bg-signal", live: "bg-live", think: "bg-think", alarm: "bg-alarm" }[tone];
  return (
    <span className={cn("relative inline-flex size-2", className)} aria-hidden>
      {pulse && <span className={cn("absolute inset-0 animate-ping rounded-full opacity-60", c)} />}
      <span className={cn("relative inline-flex size-2 rounded-full", c)} />
    </span>
  );
}

export function ToolName({ name, className }: { name: string; className?: string }) {
  return <code className={cn("font-mono text-[13px] text-bone", className)}>{name}</code>;
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-md bg-ink-2", className)} />;
}

export function EmptyState({ icon, title, children, action, className }: { icon?: ReactNode; title: ReactNode; children?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div role="status" className={cn("flex flex-col items-center justify-center gap-3 px-6 py-14 text-center", className)}>
      {icon && <div className="flex size-11 items-center justify-center rounded-xl border border-line bg-ink-2 text-bone-2">{icon}</div>}
      <div className="text-sm font-semibold text-bone">{title}</div>
      {children && <div className="max-w-sm text-[13px] leading-relaxed text-bone-2">{children}</div>}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}

export function CopyButton({ text, label = "Kopyala", className, size = "sm", variant = "secondary" }: { text: string; label?: string; className?: string; size?: "sm" | "icon"; variant?: Variant }) {
  const [done, setDone] = useState(false);
  const onClick = async () => { if (await copyText(text)) { setDone(true); setTimeout(() => setDone(false), 1400); } };
  if (size === "icon")
    return <IconButton label={done ? "Kopyalandı" : label} onClick={onClick} className={className}>{done ? <Check className="size-4 text-live" /> : <Copy className="size-4" />}</IconButton>;
  return (
    <Button size="sm" variant={variant} onClick={onClick} className={className} icon={done ? <Check className={cn("size-3.5", variant !== "primary" && "text-live")} /> : <Copy className="size-3.5" />} aria-live="polite">
      {done ? "Kopyalandı" : label}
    </Button>
  );
}

// ---------- form fields ----------
const FIELD = "w-full rounded-[10px] border border-line-strong bg-white px-3 text-sm text-bone placeholder:text-bone-3 transition-colors hover:border-bone-3/50 focus:border-signal focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-signal/25";
export const TextInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function TextInput({ className, ...rest }, ref) {
  return <input ref={ref} className={cn(FIELD, "h-10", className)} {...rest} />;
});
export const TextArea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function TextArea({ className, ...rest }, ref) {
  return <textarea ref={ref} className={cn(FIELD, "min-h-24 py-2.5 leading-relaxed", className)} {...rest} />;
});
export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(FIELD, "h-10 appearance-none bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='none' stroke='%23645C53' stroke-width='1.5'%3E%3Cpath d='M3 4.5 6 7.5 9 4.5'/%3E%3C/svg%3E\")] bg-[right_12px_center] bg-no-repeat pr-8", className)} {...rest}>{children}</select>;
}
export function Field({ label, hint, htmlFor, required, children, className }: { label: ReactNode; hint?: ReactNode; htmlFor?: string; required?: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="flex items-baseline gap-1.5 text-[13px] font-medium text-bone">
        {label}{required && <span className="text-signal-ink" aria-hidden>*</span>}
      </label>
      {children}
      {hint && <p className="text-xs leading-relaxed text-bone-3">{hint}</p>}
    </div>
  );
}

// ---------- Segmented control with a shared-layout pill ----------
export function Segmented<T extends string>({ value, onChange, options, id, className, size = "md", label }: {
  value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode }[]; id: string; className?: string; size?: "sm" | "md";
  /** accessible name of the group */
  label?: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + options.length) % options.length;
    onChange(options[n]!.value);
    refs.current[n]?.focus();
  };
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex gap-0.5 rounded-[10px] border border-line bg-ink-2/70 p-0.5", className)}>
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button key={o.value} ref={el => { refs.current[i] = el; }} type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.value)} onKeyDown={e => onKey(e, i)}
            className={cn("relative rounded-lg font-medium transition-colors", size === "sm" ? "h-8 px-3.5 text-xs" : "h-9 px-4 text-[13px]", on ? "text-bone" : "text-bone-3 hover:text-bone-2")}>
            {on && <motion.span layoutId={`seg-${id}`} transition={spring.snappy} className="absolute inset-0 rounded-lg border border-line bg-ink-1 shadow-[0_1px_2px_0_rgb(56_42_28/0.12)]" />}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// ---------- JSON viewer: collapsible, readable ----------
export function JsonView({ value, depth = 0, name, defaultOpen = 2 }: { value: unknown; depth?: number; name?: string; defaultOpen?: number }) {
  const [open, setOpen] = useState(depth < defaultOpen);
  const keyEl = name !== undefined ? <span className="text-bone-2">{name}<span className="text-bone-3">: </span></span> : null;
  if (value === null || typeof value !== "object") {
    const cls = typeof value === "string" ? "text-[#8a4b00]" : typeof value === "number" ? "text-[#1a4fd6]" : typeof value === "boolean" ? "text-hue-plan" : "text-bone-3";
    const s = typeof value === "string" ? JSON.stringify(value.length > 400 && !open ? value.slice(0, 400) + "…" : value) : String(value);
    return <div className="break-words pl-4">{keyEl}<span className={cls}>{s}</span></div>;
  }
  const entries = Array.isArray(value) ? value.map((v, i) => [String(i), v] as const) : Object.entries(value as Record<string, unknown>);
  const [o, c] = Array.isArray(value) ? ["[", "]"] : ["{", "}"];
  return (
    <div className={depth ? "pl-4" : ""}>
      <button type="button" onClick={() => setOpen(!open)} className="-ml-4 inline-flex items-center gap-0 text-left hover:text-bone" aria-expanded={open}>
        <ChevronRight className={cn("size-3.5 shrink-0 text-bone-3 transition-transform", open && "rotate-90")} />
        {keyEl}<span className="text-bone-3">{o}{!open && <span className="px-1 text-bone-3">{entries.length} öğe</span>}{!open && c}</span>
      </button>
      {open && <>{entries.map(([k, v]) => <JsonView key={k} name={Array.isArray(value) ? undefined : k} value={v} depth={depth + 1} defaultOpen={defaultOpen} />)}<div className="text-bone-3">{c}</div></>}
    </div>
  );
}

export function SectionHeading({ kicker, title, children, className }: { kicker?: ReactNode; title: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-10 flex flex-col gap-3", className)}>
      {kicker && <div className="label">{kicker}</div>}
      <h2 className="text-[clamp(1.75rem,3.4vw,2.5rem)] leading-[1.08] font-bold tracking-[-0.025em] text-balance text-bone">{title}</h2>
      {children && <p className="max-w-[60ch] text-base leading-relaxed text-pretty text-bone-2">{children}</p>}
    </div>
  );
}
