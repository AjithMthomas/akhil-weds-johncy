"""Small painterly rendering helpers (PIL + numpy) for the invitation artwork."""
import math
import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parents[2] / "public" / "art"
OUT.mkdir(parents=True, exist_ok=True)


def hexrgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


def canvas(w, h):
    return Image.new("RGBA", (w, h), (0, 0, 0, 0))


def spline(points, closed=True, steps=14):
    """Catmull-Rom through points."""
    n = len(points)
    out = []
    last = n if closed else n - 1
    for i in range(last):
        p0 = points[(i - 1) % n] if closed or i > 0 else points[i]
        p1 = points[i]
        p2 = points[(i + 1) % n]
        p3 = points[(i + 2) % n] if closed or i + 2 < n else p2
        for s in range(steps):
            t = s / steps
            t2, t3 = t * t, t * t * t
            out.append(
                tuple(
                    0.5
                    * (
                        2 * p1[k]
                        + (-p0[k] + p2[k]) * t
                        + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2
                        + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3
                    )
                    for k in (0, 1)
                )
            )
    if not closed:
        out.append(points[-1])
    return out


def mask_of(size, pts, blur=0.0, ss=3):
    w, h = size
    m = Image.new("L", (w * ss, h * ss), 0)
    ImageDraw.Draw(m).polygon([(x * ss, y * ss) for x, y in pts], fill=255)
    m = m.resize((w, h), Image.LANCZOS)
    if blur:
        m = m.filter(ImageFilter.GaussianBlur(blur))
    return m


def noise(w, h, cell, seed):
    rng = np.random.default_rng(seed)
    small = rng.random((max(2, h // cell + 2), max(2, w // cell + 2)))
    im = Image.fromarray((small * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
    return np.asarray(im, dtype=np.float32) / 255.0


def fbm(w, h, cell, seed, octaves=4):
    total = np.zeros((h, w), np.float32)
    amp, norm = 1.0, 0.0
    for o in range(octaves):
        total += noise(w, h, max(1, cell >> o), seed + o) * amp
        norm += amp
        amp *= 0.55
    return total / norm


def gradient(w, h, stops, vertical=True):
    """stops: [(pos, '#hex'), ...] -> float array (h, w, 3)."""
    n = h if vertical else w
    t = np.linspace(0, 1, n)
    pos = [s[0] for s in stops]
    cols = np.array([hexrgb(s[1]) for s in stops], np.float32)
    line = np.stack([np.interp(t, pos, cols[:, c]) for c in range(3)], axis=1)
    if vertical:
        return np.repeat(line[:, None, :], w, axis=1).astype(np.float32)
    return np.repeat(line[None, :, :], h, axis=0).astype(np.float32)


def put(base, layer, x, y):
    """alpha_composite that tolerates layers partly or wholly off the canvas."""
    bw, bh = base.size
    sx, sy = max(-x, 0), max(-y, 0)
    ex, ey = min(layer.width, bw - x), min(layer.height, bh - y)
    if ex > sx and ey > sy:
        base.alpha_composite(layer.crop((sx, sy, ex, ey)), (x + sx, y + sy))


def paint(base, mask, rgb, opacity=1.0):
    """Composite a float rgb array (or hex) onto base through mask."""
    w, h = base.size
    if isinstance(rgb, str):
        rgb = np.zeros((h, w, 3), np.float32) + np.array(hexrgb(rgb), np.float32)
    a = (np.asarray(mask, np.float32) * opacity).clip(0, 255).astype(np.uint8)
    layer = Image.fromarray(
        np.dstack([rgb.clip(0, 255).astype(np.uint8), a]), "RGBA"
    )
    base.alpha_composite(layer)


def bbox_shape(base, pts, stops, angle_vec=None, opacity=1.0, blur=0.0,
               shadow=0.0, shadow_off=(0, 6), shadow_blur=8, shadow_col="#5b6272",
               rim=None, rim_width=3, grain=0.0, seed=0, clip_shadow=True):
    """Draw a gradient-filled smooth shape, working only inside its bounding box.

    angle_vec: ((x0,y0),(x1,y1)) gradient axis in canvas coords; default top->bottom.
    """
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    pad = int(shadow_blur * 3 + max(abs(shadow_off[0]), abs(shadow_off[1])) + blur * 3 + 4)
    x0, y0 = int(min(xs)) - pad, int(min(ys)) - pad
    x1, y1 = int(max(xs)) + pad, int(max(ys)) + pad
    w, h = x1 - x0, y1 - y0
    local = [(x - x0, y - y0) for x, y in pts]
    m = mask_of((w, h), local, blur)

    if shadow:
        sm = ImageChops.offset(m, int(shadow_off[0]), int(shadow_off[1])).filter(
            ImageFilter.GaussianBlur(shadow_blur)
        )
        if clip_shadow:
            under = canvas(w, h)
            under.paste(base.crop((x0, y0, x1, y1)))
            sm = ImageChops.multiply(sm, under.getchannel("A"))
        sl = Image.new("RGBA", (w, h), hexrgb(shadow_col) + (0,))
        sl.putalpha(sm.point(lambda v: int(v * shadow)))
        put(base, sl, x0, y0)

    if angle_vec is None:
        angle_vec = ((0, min(ys)), (0, max(ys)))
    (ax, ay), (bx, by) = angle_vec
    ax, ay, bx, by = ax - x0, ay - y0, bx - x0, by - y0
    gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    dx, dy = bx - ax, by - ay
    t = ((gx - ax) * dx + (gy - ay) * dy) / max(dx * dx + dy * dy, 1e-6)
    t = t.clip(0, 1)
    pos = [s[0] for s in stops]
    cols = np.array([hexrgb(s[1]) for s in stops], np.float32)
    rgb = np.stack([np.interp(t, pos, cols[:, c]) for c in range(3)], axis=2).astype(np.float32)
    if rim:
        inner = m.filter(ImageFilter.GaussianBlur(rim_width))
        edge = np.asarray(ImageChops.subtract(m, inner), np.float32) / 255.0
        edge = (edge * 2.4).clip(0, 1)[..., None]
        rgb = rgb * (1 - edge) + np.array(hexrgb(rim), np.float32) * edge
    if grain:
        n = fbm(w, h, 22, seed, 3)
        rgb = rgb * (1 + (n[..., None] - 0.5) * grain)
    a = (np.asarray(m, np.float32) * opacity).astype(np.uint8)
    layer = Image.fromarray(np.dstack([rgb.clip(0, 255).astype(np.uint8), a]), "RGBA")
    put(base, layer, x0, y0)


def stroke(base, pts, color, width, opacity=1.0, blur=0.0, taper=True):
    """Tapered stroke along an open spline."""
    path = spline(pts, closed=False, steps=24)
    n = len(path)
    left, right = [], []
    for i, (x, y) in enumerate(path):
        a = path[max(i - 1, 0)]
        b = path[min(i + 1, n - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        d = math.hypot(dx, dy) or 1
        k = math.sin(math.pi * (0.08 + 0.84 * i / (n - 1))) if taper else 1
        hw = width * k / 2
        left.append((x - dy / d * hw, y + dx / d * hw))
        right.append((x + dy / d * hw, y - dx / d * hw))
    bbox_shape(base, left + right[::-1], [(0, color), (1, color)], opacity=opacity, blur=blur,
               shadow_blur=0)


def save(im, name, quality=88, size=None):
    if size:
        im = im.resize(size, Image.LANCZOS)
    path = OUT / name
    im.save(path, "WEBP", quality=quality, method=6)
    print(name, im.size, f"{path.stat().st_size // 1024} KB")
