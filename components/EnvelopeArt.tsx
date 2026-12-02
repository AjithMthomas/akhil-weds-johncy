import type { ReactNode } from "react";

/** Paper parts of the envelope. Shapes stretch to any phone; printed sprigs keep their proportions. */

type P = [number, number];

const bezier = (a: P, b: P, c: P, d: P, t: number): P => {
  const u = 1 - t;
  return [0, 1].map((i) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]) as P;
};

const fixed = (n: number) => n.toFixed(1);

/** Scalloped flap edge from the top right corner to the tip and back up the left. */
function flapPath(inset: number): string {
  const curve: [P, P, P, P] = [[400 - inset, 34 - inset * 0.4], [372 - inset, 118 - inset], [262, 214 - inset], [200, 286 - inset * 1.5]];
  const count = 9;
  const right = Array.from({ length: count + 1 }, (_, i) => bezier(...curve, i / count));
  const points = [...right, ...right.slice(0, -1).reverse().map(([x, y]): P => [400 - x, y])];
  let d = `M${inset} ${inset} H${400 - inset} L${fixed(points[0][0])} ${fixed(points[0][1])}`;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const len = Math.hypot(bx - ax, by - ay);
    // outward normal for a path running clockwise
    const nx = (by - ay) / len;
    const ny = -(bx - ax) / len;
    d += ` Q${fixed((ax + bx) / 2 + nx * 9)} ${fixed((ay + by) / 2 + ny * 9)} ${fixed(bx)} ${fixed(by)}`;
  }
  return `${d} Z`;
}

const EDGE = flapPath(0);
const INNER = flapPath(9);

/** A printed toile sprig. Placed as an image so it never stretches with the paper. */
function Sprig({ at }: { at: string }) {
  return <img src="/art/toile.webp" alt="" className={`sprig ${at}`} draggable={false} />;
}

const STRETCH = { preserveAspectRatio: "none", "aria-hidden": true } as const;

export function FlapFront({ children }: { children: ReactNode }) {
  return (
    <div className="flap-face flap-front">
      <svg viewBox="0 0 400 300" {...STRETCH}>
        <defs>
          <linearGradient id="flapPaper" x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0" stopColor="#fdfaf4" />
            <stop offset="0.65" stopColor="#f6f0e5" />
            <stop offset="1" stopColor="#ebe2d3" />
          </linearGradient>
        </defs>
        <path d={EDGE} fill="url(#flapPaper)" stroke="#d6cbb8" vectorEffect="non-scaling-stroke" />
        <path d={INNER} fill="none" stroke="#8aa0bd" strokeWidth="1.1" vectorEffect="non-scaling-stroke" />
      </svg>
      <Sprig at="flap-tl" />
      <Sprig at="flap-tr" />
      <Sprig at="flap-ml" />
      <Sprig at="flap-mr" />
      {children}
    </div>
  );
}

export function FlapLining() {
  return (
    <div className="flap-face flap-back">
      <svg viewBox="0 0 400 300" {...STRETCH}>
        <defs>
          <pattern id="lining" width="130" height="130" patternUnits="userSpaceOnUse">
            <rect width="130" height="130" fill="#c3d0e1" />
            <image href="/art/toile.webp" width="150" height="150" x="-8" y="-8" opacity="0.7" />
          </pattern>
        </defs>
        <path d={EDGE} fill="#f4eee3" stroke="#d6cbb8" />
        <path d={INNER} fill="url(#lining)" />
      </svg>
    </div>
  );
}

