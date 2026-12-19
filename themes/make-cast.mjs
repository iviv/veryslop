// Rebuild Daniel's two-pose character sheet with Node 22.2+ and cwebp on PATH.
// Run from the repository root with node themes/make-cast.mjs.
// The order and logical dimensions below match the sprite rows in daniel.js.

import { execFileSync } from "node:child_process";
import { deflateSync, crc32 } from "node:zlib";
import { fileURLToPath } from "node:url";

const output = fileURLToPath(new URL("daniel-cast.webp", import.meta.url));
const parts = [];
// Keep texels sharp when visitors appear at different scales.
const resolution = 12;
const sin = (a) => Math.sin((a * Math.PI) / 180);
const cos = (a) => Math.cos((a * Math.PI) / 180);
const shade = (hex, light = 1) =>
  hex.match(/../g).map((c, i) => Math.min(255, Math.round(parseInt(c, 16) * (Array.isArray(light) ? light[i] : light))));
const palette = (str) => str.split(" ");
const pick = (list, n) => list[n % list.length];

// Feed cwebp an RGBA PNG over stdin. Each scanline starts with the zero filter byte.
const uint = (n) => {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
};
function chunk(type, data) {
  const bytes = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([uint(data.length), bytes, uint(crc32(bytes))]);
}
function webp(path, width, height, pixels) {
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", Buffer.concat([uint(width), uint(height), Buffer.from([8, 6, 0, 0, 0])])),
    chunk("IDAT", deflateSync(pixels)),
    chunk("IEND", Buffer.alloc(0))
  ]);
  execFileSync("cwebp", ["-quiet", "-lossless", "-m", "6", "-o", path, "--", "-"], { input: png });
}

// Project a block at (x,y,z), measured from the centre of its bottom face.
// Local u runs left to right, v from the top down, with a colour per texel.
function model(angle, elevation) {
  const planes = [];
  function face(origin, right, bottom, cols, rows, ink) {
    const colors = Array.from({ length: rows }, (_, v) => Array.from({ length: cols }, (_, u) => ink(u, v)));
    planes.push({ origin, right, bottom, cols, rows, colors });
  }
  const project = (x, y, z) => [x, -cos(elevation) * y + sin(elevation) * z, sin(elevation) * y + cos(elevation) * z];
  const rotate = (x, z, a) => [cos(a) * x + sin(a) * z, -sin(a) * x + cos(a) * z];
  // Reset the noise sequence per pose so textures stay fixed on moving parts.
  let seed = 19;
  function box(x, y, z, w, h, d, ink, { yaw = angle, dx = 0, dz = 0, light = 1, side = 0.65, top = 1.16, grid = [w, h, d] } = {}) {
    const [cx, cz] = rotate(x, z, angle);
    const [nx, ny, nz] = grid.map((t) => Math.max(1, Math.round(t)));
    const point = (i, j, k) => {
      const [px, pz] = rotate((i - 0.5) * w + dx * j, (k - 0.5) * d + dz * j, yaw);
      return project(cx + px, y + (1 - j) * h, cz + pz);
    };
    const paint = (part, cols, rows, factor) => (u, v) => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const color = typeof ink === "function" ? ink(part, u, v, seed >>> 8, cols, rows) : ink;
      return typeof color === "string" ? shade(color, light * factor) : color;
    };
    face(point(0, 0, 0), point(1, 0, 0), point(0, 0, 1), nx, nz, paint("top", nx, nz, top));
    face(point(0, 0, 0), point(0, 0, 1), point(0, 1, 0), nz, ny, paint("side", nz, ny, side));
    face(point(0, 0, 1), point(1, 0, 1), point(0, 1, 1), nx, ny, paint("front", nx, ny, 1));
  }
  // A face turned towards the camera can carry its own ears, glasses or snout.
  function head(x, y, z, yaw) {
    return (i, j, k, w, h, d, ink, options) => {
      const [a, b] = rotate(i, k, yaw - angle);
      box(x + a, y + j, z + b, w, h, d, ink, { ...options, yaw });
    };
  }
  function spark(x, y, size, color, z = 60) {
    face([x, -y, z], [x + size, -y, z], [x, -y + size, z], 1, 1, () => shade(color));
  }
  return { box, head, spark, planes };
}

