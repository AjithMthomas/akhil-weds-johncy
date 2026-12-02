"use client";

import { useEffect, useRef } from "react";

export type Flight = {
  /** home position as % of the container */
  x: number;
  y: number;
  /** wander radius as % of the container */
  rx: number;
  ry: number;
  size: number;
  speed: number;
  phase: number;
};

/**
 * Butterflies on wandering paths. Put one layer behind the flowers and one in
 * front so they appear to pass through them. `from` makes them burst outward
 * from a point when they first appear.
 */
export function Butterflies({
  flights,
  paused = false,
  from,
  className = "",
}: {
  flights: Flight[];
  paused?: boolean;
  from?: { x: number; y: number };
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const clock = useRef(0);

  useEffect(() => {
    const box = root.current;
    if (!box) return;
    const nodes = Array.from(box.children) as HTMLElement[];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let visible = true;
    let previous = 0;

    const place = (t: number) => {
      const { clientWidth: w, clientHeight: h } = box;
      const born = from && !reduced ? Math.min(1, t / 2.6) : 1;
      const out = 1 - (1 - born) ** 3;
      flights.forEach((f, i) => {
        const at = (time: number) => {
          const a = time * f.speed + f.phase;
          return {
            x: f.x + f.rx * (Math.sin(a) * 0.75 + Math.sin(a * 2.31 + i) * 0.25),
            y: f.y + f.ry * (Math.sin(a * 1.37 + 1.2) * 0.7 + Math.sin(a * 3.1) * 0.3),
          };
        };
        const now = at(t);
        const soon = at(t + 0.08);
        const x = from ? from.x + (now.x - from.x) * out : now.x;
        const y = from ? from.y + (now.y - from.y) * out : now.y;
        const heading = Math.max(-38, Math.min(38, (soon.x - now.x) * 26));
        const bob = reduced ? 0 : Math.sin(t * 9 + i * 2) * 3;
        nodes[i].style.transform = `translate3d(${(x / 100) * w}px, ${(y / 100) * h + bob}px, 0) rotate(${heading}deg)`;
        nodes[i].style.opacity = String(from ? Math.min(1, born * 3) : 1);
      });
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (previous && visible && !document.hidden) clock.current += Math.min(0.05, (now - previous) / 1000);
      previous = now;
      if (visible) place(clock.current);
    };

    const seen = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    seen.observe(box);
    // resting butterflies have no loop to move them after a rotation or font swap
    const resized = new ResizeObserver(() => place(reduced ? 3 : clock.current));
    resized.observe(box);
    if (reduced || paused) place(reduced ? 3 : clock.current);
    else frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
    };
  }, [flights, paused, from]);

  return (
    <div ref={root} className={`butterflies ${paused ? "is-paused" : ""} ${className}`} aria-hidden="true">
      {flights.map((f, i) => (
        <span key={i} className="butterfly" style={{ width: f.size * 1.1, height: f.size, opacity: from ? 0 : 1 }}>
          <span className="butterfly-body" style={{ animationDelay: `${-f.phase}s`, animationDuration: `${0.26 + (i % 3) * 0.05}s` }}>
            <img src="/art/wing.webp" alt="" className="wing wing-l" draggable={false} />
            <img src="/art/wing.webp" alt="" className="wing wing-r" draggable={false} />
            <i />
          </span>
        </span>
      ))}
    </div>
  );
}
