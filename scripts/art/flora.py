"""Roses, blue blossoms, silver leaves, toile print and butterfly wings."""
import math
import random

from PIL import Image, ImageEnhance

from lib import bbox_shape, canvas, save, spline, stroke


def polar(cx, cy, r, a):
    return (cx + r * math.cos(a), cy + r * math.sin(a))


def petal_pts(cx, cy, ang, length, width, rng, ruffle=0.07, base=0.04):
    """A cupped petal: narrow at the base, broad ruffled rim."""
    prof = [(base, -0.14), (0.35, -0.42), (0.68, -0.52), (0.9, -0.4),
            (1.0, -0.18), (0.95, 0.0), (1.01, 0.18), (0.9, 0.4),
            (0.68, 0.52), (0.35, 0.42), (base, 0.14)]
    pts = []
    for u, v in prof:
        u2 = u + rng.uniform(-ruffle, ruffle) * (u > 0.5)
        v2 = v + rng.uniform(-ruffle, ruffle) * (u > 0.2)
        x, y = u2 * length, v2 * width
        pts.append((cx + x * math.cos(ang) - y * math.sin(ang),
                    cy + x * math.sin(ang) + y * math.cos(ang)))
    return spline(pts)


IVORY = dict(deep="#c9b49b", mid="#eee3d2", light="#fffaf0", rim="#ffffff",
             shadow="#8b7765", heart="#d9bc93")
BLUSH_BLUE = dict(deep="#8398b4", mid="#bccadb", light="#e6edf5", rim="#f7faff",
                  shadow="#4f6382", heart="#8ea1bd")
CHAMPAGNE = dict(deep="#c7a983", mid="#ead8bc", light="#fbf0dc", rim="#fff9ee",
                 shadow="#8a6f52", heart="#c29c6d")


def rose(im, cx, cy, R, pal, seed):
    rng = random.Random(seed)
    spin = rng.uniform(0, 6.28)
    rings = [(5, 1.00, 1.12), (6, 0.86, 0.95), (6, 0.70, 0.82), (5, 0.55, 0.72),
             (5, 0.42, 0.58), (4, 0.30, 0.46)]
    for i, (n, rl, rw) in enumerate(rings):
        for k in range(n):
            a = spin + i * 0.83 + k * 2 * math.pi / n + rng.uniform(-0.18, 0.18)
            L = R * rl * rng.uniform(0.9, 1.07)
            pts = petal_pts(cx, cy, a, L, R * rw * rng.uniform(0.92, 1.1), rng)
            tip = polar(cx, cy, L, a)
            root = polar(cx, cy, L * 0.18, a)
            stops = [(0, pal["deep"]), (0.55, pal["mid"]), (1, pal["light"])]
            bbox_shape(im, pts, stops, (root, tip), shadow=0.5, shadow_off=(0, R * 0.035),
                       shadow_blur=max(2, R * 0.05), shadow_col=pal["shadow"],
                       rim=pal["rim"], rim_width=max(1, R * 0.018), grain=0.07, seed=seed + k)
    # furled heart
    for j in range(9):
        a = spin + j * 2.4
        r = R * (0.24 - j * 0.022)
        arc = [polar(cx, cy, r * (1 - 0.15 * t / 5), a + t * 0.55) for t in range(6)]
        stroke(im, arc, pal["heart"], R * 0.07, 0.75, blur=R * 0.006)
        stroke(im, [(x - R * 0.012, y - R * 0.02) for x, y in arc], pal["rim"], R * 0.035, 0.9)


