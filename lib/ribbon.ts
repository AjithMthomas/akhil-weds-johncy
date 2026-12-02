/**
 * Pure geometry of the satin bow. Units are fractions of the envelope width,
 * with the knot at (0, 0). The canvas component only draws what this returns.
 */
export type Point = [number, number];

export type RibbonState = {
  /** right tail pulled: the right loop slips back through the knot */
  pullRight: number;
  pullLeft: number;
  /** the knot gives way */
  loose: number;
  /** everything slides off under gravity */
  fall: number;
};

export const TIED: RibbonState = { pullRight: 0, pullLeft: 0, loose: 0, fall: 0 };

export type Strip = {
  id: "bandL" | "bandR" | "tailL" | "tailR" | "loopL" | "loopR" | "knot";
  points: Point[];
  /** half-width multiplier at evenly spaced stations along the strip */
  widths: number[];
  notch: boolean;
  /** shifts the satin highlight so no two strips shine alike */
  sheen: number;
};

type Pose = Point[];

const bandR: Pose = [[0, 0], [0.09, 0.004], [0.18, 0.006], [0.27, 0.002], [0.36, -0.004], [0.45, -0.01], [0.52, -0.014]];
const bandRLoose: Pose = [[0, 0.05], [0.1, 0.09], [0.19, 0.075], [0.28, 0.045], [0.37, 0.012], [0.45, -0.006], [0.52, -0.012]];

const loopR: Pose = [[0.01, -0.004], [0.11, -0.082], [0.245, -0.138], [0.348, -0.098], [0.318, -0.004], [0.175, 0.038], [0.014, 0.016]];
const loopRGone: Pose = [[0.006, 0], [0.022, 0.012], [0.038, 0.032], [0.045, 0.05], [0.03, 0.052], [0.016, 0.036], [0.006, 0.018]];

const tailR: Pose = [[0.012, 0.012], [0.072, 0.082], [0.122, 0.162], [0.142, 0.246], [0.194, 0.322], [0.214, 0.404], [0.272, 0.47]];
const tailRPulled: Pose = [[0.012, 0.012], [0.104, 0.098], [0.19, 0.214], [0.236, 0.352], [0.31, 0.476], [0.35, 0.614], [0.436, 0.73]];
const tailRLoose: Pose = [[0, 0.05], [0.09, 0.15], [0.17, 0.3], [0.25, 0.4], [0.24, 0.53], [0.33, 0.63], [0.34, 0.77]];

/** Left side mirrors the right with a little asymmetry, as a hand-tied bow has. */
const mirror = (pose: Pose, sx = 1, sy = 1): Pose => pose.map(([x, y]) => [-x * sx, y * sy]);

const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const mix = (a: Pose, b: Pose, t: number): Pose =>
  a.map(([x, y], i) => [x + (b[i][0] - x) * t, y + (b[i][1] - y) * t]);

function drop(points: Pose, fall: number, side: -1 | 1, lag: number, spin: number): Pose {
  if (fall <= 0) return points;
  const t = Math.max(0, Math.min(1, (fall - lag) / (1 - lag)));
  const g = t * t;
  const angle = side * spin * t;
  const cx = points[3][0];
  const cy = points[3][1];
  return points.map(([x, y], i) => {
    const dx = x - cx;
    const dy = y - cy;
    const k = i / (points.length - 1);
    return [
      cx + dx * Math.cos(angle) - dy * Math.sin(angle) + side * t * (0.28 + 0.12 * k) + Math.sin(t * 7 + k * 5) * 0.03 * t,
      cy + dx * Math.sin(angle) + dy * Math.cos(angle) + g * (2.3 - 0.25 * Math.sin(k * 3.1)),
    ];
  });
}