// Use the same projection and bounds for the pair so stationary parts stay still.
function character(name, w, h, angle, elevation, draw) {
  const frames = [1, -1].map((step) => {
    const scene = model(angle, elevation);
    draw(scene, step);
    return scene.planes;
  });
  const points = frames.flat().flatMap(({ origin, right, bottom }) => [origin, right, bottom, right.map((n, i) => n + bottom[i] - origin[i])]);
  const X = points.map((p) => p[0]),
    Y = points.map((p) => p[1]);
  const width = w * resolution,
    height = h * resolution;
  const scale = Math.min((width - 2) / (Math.max(...X) - Math.min(...X)), (height - 2) / (Math.max(...Y) - Math.min(...Y)));
  const left = (Math.min(...X) + Math.max(...X) - width / scale) / 2;
  const top = (Math.min(...Y) + Math.max(...Y) - height / scale) / 2;
  frames.forEach((planes, i) => {
    // Invert each projected face to sample its texels. Depth resolves crossing limbs.
    const stride = 4 * width;
    const pixels = Buffer.alloc(stride * height),
      depth = new Float32Array(width * height).fill(-Infinity);
    for (const {
      origin: [x, y, z],
      right: [rx, ry, rz],
      bottom: [bx, by, bz],
      colors,
      cols,
      rows
    } of planes) {
      const ax = rx - x,
        ay = ry - y,
        cx = bx - x,
        cy = by - y;
      const det = ax * cy - ay * cx;
      const xs = [x, rx, bx, rx + cx],
        ys = [y, ry, by, ry + cy];
      const x0 = Math.floor((Math.min(...xs) - left) * scale);
      const x1 = Math.ceil((Math.max(...xs) - left) * scale);
      const y0 = Math.floor((Math.min(...ys) - top) * scale);
      const y1 = Math.ceil((Math.max(...ys) - top) * scale);
      for (let py = y0; py < y1; py++)
        for (let px = x0; px < x1; px++) {
          const dx = (px + 0.5) / scale + left - x,
            dy = (py + 0.5) / scale + top - y;
          const u = (dx * cy - dy * cx) / det,
            v = (dy * ax - dx * ay) / det;
          if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
          const dz = z + (rz - z) * u + (bz - z) * v;
          const idx = py * width + px;
          if (depth[idx] > dz) continue;
          depth[idx] = dz;
          const rgb = colors[Math.floor(v * rows)][Math.floor(u * cols)];
          const k = py * stride + px * 4;
          pixels.set(rgb, k);
          pixels[k + 3] = 255;
        }
    }
    parts.push({ name, i, w, h, pixels });
  });
}