def blossom(im, cx, cy, R, seed, tone=0):
    rng = random.Random(seed)
    tones = [("#7e96b6", "#b4c5dc", "#dfe8f3"), ("#94a9c4", "#c9d6e7", "#f0f5fb"),
             ("#cfc6bb", "#eee8df", "#fffdf8")][tone]
    spin = rng.uniform(0, 6.28)
    for k in range(5):
        a = spin + k * 1.2566 + rng.uniform(-0.12, 0.12)
        pts = petal_pts(cx, cy, a, R, R * 0.98, rng, ruffle=0.09)
        bbox_shape(im, pts, [(0, tones[0]), (0.6, tones[1]), (1, tones[2])],
                   ((cx, cy), polar(cx, cy, R, a)), shadow=0.45, shadow_off=(0, R * 0.08),
                   shadow_blur=max(1.5, R * 0.1), shadow_col="#4a5a74", grain=0.1, seed=seed + k)
        stroke(im, [polar(cx, cy, R * 0.15, a), polar(cx, cy, R * 0.75, a + 0.05)],
               tones[0], max(1.2, R * 0.045), 0.55)
    for k in range(7):
        x, y = polar(cx, cy, R * rng.uniform(0.03, 0.2), rng.uniform(0, 6.28))
        r = R * 0.075
        dot = [polar(x, y, r, t * 0.785) for t in range(8)]
        bbox_shape(im, dot, [(0, "#fff0c4"), (1, "#b89a62")], shadow=0.5,
                   shadow_off=(0, 2), shadow_blur=2)


def leaf(im, x, y, ang, L, W, seed, tone=0, opacity=1.0):
    rng = random.Random(seed)
    tones = [("#6f8077", "#a9b6aa", "#d2d8cd"), ("#7d8b93", "#abbac0", "#dbe3e5"),
             ("#9a8c70", "#c3b698", "#e6dcc6")][tone]
    bend = rng.uniform(-0.18, 0.18)
    prof = [(0, 0), (0.18, -0.34), (0.45, -0.5), (0.74, -0.34), (1, 0),
            (0.74, 0.3), (0.45, 0.46), (0.18, 0.3)]
    pts = []
    for u, v in prof:
        px, py = u * L, v * W + bend * L * u * u
        pts.append((x + px * math.cos(ang) - py * math.sin(ang),
                    y + px * math.sin(ang) + py * math.cos(ang)))
    tip = pts[4]
    bbox_shape(im, spline(pts), [(0, tones[0]), (0.6, tones[1]), (1, tones[2])], ((x, y), tip),
               opacity=opacity, shadow=0.35, shadow_off=(2, 5), shadow_blur=5,
               shadow_col="#43503f", grain=0.14, seed=seed)
    mid = ((x + tip[0]) / 2 - math.sin(ang) * bend * L * 0.25,
           (y + tip[1]) / 2 + math.cos(ang) * bend * L * 0.25)
    stroke(im, [(x, y), mid, tip], "#eef0e6", max(1.2, W * 0.05), 0.65 * opacity)


def sprig(im, x, y, ang, length, seed, tone=0, leaf_len=0.24):
    rng = random.Random(seed)
    curve = rng.uniform(-0.5, 0.5)
    pts = []
    for i in range(5):
        t = i / 4
        a = ang + curve * t
        pts.append((x + math.cos(a) * length * t, y + math.sin(a) * length * t))
    stroke(im, pts, "#8b8f78", max(2, length * 0.012), 0.9, taper=False)
    path = spline(pts, closed=False, steps=20)
    for i in range(7):
        j = int((0.14 + i * 0.135) * (len(path) - 1))
        px, py = path[j]
        side = 1 if i % 2 else -1
        a = ang + curve * j / len(path) + side * rng.uniform(0.6, 1.05)
        L = length * leaf_len * (1 - i * 0.06) * rng.uniform(0.85, 1.15)
        leaf(im, px, py, a, L, L * 0.52, seed * 31 + i, tone)
    leaf(im, *path[-1], ang + curve, length * leaf_len * 0.7, length * leaf_len * 0.34, seed + 99, tone)


def gypsophila(im, x, y, ang, length, seed):
    rng = random.Random(seed)
    for i in range(9):
        a = ang + rng.uniform(-0.65, 0.65)
        L = length * rng.uniform(0.45, 1)
        end = (x + math.cos(a) * L, y + math.sin(a) * L)
        mid = ((x + end[0]) / 2 + rng.uniform(-14, 14), (y + end[1]) / 2 + rng.uniform(-14, 14))
        stroke(im, [(x, y), mid, end], "#a89f88", 2.2, 0.75, taper=False)
        r = rng.uniform(6, 11)
        blossom(im, end[0], end[1], r, seed + i * 7, 2)


