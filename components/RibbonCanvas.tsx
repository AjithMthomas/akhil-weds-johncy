"use client";

import { useEffect, useRef, type RefObject } from "react";
import { buildRibbon, sampleStrip, type RibbonState, type Strip } from "@/lib/ribbon";

const SEGMENTS = 52;
/** shading samples across the ribbon, blended by a gradient */
const ACROSS = [-1, -0.82, -0.6, -0.38, -0.16, 0.06, 0.28, 0.5, 0.72, 0.86, 1];
/** half width of a strip with multiplier 1, as a fraction of the envelope width */
const HALF = 0.066;

const STOPS: [number, number, number, number][] = [
  [0, 78, 99, 132],
  [0.32, 119, 143, 176],
  [0.56, 160, 181, 208],
  [0.8, 206, 219, 235],
  [1, 247, 250, 254],
];

const PALETTE = Array.from({ length: 128 }, (_, i) => {
  const v = i / 127;
  const hi = STOPS.findIndex((s) => s[0] >= v) || 1;
  const a = STOPS[hi - 1];
  const b = STOPS[hi];
  const k = (v - a[0]) / (b[0] - a[0]);
  const c = [1, 2, 3].map((j) => Math.round(a[j] + (b[j] - a[j]) * k));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
});

type Sample = { x: number; y: number; nx: number; ny: number; half: number; angle: number; t: number };

function trace(strip: Strip, unit: number, ox: number, oy: number): Sample[] {
  const raw = Array.from({ length: SEGMENTS + 1 }, (_, i) => sampleStrip(strip, i / SEGMENTS));
  return raw.map((p, i) => {
    const a = raw[Math.max(0, i - 1)];
    const b = raw[Math.min(SEGMENTS, i + 1)];
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    const t = i / SEGMENTS;
    // satin turns as it goes, narrowing where we see it edge-on
    const turn = strip.notch ? 0.8 + 0.2 * Math.cos(t * 7.4 + strip.sheen) : 0.9 + 0.1 * Math.cos(t * 8 + strip.sheen);
    return {
      x: ox + p.x * unit,
      y: oy + p.y * unit,
      nx: -Math.sin(angle),
      ny: Math.cos(angle),
      half: Math.max(0, p.w) * HALF * unit * turn,
      angle,
      t,
    };
  });
}

/** depth of the swallow-tail cut, in segments */
const NOTCH = 7;

function outline(ctx: CanvasRenderingContext2D, strip: Strip, s: Sample[], dx: number, dy: number) {
  ctx.beginPath();
  s.forEach((p, i) => {
    const x = p.x + p.nx * p.half + dx;
    const y = p.y + p.ny * p.half + dy;
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  });
  if (strip.notch) {
    const m = s[SEGMENTS - NOTCH];
    ctx.lineTo(m.x + dx, m.y + dy);
  }
  for (let i = s.length - 1; i >= 0; i--) {
    const p = s[i];
    ctx.lineTo(p.x - p.nx * p.half + dx, p.y - p.ny * p.half + dy);
  }
  ctx.closePath();
}

/** colour of the satin at length t and across-position c */
function shade(strip: Strip, t: number, c: number, angle: number): string {
  const ridge = (c - 0.5 * Math.sin(t * 3.4 + strip.sheen * 1.7)) / 0.34;
  const fold = (c + 0.42 * Math.cos(t * 4.6 + strip.sheen)) / 0.2;
  let light =
    0.55 +
    0.15 * Math.sin(t * 5.6 + strip.sheen + c * 1.4) +
    0.27 * Math.exp(-ridge * ridge) -
    0.17 * Math.exp(-fold * fold) +
    0.1 * Math.cos(angle * 2 - 0.9) -
    Math.max(0, Math.abs(c) - 0.66) * 0.5;
  light -= strip.notch ? 0.26 * Math.exp(-((t / 0.14) ** 2)) : 0.24 * (Math.exp(-((t / 0.13) ** 2)) + Math.exp(-(((1 - t) / 0.13) ** 2)));
  return PALETTE[Math.max(0, Math.min(127, Math.round(light * 127)))];
}