export function buildRibbon(state: RibbonState, time = 0): Strip[] {
  const pr = ease(state.pullRight);
  const pl = ease(state.pullLeft);
  const loose = ease(state.loose);
  const calm = 1 - Math.max(pr, pl, loose);

  const breathe = (pose: Pose, phase: number, amount: number): Pose =>
    pose.map(([x, y], i) => {
      const k = i / (pose.length - 1);
      return [
        x + Math.sin(time * 1.1 + phase + k * 2.4) * amount * k * calm,
        y + Math.cos(time * 0.9 + phase + k * 3) * amount * 0.5 * k * calm,
      ];
    });

  const side = (s: -1 | 1, pull: number): { band: Pose; loop: Pose; tail: Pose } => {
    const flip = (pose: Pose, sx = 1, sy = 1) => (s === 1 ? pose : mirror(pose, sx, sy));
    const loopPose = mix(flip(loopR, 1.03, 0.95), flip(loopRGone), pull);
    // the loop flutters as it is dragged through the knot
    const flutter = Math.sin(pull * Math.PI);
    const loop = loopPose.map(([x, y], i): Point => [x, y + Math.sin(i * 1.9 + pull * 9) * 0.016 * flutter + loose * 0.05]);
    let tail = mix(flip(tailR, 0.96, 1.04), flip(tailRPulled, 0.96, 1.02), pull);
    tail = mix(tail, flip(tailRLoose), loose);
    return { band: mix(flip(bandR), flip(bandRLoose), loose), loop, tail };
  };

  const r = side(1, pr);
  const l = side(-1, pl);
  const f = state.fall;
  // the loop keeps its breadth while it is drawn through; what is left goes slack with the knot
  const slack = ease((loose - 0.35) / 0.65);
  const loopWidth = (pull: number) =>
    [0.3, 0.84, 1.1, 1.18, 1, 0.7, 0.28].map((w) => w * (1 - 0.3 * pull) * (1 - slack));
  const tailWidths = [0.34, 0.56, 0.5, 0.74, 0.86, 0.94, 1.04];
  const bandWidths = [0.62, 0.72, 0.76, 0.77, 0.77, 0.77, 0.77];

  const strips: Strip[] = [
    { id: "bandL", points: drop(l.band, f, -1, 0.16, 0.9), widths: bandWidths, notch: false, sheen: 1.9 },
    { id: "bandR", points: drop(r.band, f, 1, 0.12, 0.8), widths: bandWidths, notch: false, sheen: 0.4 },
    { id: "tailL", points: drop(breathe(l.tail, 0.8, 0.008), f, -1, 0, 0.45), widths: tailWidths, notch: true, sheen: 2.7 },
    { id: "tailR", points: drop(breathe(r.tail, 2.6, 0.008), f, 1, 0.04, 0.55), widths: tailWidths, notch: true, sheen: 4.4 },
    { id: "loopL", points: drop(breathe(l.loop, 4.1, 0.004), f, -1, 0.02, 1.3), widths: loopWidth(pl), notch: false, sheen: 3.3 },
    { id: "loopR", points: drop(breathe(r.loop, 5.2, 0.004), f, 1, 0.02, 1.1), widths: loopWidth(pr), notch: false, sheen: 5.6 },
  ];
  if (loose < 1) {
    // the knot sags and opens out before it lets go
    const w = 1 - ease((loose - 0.6) / 0.4);
    const spread = 1 + loose * 0.5;
    strips.push({
      id: "knot",
      points: [-0.045, -0.03, -0.015, 0, 0.015, 0.03, 0.045].map((x, i): Point => [
        x * spread,
        [-0.002, -0.006, -0.008, -0.008, -0.007, -0.005, 0][i] + loose * 0.05,
      ]),
      widths: [0.7, 0.95, 1.05, 1.08, 1.05, 0.95, 0.7].map((v) => v * w),
      notch: false,
      sheen: 1.1,
    });
  }
  return strips;
}

/** Catmull-Rom sample of a strip's centreline and width at t in [0, 1]. */
export function sampleStrip(strip: Strip, t: number): { x: number; y: number; w: number } {
  const n = strip.points.length - 1;
  const u = Math.max(0, Math.min(1, t)) * n;
  const i = Math.min(n - 1, Math.floor(u));
  const k = u - i;
  const at = (j: number) => strip.points[Math.max(0, Math.min(n, j))];
  const p0 = at(i - 1);
  const p1 = at(i);
  const p2 = at(i + 1);
  const p3 = at(i + 2);
  const spline = (c: 0 | 1) =>
    0.5 *
    (2 * p1[c] +
      (p2[c] - p0[c]) * k +
      (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * k * k +
      (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * k * k * k);
  const w = strip.widths[i] + (strip.widths[i + 1] - strip.widths[i]) * k;
  return { x: spline(0), y: spline(1), w };
}