def spray(name, size, seed):
    """A bouquet fanning out of the top-left corner."""
    W = H = size
    rng = random.Random(seed)
    im = canvas(W, H)
    c = (W * 0.27, H * 0.27)
    for i, a in enumerate([-0.25, 0.18, 0.55, 0.98, 1.42, 1.85, -2.7, -1.5, 3.0]):
        sprig(im, c[0], c[1], a + rng.uniform(-0.1, 0.1),
              W * (rng.uniform(0.5, 0.66) if -0.4 < a < 2 else 0.25), seed * 7 + i, i % 3 % 2 if i != 3 else 2)
    for i, a in enumerate([-0.05, 0.78, 1.65, 0.4]):
        gypsophila(im, *polar(c[0], c[1], W * 0.1, a), a, W * rng.uniform(0.3, 0.44), seed * 13 + i)
    rose(im, W * 0.46, H * 0.20, W * 0.105, CHAMPAGNE, seed + 3)
    rose(im, W * 0.19, H * 0.47, W * 0.115, BLUSH_BLUE, seed + 4)
    rose(im, W * 0.27, H * 0.25, W * 0.185, IVORY, seed + 5)
    for i, (px, py, r, t) in enumerate([
        (0.47, 0.37, 0.058, 0), (0.55, 0.31, 0.042, 1), (0.40, 0.46, 0.047, 1),
        (0.10, 0.30, 0.05, 0), (0.09, 0.66, 0.04, 1), (0.36, 0.09, 0.046, 0),
        (0.64, 0.19, 0.034, 0), (0.24, 0.64, 0.032, 0), (0.12, 0.11, 0.055, 2),
        (0.52, 0.52, 0.03, 2), (0.70, 0.40, 0.022, 1),
    ]):
        blossom(im, W * px, H * py, W * r, seed * 3 + i, t)
    save(im, name, 86, (760, 760))


def single_rose():
    im = canvas(520, 520)
    for i, a in enumerate([0.5, 2.6, 4.4]):
        leaf(im, 260, 260, a, 240, 120, 50 + i, i % 2)
    rose(im, 260, 260, 170, IVORY, 11)
    for i, (x, y, r) in enumerate([(122, 366, 44), (410, 150, 38), (404, 356, 30)]):
        blossom(im, x, y, r, 70 + i, i % 2)
    save(im, "rose.webp", 86, (360, 360))


