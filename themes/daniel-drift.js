"use strict";

// Block world's doodles: blocks, ores, loot, critters and mobs drifting slowly across the sky. Each one turns a little as
// it goes; when two meet they bump apart, squash for a moment and pick up some speed, which slowly wears off again.
// They move on the backdrop's shared clock (clock.js), only while block world is on and the page is visible. With reduced motion they stay put.
// Each is a small canvas painted once and then only slid and turned, so the browser never repaints anything. Moving
// vector shapes, or redrawing one big canvas, costs a whole window of pixels every time and kept the fans spinning.
(() => {
  const layer = document.getElementById("pixel-drift");
  if (!layer) return;
  // A few extra things that only show up in the sky. Each is a still picture (no walking frames).
  const extras = {
    tnt: [{ r: "#d8392b", R: "#8f1d14", w: "#f3efe4", k: "#1f1b18" }, [
      "RRRRRRRRRRRR", "rrrrrrrrrrrr", "rRrrRrrRrrRr", "rRrrRrrRrrRr", "wwwwwwwwwwww", "wkkkwkwkwkkk",
      "wwkwwkkkwwkw", "wwkwwkwkwwkw", "wwwwwwwwwwww", "rrrrrrrrrrrr", "rRrrRrrRrrRr", "RRRRRRRRRRRR"]],
    pearl: [{ g: "#0d4a45", G: "#21887a", l: "#8fe6d4" }, [
      "..gggg..", ".gGGGGg.", "gGlGGGGg", "gGGGGGGg", "gGGGGGGg", "gGGGGGgg", ".gGGGgg.", "..gggg.."]],
    ingot: [{ k: "#5b5f66", i: "#e4e7eb", I: "#aeb4bc" }, [
      "..kkkkkkkk..", ".kiiiiiiiIk.", "kiiiiiiiiIIk", "kIIIIIIIIIIk", ".kkkkkkkkkk."]],
    goldapple: [{ y: "#ffd23f", Y: "#c98d12", w: "#fff6c4", s: "#6b4423", l: "#4caf3a" }, [
      "....sll...", "....s.....", ".YyyYyyY..", "Yyywyyyyy.", "Yyyyyyyyy.", "Yyyyyyyyy.", "YYyyyyyyY.",
      ".YYyyyyY..", "..YYYYY..."]],
    snowball: [{ w: "#ffffff", b: "#b9d3ea" }, [
      "..wwww..", ".wwwwbw.", "wwwwwwbw", "wwwwwwwb", "wbwwwwwb", "wwbwwwbb", ".wbbbbb.", "..bbbb.."]],
    bone: [{ w: "#f1ead2", g: "#c9bfa2" }, ["gww....wwg", "wwwwwwwwww", "wwwwwwwwww", "gww....wwg"]],
    book: [{ B: "#5a2f17", b: "#8a4a24", y: "#f2c94c", p: "#f7f1e1" }, [
      "BBBBBBBBB.", "BbbbbbbbBp", "BbyyyyybBp", "BbbbbbbbBp", "BbbbbbbbBp", "BbbbbbbbBp", "BbbbbbbbBp",
      "BbbbbbbbBp", "BBBBBBBBBp", ".pppppppp."]],
    melon: [{ r: "#e8423c", k: "#1f1b18", w: "#e9f5c8", g: "#5fa83a" }, [
      "rrrrrrrrrrrr", "rkrrrrkrrrkr", "wrrrkrrrrrrw", "gwrrrrrrrrwg", ".gwwrrrrwwg.", "..ggwwwwgg..", "....gggg...."]],
    egg: [{ w: "#fbf3df", s: "#ddcfae" }, [
      "..www..", ".wwwww.", ".wwwwws", "wwwwwws", "wwwwwws", "wwwwwss", "wwwwwss", ".wwwss.", "..sss.."]]
  };
  for (const [name, [ink, rows]] of Object.entries(extras)) addPixelSprite(name, ink, rows, [[], []]);
  // Lots of loot and blocks, and the odd mob drifting by between them.
  const items = ["grass", "diamondore", "goldore", "emeraldore", "redore", "brick", "lava", "gem", "emerald", "heart",
    "apple", "torch", "chest", "potion", "cake", "bread", "bucket", "bomb", "mushroom", "flower", "star", "coin", "dcoin",
    "carrot", "cookie", "sword", "pickaxe", "stonepick", "crown", "xp", "fish", "slime", "pig", "chick",
    ...Object.keys(extras).map((name) => `${name}1`)];
  const mobs = ["cow1", "sheep1", "polarbear1", "fish1", "llama1", "alpaca1", "squid1", "ghast1", "creeper1", "ocelot1", "wolf1", "ender1", "steve1", "zombie1", "blockpig1", "dolphin", "rider1"];
  const kinds = [...items, ...items, ...mobs].filter((kind) => spriteSizes[kind]);
  for (let i = kinds.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }
  const cruise = 9;        // pixels a second they settle back to
  const top = 140;         // fastest, after a run of bumps (pixels a second)
  const kick = 1.22;       // how much faster a bump leaves them
  const settle = .18;      // how quickly extra speed wears off (per second)
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let bodies = [];
  let width = 0, height = 0, ratio = 1, fade = 1;

  const rand = (low, high) => low + Math.random() * (high - low);
  function make(kind) {
    const [w, h] = spriteSizes[kind] ?? [12, 12];
    // Big mobs come out smaller so everything ends up roughly loot-sized.
    const scale = Math.max(1.5, Math.round(rand(3, 5) * Math.min(1, 14 / Math.max(w, h)) * 2) / 2);
    const node = document.createElement("canvas");
    node.style.width = `${w * scale}px`;
    node.style.height = `${h * scale}px`;
    layer.append(node);
    const angle = rand(0, Math.PI * 2), speed = rand(.6, 1.4) * cruise;
    return {
      kind, node, painted: false, covered: false, reach: Math.hypot(w, h) * scale * .57, w: w * scale, h: h * scale, scale, r: Math.max(w, h) * scale * .45, x: 0, y: 0,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, turn: rand(0, 360), spin: rand(-8, 8), squash: 0
    };
  }

  // Paint one doodle at its size on screen. The cast (ghast, wolf...) come from their sheet, the rest from the
  // vector art in the defs. False while the sheet is still loading.
  function paint({ kind, node: picture, w, h, scale }) {
    const cast = castFrames[kind];
    if (cast && !castImage.naturalWidth) return false;
    picture.width = Math.ceil(w * ratio);
    picture.height = Math.ceil(h * ratio);
    const ink = picture.getContext("2d");
    ink.globalAlpha = fade;
    if (cast) {
      const [x, y, cw, ch] = cast, k = castImage.naturalWidth / castFrames.sheet[0];
      ink.imageSmoothingQuality = "high";
      ink.drawImage(castImage, x * k, y * k, cw * k, ch * k, 0, 0, picture.width, picture.height);
    } else {
      ink.scale(scale * ratio, scale * ratio);
      for (const path of document.querySelectorAll(`#p-${kind} path`)) {
        ink.fillStyle = path.getAttribute("fill");
        ink.fill(new Path2D(path.getAttribute("d")));
      }
    }
    return true;
  }

  // The theme's faintness is painted in: see-through layers would each need blending on their own, every frame.
  let paintedFor = null;
  function repaint() {
    paintedFor = document.documentElement.dataset.theme;
    fade = parseFloat(getComputedStyle(layer).getPropertyValue("--doodle-opacity")) || 1;
    for (const body of bodies) body.painted = false;
  }

  function populate() {
    width = innerWidth;
    height = innerHeight;
    ratio = Math.min(2, Math.max(1, devicePixelRatio || 1));
    repaint();
    const count = Math.max(24, Math.min(100, Math.round(width * height / 14000)));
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

  // The solid cards hide much of the sky. Doodles entirely behind one keep moving but aren't drawn.
  const cards = document.getElementsByClassName("card");
  function draw() {
    const solid = [...cards].filter((card) => getComputedStyle(card).backgroundColor.startsWith("rgb(")).map((card) => card.getBoundingClientRect());
    for (const body of bodies) {
      const { x, y, reach } = body;
      const covered = solid.some((card) => x - reach > card.left && x + reach < card.right && y - reach > card.top && y + reach < card.bottom);
      if (covered !== body.covered) body.node.hidden = body.covered = covered;
      if (covered) continue;
      body.painted ||= paint(body);
      const squeeze = 1 - body.squash * .22, stretch = 1 + body.squash * .14;
      body.node.style.transform = `translate(${(body.x - body.w / 2).toFixed(1)}px, ${(body.y - body.h / 2).toFixed(1)}px) rotate(${body.turn.toFixed(1)}deg) scale(${stretch.toFixed(3)}, ${squeeze.toFixed(3)})`;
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

  onAmbientTick((dt) => {
    if (document.documentElement.dataset.festive !== "pixel") return;
    if (!bodies.length || width !== innerWidth || height !== innerHeight) populate();
    else if (paintedFor !== document.documentElement.dataset.theme) repaint();
    if (still.matches) return draw();
    step(dt);
    draw();
  });
  castReady.then(() => { if (bodies.length) draw(); });
})();
