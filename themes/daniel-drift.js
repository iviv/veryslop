"use strict";

// Block world's doodles: blocks, ores, loot and critters drifting slowly across the sky. Each one turns a little as
// it goes; when two meet they bump apart, squash for a moment and pick up some speed, which slowly wears off again.
// They live in the backdrop's SVG (daniel-scene.js) and run only while block world is on and the page is visible.
// With reduced motion they stay put.
(() => {
  const layer = document.getElementById("pixel-drift");
  if (!layer) return;
  const kinds = ["grass", "diamondore", "goldore", "emeraldore", "redore", "gem", "emerald", "heart", "apple", "torch",
    "chest", "potion", "cake", "bread", "bucket", "slime", "pig", "chick", "fish", "mushroom", "flower", "star", "coin",
    "carrot", "cookie", "sword", "pickaxe", "stonepick", "lava"];
  const cruise = 9;        // pixels a second they settle back to
  const top = 140;         // fastest, after a run of bumps (pixels a second)
  const kick = 1.22;       // how much faster a bump leaves them
  const settle = .18;      // how quickly extra speed wears off (per second)
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let bodies = [];
  let width = 0, height = 0, last = null;

  const rand = (low, high) => low + Math.random() * (high - low);
  function make(kind) {
    const [w, h] = spriteSizes[kind] ?? [12, 12];
    const scale = Math.round(rand(3, 5.5) * 2) / 2;
    const node = document.createElementNS("http://www.w3.org/2000/svg", "use");
    node.setAttribute("href", `#p-${kind}`);
    layer.append(node);
    const angle = rand(0, Math.PI * 2), speed = rand(.6, 1.4) * cruise;
    return {
      node, w: w * scale, h: h * scale, scale, r: Math.max(w, h) * scale * .45, x: 0, y: 0,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, turn: rand(0, 360), spin: rand(-8, 8), squash: 0
    };
  }

  function populate() {
    width = innerWidth;
    height = innerHeight;
    const count = Math.max(16, Math.min(56, Math.round(width * height / 26000)));
    while (bodies.length < count) bodies.push(make(kinds[bodies.length % kinds.length]));
    while (bodies.length > count) bodies.pop().node.remove();
    // Spread them out without overlaps, trying a few spots for each.
    for (const body of bodies) {
      for (let tries = 0; tries < 30; tries++) {
        body.x = rand(body.r, width - body.r);
        body.y = rand(body.r, height - body.r);
        if (!bodies.some((other) => other !== body && other.x && Math.hypot(other.x - body.x, other.y - body.y) < other.r + body.r)) break;
      }
    }
    draw();
  }

  function draw() {
    for (const body of bodies) {
      const squeeze = 1 - body.squash * .22, stretch = 1 + body.squash * .14;
      body.node.setAttribute("transform",
        `translate(${body.x.toFixed(1)} ${body.y.toFixed(1)}) rotate(${body.turn.toFixed(1)}) scale(${(body.scale * stretch).toFixed(3)} ${(body.scale * squeeze).toFixed(3)}) translate(${(-body.w / body.scale / 2).toFixed(2)} ${(-body.h / body.scale / 2).toFixed(2)})`);
    }
  }

  function step(dt) {
    for (const body of bodies) {
      const speed = Math.hypot(body.vx, body.vy);
      // Extra speed wears off toward a slow cruise, and so does extra spin.
      if (speed > cruise) {
        const target = cruise + (speed - cruise) * Math.exp(-settle * dt);
        body.vx *= target / speed;
        body.vy *= target / speed;
      }
      if (Math.abs(body.spin) > 8) body.spin *= Math.exp(-settle * dt);
      body.x += body.vx * dt;
      body.y += body.vy * dt;
      body.turn = (body.turn + body.spin * dt) % 360;
      body.squash = Math.max(0, body.squash - dt * 3);
      // Soft walls: they turn back at the edges of the window.
      if (body.x < body.r && body.vx < 0 || body.x > width - body.r && body.vx > 0) body.vx *= -1;
      if (body.y < body.r && body.vy < 0 || body.y > height - body.r && body.vy > 0) body.vy *= -1;
    }
    // Bumps: an elastic bounce between two circles, then a kick and a squash.
    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i];
      for (let j = i + 1; j < bodies.length; j++) {
        const b = bodies[j];
        const dx = b.x - a.x, dy = b.y - a.y, gap = a.r + b.r;
        const distance = Math.hypot(dx, dy);
        if (distance >= gap || distance === 0) continue;
        const nx = dx / distance, ny = dy / distance;
        const closing = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        // Push them apart so they don't stick together.
        const push = (gap - distance) / 2;
        a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
        if (closing <= 0) continue;
        const ma = a.r * a.r, mb = b.r * b.r, impulse = 2 * closing / (ma + mb);
        a.vx -= impulse * mb * nx; a.vy -= impulse * mb * ny;
        b.vx += impulse * ma * nx; b.vy += impulse * ma * ny;
        for (const body of [a, b]) {
          const speed = Math.hypot(body.vx, body.vy) || 1, faster = Math.min(top, Math.max(speed * kick, cruise * 1.6));
          body.vx *= faster / speed;
          body.vy *= faster / speed;
          body.spin = Math.max(-90, Math.min(90, body.spin + rand(-30, 30)));
          body.squash = 1;
        }
      }
    }
  }

  function frame(now) {
    if (document.documentElement.dataset.festive !== "pixel" || still.matches) {
      last = null;
      setTimeout(() => requestAnimationFrame(frame), 1000);
      return;
    }
    if (!bodies.length || width !== innerWidth || height !== innerHeight) populate();
    // A long gap (a hidden tab, a slow frame) counts as one short step.
    const dt = last === null ? 0 : Math.min(.05, (now - last) / 1000);
    last = now;
    step(dt);
    draw();
    requestAnimationFrame(frame);
  }
  populate();
  requestAnimationFrame(frame);
})();