# ---- toile print: monochrome dusty-blue flowers and leaves, as printed on the envelope
def toile():
    W = H = 900
    rng = random.Random(8)
    im = canvas(W, H)
    c = (110, 110)
    inks = ["#6d86a8", "#8aa0bd", "#a9bad0"]

    def tleaf(x, y, a, L):
        pts = []
        for u, v in [(0, 0), (0.3, -0.24), (0.65, -0.2), (1, 0), (0.65, 0.18), (0.3, 0.22)]:
            pts.append((x + u * L * math.cos(a) - v * L * math.sin(a),
                        y + u * L * math.sin(a) + v * L * math.cos(a)))
        bbox_shape(im, spline(pts), [(0, inks[0]), (1, inks[2])], ((x, y), pts[3]), opacity=0.8,
                   grain=0.3, seed=int(x + y))
        stroke(im, [(x, y), pts[3]], "#5b7398", 2, 0.8)

    def tflower(x, y, r, s):
        spin = rng.uniform(0, 6)
        for k in range(5):
            a = spin + k * 1.2566
            pts = petal_pts(x, y, a, r, r * 0.95, random.Random(s + k))
            bbox_shape(im, pts, [(0, "#5f7a9f"), (0.7, "#9db0ca"), (1, "#c9d5e4")],
                       ((x, y), polar(x, y, r, a)), opacity=0.9, rim="#6a83a6", rim_width=1.5,
                       grain=0.25, seed=s + k)
            stroke(im, [(x, y), polar(x, y, r * 0.72, a)], "#4f6a91", 2, 0.7)
        bbox_shape(im, [polar(x, y, r * 0.18, t * 0.7) for t in range(9)],
                   [(0, "#47618a"), (1, "#47618a")])

    for s, (a, L) in enumerate([(0.02, 700), (0.42, 520), (0.8, 640), (1.18, 500), (1.55, 700)]):
        bend = rng.uniform(-0.28, 0.28)
        pts = [(c[0] + math.cos(a + bend * t / 4) * L * t / 4,
                c[1] + math.sin(a + bend * t / 4) * L * t / 4) for t in range(5)]
        stroke(im, pts, "#7089ab", 4.5, 0.85, taper=False)
        path = spline(pts, closed=False, steps=20)
        for i in range(2, 20):
            j = int(i / 20 * (len(path) - 1))
            side = 1 if i % 2 else -1
            aa = a + bend * i / 20 + side * rng.uniform(0.55, 1.0)
            ll = rng.uniform(34, 64) * (1 - i / 34)
            if i % 5 == 3:
                end = (path[j][0] + math.cos(aa) * ll * 1.3, path[j][1] + math.sin(aa) * ll * 1.3)
                stroke(im, [path[j], end], "#7089ab", 2.5, 0.8, taper=False)
                tflower(end[0], end[1], rng.uniform(17, 26), s * 40 + i)
            else:
                tleaf(*path[j], aa, ll)
        tflower(*path[-1], 22, s * 91)
    tflower(150, 150, 82, 5)
    tflower(285, 118, 46, 25)
    tflower(112, 292, 52, 45)
    tflower(265, 262, 34, 65)
    for i in range(70):
        a, r = rng.uniform(-0.1, 1.65), rng.uniform(150, 640)
        x, y = polar(c[0], c[1], r, a)
        bbox_shape(im, [polar(x, y, rng.uniform(3, 5.5), t * 0.9) for t in range(7)],
                   [(0, inks[1]), (1, inks[0])], opacity=0.75)
    save(im, "toile.webp", 88, (600, 600))


def butterfly():
    """Left wing pair only; the page mirrors it and flaps both about the body."""
    W, H = 300, 400
    im = canvas(W, H)
    bx = 298
    fore = [(bx, 190), (236, 96), (140, 28), (44, 20), (24, 62), (50, 122), (110, 178),
            (190, 208), (bx, 212)]
    hind = [(bx, 204), (200, 206), (108, 226), (74, 284), (96, 340), (148, 360), (204, 330),
            (250, 278), (bx, 232)]
    for pts, tip in [(hind, (80, 340)), (fore, (30, 30))]:
        bbox_shape(im, spline(pts), [(0, "#e9f1fa"), (0.45, "#a9c0dc"), (0.82, "#7391bb"),
                                     (1, "#41597f")], ((bx, 206), tip), rim="#2f405e",
                   rim_width=5, grain=0.18, seed=3)
        for i in range(1, len(pts) - 2):
            end = pts[i + 1] if i + 1 < len(pts) - 1 else pts[i]
            mid = ((bx + end[0]) / 2 + 6, (208 + end[1]) / 2 - 8)
            stroke(im, [(bx - 6, 208), mid, (end[0] * 0.94 + bx * 0.06, end[1] * 0.94 + 12)],
                   "#425a82", 3.4, 0.6)
    rng = random.Random(4)
    for x, y in [(52, 40), (36, 72), (58, 104), (92, 30), (128, 40), (100, 300), (112, 334),
                 (146, 345), (86, 268), (186, 326)]:
        r = rng.uniform(3.5, 6.5)
        bbox_shape(im, [polar(x, y, r, t * 0.8) for t in range(8)], [(0, "#ffffff"), (1, "#eef4ff")],
                   opacity=0.95)
    save(im, "wing.webp", 90, (150, 200))


if __name__ == "__main__":
    spray("spray-a.webp", 1000, 21)
    spray("spray-b.webp", 1000, 77)
    single_rose()
    toile()
    butterfly()
