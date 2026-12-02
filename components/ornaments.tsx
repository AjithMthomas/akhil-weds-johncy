import type { CSSProperties } from "react";

export function LatinCross({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 56" className={className} aria-hidden="true" fill="currentColor">
      <path d="M17.6 3.5 20 0l2.4 3.5-.7 11.2 11.8-.8L37 16.5l-3.5 2.6-11.8-.8 1 33.2L20 56l-2.7-4.5 1-33.2-11.8.8L3 16.5l3.5-2.6 11.8.8z" />
      <circle cx="20" cy="16.5" r="5.6" fill="none" stroke="currentColor" strokeWidth="0.9" />
    </svg>
  );
}

export function Flourish({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round">
      <path d="M100 12C86 12 82 3 72 4s-8 11 1 10M100 12c14 0 18-9 28-8s8 11-1 10M72 4C50 7 38 15 6 12M128 4c22 3 34 11 66 8" />
      <path d="M100 5c3 4 3 10 0 14-3-4-3-10 0-14z" fill="currentColor" />
    </svg>
  );
}

export function Spray({ src, className, style }: { src: "a" | "b"; className: string; style?: CSSProperties }) {
  return <img src={`/art/spray-${src}.webp`} alt="" aria-hidden="true" width={760} height={760} className={`spray ${className}`} style={style} draggable={false} />;
}