// Both animals trot in diagonal pairs. The head faces the viewer a little more
// than the body, so the expression stays readable even on the smallest pup.
function animal(kind) {
  const cat = kind === "ocelot";
  return ({ box, head }, step) => {
    const gold = palette("e7a642 f9be54 f4b54c d99837 e2a13c ffca65");
    const spots = palette("54280f 62320e 733d13 492310");
    const fur = palette("fff7ed f1e9e8 e3dcdb f8efed f5f0f1 d8d1d1");
    const back = palette("999096 a8a2a3 847d85 706d77 736d75 969298");
    const coat = (s, u, v, n) => {
      if (cat) {
        const pattern =
          s === "top"
            ? [".#...##.....", "...#....##..", ".#...#......", "...#....#..#", "##....#...#."]
            : ["....#.....#.", ".#..#..#....", ".##....##..#", ".....#...#..", "..#..#......", ".......#...."];
        return pick(pattern[v]?.[u] === "#" ? spots : gold, n);
      }
      if (s === "top" || v < 2 + (n % 3)) return pick(back, n);
      return pick(v < 5 ? ["c3bdc2", "c9c2c2", "b9b0b5"] : fur, n);
    };
    const base = cat ? 5.4 : 7.45;
    const length = cat ? 12 : 10.7;
    const height = cat ? 5.8 : 6.4;
    const width = cat ? 4.6 : 5;
    const stride = cat ? 2.73 : 2.15;
    const thickness = cat ? 1.45 : 1.7;
    const foot = (s, u, v, n, cols, rows) => {
      if (cat) return pick(v === 2 || v === rows - 2 ? spots : gold, n);
      return v === rows - 1 ? "87818a" : v === 0 ? "9b969b" : pick(fur, n);
    };
    for (const end of [-1, 1])
      for (const side of [-1, 1]) {
        const reach = -side * end * step;
        const z = end * (length * 0.5 - 1.2);
        const hip = base + (cat && end < 0 ? 1.65 : 0.35);
        const swing = stride * reach + (end < 0 ? -0.6 : 0.3) - (cat ? 0 : 0.52);
        const lift = reach < 0 ? 0.58 : 0;
        box(side * ((width - thickness) * 0.5 - 0.08), lift, z, thickness, hip - lift, thickness, foot, {
          dz: swing,
          light: side === 1 ? 0.67 : 1,
          side: 0.73,
          grid: [2, Math.round(hip), 2]
        });
      }
    box(0, base, 0, width, height, length, coat, { side: cat ? 0.79 : 0.8, top: 1.14 });
    if (cat) {
      box(0, base + height - 1.95, -length / 2 - 0.65, 1.6, 1.6, 2.6, gold[3]);
      box(
        0,
        base + height - 0.85,
        -length / 2 - 5.15,
        1.6,
        6.05 + step * 0.21,
        1.65,
        (s, u, v, n) => (v === 1 || v === 3 ? "231b20" : pick(gold, n)),
        { dz: 3.55 + step * 0.44, grid: [1, 5, 1], side: 0.63 }
      );
    } else {
      box(0, base + height - 2.2, -length / 2 - 3.05, 2.7, 5.8 + step * 0.32, 2.65, (s, u, v, n) => pick(v >= 3 ? back : fur, n), {
        dz: 3.65,
        dx: step * 0.7,
        grid: [3, 6, 3],
        side: 0.65
      });
      box(0, base - 0.18, length / 2 - 0.32, width + 0.45, height + 0.46, 1.66, (s, u, v, n) => pick(["ea2024", "d41119", "bd0c1c"], n), {
        side: 0.78,
        top: 1.46
      });
    }
    const face = head(0, base + (cat ? 0.48 : 0.28), length / 2 + (cat ? 1.65 : 2.1), 32);
    if (cat) {
      face(
        0,
        0,
        0,
        6.4,
        5.6,
        5.4,
        (s, u, v, n) => {
          if (s === "front" && (u === 1 || u === 4) && v === 1) return "27621f";
          if ((s === "side" && v === 1 && u === 2) || (s === "top" && (u === 1 || u === 4) && v === 1)) return pick(spots, n);
          return pick(gold, n);
        },
        { side: 0.72 }
      );
      for (const i of [-1, 1]) face(i * 2.15, 5.6, -1.05, 1.7, 1.95, 1.65, "eda538");
      face(0, 0.05, 3.26, 4.1, 1.92, 1.55, (s, u, v, n) => pick(["fff0c9", "ffe5b6", "f4d398"], n), { side: 0.77 });
      face(0, 1.05, 3.94, 1.72, 1.03, 0.52, "542818");
      // Heavy frames and ice-blue lenses catch the light against the ochre coat.
      face(0, 2.64, 3.04, 7, 0.47, 0.35, "18151e");
      for (const i of [-1, 1]) {
        face(i * 3.21, 2.66, 1.12, 0.34, 0.43, 3.95, "1a1521");
        face(i * 2, 1.96, 3.23, 2.97, 1.46, 0.57, "100f17", { top: 1.85 });
        face(i * 2, 2.32, 3.53, 2.06, 0.76, 0.12, (s, u, v) => ["37a1cb", "7addee", "cefaff", "59c6e4"][u], { grid: [4, 1, 1] });
      }
    } else {
      face(
        0,
        0,
        0,
        6.35,
        6.05,
        5.15,
        (s, u, v, n) => {
          if (s === "front") {
            if ((u === 1 || u === 4) && v === 2) return "141215";
            if ((u === 1 || u === 4) && v === 1) return "fffdfa";
            if (v < 2 || (v === 2 && (u === 2 || u === 3))) return pick(["a8a1a4", "979398", "aaa2a6"], n);
          } else if (s === "side" && v < 2) return pick(back, n);
          return pick(fur, n);
        },
        { side: 0.74, top: 1.03 }
      );
      for (const i of [-1, 1])
        face(i * 2.05, 6.04, -0.9, 1.63, 2.6, 1.66, (s, u, v, n) => (s === "front" ? pick(fur, n) : "443d43"), { side: 0.56 });
      face(0, 0.05, 3.7, 3.25, 1.35, 3.3, "95898a");
      face(0, 0.94, 4, 3.46, 2.03, 3.66, (s, u, v, n) => pick(fur, n), { side: 0.78, top: 1.06 });
      face(0, 1.56, 5.92, 2, 1.58, 0.54, "131218", { top: 2.45 });
    }
  };
}
character("ocelot", 19, 17, 60, 14, animal("ocelot"));
character("wolf", 19, 17, 57, 13, animal("wolf"));

