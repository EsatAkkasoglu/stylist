// The favicon's outlined orange triangle (film leader / router prism).
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden fill="none">
      <path d="M7 24 16 8l9 16z" stroke="var(--color-signal)" strokeWidth="2.6" strokeLinejoin="round" />
    </svg>
  );
}
