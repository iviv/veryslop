# Paints block world's twenty landmark wallpapers as small pixel-art PNGs (480x270), shown scaled up by
# daniel-walls.js. Run from the repo: python3 themes/wallpapers/make-landmarks.py themes/wallpapers  (--sheet: preview)
# The page panels cover the middle, so each landmark stands to one side where it shows on wide screens.
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pixelart import *
from PIL import Image, ImageChops

OUT = next((a for a in sys.argv[1:] if not a.startswith("--")), os.path.dirname(os.path.abspath(__file__)))
os.makedirs(OUT, exist_ok=True)

def shade(c, f):
    c = C(c)
    return tuple(max(0, min(255, round(v * f))) for v in c)
def P(cv, pts, c): cv.d.polygon([(round(x), round(y)) for x, y in pts], fill=C(c))
def R(cv, x0, y0, x1, y1, c):
    x0, x1 = sorted((round(x0), round(x1))); y0, y1 = sorted((round(y0), round(y1)))
    cv.d.rectangle([x0, y0, x1, y1], fill=C(c))
def E(cv, x0, y0, x1, y1, c):
    x0, x1 = sorted((round(x0), round(x1))); y0, y1 = sorted((round(y0), round(y1)))
    cv.d.ellipse([x0, y0, x1, y1], fill=C(c))
def L(cv, pts, c, w=1): cv.d.line([(round(x), round(y)) for x, y in pts], fill=C(c), width=w)

def flat(cv, y, fill, edge, seed, shade_c=None, amp=2):
    return cv.ridge(y, [(120, amp), (30, 1)], seed, fill, edge=edge, shade=(shade_c, 26) if shade_c else None)