function draw(ctx: CanvasRenderingContext2D, strip: Strip, unit: number, ox: number, oy: number) {
  const s = trace(strip, unit, ox, oy);
  if (Math.max(...s.map((p) => p.half)) < 0.6) return;

  ctx.fillStyle = "rgba(55,62,86,0.065)";
  for (const k of [0.008, 0.017, 0.028]) {
    outline(ctx, strip, s, unit * k * 0.55, unit * k);
    ctx.fill();
  }

  ctx.save();
  outline(ctx, strip, s, 0, 0);
  ctx.clip();
  for (let i = 0; i < SEGMENTS; i++) {
    const a = s[i];
    const b = s[i + 1];
    const t = (a.t + b.t) / 2;
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const half = (a.half + b.half) / 2;
    const nx = (a.nx + b.nx) / 2;
    const ny = (a.ny + b.ny) / 2;
    const cloth = ctx.createLinearGradient(mx - nx * half, my - ny * half, mx + nx * half, my + ny * half);
    for (const c of ACROSS) cloth.addColorStop((c + 1) / 2, shade(strip, t, c, a.angle));
    ctx.fillStyle = cloth;
    ctx.strokeStyle = cloth;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    // a little wider than the ribbon; the clip trims it to a smooth edge
    ctx.moveTo(a.x - a.nx * a.half * 1.15, a.y - a.ny * a.half * 1.15);
    ctx.lineTo(b.x - b.nx * b.half * 1.15, b.y - b.ny * b.half * 1.15);
    ctx.lineTo(b.x + b.nx * b.half * 1.15, b.y + b.ny * b.half * 1.15);
    ctx.lineTo(a.x + a.nx * a.half * 1.15, a.y + a.ny * a.half * 1.15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // printed blossoms that bend with the ribbon
  for (let n = 0; n < 7; n++) {
    const i = 4 + ((n * 7 + Math.round(strip.sheen * 3)) % (SEGMENTS - 12));
    const p = s[i];
    const c = Math.sin(n * 2.9 + strip.sheen * 5) * 0.55;
    const x = p.x + p.nx * p.half * c;
    const y = p.y + p.ny * p.half * c;
    const r = Math.min(p.half * 0.15, unit * 0.007);
    ctx.fillStyle = n % 2 ? "rgba(72,98,140,0.3)" : "rgba(255,255,255,0.32)";
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.arc(x + Math.cos(k * 1.257 + n) * r * 1.35, y + Math.sin(k * 1.257 + n) * r * 1.35, r, 0, 6.283);
      ctx.fill();
    }
  }

  ctx.lineWidth = 0.9;
  ctx.strokeStyle = "rgba(66,86,120,0.42)";
  outline(ctx, strip, s, 0, 0);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  for (const side of [0.82, -0.82]) {
    ctx.beginPath();
    for (let i = 1; i < s.length - (strip.notch ? 4 : 2); i++) {
      const p = s[i];
      const x = p.x + p.nx * p.half * side;
      const y = p.y + p.ny * p.half * side;
      if (i === 1) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

/**
 * Canvas that overhangs the envelope (50% each side, 100% below) so the ribbon
 * can fall away. `state` is mutated by the opening timeline.
 */
export function RibbonCanvas({ state, knotY, still }: { state: RefObject<RibbonState>; knotY: number; still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let frame = 0;
    let last = 0;
    let key = "";
    const start = performance.now();

    const render = (now: number) => {
      frame = requestAnimationFrame(render);
      const s = state.current;
      const moving = s.pullRight + s.pullLeft + s.loose + s.fall > 0;
      // idle breathing needs only half the frames
      if (!moving && now - last < 32) return;
      const { clientWidth: w, clientHeight: h } = canvas;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const next = `${w}x${h}x${dpr}:${s.pullRight},${s.pullLeft},${s.loose},${s.fall}`;
      if (still && next === key) return;
      key = next;
      last = now;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.lineJoin = "round";
      const unit = w / 2;
      const time = still ? 0 : (now - start) / 1000;
      for (const strip of buildRibbon(s, time)) draw(ctx, strip, unit, w / 2, (h / 2) * knotY);
    };
    frame = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frame);
  }, [state, knotY, still]);

  return <canvas ref={ref} aria-hidden="true" className="ribbon-canvas" />;
}