character("creeper", 11, 19, 33, 15, ({ box }, step) => {
  const greens = palette("559830 72bd28 36761d 79bb3f 91cf49 6aad30 5b9a29 b8e379 7fbe42 4e952a 68ae27");
  const mask = ["........", "........", ".##..##.", ".##..##.", "...##...", "..####..", "..####..", "..#..#.."];
  const skin = (s, u, v, n) => pick(greens, n);
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const swing = x * z * step;
      const lift = swing > 0 ? 0.18 : 0;
      box(
        x * 2.15,
        lift,
        z * 3.6,
        3.35,
        4 - lift,
        3.5,
        (s, u, v, n) => {
          if (s !== "top" && v >= 3) return pick(["191d15", "242921", "333822", "171d11"], n);
          return skin(s, u, v, n);
        },
        { dz: swing * 0.59, light: z === 1 ? 1 : 0.91, side: 0.58, grid: [3, 5, 3] }
      );
    }
  box(0, 2.5, 0, 6.6, 12.1, 4, (s, u, v, n) => {
    const color = skin(s, u, v, n);
    return shade(color, (s === "side" ? 0.57 : 0.98) * (v === 0 ? 0.55 : v === 1 ? 0.77 : v > 9 ? 0.8 : 1));
  });
  box(0, 14.6, 0, 8, 8, 8, (s, u, v, n) => {
    if (s === "front" && mask[v][u] === "#") return pick(["0c100c", "0b0d0b", "11160e", "141914"], n);
    const c = skin(s, u, v, n);
    if (s === "top") return shade(c, [1.39, 1.2, 1.23]);
    if (s === "side") return shade(c, [0.51, 0.58, 0.5]);
    return shade(c, 1.06);
  });
});

