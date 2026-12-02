"""Stand-in painting: bride and groom seen from behind under a floral stone arch,
looking over a lake to a church. Replaced by dropping a new public/art/couple.webp."""
import math
import random

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

from flora import BLUSH_BLUE, CHAMPAGNE, IVORY, blossom, gypsophila, leaf, polar, rose, sprig
from lib import (OUT, bbox_shape, canvas, fbm, gradient, hexrgb, mask_of, paint, put, save,
                 spline, stroke)

W, H = 1200, 2200
rng = random.Random(5)
toile_img = Image.open(OUT / "toile.webp").convert("RGBA")


def full(rgb):
    return Image.fromarray(np.dstack([rgb.clip(0, 255).astype(np.uint8),
                                      np.full((H, W), 255, np.uint8)]), "RGBA")


def soft_poly(im, pts, color, opacity=1.0, blur=0.0, grain=0.0, seed=0):
    bbox_shape(im, pts, [(0, color), (1, color)], opacity=opacity, blur=blur, shadow_blur=0,
               grain=grain, seed=seed)


def sky():
    rgb = gradient(W, H, [(0, "#9fb0c4"), (0.22, "#c3cdd9"), (0.4, "#ebe4da"), (0.5, "#e6e1da"),
                          (1, "#d9d4cc")])
    clouds = fbm(W, H, 260, 3, 5)
    stretch = np.asarray(Image.fromarray((fbm(W, H // 3, 150, 9, 5) * 255).astype(np.uint8))
                         .resize((W, H)), np.float32) / 255
    amt = (((clouds * 0.4 + stretch * 0.6) - 0.46) * 3.2).clip(0, 1)
    amt *= np.interp(np.arange(H), [0, 200, 700, 950, H], [0.35, 0.75, 0.8, 0.1, 0])[:, None]
    rgb = rgb * (1 - amt[..., None]) + np.array(hexrgb("#f6f1ea"), np.float32) * amt[..., None]
    return full(rgb)


def ridge(im, base, amp, color, haze, seed, blur):
    r = random.Random(seed)
    pts = [(-40, base + 220)]
    for i in range(17):
        x = -40 + i * 80
        peak = math.sin(i * 0.55 + seed) * 0.5 + r.uniform(-0.4, 0.4)
        pts.append((x, base - amp * (0.55 + peak * 0.6)))
    pts.append((W + 40, base + 220))
    bbox_shape(im, spline(pts, steps=10), [(0, color), (1, haze)], ((0, base - amp), (0, base + 60)),
               blur=blur, shadow_blur=0, grain=0.16, seed=seed)


def village(im):
    shore = 1105
    r = random.Random(31)
    for i in range(120):  # tree mass on the far bank
        x = r.uniform(-20, W + 20)
        y = shore - r.uniform(0, 46) * (1 if x < 520 else 0.55)
        rad = r.uniform(14, 36)
        soft_poly(im, [polar(x, y, rad * r.uniform(0.7, 1.15), t * 0.7) for t in range(9)],
                  r.choice(["#6f8186", "#7c8d8c", "#8b998f"]), 0.85, 1.6, 0.35, i)

    def house(x, y, w, h, wall, roof):
        soft_poly(im, [(x, y), (x + w, y), (x + w, y - h), (x, y - h)], wall, 1, 0.7, 0.12, x)
        soft_poly(im, [(x - 5, y - h), (x + w / 2, y - h - w * 0.36), (x + w + 5, y - h)], roof, 1,
                  0.7, 0.2, x + 1)
        for wx in range(int(x + 7), int(x + w - 6), 15):
            soft_poly(im, [(wx, y - h + 10), (wx + 5, y - h + 10), (wx + 5, y - h + 22), (wx, y - h + 22)],
                      "#7d858f", 0.85, 0.4)

    for x, w, h, dy in [(40, 62, 46, -8), (112, 48, 58, -22), (168, 74, 40, 0), (452, 60, 44, -4),
                        (522, 46, 34, 6), (660, 56, 36, 2), (905, 64, 44, -6), (980, 48, 56, -20),
                        (1040, 76, 38, 4)]:
        house(x, shore + dy, w, h, r.choice(["#e9ddca", "#efe6d8", "#dccdb8"]),
              r.choice(["#b3806a", "#a98c7a", "#9c7466"]))
    # the church: nave, bell tower, spire and cross
    house(298, shore - 12, 118, 76, "#f2ebdf", "#a87866")
    soft_poly(im, [(262, shore - 8), (308, shore - 8), (308, shore - 162), (262, shore - 162)],
              "#f6f0e6", 1, 0.6, 0.1, 4)
    soft_poly(im, [(256, shore - 162), (285, shore - 232), (314, shore - 162)], "#8d6e64", 1, 0.6)
    soft_poly(im, [(282.5, shore - 228), (287.5, shore - 228), (287.5, shore - 270), (282.5, shore - 270)], "#5c5560")
    soft_poly(im, [(272, shore - 258), (298, shore - 258), (298, shore - 253), (272, shore - 253)], "#5c5560")
    for cx, cy, rr in [(285, shore - 132, 9), (357, shore - 66, 11)]:
        soft_poly(im, [polar(cx, cy, rr, t * 0.55) for t in range(12)], "#6d7886", 0.9, 0.5)
    soft_poly(im, [(276, shore - 66), (276, shore - 96), (285, shore - 106), (294, shore - 96), (294, shore - 66)],
              "#74685f", 0.9, 0.5)
    for x in [236, 428, 446, 640, 884]:  # cypresses
        soft_poly(im, spline([(x, shore), (x - 14, shore - 40), (x, shore - 126), (x + 14, shore - 40)]),
                  "#566a6c", 0.95, 1.0, 0.3, x)


def lake(im):
    top, bottom = 1105, 1500
    refl = im.crop((0, top - (bottom - top), W, top)).transpose(Image.FLIP_TOP_BOTTOM)
    refl = refl.filter(ImageFilter.GaussianBlur(5))
    arr = np.asarray(refl, np.float32)[..., :3]
    h = bottom - top
    shift = (fbm(W, h, 8, 12, 3) - 0.5) * 70
    cols = (np.arange(W)[None, :] + shift).clip(0, W - 1).astype(int)
    arr = arr[np.arange(h)[:, None], cols]
    water = gradient(W, h, [(0, "#a8b8c6"), (0.5, "#8fa5ba"), (1, "#7d95ac")])
    mix = np.linspace(0.62, 0.18, h)[:, None, None]
    out = arr * mix + water * (1 - mix)
    streak = np.asarray(Image.fromarray((fbm(90, h, 5, 40, 3) * 255).astype(np.uint8)).resize((W, h)),
                        np.float32) / 255
    out += ((streak - 0.55) * 95).clip(-14, 60)[..., None]
    layer = Image.fromarray(out.clip(0, 255).astype(np.uint8)).convert("RGBA")
    im.alpha_composite(layer, (0, top))


def stone_rect(im, x0, y0, x1, y1, light="#f1ece3", dark="#c4bbae", shadow=0.4, seed=1):
    bbox_shape(im, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)],
               [(0, dark), (0.28, light), (0.62, "#ded6ca"), (1, dark)], ((x0, 0), (x1, 0)),
               shadow=shadow, shadow_off=(4, 8), shadow_blur=9, shadow_col="#58525a", grain=0.11,
               seed=seed, clip_shadow=False)


def balustrade(im):
    top, bottom = 1440, 1640
    stone_rect(im, -20, top, W + 20, top + 30, shadow=0.5)
    for i, x in enumerate(range(10, W, 76)):
        prof = [(-12, 0), (12, 0), (9, 22), (24, 68), (22, 94), (10, 120), (12, 140), (18, 156),
                (-18, 156), (-12, 140), (-10, 120), (-22, 94), (-24, 68), (-9, 22)]
        pts = [(x + px, top + 30 + py) for px, py in prof]
        bbox_shape(im, pts, [(0, "#b4aba0"), (0.35, "#f4efe6"), (1, "#aaa095")],
                   ((x - 24, 0), (x + 24, 0)), shadow=0.3, shadow_off=(7, 3), shadow_blur=6,
                   grain=0.1, seed=i, clip_shadow=False)
    stone_rect(im, -20, bottom - 16, W + 20, bottom + 22, shadow=0.5, seed=3)


def floor(im):
    stone = gradient(W, H - 1655, [(0, "#cfc7bb"), (0.4, "#e9e3da"), (1, "#d5cdc2")])
    stone *= 1 + (fbm(W, H - 1655, 70, 55, 5)[..., None] - 0.5) * 0.2
    layer = Image.fromarray(stone.clip(0, 255).astype(np.uint8)).convert("RGBA")
    im.alpha_composite(layer, (0, 1655))
    for i, y in enumerate([1790, 1925, 2070]):
        stone_rect(im, -20, y, W + 20, y + 20, "#f7f3ec", "#e3dcd1", 0.55, 60 + i)


def column(im, cx, top, bottom, r):
    stone_rect(im, cx - r, top, cx + r, bottom, shadow=0.55, seed=int(cx))
    for k in [-0.55, -0.15, 0.28, 0.66]:
        stroke(im, [(cx + k * r, top + 40), (cx + k * r, (top + bottom) / 2), (cx + k * r, bottom - 40)],
               "#aba294", r * 0.13, 0.55, blur=1.5, taper=False)
        stroke(im, [(cx + k * r + r * 0.1, top + 40), (cx + k * r + r * 0.1, bottom - 40)],
               "#fffbf3", r * 0.08, 0.75, blur=1, taper=False)
    for i, (dy, ex, hh) in enumerate([(-58, 1.5, 24), (-34, 1.3, 20), (-14, 1.14, 22)]):
        stone_rect(im, cx - r * ex, top + dy, cx + r * ex, top + dy + hh + 2, seed=i)
    for i, (dy, ex, hh) in enumerate([(-6, 1.14, 28), (22, 1.35, 30), (52, 1.55, 70)]):
        stone_rect(im, cx - r * ex, bottom + dy, cx + r * ex, bottom + dy + hh, seed=i + 5)


def arch(im):
    cx, cy, outer, inner = 600, 610, 640, 505
    ring = []
    for i in range(61):
        a = math.pi + math.pi * i / 60
        ring.append((cx + math.cos(a) * outer, cy + math.sin(a) * outer * 0.9))
    for i in range(60, -1, -1):
        a = math.pi + math.pi * i / 60
        ring.append((cx + math.cos(a) * inner, cy + math.sin(a) * inner * 0.86))
    spandrel = [(-30, -30), (W + 30, -30), (W + 30, 640)] + [
        (cx + math.cos(a) * (outer - 8), cy + math.sin(a) * (outer - 8) * 0.9)
        for a in [2 * math.pi - math.pi * i / 40 for i in range(41)]] + [(-30, 640)]
    bbox_shape(im, spandrel, [(0, "#d9d2c8"), (1, "#ece7de")], shadow=0, shadow_blur=0, grain=0.12,
               seed=71)
    bbox_shape(im, ring, [(0, "#f4efe6"), (0.55, "#ddd5c9"), (1, "#c6bdb0")],
               ((0, 0), (W, 700)), shadow=0.6, shadow_off=(5, 16), shadow_blur=18,
               shadow_col="#4f4a55", grain=0.12, seed=72, clip_shadow=False)
    for rad, col, wd, op in [(outer - 22, "#fffaf2", 6, 0.9), (outer - 34, "#a79d90", 5, 0.7),
                             (inner + 34, "#fffaf2", 6, 0.9), (inner + 20, "#a79d90", 5, 0.7)]:
        pts = [(cx + math.cos(a) * rad, cy + math.sin(a) * rad * 0.88)
               for a in [math.pi + math.pi * i / 12 for i in range(13)]]
        stroke(im, pts, col, wd, op, taper=False)


def lace(im, mask, seed, count, scale=(60, 150), opacity=0.8):
    """Dusty-blue floral embroidery, clipped to a garment mask."""
    r = random.Random(seed)
    layer = canvas(W, H)
    box = mask.getbbox()
    placed = 0
    while placed < count:
        x, y = r.uniform(box[0], box[2]), r.uniform(box[1], box[3])
        if mask.getpixel((int(min(x, W - 1)), int(min(y, H - 1)))) < 128:
            continue
        depth = (y - box[1]) / max(1, box[3] - box[1])
        if r.random() > 0.2 + depth * 0.8:
            continue
        s = int(r.uniform(*scale) * (0.45 + depth * 0.75))
        motif = toile_img.crop((0, 0, 440, 440)).resize((s, s)).rotate(r.uniform(0, 360), expand=True)
        put(layer, motif, int(x - motif.width / 2), int(y - motif.height / 2))
        placed += 1
    alpha = np.asarray(layer.getchannel("A"), np.float32) * np.asarray(mask, np.float32) / 255
    layer.putalpha(Image.fromarray((alpha * opacity).astype(np.uint8)))
    im.alpha_composite(layer)


def folds(im, mask, lines, seed):
    layer = canvas(W, H)
    for pts, wd, col, op in lines:
        stroke(layer, pts, col, wd, op, blur=wd * 0.28)
    alpha = np.asarray(layer.getchannel("A"), np.float32) * np.asarray(mask, np.float32) / 255
    layer.putalpha(Image.fromarray(alpha.astype(np.uint8)))
    im.alpha_composite(layer)


def groom(im):
    suit = [(0, "#5b6a7e"), (0.45, "#8795a8"), (1, "#566478")]
    # legs and shoes
    for pts in [[(722, 1520), (800, 1515), (792, 1790), (782, 1935), (736, 1935), (730, 1780)],
                [(802, 1515), (880, 1525), (872, 1790), (868, 1935), (822, 1935), (806, 1760)]]:
        bbox_shape(im, pts, suit, ((pts[0][0], 0), (pts[1][0], 0)), shadow=0.35, shadow_off=(8, 4),
                   grain=0.12, seed=8)
    for x in [760, 846]:
        soft_poly(im, spline([(x - 32, 1925), (x + 28, 1925), (x + 36, 1956), (x, 1964), (x - 36, 1954)]),
                  "#33323a", 1, 0.8)
    # jacket: sloped shoulders, nipped waist, flared skirt with a centre vent
    body = spline([(770, 1062), (736, 1082), (694, 1100), (680, 1140), (692, 1230), (716, 1340),
                   (712, 1430), (696, 1560), (750, 1582), (794, 1566), (800, 1490), (810, 1568),
                   (858, 1586), (906, 1558), (886, 1430), (882, 1340), (904, 1230), (916, 1140),
                   (902, 1100), (862, 1080), (826, 1062), (798, 1072)], steps=10)
    bbox_shape(im, body, suit, ((680, 1100), (920, 1360)), shadow=0.45, shadow_off=(10, 8),
               shadow_blur=14, shadow_col="#2f3744", rim="#a8b6c8", rim_width=4, grain=0.12, seed=9)
    jm = mask_of((W, H), body, 1)
    folds(im, jm, [([(724, 1120), (738, 1250), (730, 1370)], 22, "#4a586d", 0.55),
                   ([(874, 1120), (862, 1250), (872, 1370)], 22, "#3f4c60", 0.65),
                   ([(724, 1118), (770, 1150), (798, 1160)], 14, "#a9b7c8", 0.6),
                   ([(716, 1365), (764, 1395), (800, 1386)], 12, "#46546a", 0.5),
                   ([(756, 1180), (764, 1300), (752, 1420), (740, 1550)], 26, "#a3b1c3", 0.4),
                   ([(842, 1400), (860, 1470), (866, 1560)], 20, "#3f4c60", 0.5)], 91)
    for side, x in [(-1, 692), (1, 904)]:  # sleeves
        arm = spline([(x + side * -8, 1108), (x + side * 18, 1135), (x + side * 24, 1250),
                      (x + side * 34, 1350), (x + side * 24, 1498), (x - side * 8, 1502),
                      (x - side * 4, 1360), (x - side * 16, 1260), (x - side * 26, 1160)], steps=10)
        bbox_shape(im, arm, suit, ((x - 36, 0), (x + 36, 0)), shadow=0.6, shadow_off=(-side * 10, 6),
                   shadow_blur=10, shadow_col="#252c39", rim="#9aaabd", rim_width=3, grain=0.12,
                   seed=int(x))
        stroke(im, [(x + side * 22 - 12, 1349), (x + side * 22, 1356), (x + side * 22 + 8, 1346)],
               "#445168", 6, 0.7, 1.5)
        soft_poly(im, [(x + side * 9 - 17, 1494), (x + side * 9 + 18, 1490), (x + side * 9 + 17, 1501), (x + side * 9 - 16, 1505)], "#f1eee8", 1, 0.6)
        soft_poly(im, spline([(x + side * 9 - 13, 1501), (x + side * 9 + 13, 1499), (x + side * 9 + 12, 1530), (x + side * 10, 1540), (x + side * 9 - 11, 1526)]), "#c99a82", 1, 1)
    stroke(im, [(797, 1085), (794, 1250), (798, 1400), (800, 1488)], "#46536a", 4, 0.75, 1)
    for x in [748, 852]:  # trouser creases
        stroke(im, [(x, 1600), (x + (5 if x < 800 else -5), 1760), (x + (10 if x < 800 else -2), 1915)], "#9caabc", 6, 0.6, 2)
    # neck, collar, head and hair
    bbox_shape(im, spline([(772, 1018), (824, 1018), (832, 1072), (798, 1084), (764, 1072)]),
               [(0, "#b98670"), (1, "#d3a68c")], shadow_blur=0)
    soft_poly(im, spline([(762, 1058), (798, 1072), (836, 1058), (838, 1078), (798, 1092), (760, 1078)]),
              "#f3f0ea", 1, 0.5)
    for ex in [744, 854]:
        soft_poly(im, spline([(ex, 972), (ex + 9, 986), (ex + 3, 1008), (ex - 7, 990)]), "#c4937a", 1, 0.8)
    hair = spline([(748, 980), (742, 932), (764, 894), (806, 880), (846, 898), (860, 938), (850, 990),
                   (832, 1032), (800, 1046), (766, 1030)], steps=12)
    bbox_shape(im, hair, [(0, "#4d3a32"), (0.4, "#2b211f"), (1, "#1c1718")], ((770, 890), (860, 1050)),
               shadow=0.3, grain=0.3, seed=10, clip_shadow=False)
    r = random.Random(6)
    for i in range(46):
        x, y = r.uniform(752, 848), r.uniform(894, 990)
        stroke(im, [(x, y), (x + r.uniform(-4, 18), y + r.uniform(10, 26)), (x + r.uniform(-2, 20), y + r.uniform(30, 50))],
               r.choice(["#6a5044", "#1a1416", "#54403a"]), r.uniform(1.4, 3), 0.65)


def bride(im):
    gown = spline([(516, 1140), (486, 1250), (498, 1330), (466, 1450), (392, 1620), (268, 1790),
                   (96, 1930), (50, 2040), (190, 2125), (440, 2165), (700, 2135), (880, 2070),
                   (830, 1990), (752, 1880), (686, 1700), (628, 1500), (606, 1340), (622, 1250),
                   (600, 1140)], steps=12)
    bbox_shape(im, gown, [(0, "#c9c6c9"), (0.4, "#fbf8f2"), (0.75, "#eae5de"), (1, "#c8c4c6")],
               ((120, 1700), (860, 1900)), shadow=0.55, shadow_off=(16, 14), shadow_blur=24,
               shadow_col="#4c4b5c", rim="#ffffff", rim_width=5, grain=0.06, seed=13, clip_shadow=False)
    gm = mask_of((W, H), gown, 1)
    fold_lines = []
    for i, (end, mid) in enumerate([((110, 1990), (330, 1700)), ((240, 2100), (420, 1750)),
                                    ((400, 2150), (500, 1770)), ((560, 2150), (570, 1780)),
                                    ((720, 2115), (635, 1760)), ((840, 2060), (690, 1780))]):
        start = (510 + i * 17, 1330)
        fold_lines.append(([start, mid, end], 44, "#9d9aac", 0.6))
        fold_lines.append(([(start[0] + 20, start[1]), (mid[0] + 48, mid[1]), (end[0] + 80, end[1])],
                           26, "#ffffff", 0.9))
    folds(im, gm, fold_lines, 14)
    lace(im, gm, 15, 90, (80, 190), 0.6)
    # cathedral veil over head and train
    veil = spline([(558, 972), (512, 996), (488, 1060), (468, 1180), (436, 1340), (370, 1540),
                   (272, 1750), (158, 1920), (150, 2010), (300, 2062), (470, 2090), (610, 2050),
                   (668, 1900), (664, 1700), (640, 1480), (648, 1280), (628, 1120), (606, 1014),
                   (582, 982)], steps=12)
    bbox_shape(im, veil, [(0, "#e4e3e8"), (0.5, "#fffdf9"), (1, "#d6d4dc")], ((250, 1500), (680, 1600)),
               opacity=0.8, shadow=0.4, shadow_off=(10, 8), shadow_blur=14, shadow_col="#4c4b5c",
               rim="#ffffff", rim_width=6, grain=0.08, seed=16)
    vm = mask_of((W, H), veil, 1)
    folds(im, vm, [([(556, 990), (530, 1250), (420, 1650), (250, 1990)], 30, "#a9a7ba", 0.5),
                   ([(566, 1000), (576, 1300), (540, 1650), (470, 2070)], 34, "#ffffff", 0.95),
                   ([(578, 1000), (620, 1250), (606, 1600), (610, 2040)], 28, "#a9a7ba", 0.5),
                   ([(540, 1010), (486, 1200), (452, 1420), (340, 1700)], 22, "#ffffff", 0.9)], 17)
    inner = vm.filter(ImageFilter.MinFilter(41))
    border = Image.fromarray((np.asarray(vm, np.int16) - np.asarray(inner, np.int16)).clip(0, 255).astype(np.uint8))
    lace(im, border, 18, 120, (46, 70), 0.85)
    lace(im, vm, 19, 34, (70, 130), 0.55)
    # lace crown and the soft fold of the veil over the head
    stroke(im, [(517, 1012), (534, 980), (560, 970), (590, 984), (606, 1018)], "#8a9cb8", 9, 0.75, 0.6)
    for t in range(9):
        a = math.pi * (1.08 + 0.105 * t)
        blossom(im, 561 + math.cos(a) * 46, 1022 + math.sin(a) * 48, 9, 300 + t, 1)
    # bouquet held at her left side with a trailing ribbon
    for pts, col in [([(414, 1425), (382, 1520), (402, 1610), (366, 1720)], "#8fa4c0"),
                     ([(428, 1425), (430, 1540), (460, 1630), (448, 1750)], "#a9bbd2")]:
        stroke(im, pts, col, 22, 0.92, taper=False)
    for i, a in enumerate([-2.9, -2.3, -1.6, -0.9, -0.3, 2.5, 1.9]):
        sprig(im, 414, 1385, a, 112, 400 + i, i % 2, 0.34)
    rose(im, 394, 1362, 48, IVORY, 41)
    rose(im, 450, 1398, 40, BLUSH_BLUE, 42)
    rose(im, 376, 1420, 36, IVORY, 43)
    for i, (x, y, r_) in enumerate([(444, 1340, 20), (346, 1380, 18), (422, 1440, 21), (478, 1355, 15), (408, 1310, 14)]):
        blossom(im, x, y, r_, 450 + i, i % 3)


def garland(im, anchors, seed, scale=1.0):
    r = random.Random(seed)
    for i, (x, y, ang) in enumerate(anchors):
        sprig(im, x, y, ang + r.uniform(-0.4, 0.4), 180 * scale * r.uniform(0.8, 1.25), seed + i, i % 2)
        sprig(im, x, y, ang + 2.4 + r.uniform(-0.4, 0.4), 120 * scale, seed + 40 + i, i % 2)
        if i % 3 == 0:
            gypsophila(im, x, y, ang + 0.7, 120 * scale, seed + 80 + i)
    for i, (x, y, ang) in enumerate(anchors):
        pal = [IVORY, IVORY, BLUSH_BLUE, CHAMPAGNE][i % 4]
        rose(im, x + r.uniform(-22, 22), y + r.uniform(-22, 22), r.uniform(34, 62) * scale, pal, seed + i * 3)
        for k in range(3):
            blossom(im, x + r.uniform(-90, 90) * scale, y + r.uniform(-90, 90) * scale,
                    r.uniform(13, 27) * scale, seed + i * 9 + k, r.choice([0, 1, 1, 2]))


def urn(im, cx, base):
    stone_rect(im, cx - 84, base - 40, cx + 84, base, seed=90)
    stone_rect(im, cx - 36, base - 100, cx + 36, base - 38, seed=91)
    bowl = spline([(cx - 112, base - 220), (cx + 112, base - 220), (cx + 94, base - 150),
                   (cx + 44, base - 100), (cx - 44, base - 100), (cx - 94, base - 150)], steps=8)
    bbox_shape(im, bowl, [(0, "#b9b0a4"), (0.35, "#f5f0e7"), (1, "#b1a89b")], ((cx - 112, 0), (cx + 112, 0)),
               shadow=0.5, shadow_off=(8, 10), grain=0.12, seed=92, clip_shadow=False)
    stone_rect(im, cx - 124, base - 238, cx + 124, base - 214, seed=93)


def lantern(im, x, y):
    stroke(im, [(x, -10), (x, y / 2), (x, y)], "#7d7466", 5, taper=False)
    glow = canvas(W, H)
    soft_poly(glow, [polar(x, y + 105, 95, t * 0.4) for t in range(16)], "#ffe3a8", 0.55, 38)
    im.alpha_composite(glow)
    soft_poly(im, [(x - 58, y + 52), (x, y), (x + 58, y + 52)], "#8a7a62", 1, 0.5, 0.2, 3)
    soft_poly(im, [(x - 46, y + 52), (x + 46, y + 52), (x + 34, y + 168), (x - 34, y + 168)], "#f4dcae", 0.85, 0.8, 0.15, 4)
    for a, b in [(-46, -34), (-16, -12), (16, 12), (46, 34)]:
        stroke(im, [(x + a, y + 52), (x + b, y + 168)], "#786a54", 6, taper=False)
    for yy, hw in [(52, 54), (168, 40)]:
        soft_poly(im, [(x - hw, y + yy - 5), (x + hw, y + yy - 5), (x + hw, y + yy + 6), (x - hw, y + yy + 6)], "#7c6d57", 1, 0.5)
    soft_poly(im, [(x - 20, y + 172), (x + 20, y + 172), (x, y + 200)], "#7c6d57", 1, 0.6)


def main():
    im = sky()
    ridge(im, 950, 170, "#8d9db4", "#cdd2d8", 4, 2.5)
    ridge(im, 1040, 150, "#74869c", "#b9c2c9", 9, 1.8)
    ridge(im, 1100, 80, "#71838b", "#9fadb0", 2, 1.2)
    village(im)
    lake(im)
    balustrade(im)
    floor(im)
    column(im, 82, 610, 1750, 54)
    column(im, 1118, 610, 1750, 54)
    arch(im)
    groom(im)
    bride(im)
    garland(im, [(30, 90, 0.2), (120, 190, 0.9), (205, 118, -0.3), (90, 330, 1.7), (318, 66, 0.3),
                 (52, 480, 1.5), (440, 22, 0.1), (140, 640, 1.8)], 500, 1.05)
    garland(im, [(1180, 160, 2.2), (1100, 80, 3.1), (1150, 330, 1.7), (990, 30, 3.0),
                 (1120, 590, 1.9), (860, 6, 3.1)], 640, 0.95)
    lantern(im, 132, 250)
    urn(im, 84, 1830)
    garland(im, [(40, 1565, -2.2), (130, 1545, -1.0), (86, 1495, -1.6), (-5, 1620, 2.6)], 720, 0.95)
    garland(im, [(40, 2120, -0.9), (170, 2175, -0.2), (-10, 2010, -1.4), (300, 2200, -0.5)], 780, 1.15)
    garland(im, [(1160, 2110, -2.3), (1050, 2190, -2.8), (1210, 1980, -1.8)], 860, 1.1)

    art = im.convert("RGB")
    # paint-like finish: gentle smoothing, canvas grain, warm light from upper right
    art = Image.blend(art, art.filter(ImageFilter.MedianFilter(5)), 0.55)
    arr = np.asarray(art, np.float32)
    gy, gx = np.mgrid[0:H, 0:W]
    light = np.exp(-(((gx - 960) / 620.0) ** 2 + ((gy - 620) / 760.0) ** 2))[..., None]
    arr = arr + (np.array([255, 240, 214], np.float32) - arr) * light * 0.17
    arr *= 1 + (fbm(W, H, 6, 123, 2)[..., None] - 0.5) * 0.085
    arr *= 1 + (fbm(W, H, 130, 321, 3)[..., None] - 0.5) * 0.07
    art = ImageEnhance.Color(Image.fromarray(arr.clip(0, 255).astype(np.uint8))).enhance(0.96)
    save(art, "couple.webp", 82)


if __name__ == "__main__":
    main()
