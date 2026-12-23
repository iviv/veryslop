# Shared pixel-art helpers for block world's wallpapers (make-walls.py, make-landmarks.py).
import math, random, sys, os
from PIL import Image, ImageDraw

W, H = 480, 270
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]

def hexc(h):
    h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def mix(a, b, t):
    a, b = (hexc(a) if isinstance(a, str) else a), (hexc(b) if isinstance(b, str) else b)
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
def C(c): return hexc(c) if isinstance(c, str) else c

# The folder named on the command line (made if missing), or this one.
def output_folder():
    out = next((a for a in sys.argv[1:] if not a.startswith("--")), os.path.dirname(os.path.abspath(__file__)))
    os.makedirs(out, exist_ok=True)
    return out
# With --sheet, also paste the finished pictures into sheet.png, five to a row.
def save_sheet(out, names):
    if "--sheet" not in sys.argv: return
    sheet = Image.new("RGB", (W * 5, H * math.ceil(len(names) / 5)))
    for i, name in enumerate(names):
        sheet.paste(Image.open(f"{out}/{name}.png"), ((i % 5) * W, (i // 5) * H))
    sheet.save(f"{out}/sheet.png")

class Canvas:
    def __init__(self, seed):
        self.img = Image.new("RGB", (W, H)); self.p = self.img.load(); self.rng = random.Random(seed)
        self.d = ImageDraw.Draw(self.img)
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
    def ridge(self, base, octaves, seed, fill, edge=None, shade=None, snow=None, snow_c="#f4f8ff"):
        f = self.noise(octaves, seed)
        tops = [int(round(base + f(x))) for x in range(W)]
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
            self.rect(x - 1 + i, g - h - 1 - i // 2, w + 2 - 2 * i, 1, roof)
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