character("ender", 12, 30, 24, 12, ({ box, spark }, step) => {
  const obsidian = palette("141019 1d1921 211e26 151219 18131d 201928 0e0c16");
  const purple = palette("6b238d 3b174f 5f227a 35193c 311436 48185d");
  const skin = (s, u, v, n) => {
    if (s === "side" && u === 0) return pick(["521773", "37124b", "180f24", "381649"], n);
    return pick(obsidian, n);
  };
  for (const dir of [-1, 1]) {
    box(dir * 1.47, 0, 0, 1.7, 15.8, 1.7, skin, { dz: dir * step * 0.82, dx: dir * 0.22 });
    box(dir * 4.38, 5.1, 0, 1.59, 18.3, 1.67, skin, { dz: -dir * step * 0.72, dx: dir * 1.45 });
  }
  box(0, 15.55, 0, 6.45, 8.1, 3.45, skin);
  box(
    0,
    23.6,
    0,
    6.7,
    6.14,
    6.7,
    (s, u, v, n) => {
      if (s === "top") return pick(purple, n);
      if (s === "side") return u === 0 ? pick(purple, n) : pick(["220d2b", "1c0c25", "0e0913", "120d19"], n);
      if (v === 4 && (u < 3 || u >= 5)) return ["ea5bff", "ffc9ff", "ee64ff", "282232", "282232", "f35fff", "ffceff", "ed68ff"][u];
      if ((v === 3 || v === 5) && (u < 3 || u >= 5)) return "331636";
      return pick(obsidian, n);
    },
    { grid: [8, 8, 8], top: 1.13, side: 1 }
  );
  [
    [-7, 27, 1],
    [6, 23, 0.79],
    [-6.4, 20, 0.64],
    [6.55, 17.8, 0.96],
    [-7.6, 15, 0.9],
    [-7.15, 9.4, 0.8],
    [6.8, 10, 0.68],
    [4.8, 3.9, 0.7]
  ].forEach(([x, y, r], i) => {
    spark(x + step * 0.34, y + step * (i % 2 ? 1 : -0.53), r, i % 2 ? "bb3cce" : "d24ced");
  });
});

character("ghast", 16, 18, 31, 14, ({ box }, step) => {
  const stone = palette("e8e3e9 eae5ec e3dfe7 e1dce2 f2edf1 e4dfe6 d9d5de e8e3e9 e9e4e5");
  const dark = palette("bbb6c1 cac4cd c5bfc7 b7b3bc");
  for (const z of [-1, 0, 1])
    for (const x of [-1, 0, 1]) {
      const length = [6, 4, 5, 7, 6, 4, 7.2, 6.6, 5.5][(z + 1) * 3 + x + 1];
      box(
        x * 4,
        7.2 - length,
        z * 3.9,
        1.51,
        length,
        1.53,
        (s, u, v, n) => {
          const level = (0.43 + 0.57 * Math.min(v / 4, 1)) * (s === "side" ? 0.67 : 1) * (z === 1 ? 1 : z < 0 ? 0.78 : 0.86);
          return shade(pick(stone, n), level);
        },
        { dx: -1.12 + 0.46 * x + step * (x === 0 ? 0.62 : -0.75), dz: -0.85 + 0.45 * z + step * 0.39 }
      );
    }
  box(0, 7.12, 0, 12, 12, 12, (s, u, v, n) => {
    if (s === "side") return shade(pick(n % 6 === 0 ? dark : stone, n), [0.54, 0.57, 0.67]);
    if (s === "top") return shade(pick(n % 8 === 0 ? dark : stone, n), [1.05, 1.08, 1.14]);
    if (v === 4 && ((u >= 1 && u <= 3) || (u >= 8 && u <= 10))) return "231e2a";
    if (v > 4 && v <= 8 && (u === 2 || u === 9)) return pick(["a7a3aa", "b5b1b9", "aea8b3"], n);
    if (v >= 8 && v <= 10 && (u === 5 || u === 6)) return ["270d17", "670f1b", "b72c27"][v - 8];
    if ((v === 1 && (u === 1 || u === 2 || u === 8 || u === 9)) || ((u === 0 || u === 11) && v > 5 && v % 2 === 0)) return pick(dark, n);
    return pick(stone, n);
  });
});

