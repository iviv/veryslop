# Paints block world's ten wallpapers as small pixel-art PNGs (480x270), shown scaled up by daniel-walls.js.
# Run from the repo: python3 themes/wallpapers/make-walls.py themes/wallpapers   (add --sheet for a preview sheet)
import math, random, sys, os
from PIL import Image

W, H = 480, 270
OUT = next((a for a in sys.argv[1:] if not a.startswith("--")), os.path.dirname(os.path.abspath(__file__)))
os.makedirs(OUT, exist_ok=True)
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]

def hexc(h):
    h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def mix(a, b, t):
    a, b = (hexc(a) if isinstance(a, str) else a), (hexc(b) if isinstance(b, str) else b)
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
def C(c): return hexc(c) if isinstance(c, str) else c

class Canvas:
    def __init__(self, seed):
        self.img = Image.new("RGB", (W, H)); self.p = self.img.load(); self.rng = random.Random(seed)
    def put(self, x, y, c):
        if 0 <= x < W and 0 <= y < H: self.p[x, y] = C(c)
    def get(self, x, y): return self.p[x, y]
    def rect(self, x, y, w, h, c):
        for yy in range(y, y + h):
            for xx in range(x, x + w): self.put(xx, yy, c)
    def blend(self, x, y, c, t):
        if 0 <= x < W and 0 <= y < H: self.p[x, y] = mix(self.p[x, y], C(c), t)
    def dither(self, x, y, t):
        return t * 16 > BAYER[y % 4][x % 4] + .5
    def sky(self, stops, y0=0, y1=H):
        stops = [(p, C(c)) for p, c in stops]
        for y in range(y0, y1):
            f = (y - y0) / max(1, y1 - y0 - 1)
            for i in range(len(stops) - 1):
                if stops[i][0] <= f <= stops[i + 1][0]: break
            (p0, c0), (p1, c1) = stops[i], stops[i + 1]
            t = (f - p0) / max(1e-6, p1 - p0)
            # Banded with ordered dithering between bands: 6 bands per stop.
            band = t * 6; lo = math.floor(band); fr = band - lo
            for x in range(W):
                k = lo + (1 if self.dither(x, y, fr) else 0)
                self.p[x, y] = mix(c0, c1, min(1, k / 6))
    def disc(self, cx, cy, r, c, ring=None, glow=None, glow_r=0):
        if glow:
            for y in range(int(cy - glow_r), int(cy + glow_r) + 1):
                for x in range(int(cx - glow_r), int(cx + glow_r) + 1):
                    d = math.hypot(x - cx, y - cy)
                    if r < d < glow_r and self.dither(x, y, (1 - (d - r) / (glow_r - r)) * .55): self.blend(x, y, glow, .35)
        for y in range(int(cy - r - 2), int(cy + r + 3)):
            for x in range(int(cx - r - 2), int(cx + r + 3)):
                d = math.hypot(x + .5 - cx, y + .5 - cy)
                if d <= r: self.put(x, y, c)
                elif ring and d <= r + 2: self.put(x, y, ring)
    def noise(self, octaves, seed):
        rng = random.Random(seed); layers = []
        for period, amp in octaves:
            pts = [rng.uniform(-1, 1) for _ in range(W // period + 3)]
            layers.append((period, amp, pts))
        def f(x):
            v = 0
            for period, amp, pts in layers:
                i, t = divmod(x / period, 1); i = int(i); t = t * t * (3 - 2 * t)
                v += (pts[i] * (1 - t) + pts[i + 1] * t) * amp
            return v
        return f
    def ridge(self, base, octaves, seed, fill, edge=None, shade=None, step=1, snow=None, snow_c="#f4f8ff"):
        f = self.noise(octaves, seed); tops = []
        for x in range(W):
            xx = x - x % step
            tops.append(int(round(base + f(xx))))
        for x in range(W):
            t = tops[x]
            for y in range(max(0, t), H):
                c = fill
                if shade and y - t > 0:
                    k = min(1, (y - t) / shade[1])
                    if self.dither(x, y, k): c = shade[0]
                self.p[x, y] = C(c)
            if edge and 0 <= t < H: self.p[x, t] = C(edge)
            if snow is not None and t < snow:
                depth = snow - t + self.rng.randint(-1, 2)
                for y in range(t, t + max(1, depth // 2 + 2)): self.put(x, y, snow_c)
        return tops
    def haze(self, y0, y1, c, strength):
        for y in range(y0, y1):
            t = strength * (1 - abs((y - (y0 + y1) / 2) / ((y1 - y0) / 2)))
            for x in range(W):
                if self.dither(x, y, t): self.blend(x, y, c, .5)
    # --- props ---
    def oak(self, x, g, s=1, leaf="#3f8f2c", leaf2="#5bb53b", dark="#2c6a20", trunk="#6b4a2b"):
        h = (6 + self.rng.randint(0, 3)) * s
        self.rect(x, g - h, 2 * s, h, trunk)
        r = (5 + self.rng.randint(0, 2)) * s
        cy = g - h - r + 2 * s
        for y in range(cy - r, cy + r + 1):
            for xx in range(x + 1 - r - s, x + 1 + r + s):
                if abs(xx - x - 1) / (r + s) + abs(y - cy) / r * .6 < 1.05 and abs(y - cy) <= r - (1 if abs(xx - x - 1) > r else 0):
                    c = leaf
                    if y < cy - r // 3 and xx < x + 1: c = leaf2
                    if y > cy + r // 3: c = dark
                    if self.rng.random() < .08: c = dark
                    self.put(xx, y, c)
    def spruce(self, x, g, h, c="#24563a", c2="#1a3f2b", trunk="#4a3320", snow=None):
        self.rect(x, g - 3, 2, 3, trunk)
        for i in range(h):
            y = g - 3 - i
            w = int((h - i) * .42) + (1 if i % 3 == 0 else 0)
            for xx in range(x + 1 - w, x + 1 + w):
                col = c2 if xx > x else c
                if snow and i % 3 == 0 and xx < x + 1: col = snow
                self.put(xx, y, col)
        self.put(x, g - 3 - h, snow or c)
    def cactus(self, x, g, h, c="#3f8f3a", c2="#2e6e2a"):
        self.rect(x, g - h, 3, h, c); self.rect(x + 2, g - h, 1, h, c2)
        a = h // 2
        self.rect(x - 3, g - a, 3, 1, c); self.rect(x - 3, g - a - 4, 1, 4, c)
        self.rect(x + 3, g - a - 3, 3, 1, c); self.rect(x + 5, g - a - 7, 1, 4, c2)
    def palm(self, x, g, h, trunk="#8a6236", leaf="#3c9a3a", leaf2="#2a7029"):
        for i in range(h):
            xx = x + int(math.sin(i / h * 1.6) * 4)
            self.rect(xx, g - i, 2, 1, trunk if i % 3 else "#6b4a2b")
        tx, ty = x + int(math.sin(1.6) * 4), g - h
        for dx, dy, n in [(-1, 0, 11), (1, 0, 11), (-1, -1, 7), (1, -1, 7), (-1, .6, 8), (1, .6, 8)]:
            for i in range(n):
                self.put(tx + dx * i, int(ty + dy * i * .5 + (i * i) * .06), leaf if i % 2 else leaf2)
                self.put(tx + dx * i, int(ty + dy * i * .5 + (i * i) * .06) + 1, leaf2)
        self.rect(tx - 1, ty, 3, 2, "#6b4a2b")
    def blossom(self, x, g, s=1):
        self.oak(x, g, s, leaf="#f4a6c8", leaf2="#ffd2e6", dark="#d97aa6", trunk="#5b3a2e")
    def house(self, x, g, w=14, h=9, wall="#c99a5b", roof="#8a4a2b", lit=False):
        self.rect(x, g - h, w, h, wall)
        for i in range(w // 2 + 2):
            self.rect(x - 1 + i, g - h - i // 1 - 1 if False else g - h - 1 - i // 2, w + 2 - 2 * i, 1, roof) if w + 2 - 2 * i > 0 else None
        self.rect(x + w // 2 - 1, g - 4, 3, 4, "#5a3a20")
        self.rect(x + 2, g - h + 2, 3, 3, "#ffd25a" if lit else "#6fa8d8")
    def cloud(self, x, y, s, c="#ffffff", c2="#dfeefa"):
        shape = ["..####....", ".########.", "##########", ".########."]
        for r, row in enumerate(shape):
            for k, ch in enumerate(row):
                if ch == "#": self.rect(x + k * s, y + r * s, s, s, c2 if r == len(shape) - 1 else c)
    def flowers(self, y0, y1, n, cols):
        for _ in range(n):
            x, y = self.rng.randrange(W), self.rng.randrange(y0, y1)
            c = self.rng.choice(cols); self.put(x, y, c); self.put(x, y + 1, "#2f7a24")
    def stars(self, y1, n, c="#ffffff"):
        for _ in range(n):
            x, y = self.rng.randrange(W), self.rng.randrange(0, y1)
            self.put(x, y, mix(self.get(x, y), C(c), self.rng.choice([.5, .8, 1])))
            if self.rng.random() < .08:
                for dx, dy in [(-1, 0), (1, 0), (0, -1), (0, 1)]: self.blend(x + dx, y + dy, c, .45)
    def birds(self, x, y, n, c="#3a3040"):
        for i in range(n):
            bx, by = x + self.rng.randint(-30, 30), y + self.rng.randint(-12, 12)
            for dx, dy in [(-2, -1), (-1, 0), (0, 0), (1, 0), (2, -1)]: self.put(bx + dx, by + dy, c)
    def water(self, y0, y1, top, bottom, glint="#ffffff", reflect=None):
        for y in range(y0, y1):
            t = (y - y0) / max(1, y1 - y0)
            for x in range(W):
                self.p[x, y] = mix(top, bottom, t) if not self.dither(x, y, (t * 6) % 1) else mix(top, bottom, min(1, t + 1 / 6))
        for _ in range((y1 - y0) * 6):
            x, y = self.rng.randrange(W), self.rng.randrange(y0, y1)
            L = self.rng.randint(2, 7)
            for k in range(L): self.blend(x + k, y, glint, .45)
        if reflect:
            cx, c = reflect
            for y in range(y0, y1):
                spread = 4 + (y - y0) // 2
                for _ in range(2):
                    x = cx + self.rng.randint(-spread, spread)
                    for k in range(self.rng.randint(2, 6)): self.blend(x + k, y, c, .8)

def save(cv, name):
    cv.img.save(f"{OUT}/{name}.png")

# 1. Day: meadow, distant mountains, oaks, a little house.
def day():
    cv = Canvas(1)
    cv.sky([(0, "#4fb0f5"), (.55, "#a9dcff"), (1, "#e4f6ff")])
    cv.disc(390, 46, 13, "#fff3a6", ring="#ffe066", glow="#fff6c8", glow_r=34)
    for x, y, s in [(40, 30, 4), (200, 52, 3), (300, 22, 3), (440, 70, 2)]: cv.cloud(x, y, s)
    cv.ridge(150, [(60, 22), (20, 6)], 11, "#8fb8d8", edge="#a9cbe5", shade=("#7ea9cc", 40), snow=136)
    cv.ridge(176, [(50, 12), (14, 3)], 12, "#79b85a", edge="#8fcc6b", shade=("#69a74c", 30))
    tops = cv.ridge(200, [(70, 10), (18, 3)], 13, "#5aa53a", edge="#74c04e", shade=("#4a9130", 24))
    for x in range(12, W, 38): cv.oak(x + cv.rng.randint(-8, 8), tops[min(W - 1, x)] + 2)
    cv.house(250, tops[257] + 1)
    t2 = cv.ridge(228, [(90, 6), (12, 2)], 14, "#4c9a2e", edge="#66b744", shade=("#3f8726", 20))
    cv.flowers(232, 262, 260, ["#ffd23f", "#ff6b6b", "#ffffff", "#c58bff"])
    return cv

# 2. Winter: snowy peaks, spruces, falling snow, an igloo.
def winter():
    cv = Canvas(2)
    cv.sky([(0, "#8db4dc"), (.6, "#cfe2f3"), (1, "#eef5fc")])
    cv.disc(80, 52, 10, "#ffffff", ring="#f0f4ff", glow="#ffffff", glow_r=26)
    cv.ridge(140, [(55, 34), (16, 8), (5, 2)], 21, "#7d95b6", edge="#dfe9f6", shade=("#6b84a6", 50), snow=150, snow_c="#f2f7ff")
    cv.ridge(168, [(45, 22), (12, 5)], 22, "#9fb6d2", edge="#f2f7ff", shade=("#8aa3c2", 40), snow=176, snow_c="#ffffff")
    tops = cv.ridge(205, [(80, 8), (20, 3)], 23, "#e6eef8", edge="#ffffff", shade=("#d3dfee", 30))
    for x in range(4, W, 11):
        g = tops[min(W - 1, x)] + 3
        cv.spruce(x + cv.rng.randint(-3, 3), g, cv.rng.randint(14, 26), c="#2a5a44", c2="#1d4332", snow="#f4f9ff")
    t2 = cv.ridge(236, [(90, 5)], 24, "#f4f8fd", edge="#ffffff", shade=("#dbe6f2", 24))
    # igloo
    cx, g = 330, t2[330] + 2
    cv.disc(cx, g, 12, "#ffffff")
    cv.rect(cx - 14, g, 28, 8, "#f4f8fd")
    for y in range(g - 11, g, 4): cv.rect(cx - 11, y, 22, 1, "#cfdcec")
    cv.rect(cx - 3, g - 6, 6, 6, "#4a5a70")
    for _ in range(700):
        x, y = cv.rng.randrange(W), cv.rng.randrange(H)
        cv.blend(x, y, "#ffffff", .85)
    return cv

# 3. Morning: dawn glow, mist over a lake, soft purple hills.
def morning():
    cv = Canvas(3)
    cv.sky([(0, "#6f96d8"), (.4, "#c9b6e4"), (.72, "#ffc9a3"), (1, "#ffe8bd")], 0, 190)
    cv.disc(150, 168, 18, "#fff1c2", ring="#ffd98a", glow="#fff0c8", glow_r=60)
    for x, y, s in [(260, 40, 3), (20, 70, 2), (380, 60, 2)]: cv.cloud(x, y, s, c="#ffe3d0", c2="#f4c3b8")
    cv.ridge(150, [(70, 20), (18, 5)], 31, "#a993c8", edge="#bda9d8", shade=("#9a84bb", 30))
    cv.haze(150, 175, "#fff0dc", .8)
    tops = cv.ridge(172, [(60, 12), (15, 3)], 32, "#7f7fb4", edge="#9393c4", shade=("#6f6fa4", 20))
    cv.haze(165, 190, "#ffe6d2", .7)
    cv.water(190, H, "#f7cfa8", "#8f8fc0", glint="#fff4dc", reflect=(150, "#fff1c2"))
    g = cv.ridge(222, [(40, 14), (10, 3)], 33, "#3f5a46", edge="#55745a", shade=("#334c3a", 20))
    for x in range(330, W, 9): cv.spruce(x, g[x] + 3, cv.rng.randint(12, 22), c="#2f4a3a", c2="#243a2e")
    for x in range(0, 70, 9): cv.spruce(x, g[x] + 3, cv.rng.randint(10, 18), c="#2f4a3a", c2="#243a2e")
    cv.birds(240, 80, 5, "#5a4a6a")
    return cv

# 4. Cave: stone walls, ores, a lava pool, torches.
def cave():
    cv = Canvas(4)
    cv.sky([(0, "#1d1b26"), (.5, "#2a2735"), (1, "#1a1820")])
    # back wall texture
    for _ in range(4000):
        x, y = cv.rng.randrange(W), cv.rng.randrange(H)
        cv.rect(x - x % 3, y - y % 3, 3, 3, cv.rng.choice(["#2f2c3a", "#24212d", "#35323f"]))
    # ceiling with stalactites
    f = cv.noise([(40, 14), (8, 5)], 41)
    for x in range(W):
        t = int(30 + f(x))
        if x % 17 in (3, 4, 5): t += 14 + (x * 7) % 9 - abs((x % 17) - 4) * 6
        for y in range(0, max(0, t)): cv.put(x, y, "#4a4656" if y < t - 2 else "#5e5a6c")
    # ores in walls
    for _ in range(26):
        x, y = cv.rng.randrange(W), cv.rng.randrange(40, 200)
        c = cv.rng.choice(["#5ff0e6", "#ffd23f", "#ff3a3a", "#3ee07a", "#ffffff"])
        for dx, dy in [(0, 0), (2, 1), (1, 3), (-2, 2)]: cv.rect(x + dx, y + dy, 2, 2, c)
    # floor
    tops = cv.ridge(214, [(50, 10), (10, 3)], 42, "#4a4656", edge="#6a6678", shade=("#3a3746", 20))
    # lava pool with glow
    for y in range(230, 246):
        for x in range(180, 300):
            if (x - 240) ** 2 / 3600 + (y - 238) ** 2 / 64 < 1:
                cv.put(x, y, "#ff7a1a" if (x // 3 + y) % 5 else "#ffd23f")
    for y in range(170, H):
        for x in range(120, 360):
            d = math.hypot((x - 240) / 2, y - 238)
            if 8 < d < 70 and cv.dither(x, y, (1 - d / 70) * .6): cv.blend(x, y, "#ff8a2a", .3)
    # torches with glow
    for tx in (60, 140, 360, 430):
        ty = tops[tx] - 30
        for y in range(ty - 30, ty + 30):
            for x in range(tx - 30, tx + 30):
                d = math.hypot(x - tx, y - ty)
                if d < 30 and cv.dither(x, y, (1 - d / 30) * .5): cv.blend(x, y, "#ffcf6a", .3)
        cv.rect(tx, ty, 2, 8, "#8a6236"); cv.rect(tx, ty - 2, 2, 2, "#ffd23f"); cv.put(tx, ty - 3, "#ffffff")
    # mushrooms and glow-lichen
    for x in range(20, W, 47):
        g = tops[x]; cv.rect(x, g - 3, 1, 3, "#e8e0d0"); cv.rect(x - 2, g - 5, 5, 2, "#d94040"); cv.put(x, g - 5, "#ffffff")
    return cv

# 5. Forest: layered trees, light shafts, mist.
def forest():
    cv = Canvas(5)
    cv.sky([(0, "#9ed4b0"), (.6, "#d4ecc4"), (1, "#eef6d8")])
    layers = [(110, "#a7c9a0", "#b8d6ad"), (130, "#7fae7a", "#90bd88"), (150, "#5a8f58", "#6aa064"), (172, "#3e7442", "#4c844e")]
    for i, (base, c, c2) in enumerate(layers):
        cv.ridge(base + 30, [(60, 6)], 50 + i, c, edge=c2)
        for x in range(cv.rng.randint(0, 8), W, 9 - i):
            h = cv.rng.randint(40, 70) - i * 4
            cv.spruce(x, base + 34, h, c=c, c2=mix(c, "#000000", .12))
        cv.haze(base + 10, base + 40, "#eaf6dc", .5)
    # light shafts
    for sx in (120, 260, 390):
        for y in range(0, 230):
            for k in range(14):
                x = sx + k + y // 3
                if cv.dither(x, y, .28): cv.blend(x, y, "#fff8d0", .35)
    tops = cv.ridge(220, [(70, 6), (14, 2)], 59, "#2f5e30", edge="#4a8a3e", shade=("#264d27", 20))
    for x in range(0, W, 26): cv.oak(x + cv.rng.randint(-6, 6), tops[min(W - 1, x)] + 2, leaf="#2e6e2c", leaf2="#3f8a36", dark="#21521f", trunk="#4a3320")
    cv.flowers(236, 262, 140, ["#ffffff", "#ffd23f", "#ff8ac0"])
    for x in range(10, W, 41):
        g = tops[x] + 18; cv.rect(x, g - 3, 1, 3, "#e8e0d0"); cv.rect(x - 2, g - 5, 5, 2, "#c03a3a"); cv.put(x - 1, g - 5, "#ffffff")
    return cv

# 6. Beach: sea, island with palm, sandcastle.
def beach():
    cv = Canvas(6)
    cv.sky([(0, "#3fa6f0"), (.6, "#9ad8ff"), (1, "#d8f2ff")], 0, 160)
    cv.disc(100, 50, 14, "#fff3a6", ring="#ffe066", glow="#fff6c8", glow_r=36)
    for x, y, s in [(200, 30, 3), (360, 50, 4), (20, 90, 2)]: cv.cloud(x, y, s)
    cv.water(160, 220, "#4cc4e6", "#1f8fc2", glint="#ffffff", reflect=(100, "#fff6c8"))
    # island
    for y in range(150, 162):
        for x in range(360, 440):
            if (x - 400) ** 2 / 1600 + (y - 161) ** 2 / 100 < 1: cv.put(x, y, "#f0d58c")
    cv.palm(392, 158, 26)
    # shore
    f = cv.noise([(60, 5), (12, 2)], 61)
    for x in range(W):
        t = int(222 + f(x))
        for y in range(t - 3, t): cv.put(x, y, "#ffffff" if (x // 4 + y) % 3 else "#d8f4ff")
        for y in range(t, H): cv.put(x, y, "#f3dc98" if not cv.dither(x, y, .15) else "#e5c97e")
    cv.palm(40, 240, 40); cv.palm(70, 244, 30)
    # sandcastle
    x, g = 300, 246
    cv.rect(x, g - 10, 24, 10, "#e0be6e"); cv.rect(x + 4, g - 18, 6, 8, "#e0be6e"); cv.rect(x + 14, g - 18, 6, 8, "#e0be6e")
    for k in range(0, 24, 3): cv.rect(x + k, g - 12, 2, 2, "#e0be6e")
    cv.rect(x + 10, g - 6, 4, 6, "#a07a3a"); cv.rect(x + 7, g - 26, 1, 8, "#5a3a20"); cv.rect(x + 8, g - 26, 5, 3, "#ff4a4a")
    # umbrella
    cv.rect(200, 218, 1, 28, "#ffffff")
    for i in range(16): cv.rect(200 - 16 + i, 218 - i // 3, 32 - 2 * i, 1, "#ff5a5a" if (i // 2) % 2 else "#ffffff") if 32 - 2 * i > 0 else None
    cv.birds(260, 70, 4, "#ffffff")
    return cv

# 7. Desert: dunes, pyramid, cacti, big sun.
def desert():
    cv = Canvas(7)
    cv.sky([(0, "#58a6e8"), (.6, "#f5d6a0"), (1, "#ffeccb")])
    cv.disc(380, 60, 22, "#fff2b8", ring="#ffd97a", glow="#fff4d0", glow_r=50)
    cv.ridge(160, [(90, 10), (30, 4)], 71, "#e2b878", edge="#f0cf95", shade=("#d6a866", 30))
    # pyramid
    px, pb = 140, 168
    for i in range(54):
        y = pb - i
        for x in range(px - 54 + i, px + 54 - i):
            cv.put(x, y, "#d9b06a" if x < px else "#b98d4c")
            if (y % 4 == 0): cv.put(x, y, "#c79b58" if x < px else "#a67c40")
    tops = cv.ridge(196, [(80, 12), (20, 3)], 72, "#efc27e", edge="#ffdca0", shade=("#e0ae68", 26))
    for x in (60, 230, 300, 440): cv.cactus(x, tops[x] + 2, cv.rng.randint(14, 22))
    t2 = cv.ridge(232, [(100, 8), (20, 2)], 73, "#f5cd8c", edge="#ffe2ae", shade=("#e8ba74", 26))
    for x in (180, 400): cv.cactus(x, t2[x] + 2, cv.rng.randint(20, 28))
    # bones / dead bush
    for x in (110, 340):
        g = t2[x] + 4
        for dx, dy in [(0, 0), (-1, -1), (1, -1), (-2, -2), (2, -3), (0, -2), (-3, -4), (3, -4)]: cv.put(x + dx, g + dy, "#8a6236")
    return cv

# 8. Sunset: big low sun, purple mountains, a lake.
def sunset():
    cv = Canvas(8)
    cv.sky([(0, "#3b2a6e"), (.35, "#a24a8a"), (.65, "#ff7a5a"), (1, "#ffc46a")], 0, 180)
    cv.disc(240, 150, 30, "#ffe08a", ring="#ffb05a", glow="#ffd090", glow_r=70)
    for x, y, s in [(40, 50, 3), (330, 30, 4), (160, 80, 2)]: cv.cloud(x, y, s, c="#ff9a8a", c2="#c25a8a")
    cv.ridge(140, [(70, 26), (18, 6)], 81, "#7a4a8a", edge="#9a5a9a", shade=("#6a3a7a", 30))
    cv.ridge(165, [(55, 14), (14, 3)], 82, "#5a3470", edge="#6e4282", shade=("#4c2a60", 20))
    cv.water(180, H, "#ffb070", "#5a3470", glint="#ffe2b0", reflect=(240, "#ffe08a"))
    g = cv.ridge(226, [(40, 10), (10, 3)], 83, "#2a1a3a", edge="#3a2650")
    for x in list(range(0, 90, 10)) + list(range(390, W, 10)): cv.spruce(x, g[x] + 3, cv.rng.randint(14, 26), c="#24162f", c2="#1c1126")
    cv.birds(320, 90, 6, "#2a1a3a")
    return cv

# 9. Night: stars, moon, aurora, village with lit windows.
def night():
    cv = Canvas(9)
    cv.sky([(0, "#070b22"), (.6, "#13234a"), (1, "#1f3a5a")])
    cv.stars(170, 260)
    # aurora
    for band, (col, off) in enumerate([("#3ee0a0", 0), ("#7a6aff", 14)]):
        for x in range(W):
            yc = 60 + off + math.sin(x / 40 + band) * 14 + math.sin(x / 13) * 4
            for y in range(int(yc), int(yc + 26)):
                t = (1 - (y - yc) / 26) * .5
                if cv.dither(x, y, t): cv.blend(x, y, col, .35)
    cv.disc(400, 46, 12, "#eef1ff", ring="#c8d0f0", glow="#a8b8ff", glow_r=30)
    cv.put(396, 42, "#d0d6f0"); cv.rect(402, 48, 3, 2, "#d0d6f0")
    cv.ridge(170, [(60, 16), (16, 4)], 91, "#1a2a48", edge="#24385c")
    tops = cv.ridge(200, [(70, 10), (18, 3)], 92, "#14243a", edge="#1e3450")
    for x in (90, 118, 300, 330): cv.house(x, tops[x] + 1, wall="#3a3040", roof="#22182a", lit=True)
    for x in range(10, W, 33): cv.oak(x + cv.rng.randint(-6, 6), tops[min(W - 1, x)] + 2, leaf="#16301e", leaf2="#1e3e26", dark="#10241a", trunk="#2a1e18")
    cv.ridge(230, [(90, 5)], 93, "#0f1c2c", edge="#18304a")
    for _ in range(30):  # fireflies
        x, y = cv.rng.randrange(W), cv.rng.randrange(200, 250); cv.put(x, y, "#f6ff8a")
    return cv

# 10. Cherry grove: pink trees, petals, a pond.
def cherry():
    cv = Canvas(10)
    cv.sky([(0, "#8ec8f0"), (.6, "#dceafa"), (1, "#fbe8f2")])
    for x, y, s in [(60, 40, 3), (300, 26, 3), (420, 70, 2)]: cv.cloud(x, y, s, c="#ffffff", c2="#f6dcea")
    cv.ridge(150, [(70, 18), (18, 5)], 101, "#b9a8d8", edge="#cdbde6", snow=140, snow_c="#ffffff")
    tops = cv.ridge(184, [(60, 12), (16, 3)], 102, "#7cc46a", edge="#98d884", shade=("#6ab05a", 24))
    for x in range(14, W, 30): cv.blossom(x + cv.rng.randint(-6, 6), tops[min(W - 1, x)] + 2)
    t2 = cv.ridge(222, [(80, 6), (14, 2)], 103, "#63b04e", edge="#7cc862", shade=("#559c42", 20))
    # pond
    for y in range(232, 252):
        for x in range(150, 330):
            if (x - 240) ** 2 / 8100 + (y - 242) ** 2 / 100 < 1: cv.put(x, y, "#7cc8f0" if (x // 5 + y) % 6 else "#bfe6ff")
    for x in (40, 380, 440): cv.blossom(x, t2[x] + 2, 1)
    for _ in range(320):
        x, y = cv.rng.randrange(W), cv.rng.randrange(H)
        cv.put(x, y, cv.rng.choice(["#ffc2dc", "#ffe0ee", "#f49ac0"]))
    return cv

scenes = dict(day=day, winter=winter, morning=morning, cave=cave, forest=forest, beach=beach, desert=desert,
              sunset=sunset, night=night, cherry=cherry)
for name, fn in scenes.items(): save(fn(), name)
if "--sheet" in sys.argv:
  sheet = Image.new("RGB", (W * 5, H * 2))
  for i, name in enumerate(scenes):
      sheet.paste(Image.open(f"{OUT}/{name}.png"), ((i % 5) * W, (i // 5) * H))
  sheet.resize((W * 5, H * 2)).save(f"{OUT}/sheet.png")