def skyline(cv, base, x0, x1, col, seed, lit=None, tall=(12, 40), width=(8, 20)):
    rng = random.Random(seed); x = x0
    while x < x1:
        w, h = rng.randint(*width), rng.randint(*tall)
        R(cv, x, base - h, x + w - 1, base, col)
        if rng.random() < .3: R(cv, x + w // 2 - 1, base - h - rng.randint(3, 8), x + w // 2, base - h, col)
        if lit:
            for yy in range(base - h + 3, base - 2, 4):
                for xx in range(x + 2, x + w - 2, 3):
                    if rng.random() < .35: cv.put(xx, yy, lit)
        x += w + rng.randint(0, 2)

def reflect(cv, y0, y1, water, mixamt=.55, wobble=2):
    src = cv.img.copy().load()
    for y in range(y0, y1):
        sy = 2 * y0 - y - 1
        if sy < 0: break
        off = round(math.sin(y * .9) * wobble * ((y - y0) / max(1, y1 - y0) + .3))
        for x in range(W):
            sx = min(W - 1, max(0, x + off))
            cv.p[x, y] = mix(src[sx, sy], C(water), mixamt)
    for _ in range((y1 - y0) * 5):
        x, y = cv.rng.randrange(W), cv.rng.randrange(y0, y1)
        for k in range(cv.rng.randint(2, 6)): cv.blend(x + k, y, "#ffffff", .25)

def arches(cv, x0, x1, y0, y1, step, wall, hole, top_round=True):
    R(cv, x0, y0, x1, y1, wall)
    for x in range(x0 + 2, x1 - step // 2 + 1, step):
        w = step - 3
        R(cv, x, y0 + 3 + (w // 2 if top_round else 0), x + w - 1, y1 - 1, hole)
        if top_round: E(cv, x, y0 + 3, x + w - 1, y0 + 3 + w, hole)

def person(cv, x, g, shirt="#d94040"):
    R(cv, x, g - 7, x + 1, g - 6, "#f0c8a0"); R(cv, x, g - 5, x + 1, g - 3, shirt); cv.put(x, g - 2, "#2a2a3a"); cv.put(x + 1, g - 2, "#2a2a3a"); cv.put(x, g - 1, "#2a2a3a"); cv.put(x + 1, g - 1, "#2a2a3a")

# 1. Eiffel Tower, Paris, at dusk over the rooftops.
def eiffel():
    cv = Canvas(201)
    cv.sky([(0, "#3a3f8f"), (.45, "#c46aa0"), (.75, "#ff9f7a"), (1, "#ffd2a0")])
    cv.stars(60, 40)
    cx, top, base = 108, 28, 236
    dark, lite = "#4a3428", "#8a6248"
    for y in range(top, base + 1):
        t = (y - top) / (base - top)
        hw = 3 + 48 * t ** 2.3
        if y > 176:  # the big arch between the legs
            legw = max(5, hw * .36)
            gap = hw - legw
            arch = gap * math.sqrt(max(0, 1 - ((base - y) / (base - 176)) ** 2 * .9))
            for x in range(round(cx - hw), round(cx + hw) + 1):
                if abs(x - cx) > arch - 1 or y < 184:
                    cv.put(x, y, lite if (x - y) % 4 == 0 or (x + y) % 4 == 0 else dark)
        else:
            for x in range(round(cx - hw), round(cx + hw) + 1):
                edge = abs(abs(x - cx) - hw) < 1.2
                cv.put(x, y, lite if (edge or (x - y) % 4 == 0 or (x + y) % 4 == 0) else dark)
    for y, ext in [(176, 6), (128, 4), (72, 2)]:
        t = (y - top) / (base - top); hw = 3 + 48 * t ** 2.3 + ext
        R(cv, cx - hw, y - 3, cx + hw, y, dark); R(cv, cx - hw, y - 3, cx + hw, y - 3, lite)
        for x in range(round(cx - hw) + 1, round(cx + hw), 3): cv.put(x, y - 1, "#ffd25a")
    R(cv, cx, top - 12, cx, top, dark); cv.put(cx, top - 13, "#ff4a4a")
    tops = flat(cv, 232, "#3a3a5a", "#4a4a6e", 202)
    for x0 in range(0, W, 26):  # Paris rooftops
        if abs(x0 + 12 - cx) < 60: continue
        h = cv.rng.randint(18, 30)
        R(cv, x0, 236 - h, x0 + 22, 245, "#7a7090"); P(cv, [(x0 - 1, 236 - h), (x0 + 3, 228 - h), (x0 + 19, 228 - h), (x0 + 23, 236 - h)], "#4a4e70")
        for wx in range(x0 + 3, x0 + 20, 5):
            for wy in range(240 - h, 240, 6): R(cv, wx, wy, wx + 1, wy + 2, "#ffd25a" if cv.rng.random() < .55 else "#5a5070")
        R(cv, x0 + 16, 224 - h, x0 + 18, 228 - h, "#4a4e70")
    R(cv, 0, 246, W, H, "#5a5a7a")
    return cv

# 2. Tower Bridge, London, in the evening over the Thames.
def towerbridge():
    cv = Canvas(202)
    cv.sky([(0, "#24345e"), (.6, "#6a7ab0"), (1, "#f0b48a")], 0, 200)
    stone, stone2, roof, blue = "#d8c49a", "#a89670", "#4a5a74", "#5a8ac0"
    river = 200
    def tower(x):
        R(cv, x, 70, x + 30, river, stone); R(cv, x + 22, 70, x + 30, river, stone2)
        P(cv, [(x - 2, 70), (x + 15, 40), (x + 32, 70)], roof)
        for tx in (x - 2, x + 28):
            R(cv, tx, 58, tx + 5, 72, stone); P(cv, [(tx - 1, 58), (tx + 2.5, 46), (tx + 6, 58)], roof)
        R(cv, x + 15, 32, x + 15, 40, roof)
        for wy in (84, 104, 124, 150):
            R(cv, x + 6, wy, x + 9, wy + 8, "#ffd780"); R(cv, x + 20, wy, x + 23, wy + 8, "#ffd780")
            E(cv, x + 6, wy - 2, x + 9, wy + 1, "#ffd780"); E(cv, x + 20, wy - 2, x + 23, wy + 1, "#ffd780")
    tower(40); tower(180)
    for y in (78, 88):  # high walkways
        R(cv, 70, y, 180, y + 6, blue); R(cv, 70, y, 180, y, "#8ab8e8")
        for x in range(72, 180, 6): R(cv, x, y + 2, x + 2, y + 4, "#2a4a70")
    R(cv, 0, 176, W, 182, "#3a4a5a")  # road deck
    R(cv, 0, 176, W, 176, "#7a8aa0")
    for (ax, ay), (bx, by) in [((40, 72), (-30, 176)), ((210, 72), (290, 176))]:  # suspension chains to the banks
        for i in range(0, 121):
            t = i / 120; x = ax + (bx - ax) * t; y = ay + (by - ay) * t + 22 * math.sin(t * math.pi)
            R(cv, x, y, x + 1, y + 1, blue)
            if i % 10 == 0: L(cv, [(x, y), (x, 176)], "#2a4a70")
    skyline(cv, 176, 260, W, "#2e3a52", 203, lit="#ffd780", tall=(14, 50))
    R(cv, 0, 182, W, river, "#2e3a52")
    reflect(cv, river, H, "#2a3a5e", .5, 3)
    return cv

# 3. Red Square, Moscow, in winter: St Basil's domes and the Kremlin's Spasskaya tower.
def kremlin():
    cv = Canvas(203)
    cv.sky([(0, "#5a7aa8"), (.6, "#b8cce4"), (1, "#eaf0f8")])
    red, red2, green = "#b8322a", "#8a2018", "#3e7a52"
    # Kremlin wall with swallowtail battlements
    R(cv, 0, 196, W, 236, red2)
    for x in range(0, W, 10):
        P(cv, [(x, 196), (x, 186), (x + 3, 190), (x + 6, 186), (x + 6, 196)], red2)
    # Spasskaya tower
    tx = 60
    R(cv, tx, 110, tx + 30, 236, red); R(cv, tx + 22, 110, tx + 30, 236, red2)
    R(cv, tx + 4, 84, tx + 26, 110, red); R(cv, tx + 19, 84, tx + 26, 110, red2)
    E(cv, tx + 8, 120, tx + 22, 134, "#f0e0b0"); E(cv, tx + 10, 122, tx + 20, 132, "#1a2a4a")
    L(cv, [(tx + 15, 127), (tx + 15, 123)], "#ffd24a"); L(cv, [(tx + 15, 127), (tx + 18, 127)], "#ffd24a")
    P(cv, [(tx + 2, 84), (tx + 15, 34), (tx + 28, 84)], green); P(cv, [(tx + 15, 34), (tx + 28, 84), (tx + 20, 84)], "#2e5a3e")
    P(cv, [(tx + 15, 22), (tx + 18, 28), (tx + 15, 34), (tx + 12, 28)], "#ff3a2a")
    R(cv, tx + 12, 196, tx + 18, 236, "#3a1a14"); E(cv, tx + 12, 192, tx + 18, 200, "#3a1a14")
    # St Basil's Cathedral
    bx = 330
    R(cv, bx - 60, 170, bx + 70, 236, "#c84a3a"); R(cv, bx - 60, 170, bx + 70, 172, "#f0e0c0")
    for x in range(bx - 56, bx + 66, 10): R(cv, x, 190, x + 4, 204, "#f0e0c0"); E(cv, x, 186, x + 4, 192, "#f0e0c0")
    R(cv, bx - 6, 70, bx + 8, 170, "#c84a3a"); P(cv, [(bx - 8, 70), (bx + 1, 18), (bx + 10, 70)], "#d8b04a")
    for i in range(0, 50, 6): R(cv, bx - 6 + i // 8, 70 - i, bx + 8 - i // 8, 70 - i, "#3e7a52")
    domes = [(bx - 42, 118, 14, ["#3e7a52", "#ffd24a"]), (bx + 46, 112, 14, ["#2a5ab0", "#ffffff"]), (bx - 22, 96, 12, ["#c83a2a", "#3e9a5a"]),
             (bx + 26, 92, 12, ["#ffd24a", "#3e7a52"]), (bx - 58, 140, 10, ["#2a7ab0", "#ffd24a"]), (bx + 64, 138, 10, ["#c83a2a", "#ffffff"])]
    for dx, dy, r, cols in domes:
        R(cv, dx - r + 3, dy + r, dx + r - 3, 172, "#c84a3a"); R(cv, dx - r + 3, dy + r, dx + r - 3, dy + r + 2, "#f0e0c0")
        for y in range(dy - r, dy + r + 1):
            k = (y - (dy - r)) / (2 * r)
            half = r * math.sin(min(1, k * 1.15) * math.pi) ** .8 if k < .87 else r * .7
            if k < .15: half = r * k * 4
            for x in range(round(dx - half), round(dx + half) + 1):
                cv.put(x, y, cols[((x - dx + y * 2) // 3) % 2])
        R(cv, dx, dy - r - 8, dx, dy - r, "#d8b04a"); R(cv, dx - 2, dy - r - 6, dx + 2, dy - r - 6, "#d8b04a")
    flat(cv, 236, "#f2f6fc", "#ffffff", 204, "#dde6f2")
    for _ in range(600): cv.blend(cv.rng.randrange(W), cv.rng.randrange(H), "#ffffff", .85)
    return cv

# 4. Mt Fuji at dawn, with the red five-storey pagoda and cherry blossoms.
def fuji():
    cv = Canvas(204)
    cv.sky([(0, "#6a8ad0"), (.5, "#e8b8d0"), (1, "#ffe0c0")], 0, 200)
    cv.disc(400, 60, 12, "#fff0d0", glow="#ffe8c8", glow_r=30)
    fx, peak = 330, 54
    for y in range(peak, 200):
        t = (y - peak) / (200 - peak); hw = 14 + 200 * t ** 1.25
        for x in range(round(fx - hw), round(fx + hw) + 1):
            c = "#5a6aa0" if x < fx + hw * .1 else "#4a5a8e"
            snow = y < peak + 34 + 6 * math.sin(x * .45) + (x % 7 == 0) * 8
            cv.put(x, y, ("#ffffff" if x < fx else "#dfe6f4") if snow else c)
    cv.haze(170, 200, "#ffe6f0", .8)
    R(cv, 0, 198, W, 210, "#6a7aa8")
    reflect(cv, 210, 236, "#8a9ad0", .5, 2)
    # pagoda
    px, g = 92, 210
    R(cv, px - 2, 70, px - 1, 92, "#3a2a2a")
    for i in range(5):
        y = 190 - i * 24; w = 28 - i * 3
        R(cv, px - w + 6, y - 12, px + w - 8, y + 8, "#e04030"); R(cv, px - w + 8, y - 8, px + w - 10, y + 4, "#f0e0c0")
        P(cv, [(px - w - 4, y - 10), (px - 1, y - 20), (px + w + 2, y - 10), (px + w - 2, y - 13), (px - w, y - 13)], "#3a2a2a")
    R(cv, px - 30, 198, px + 28, 214, "#a08870")
    tops = flat(cv, 222, "#5aa04a", "#7ac060", 205)
    for x in list(range(4, 60, 16)) + list(range(140, 220, 18)):
        cv.blossom(x, tops[x] + 3)
    for _ in range(200): cv.put(cv.rng.randrange(W), cv.rng.randrange(H), cv.rng.choice(["#ffc2dc", "#ffe0ee"]))
    return cv

# 5. Big Ben (the Elizabeth Tower) and Parliament on a bright day, with a red double-decker bus.
def bigben():
    cv = Canvas(205)
    cv.sky([(0, "#5aa6e8"), (.7, "#bfe0f8"), (1, "#e8f4fc")])
    for x, y, s in [(200, 30, 3), (300, 60, 2), (430, 24, 3)]: cv.cloud(x, y, s)
    stone, stone2, roof = "#d8c08a", "#b09868", "#3e4a5a"
    tx = 84
    R(cv, tx, 70, tx + 26, 214, stone); R(cv, tx + 19, 70, tx + 26, 214, stone2)
    for x in range(tx + 3, tx + 24, 4): R(cv, x, 140, x, 210, stone2)
    R(cv, tx - 3, 64, tx + 29, 98, stone); R(cv, tx + 22, 64, tx + 29, 98, stone2)
    E(cv, tx + 1, 67, tx + 25, 92, "#f4f0e4"); E(cv, tx + 3, 69, tx + 23, 90, "#fffaf0")
    for a in range(12):
        ang = a / 12 * math.tau; cv.put(round(tx + 13 + math.sin(ang) * 9), round(79.5 - math.cos(ang) * 9), "#2a2a2a")
    L(cv, [(tx + 13, 80), (tx + 13, 72)], "#1a1a1a"); L(cv, [(tx + 13, 80), (tx + 18, 80)], "#1a1a1a")
    R(cv, tx + 1, 52, tx + 25, 64, stone); for_belfry = [R(cv, x, 54, x + 2, 62, "#5a4a3a") for x in range(tx + 4, tx + 23, 5)]
    P(cv, [(tx - 2, 52), (tx + 13, 12), (tx + 28, 52)], roof); P(cv, [(tx + 13, 12), (tx + 28, 52), (tx + 19, 52)], "#2e3846")
    for y in range(20, 52, 6): cv.put(tx + 13, y, "#d8b04a")
    R(cv, tx + 13, 4, tx + 13, 12, "#d8b04a")
    # Parliament
    R(cv, 0, 160, tx - 1, 214, stone); R(cv, tx + 27, 150, 300, 214, stone)
    for x in list(range(2, tx - 2, 8)) + list(range(tx + 29, 298, 8)):
        y0 = 160 if x < tx else 150
        R(cv, x, y0 - 10, x + 2, y0, stone2); P(cv, [(x - 1, y0 - 10), (x + 1, y0 - 16), (x + 3, y0 - 10)], roof)
        R(cv, x + 4, y0 + 10, x + 5, y0 + 20, "#4a5a6a"); R(cv, x + 4, y0 + 30, x + 5, y0 + 40, "#4a5a6a")
    R(cv, 250, 110, 290, 214, stone); P(cv, [(248, 110), (270, 92), (292, 110)], roof)
    R(cv, 0, 214, W, 226, "#7a7a7a"); R(cv, 0, 214, W, 214, "#a0a0a0")
    for x in range(0, W, 12): R(cv, x, 216, x + 1, 220, "#5a5a5a")
    # double-decker bus
    bx, g = 330, 226
    R(cv, bx, g - 30, bx + 46, g - 4, "#d8262a"); R(cv, bx, g - 30, bx + 46, g - 29, "#f05050")
    for x in range(bx + 4, bx + 44, 8): R(cv, x, g - 26, x + 5, g - 21, "#bfe0f8"); R(cv, x, g - 15, x + 5, g - 10, "#bfe0f8")
    E(cv, bx + 5, g - 7, bx + 12, g, "#1a1a1a"); E(cv, bx + 34, g - 7, bx + 41, g, "#1a1a1a")
    R(cv, 0, 226, W, 232, "#6a8ab0")
    reflect(cv, 232, H, "#5a7aa8", .5, 2)
    return cv

# 6. The Statue of Liberty at sunrise, New York behind the water.
def liberty():
    cv = Canvas(206)
    cv.sky([(0, "#4a7ac8"), (.6, "#f0b8a0"), (1, "#ffd8a8")], 0, 200)
    cv.disc(300, 150, 16, "#fff2c0", glow="#ffe8b0", glow_r=46)
    skyline(cv, 200, 180, W, "#7a7aa0", 206, tall=(10, 50))
    R(cv, 0, 200, W, H, "#4a6aa8")
    reflect(cv, 200, H, "#3a5a98", .55, 3)
    # island and pedestal
    sx = 100
    R(cv, sx - 50, 206, sx + 50, 226, "#5a8a4a"); P(cv, [(sx - 34, 206), (sx - 20, 190), (sx + 20, 190), (sx + 34, 206)], "#a09078")
    R(cv, sx - 14, 140, sx + 14, 190, "#c8b89a"); R(cv, sx + 6, 140, sx + 14, 190, "#a89878")
    R(cv, sx - 17, 136, sx + 17, 142, "#c8b89a")
    green, green2 = "#7ac0a8", "#4a9080"
    P(cv, [(sx - 10, 136), (sx - 7, 92), (sx + 7, 92), (sx + 11, 136)], green); P(cv, [(sx + 2, 92), (sx + 7, 92), (sx + 11, 136), (sx + 3, 136)], green2)
    E(cv, sx - 5, 80, sx + 5, 92, green)
    for a in range(-3, 4): L(cv, [(sx, 84), (sx + a * 3, 72)], green)
    L(cv, [(sx + 5, 96), (sx + 12, 78), (sx + 14, 56)], green, 3)
    R(cv, sx + 12, 50, sx + 17, 56, "#d8b04a"); P(cv, [(sx + 11, 50), (sx + 14.5, 38), (sx + 18, 50)], "#ffb02a"); P(cv, [(sx + 13, 50), (sx + 14.5, 42), (sx + 16, 50)], "#fff07a")
    R(cv, sx - 12, 100, sx - 7, 112, green2)
    return cv

# 7. The Pyramids of Giza and the Sphinx, with a camel.
def giza():
    cv = Canvas(207)
    cv.sky([(0, "#3a8ad8"), (.6, "#f0d8a8"), (1, "#ffe8c0")])
    cv.disc(80, 50, 14, "#fff4c8", glow="#fff0d0", glow_r=36)
    def pyr(cx, base, hw, a="#e0b870", b="#b08848"):
        P(cv, [(cx - hw, base), (cx, base - hw * .95), (cx, base)], a); P(cv, [(cx, base - hw * .95), (cx + hw, base), (cx, base)], b)
        for y in range(round(base - hw * .95), base, 4):
            for x in range(cx - hw, cx + hw):
                if abs(x - cx) < (y - (base - hw * .95)) / .95: cv.blend(x, y, "#000000", .08)
    pyr(270, 214, 60, "#d8b068", "#a88040"); pyr(390, 214, 84); pyr(470, 214, 40, "#d0a860", "#a07838")
    tops = flat(cv, 212, "#ecc488", "#f8d8a0", 208, "#dcb070")
    # Sphinx
    sx, g = 150, 224
    R(cv, sx - 40, g - 14, sx + 10, g, "#c8a060"); R(cv, sx - 40, g - 14, sx + 10, g - 13, "#e0b878")
    R(cv, sx + 4, g - 32, sx + 20, g - 12, "#c8a060"); P(cv, [(sx + 2, g - 32), (sx + 12, g - 40), (sx + 22, g - 32), (sx + 22, g - 20), (sx + 2, g - 20)], "#b89050")
    R(cv, sx + 8, g - 30, sx + 18, g - 20, "#d8b070"); R(cv, sx + 10, g - 27, sx + 11, g - 26, "#5a4020"); R(cv, sx + 15, g - 27, sx + 16, g - 26, "#5a4020")
    R(cv, sx + 10, g - 6, sx + 30, g, "#c8a060")
    # camel
    cx, g = 40, 236
    E(cv, cx, g - 22, cx + 18, g - 12, "#a87a40"); E(cv, cx + 4, g - 27, cx + 12, g - 17, "#a87a40")
    L(cv, [(cx + 17, g - 16), (cx + 22, g - 26)], "#a87a40", 3); R(cv, cx + 21, g - 28, cx + 26, g - 25, "#a87a40")
    for lx in (cx + 2, cx + 6, cx + 12, cx + 15): R(cv, lx, g - 13, lx + 1, g, "#8a5a28")
    return cv

# 8. The Taj Mahal at sunrise, mirrored in its long pool.
def taj():
    cv = Canvas(208)
    cv.sky([(0, "#6a8ae0"), (.55, "#f0c0d8"), (1, "#ffe4d0")], 0, 196)
    white, white2, shadow = "#fbf6f0", "#e4dcd4", "#c8bcc4"
    cx, base = 360, 190
    R(cv, cx - 70, base - 6, cx + 70, base, white2)
    R(cv, cx - 50, base - 62, cx + 50, base - 6, white); R(cv, cx + 30, base - 62, cx + 50, base - 6, white2)
    R(cv, cx - 16, base - 56, cx + 16, base - 6, shadow); E(cv, cx - 16, base - 70, cx + 16, base - 42, shadow)
    R(cv, cx - 16, base - 62, cx + 16, base - 56, white)
    E(cv, cx - 14, base - 64, cx + 14, base - 40, shadow); R(cv, cx - 12, base - 50, cx + 12, base - 8, "#8a7a8a")
    for side in (-1, 1):
        for k in (30, 42):
            x = cx + side * k
            R(cv, x - 4, base - 40, x + 4, base - 24, shadow); E(cv, x - 4, base - 44, x + 4, base - 36, shadow)
    R(cv, cx - 26, base - 74, cx + 26, base - 62, white)
    E(cv, cx - 28, base - 130, cx + 28, base - 66, white); E(cv, cx + 6, base - 128, cx + 28, base - 68, white2)
    R(cv, cx - 1, base - 142, cx, base - 128, "#d8b04a"); E(cv, cx - 3, base - 136, cx + 2, base - 132, "#d8b04a")
    for side in (-1, 1):
        x = cx + side * 38
        E(cv, x - 10, base - 92, x + 10, base - 70, white); R(cv, x - 10, base - 80, x + 10, base - 62, white)
        R(cv, x, base - 100, x, base - 92, "#d8b04a")
        mx = cx + side * 66
        R(cv, mx - 3, base - 104, mx + 3, base - 6, white); R(cv, mx + 1, base - 104, mx + 3, base - 6, white2)
        for y in (base - 80, base - 54, base - 30): R(cv, mx - 5, y, mx + 5, y + 2, white2)
        E(cv, mx - 4, base - 112, mx + 4, base - 102, white); R(cv, mx, base - 116, mx, base - 112, "#d8b04a")
    R(cv, 0, base, W, base + 6, "#c89a7a")
    for x in range(10, W, 24):
        if abs(x - cx) < 80: continue
        E(cv, x - 6, base - 40, x + 6, base - 2, "#2e5a3a"); R(cv, x - 1, base - 4, x, base, "#3a2a1a")
    R(cv, 0, base + 6, W, H, "#7a9ad8")
    reflect(cv, base + 6, H, "#7a9ad8", .45, 1)
    R(cv, 0, 236, W, H, "#c89a7a")
    return cv

# 9. The Colosseum in Rome, broken on one side, with cypress trees.
def colosseum():
    cv = Canvas(209)
    cv.sky([(0, "#5a9ae0"), (.65, "#f8d8b0"), (1, "#ffe8c8")])
    stone, stone2, hole = "#d8a878", "#b88858", "#6a4a3a"
    x0, x1, base = 230, 470, 226
    tiers = [(base - 34, base), (base - 68, base - 34), (base - 102, base - 68)]
    for i, (y0, y1) in enumerate(tiers):
        arches(cv, x0, x1, y0, y1, 16, stone, hole)
        R(cv, x0, y0, x1, y0 + 2, stone2)
    # top attic wall, broken towards the left
    for x in range(x0, x1 + 1):
        top = base - 124 if x > 330 else base - 102 - max(0, (x - x0) * .22) + (x % 5) * 1.5
        R(cv, x, top, x, base - 102, stone)
        if x > 330 and x % 18 < 6: R(cv, x, base - 116, x, base - 110, hole)
    for x in range(x0 + 6, x1, 16): R(cv, x, tiers[0][0], x + 1, base, stone2)
    tops = flat(cv, 226, "#7aa04a", "#94b860", 210, "#6a9040")
    for x in (30, 60, 150, 190):
        h = cv.rng.randint(40, 60)
        for y in range(h):
            w = round(4 * math.sin(min(1, y / h * 1.4) * math.pi / 2) if y < h * .7 else 4 * (h - y) / (h * .3))
            R(cv, x - w, tops[x] - y, x + w, tops[x] - y, "#2e5a32" if y % 4 else "#3a6a3a")
    for x in (90, 110, 200): person(cv, x, 238, cv.rng.choice(["#d94040", "#4a7ac0", "#ffd23f"]))
    return cv

# 10. The Leaning Tower of Pisa, a cathedral dome and a tourist "holding it up".
def pisa():
    cv = Canvas(210)
    cv.sky([(0, "#4aa0f0"), (.7, "#b8e0fc"), (1, "#e8f6ff")])
    for x, y, s in [(250, 40, 3), (60, 30, 2)]: cv.cloud(x, y, s)
    white, white2, band = "#f6f0e2", "#d8cfbc", "#b8ae98"
    base, h, r, lean = 220, 150, 16, .17
    for y in range(base - h, base + 1):
        off = (base - y) * lean
        k = (base - y) / h
        rr = r if k < .93 else r - 3
        for x in range(round(100 + off - rr), round(100 + off + rr) + 1):
            c = white if x < 100 + off + rr * .3 else white2
            cv.put(x, y, c)
        if (base - y) % 20 in (0, 1): R(cv, 100 + off - rr - 1, y, 100 + off + rr + 1, y, band)
    for i in range(7):
        y = base - 8 - i * 20
        off = (base - y) * lean
        for x in range(round(100 + off - r + 3), round(100 + off + r - 2), 5): R(cv, x, y - 10, x + 1, y - 4, band)
    # cathedral
    cx = 330
    R(cv, cx - 80, 150, cx + 80, 220, white); R(cv, cx + 40, 150, cx + 80, 220, white2)
    P(cv, [(cx - 84, 150), (cx, 120), (cx + 84, 150)], "#c8a878")
    E(cv, cx - 20, 98, cx + 20, 138, white); R(cv, cx - 20, 118, cx + 20, 150, white)
    for x in range(cx - 74, cx + 76, 10): R(cv, x, 160, x + 4, 180, band); E(cv, x, 156, x + 4, 164, band)
    flat(cv, 220, "#6ab84a", "#88d062", 211, "#5aa83c")
    person(cv, 140, 236, "#4a7ac0")
    return cv

# 11. The Great Wall of China winding over autumn hills.
def greatwall():
    cv = Canvas(211)
    cv.sky([(0, "#6aa8e8"), (.7, "#d8eaf8"), (1, "#f4f0e0")])
    cv.ridge(120, [(60, 26), (16, 6)], 212, "#8aa0c0", edge="#a0b4d0", shade=("#7a90b0", 40))
    far = cv.ridge(150, [(70, 24), (18, 5)], 213, "#7a9a6a", edge="#8cb07a", shade=("#6a8a5a", 30))
    near = cv.ridge(190, [(90, 22), (20, 5)], 214, "#c8783a", edge="#e09a4a", shade=("#a8602a", 30))
    wall, wall2 = "#a8a090", "#8a8272"
    def run(tops, off, thick, step):
        pts = []
        for x in range(0, W):
            y = tops[x] + off
            R(cv, x, y - thick, x, y, wall)
            cv.put(x, y - thick, wall2)
            if x % 4 < 2: cv.put(x, y - thick - 1, wall2)
        for x in range(step // 2, W, step):
            y = tops[x] + off
            R(cv, x - 5, y - thick - 12, x + 5, y, wall); R(cv, x + 2, y - thick - 12, x + 5, y, wall2)
            R(cv, x - 2, y - thick - 8, x, y - thick - 4, "#3a3228")
            for k in range(-5, 6, 3): R(cv, k + x, y - thick - 14, k + x + 1, y - thick - 12, wall)
    run(far, 4, 4, 110)
    run(near, 6, 6, 140)
    for _ in range(140):
        x = cv.rng.randrange(W); y = near[x] + cv.rng.randint(10, 60)
        cv.put(x, y, cv.rng.choice(["#e8402a", "#ffb02a", "#ffd23f"]))
    return cv

# 12. The Sydney Opera House and the Harbour Bridge on a sunny day.
def sydney():
    cv = Canvas(212)
    cv.sky([(0, "#2a8ae8"), (.7, "#a8d8fc"), (1, "#dff2ff")])
    cv.disc(60, 40, 12, "#fff4b0", glow="#fff8d0", glow_r=30)
    # Harbour Bridge arch, behind
    steel = "#5a6a7a"
    for i in range(0, 201):
        t = i / 200; x = 20 + t * 220; y = 196 - 70 * math.sin(t * math.pi)
        R(cv, x, y, x + 1, y + 2, steel)
        if i % 8 == 0: L(cv, [(x, y), (x, 186)], steel)
    R(cv, 0, 184, 260, 188, steel)
    for px in (14, 236): R(cv, px, 160, px + 14, 200, "#c8b898")
    R(cv, 0, 200, W, H, "#2a7ac8")
    reflect(cv, 200, H, "#2a6ab8", .5, 3)
    # Opera House shells
    ox, base = 360, 204
    R(cv, ox - 70, base - 10, ox + 90, base, "#d8b89a")
    shells = [(ox - 50, 30, 60), (ox - 20, 34, 76), (ox + 14, 30, 64), (ox + 44, 24, 46), (ox + 68, 18, 32)]
    for sx, w, h in shells:
        P(cv, [(sx - w // 2, base - 10), (sx + w // 3, base - 10 - h), (sx + w // 2, base - 10)], "#fbfaf6")
        P(cv, [(sx + w // 3, base - 10 - h), (sx + w // 2, base - 10), (sx + w // 6, base - 10)], "#e0e0e8")
        for k in range(3, h, 6): cv.put(round(sx + w // 3 - k * .2), base - 10 - h + k, "#d0d0d8")
    return cv

# 13. The Golden Gate Bridge with fog rolling in.
def goldengate():
    cv = Canvas(213)
    cv.sky([(0, "#4a90d8"), (.65, "#c8e0f4"), (1, "#eaf2fa")])
    cv.ridge(176, [(80, 14), (20, 4)], 215, "#7a8a6a", edge="#8c9c7a")
    red, red2 = "#d84a2a", "#a8341c"
    deck = 180
    R(cv, 0, deck, W, deck + 4, red2)
    for tx in (120, 330):
        R(cv, tx, 40, tx + 6, 214, red); R(cv, tx + 14, 40, tx + 20, 214, red)
        R(cv, tx + 4, 40, tx + 6, 214, red2); R(cv, tx + 18, 40, tx + 20, 214, red2)
        for y in (44, 80, 120, 160): R(cv, tx, y, tx + 20, y + 4, red)
    def cable(ax, ay, bx, by, sag):
        for i in range(0, 301):
            t = i / 300; x = ax + (bx - ax) * t
            y = ay + (by - ay) * t + sag * math.sin(t * math.pi)
            R(cv, x, y, x, y + 1, red)
            if i % 6 == 0: L(cv, [(x, y), (x, deck)], red2)
    cable(130, 42, 340, 42, deck - 52)        # main span sags almost to the deck
    cable(-80, deck - 4, 130, 42, 36)         # side spans run down to the shore
    cable(340, 42, 560, deck - 4, 36)
    R(cv, 0, 214, W, H, "#3a6a9a")
    reflect(cv, 214, H, "#3a6a9a", .55, 2)
    for y in range(140, 214):  # fog
        for x in range(W):
            t = .6 * (1 - abs(y - 196) / 56) * (.6 + .4 * math.sin(x / 30 + y / 9))
            if cv.dither(x, y, t): cv.blend(x, y, "#ffffff", .75)
    return cv

# 14. Christ the Redeemer above Rio, Sugarloaf and the bay at sunset.
def rio():
    cv = Canvas(214)
    cv.sky([(0, "#3a4a9a"), (.45, "#c86a9a"), (.75, "#ffa070"), (1, "#ffd090")], 0, 200)
    # Corcovado peak, left
    for y in range(90, 240):
        t = (y - 90) / 150; hw = 8 + 110 * t ** 1.6
        for x in range(round(100 - hw * .7), round(100 + hw) + 1): cv.put(x, y, "#2e4a3a" if x < 100 + hw * .3 else "#24402e")
    sx, top = 100, 52
    stone = "#e8e4dc"
    R(cv, sx - 3, top, sx + 3, top + 38, stone); R(cv, sx + 1, top, sx + 3, top + 38, "#c8c4bc")
    R(cv, sx - 24, top + 10, sx + 24, top + 14, stone); R(cv, sx - 24, top + 13, sx + 24, top + 14, "#c8c4bc")
    E(cv, sx - 3, top - 7, sx + 3, top, stone)
    P(cv, [(sx - 4, top + 14), (sx + 4, top + 14), (sx + 6, top + 38), (sx - 6, top + 38)], stone)
    # Sugarloaf, right
    for y in range(120, 210):
        k = (y - 120) / 90; hw = 22 * math.sqrt(k) + 30 * k ** 2
        for x in range(round(380 - hw), round(380 + hw) + 1): cv.put(x, y, "#3a4a42")
    R(cv, 0, 200, W, H, "#4a5a9a")
    reflect(cv, 200, H, "#5a5a9a", .55, 2)
    skyline(cv, 214, 200, 330, "#2a3040", 216, lit="#ffd780", tall=(6, 18), width=(5, 10))
    R(cv, 200, 214, 330, 218, "#e8d8a8")
    return cv

# 15. Machu Picchu: stone terraces under the sharp peak, and a llama.
def machu():
    cv = Canvas(215)
    cv.sky([(0, "#6aa8e0"), (.7, "#d8ecf8"), (1, "#f0f8f0")])
    cv.ridge(110, [(70, 30), (20, 8)], 217, "#8aa0b8", edge="#a0b4c8")
    # Huayna Picchu
    for y in range(40, 220):
        t = (y - 40) / 180; hw = 6 + 70 * t ** 1.4
        for x in range(round(340 - hw * .8), round(340 + hw) + 1): cv.put(x, y, "#3e7a3e" if x < 340 + hw * .2 else "#306630")
    cv.haze(150, 190, "#ffffff", .6)
    stone, stone2 = "#a8a090", "#888070"
    # terraces and ruins
    for i in range(7):
        y = 170 + i * 10; x0 = 20 + i * 6; x1 = 300 - i * 4
        R(cv, x0, y, x1, y + 10, "#5aa04a"); R(cv, x0, y + 7, x1, y + 10, stone2)
    for bx in range(40, 260, 26):
        g = 172 - (bx % 3) * 10
        R(cv, bx, g - 14, bx + 18, g, stone); R(cv, bx + 12, g - 14, bx + 18, g, stone2)
        R(cv, bx + 6, g - 9, bx + 9, g - 4, "#3a3228")
        if bx % 52 == 14: P(cv, [(bx - 2, g - 14), (bx + 9, g - 24), (bx + 20, g - 14)], "#a8884a")
    # llama
    lx, g = 372, 240
    R(cv, lx, g - 16, lx + 16, g - 8, "#f4ece0"); R(cv, lx + 13, g - 30, lx + 17, g - 16, "#f4ece0")
    R(cv, lx + 13, g - 32, lx + 21, g - 27, "#f4ece0"); R(cv, lx + 14, g - 35, lx + 15, g - 32, "#f4ece0"); R(cv, lx + 17, g - 35, lx + 18, g - 32, "#f4ece0")
    cv.put(lx + 18, g - 30, "#1a1a1a"); R(cv, lx + 13, g - 22, lx + 17, g - 20, "#d84a6a")
    for k in (1, 4, 11, 14): R(cv, lx + k, g - 8, lx + k + 1, g, "#e4dccf")
    R(cv, 0, 240, W, H, "#5aa04a")
    return cv

# 16. Stonehenge at sunrise, with sheep.
def stonehenge():
    cv = Canvas(216)
    cv.sky([(0, "#5a6ab0"), (.55, "#e8a8a0"), (1, "#ffd8a0")], 0, 200)
    cv.disc(240, 176, 18, "#fff0b8", glow="#ffe0a0", glow_r=60)
    tops = flat(cv, 196, "#6a9a4a", "#82b25c", 217, "#5a8a3c")
    s1, s2 = "#9a9a94", "#7a7a74"
    for k, (x, h) in enumerate([(300, 40), (330, 44), (360, 42), (392, 38), (420, 40), (452, 36)]):
        g = 206
        R(cv, x, g - h, x + 10, g, s1); R(cv, x + 7, g - h, x + 10, g, s2)
        if k % 2 == 0: R(cv, x - 2, g - h - 6, x + 40, g - h, s1); R(cv, x - 2, g - h - 1, x + 40, g - h, s2)
    for x, h in [(270, 28), (480 - 6, 26)]: R(cv, x, 206 - h, x + 9, 206, s2)
    for x in (60, 100, 150, 190):
        g = 230 + cv.rng.randint(-4, 4)
        E(cv, x, g - 9, x + 14, g - 2, "#f8f6f0"); R(cv, x + 12, g - 9, x + 17, g - 5, "#3a3a3a")
        for k in (2, 10): R(cv, x + k, g - 2, x + k, g, "#3a3a3a")
    return cv

# 17. Easter Island: a row of moai on their platform, by the ocean at sunset.
def moai():
    cv = Canvas(217)
    cv.sky([(0, "#4a3a8a"), (.5, "#e07a8a"), (1, "#ffc080")], 0, 190)
    cv.disc(120, 170, 16, "#ffe8a0", glow="#ffd090", glow_r=50)
    R(cv, 0, 186, W, 226, "#5a5aa0"); reflect(cv, 186, 226, "#6a5aa0", .55, 2)
    flat(cv, 222, "#5a8a3a", "#74a04a", 218, "#4a7a30")
    R(cv, 230, 206, 470, 222, "#6a6058")
    for k, x in enumerate(range(240, 460, 36)):
        h = 52 + (k % 3) * 6; g = 206
        body, dark = "#6e665e", "#56504a"
        R(cv, x, g - h, x + 22, g, body); R(cv, x + 16, g - h, x + 22, g, dark)
        R(cv, x - 2, g - h - 2, x + 24, g - h + 6, body)
        R(cv, x + 2, g - h + 8, x + 8, g - h + 12, dark); R(cv, x + 13, g - h + 8, x + 19, g - h + 12, dark)
        R(cv, x + 9, g - h + 10, x + 13, g - h + 24, "#7a7268"); R(cv, x + 6, g - h + 28, x + 16, g - h + 30, dark)
        if k % 2 == 1: R(cv, x + 2, g - h - 9, x + 20, g - h - 2, "#a85a3a")
    return cv

# 18. The Parthenon on the Acropolis, with olive trees.
def parthenon():
    cv = Canvas(218)
    cv.sky([(0, "#2a8ae8"), (.7, "#a8d4f8"), (1, "#e0f0fc")])
    for x, y, s in [(60, 40, 2), (200, 24, 3)]: cv.cloud(x, y, s)
    for y in range(170, H):
        t = (y - 170) / 100; hw = 140 + 140 * t
        for x in range(round(340 - hw), round(340 + hw) + 1): cv.put(x, y, "#b8a080" if (x + y) % 7 else "#a89070")
    marble, marble2 = "#f2ead8", "#d0c6b0"
    x0, x1, base = 250, 450, 170
    R(cv, x0 - 6, base - 6, x1 + 6, base, marble2); R(cv, x0 - 3, base - 10, x1 + 3, base - 6, marble)
    for x in range(x0, x1 - 6, 18):
        R(cv, x, base - 62, x + 9, base - 10, marble); R(cv, x + 6, base - 62, x + 9, base - 10, marble2)
        for k in range(x + 2, x + 8, 3): R(cv, k, base - 60, k, base - 12, marble2)
    R(cv, x0 - 4, base - 74, x1 + 2, base - 62, marble); R(cv, x0 - 4, base - 66, x1 + 2, base - 64, marble2)
    for x in range(x0, x1, 8): R(cv, x, base - 73, x + 3, base - 68, marble2)
    P(cv, [(x0 - 6, base - 74), (x1 / 2 + x0 / 2 - 2, base - 96), (x1 + 4, base - 74)], marble)
    P(cv, [(x0 + 10, base - 76), (x1 / 2 + x0 / 2 - 2, base - 92), (x1 - 12, base - 76)], marble2)
    for x in (40, 90, 140, 200):
        g = 232 + cv.rng.randint(-3, 3)
        R(cv, x - 1, g - 10, x + 1, g, "#5a4a3a")
        E(cv, x - 14, g - 28, x + 14, g - 8, "#7a9a6a"); E(cv, x - 10, g - 30, x + 4, g - 16, "#9ab88a")
    flat(cv, 236, "#a8b06a", "#c0c47e", 219)
    return cv

# 19. The Empire State Building and New York at night.
def empire():
    cv = Canvas(219)
    cv.sky([(0, "#0a0f2a"), (.6, "#1a2a5a"), (1, "#3a3a6a")])
    cv.stars(120, 120)
    cv.disc(420, 40, 10, "#f0f0ff", glow="#9aa8ff", glow_r=24)
    skyline(cv, 236, 0, W, "#1e2440", 220, lit="#ffd880", tall=(30, 90), width=(14, 26))
    ex, base = 110, 236
    body, body2, lit = "#3a3e5a", "#2a2e48", "#ffe08a"
    for y0, y1, hw in [(140, base, 26), (100, 140, 18), (70, 100, 12), (48, 70, 7)]:
        R(cv, ex - hw, y0, ex + hw, y1, body); R(cv, ex + hw // 3, y0, ex + hw, y1, body2)
        for x in range(ex - hw + 3, ex + hw - 2, 4):
            for y in range(y0 + 3, y1 - 2, 5):
                if cv.rng.random() < .55: cv.put(x, y, lit)
    for y in range(48, 70):  # lit crown
        for x in range(ex - 7, ex + 8):
            if (x + y) % 3 == 0: cv.put(x, y, "#ffd0f0" if y < 58 else "#a8c8ff")
    R(cv, ex - 1, 14, ex + 1, 48, body); R(cv, ex, 8, ex, 14, "#d0d0e0"); cv.put(ex, 7, "#ff4a4a")
    # Chrysler-ish crown nearby
    cx = 370
    R(cv, cx - 12, 120, cx + 12, base, body)
    for i in range(6):
        y = 120 - i * 7; w = 12 - i * 2
        P(cv, [(cx - w, y), (cx, y - 10), (cx + w, y)], "#c8ccd8")
        for x in range(cx - w + 2, cx + w - 1, 3): cv.put(x, y - 2, lit)
    R(cv, cx, 70, cx, 82, "#c8ccd8")
    return cv

# 20. Angkor Wat at sunrise, mirrored in the pond, with palms.
def angkor():
    cv = Canvas(220)
    cv.sky([(0, "#6a6ab8"), (.5, "#f0a080"), (1, "#ffd890")], 0, 190)
    cv.disc(300, 120, 16, "#fff0b0", glow="#ffe0a0", glow_r=50)
    stone, dark = "#4a3a4a", "#3a2c3a"
    base = 186
    R(cv, 0, base - 18, W, base, dark)
    def lotus(cx, top, hw):
        for y in range(top, base - 16):
            t = (y - top) / (base - 16 - top)
            w = hw * (math.sin(min(1, t * 1.25) * math.pi / 2) * .9 + .1)
            w *= .82 + .18 * ((y // 5) % 2)
            R(cv, cx - w, y, cx + w, y, stone)
        R(cv, cx, top - 6, cx, top, stone)
    lotus(120, 70, 20); lotus(80, 100, 16); lotus(160, 100, 16); lotus(40, 124, 12); lotus(200, 124, 12)
    R(cv, 20, 150, 230, base - 16, stone)
    for x in range(24, 228, 8): R(cv, x, 156, x + 3, 166, dark)
    R(cv, 0, base, W, H, "#c08878")
    reflect(cv, base, H, "#b08080", .5, 2)
    for x in (290, 340, 400, 450):
        cv.palm(x, base + 2, cv.rng.randint(36, 50), trunk="#3a2c2a", leaf="#2a3a2a", leaf2="#20302a")
    return cv

scenes = dict(eiffel=eiffel, towerbridge=towerbridge, kremlin=kremlin, fuji=fuji, bigben=bigben, liberty=liberty,
              giza=giza, taj=taj, colosseum=colosseum, pisa=pisa, greatwall=greatwall, sydney=sydney,
              goldengate=goldengate, rio=rio, machu=machu, stonehenge=stonehenge, moai=moai, parthenon=parthenon,
              empire=empire, angkor=angkor)
# On a wide screen only the outer fifth on each side shows past the page, so each picture is slid sideways
# (wrapping round) to put its landmark there.
SHIFT = dict(eiffel=-53, towerbridge=215, kremlin=-20, fuji=60, bigben=-45, liberty=-50, giza=40, taj=40, pisa=-50,
             sydney=30, goldengate=90, rio=-50, machu=60, parthenon=20, empire=-60, angkor=-25)
only = [a for a in sys.argv[1:] if a in scenes]
for name, fn in scenes.items():
    if not only or name in only: ImageChops.offset(fn().img, SHIFT.get(name, 0), 0).save(f"{OUT}/{name}.png")
if "--sheet" in sys.argv:
    sheet = Image.new("RGB", (W * 5, H * 4))
    for i, name in enumerate(scenes):
        sheet.paste(Image.open(f"{OUT}/{name}.png"), ((i % 5) * W, (i // 5) * H))
    sheet.save(f"{OUT}/sheet.png")