character("blaze", 14, 17, 31, 16, ({ box, spark }, step) => {
  const heat = [
    "ffd928 ffc70b ffdd31",
    "ffc609 ffc411 f8b600",
    "fbac04 eaa005 ffc215",
    "ef8704 ff9600 eb7906",
    "ce5700 dc6000 ed7907",
    "a53704 b64501 ca5802",
    "631e02 6b1f00 822203",
    "431401 4c1303 521600"
  ].map(palette);
  const ember = (s, u, v, n, cols, rows) => {
    if (s === "top") return shade(pick(["fff06b", "ffdb13", "ffed4b", "ffff79", "ffcd06"], n));
    const c = pick(heat[Math.floor((8 * v) / rows)], n);
    return shade(c, s === "side" ? [0.72, 0.58, 0.61] : 1);
  };
  // The rods are positioned in camera space, at different depths around the head.
  const rod = (x, y, z, h) => {
    box(cos(31) * x - sin(31) * z, y, sin(31) * x + cos(31) * z, 1.45, h, 1.45, ember, { grid: [2, 8, 2] });
  };
  rod(-8.55, 12.4 + 0.46 * step, -2, 6.9);
  rod(8.6, 12.2 - 0.54 * step, -1.5, 7.35);
  rod(0.3, 7.5, -3.8, 6.8);
  rod(-6.66 + 0.22 * step, 7.6 - 0.36 * step, 2.1, 6.5);
  rod(6.66 + 0.22 * step, 8 + 0.42 * step, 1.9, 6.8);
  rod(-3.44 - 0.22 * step, 4.6 + 0.48 * step, 4, 6.5);
  rod(3.44 - 0.24 * step, 4.9 - 0.4 * step, 4, 6.3);
  rod(0.28 * step, 1.7, 6, 6.7);
  box(0, 12.1, 0, 8, 8, 8, (s, u, v, n, w, h) => {
    if (s === "front") {
      if (v === 3 && (u === 1 || u === 2 || u === 5 || u === 6)) return "150c09";
      if (v === 5 && (u === 3 || u === 4)) return "260d06";
    }
    return ember(s, u, v, n, w, h);
  });
  const pixels = (x, y, size, rows, colors) => {
    rows.forEach((row, v) =>
      [...row].forEach((p, u) => {
        if (p !== ".") spark(x + u * size, y - v * size, size, colors[p], -60);
      })
    );
  };
  const fire = ["ff5902", "ff8300", "ffae00", "ffde00", "fff468"];
  pixels(
    -6,
    23.6,
    0.92,
    step > 0
      ? ["...0...", "..01...", "..1..0.", ".12011.", "1232321", "2343332"]
      : ["....0..", "..0.1..", "..101..", ".12221.", "0133231", "1234342"],
    fire
  );
  const flames = [
    [-10.6, 9.85, 1],
    [-2.1, 10, 0.9],
    [2.3, 8, 0.76],
    [7.3, 7.45, 0.75],
    [-4.6, 3.2, 0.6]
  ];
  flames.forEach(([x, y, size], i) => {
    const flicker = i % 2 ? step : -step;
    pixels(x, y + 0.55 * flicker, size, flicker > 0 ? [".0.", ".10", "121", "234"] : ["..0", ".11", "123", ".34"], fire);
  });
  const ash = ["433e3b", "585258", "373638"];
  [
    [-7.85, 21.8],
    [4.55, 22.1],
    [6.6, 19.6],
    [-7.6, 5.6],
    [2, 3.3]
  ].forEach(([x, y], i) => {
    pixels(x, y + (i % 2 ? step * 0.6 : 0), 0.89, i % 2 ? [".21", "002", ".1."] : [".0.", "210", ".1."], ash);
  });
  spark(2.05, 23.2 + step * 0.3, 0.78, "534d4e");
  spark(8.64, 9.8 + step * 0.75, 0.84, "ff6700");
});

// Two poses per row with a one-unit transparent gutter between sprites.
for (const { name, w, h, i } of parts) if (!i) console.log(name, w, h);
const cols = Math.max(...parts.map((p) => p.w)) + 1;
const rows = parts.filter((p) => !p.i).reduce((n, p) => n + p.h + 1, 0);
const stride = 2 * cols * resolution * 4 + 1;
const sheet = Buffer.alloc(stride * rows * resolution);
let y = 0;
for (const { i, w, h, pixels } of parts) {
  const line = w * resolution * 4;
  for (let v = 0; v < h * resolution; v++) {
    const dst = (y * resolution + v) * stride + 1 + i * cols * resolution * 4;
    const src = v * line;
    pixels.copy(sheet, dst, src, src + line);
  }
  if (i) y += h + 1;
}
webp(output, cols * resolution * 2, rows * resolution, sheet);