export function Pocket() {
  return (
    <div className="pocket">
      <svg viewBox="0 0 400 600" {...STRETCH}>
        <defs>
          <linearGradient id="sideL" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#f8f3ea" />
            <stop offset="1" stopColor="#ebe3d4" />
          </linearGradient>
          <linearGradient id="sideR" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0" stopColor="#f3ede2" />
            <stop offset="1" stopColor="#e6ddce" />
          </linearGradient>
          <linearGradient id="lower" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fbf8f1" />
            <stop offset="1" stopColor="#f0e9dc" />
          </linearGradient>
        </defs>
        <path d="M0 0 L212 328 L0 600Z" fill="url(#sideL)" />
        <path d="M400 0 L188 328 L400 600Z" fill="url(#sideR)" />
        <path d="M0 600 L176 338 Q200 310 224 338 L400 600Z" fill="#6c6253" opacity="0.18" transform="translate(0 -6)" />
        <path d="M0 600 L176 338 Q200 310 224 338 L400 600Z" fill="url(#lower)" stroke="#d9cebb" vectorEffect="non-scaling-stroke" />
        <path d="M8 8V592H392V8" fill="none" stroke="#9db0c9" vectorEffect="non-scaling-stroke" />
      </svg>
      <Sprig at="side-l" />
      <Sprig at="side-r" />
      <Sprig at="base-l" />
      <Sprig at="base-r" />
      <Sprig at="base-c" />
    </div>
  );
}

const STRANDS = Array.from({ length: 23 }, (_, i) => i - 11);

export function Seal() {
  return (
    <svg viewBox="-60 -80 120 250" className="seal-art" aria-hidden="true">
      <defs>
        <radialGradient id="pewter" cx="0.34" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#fffdf6" />
          <stop offset="0.45" stopColor="#d8d0bf" />
          <stop offset="1" stopColor="#7f776a" />
        </radialGradient>
        <linearGradient id="silk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#50688a" />
          <stop offset="0.35" stopColor="#a7bad4" />
          <stop offset="0.6" stopColor="#7d96b8" />
          <stop offset="1" stopColor="#465c7d" />
        </linearGradient>
      </defs>
      <g stroke="#8f8b76" strokeWidth="1.2" fill="#bcb9a4">
        {[-52, -28, 0, 26, 50].map((a, i) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d={`M0-20V${i === 2 ? -72 : -62}`} fill="none" />
            {[-30, -39, -48, -57].map((y) => (
              <g key={y}>
                <ellipse cx="-4.6" cy={y} rx="2.3" ry="6" transform={`rotate(-36 -4.6 ${y})`} />
                <ellipse cx="4.6" cy={y} rx="2.3" ry="6" transform={`rotate(36 4.6 ${y})`} />
              </g>
            ))}
          </g>
        ))}
      </g>
      <g className="tassel">
        <path d="M0 26V46" stroke="#9c927f" strokeWidth="2" />
        <circle cy="38" r="6.5" fill="url(#pewter)" />
        <path d="M-6 48h12l5 13h-22z" fill="url(#pewter)" />
        <g strokeLinecap="round" fill="none">
          {STRANDS.map((i) => (
            <path
              key={i}
              d={`M${i * 0.7} 70 Q${i * 1.25} 108 ${i * 1.35 + ((i * 7) % 3)} ${148 + ((i * i * 5) % 9)}`}
              stroke={["#5c7597", "#8aa2c2", "#b4c6dd", "#6f89ac"][(i + 12) % 4]}
              strokeWidth="2.1"
            />
          ))}
        </g>
        <rect x="-12" y="59" width="24" height="14" rx="5" fill="url(#silk)" />
        <path d="M-11 64h22M-11 68h22" stroke="#dbe5f1" strokeWidth="0.8" />
      </g>
      <circle cx="2" cy="4" r="31" fill="#3d3a44" opacity="0.2" />
      <circle r="31" fill="url(#pewter)" />
      <circle r="27.5" fill="none" stroke="#fffaf0" strokeWidth="2.6" strokeDasharray="0.1 5.3" strokeLinecap="round" />
      <circle r="22.5" fill="#f3eee2" stroke="#8b8375" />
      <path d="M-1.7-17h3.4v9h8v3.4h-8V15h-3.4V-4.6h-8V-8h8z" fill="#6e6759" />
      <g fill="#3f5373" fontSize="11.5" textAnchor="middle" style={{ fontFamily: "var(--font-serif)" }}>
        <text x="-11.5" y="8">A</text>
        <text x="11.5" y="8">J</text>
      </g>
    </svg>
  );
}
