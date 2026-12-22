"use strict";

// Block world's Enderman, a fan cameo: his teleporting and creeping scenes, the one who stands beside the page and
// watches, the secret words ENDER and CREEPY and his finger checks. Loads after daniel.js and adds to its lists.

// Adds a two-frame pixel sprite, `${name}1` and `${name}2`, for walker() and pixelSprite(). Each row is a string
// with one character per pixel ("." is empty), each character a key of `ink`.
function addPixelSprite(name, ink, body, legs) {
  const draw = (rows) => {
    const runs = {};
    rows.forEach((row, y) => {
      for (const { 0: run, index } of row.matchAll(/([^.])\1*/g)) {
        (runs[run[0]] ??= []).push(`M${index} ${y}h${run.length}v1h-${run.length}z`);
      }
    });
    return Object.entries(runs).map(([key, path]) => `<path fill="${ink[key]}" d="${path.join("")}"/>`).join("");
  };
  const defs = document.querySelector(".pixel-doodles defs");
  const width = Math.max(...[...body, ...legs[0], ...legs[1]].map((row) => row.length));
  legs.forEach((frame, index) => {
    const rows = [...body, ...frame];
    spriteSizes[`${name}${index + 1}`] = [width, rows.length];
    defs.insertAdjacentHTML("beforeend", `<g id="p-${name}${index + 1}">${draw(rows)}</g>`);
  });
}

// He blinks around the screen in puffs of purple, and leaves with one of our blocks.
surpriseScenes.enderblink = () => {
  const scale = 5, tall = Math.round(spriteSizes.ender1[1] * scale), stay = 2.1;
  const stops = [
    { x: 14, at: .3, line: pick(["DON'T LOOK AT ME!", "WAS I STARING? SORRY.", "HI. BYE.", "PEEKABOO."]) },
    { x: 66, at: 2.7, line: pick(["OVER HERE NOW!", "TELEPORTING IS MY CARDIO", "BOOP. I'M HERE.", "YOU BLINKED. I WON."]) },
    { x: 36, at: 5.1, block: true, line: pick(["NICE BLOCK. MINE NOW.", "I'M JUST BORROWING IT", "FOR MY COLLECTION", "OOH, A GRASS ONE"]) },
    { x: 82, at: 7.5, block: true, line: pick(["I'LL BRING IT BACK. MAYBE.", "WHERE DO I PUT THIS?", "DON'T TELL ANYONE", "PUT IT ON MY TAB"]) }
  ];
  const puff = (x, at) => Array.from({ length: 12 }, () => {
    const bit = element("div", "surprise-spark");
    bit.style.cssText = `left: calc(${x}vw + ${Math.round(between(-30, 30))}px); top: calc(80vh - ${Math.round(between(20, tall))}px); --c: ${pick(["#d65cff", "#f6c8ff", "#7b4fc9"])}; --dx: ${Math.round(between(-60, 60))}px; --dy: ${-Math.round(between(10, 90))}px; --delay: ${(at + between(0, .25)).toFixed(2)}s`;
    return bit;
  });
  return stops.flatMap(({ x, at, block, line }) => {
    const spot = element("div", "surprise-ender");
    spot.style.cssText = `left: calc(${x}vw - ${6 * scale}px); top: calc(80vh - ${tall}px); --at: ${at}s; --stay: ${stay}s`;
    const figure = element("div", "surprise-props");
    figure.append(walker("ender", scale, "1.6s"));
    if (block) {
      const grass = element("div", "surprise-prop");
      grass.style.cssText = `left: ${2 * scale}px; top: ${14 * scale}px`;
      grass.append(pixelSprite("grass", scale * .9));
      figure.append(grass);
    }
    spot.append(element("span", "surprise-bubble", line), figure);
    return [spot, ...puff(x, at), ...puff(x, at + stay - .1)];
  });
};

// ---- In the dark -----------------------------------------------------------------------------------
// The lights go down for these. A key press ends them at once (see below), so nobody has to type in the dark.
function lightsOut(dur) {
  const dark = element("div", "surprise-dark");
  dark.style.setProperty("--dur", `${dur}s`);
  dark.startedAt = performance.now();
  return dark;
}
// Somebody who is there from `at` for `stay` seconds, and then isn't. `x` is the middle, in percent of the window.
function apparition(content, { x, top, width, at, stay, line = null }) {
  const spot = element("div", "surprise-ender");
  spot.style.cssText = `left: calc(${x}vw - ${Math.round(width / 2)}px); top: ${top}; --at: ${at}s; --stay: ${stay}s`;
  if (line) spot.append(element("span", "surprise-bubble", line));
  spot.append(content);
  return spot;
}

// Every time you blink he is closer. Then he says something completely ordinary.
surpriseScenes.endercloser = () => {
  const [wide, high] = spriteSizes.ender1;
  const steps = [[2, .9, "..."], [3.6, 2.3, "......"], [6.4, 3.7, pick(["DON'T BLINK.", "CLOSER.", "I SEE YOU."])]];
  const face = 17;
  return [
    lightsOut(8.4),
    ...steps.map(([scale, at, line]) => apparition(pixelSprite("ender1", scale),
      { x: 50, top: `calc(${70 + scale * 2}vh - ${Math.round(high * scale)}px)`, width: wide * scale, at, stay: 1.1, line })),
    apparition(walker("ender", face, "1.6s"), { x: 50, top: "34vh", width: wide * face, at: 5.1, stay: 2.9,
      line: pick(["YOUR SHOELACE IS UNTIED.", "DO YOU HAVE A SNACK?", "BOO. SORRY. TOO MUCH?", "I LIKE YOUR WALLPAPER.", "HAVE YOU SEEN MY BLOCK?"]) })
  ];
};

// Eyes open in the dark, more and more of them. Then the lights come back on, and it was the farm all along.
surpriseScenes.endereyes = () => {
  const dark = 6.6;
  const eyes = Array.from({ length: 16 }, (_, index) => {
    const pair = element("div", "surprise-eyes");
    const size = between(3, 8);
    // Spread over a grid of 4 by 4, a little out of place, so no two pairs overlap.
    const x = 8 + (index % 4) * 23 + between(0, 12), y = 14 + Math.floor(index / 4) * 19 + between(0, 9);
    const at = .8 + index * .22;
    pair.style.cssText = `left: ${x.toFixed(1)}vw; top: ${y.toFixed(1)}vh; --size: ${size.toFixed(1)}px; --at: ${at.toFixed(2)}s; --stay: ${(dark - .3 - at).toFixed(2)}s; --blink: ${between(-2, 0).toFixed(2)}s`;
    pair.append(element("i"), element("i"));
    return pair;
  });
  const whisper = (text, x, y, at) => {
    const say = element("div", "surprise-say surprise-timed", text);
    say.style.cssText = `left: ${x}vw; top: ${y}vh; --say-at: ${at}s; --say-dur: 1.5s`;
    return say;
  };
  const lines = pick([
    ["ARE THEY LOOKING?", "THEY'RE LOOKING.", "ACT NORMAL."],
    ["PSST. DANIEL.", "DON'T SCARE THE TYPIST.", "TOO LATE."],
    ["WHO TURNED OFF THE SUN?", "NOT ME.", "WHO SAID THAT?"]
  ]);
  const found = [["sheep", 3.6, 18, "BAA. SURPRISE."], ["cow", 4, 50, pick(["IT WAS US. MOO.", "WE COULDN'T FIND THE SWITCH.", "WERE YOU SCARED? I WAS."])], ["ender", 4, 80, "I'M WITH THEM."]];
  return [
    lightsOut(dark), ...eyes, whisper(lines[0], 24, 30, 1.7), whisper(lines[1], 58, 48, 3.1), whisper(lines[2], 36, 66, 4.5),
    ...found.map(([who, scale, x, line], index) => {
      const [wide, high] = spriteSizes[`${who}1`];
      return apparition(walker(who, scale, ".8s"), { x, top: `calc(80vh - ${Math.round(high * scale)}px)`, width: wide * scale, at: dark - .1 + index * .5, stay: 4 - index * .3, line });
    })
  ];
};

// Rare: a whole crowd of them, standing perfectly still. They all leave at once, except one.
surpriseScenes.endercrowd = () => {
  const [wide, high] = spriteSizes.ender1;
  const crowd = Array.from({ length: 11 }, (_, index) => {
    const scale = [3, 4.4, 3.6][index % 3];
    const alone = index === 5;
    const content = element("div");
    if (alone) content.append(timedLine("GUYS?", 6.8, 1.3), timedLine(pick(["GUYS?!", "THEY WERE MY RIDE.", "SO... YOU COME HERE OFTEN?"]), 8.3, 2));
    content.append(pixelSprite("ender1", scale));
    return apparition(content, { x: 5 + index * 9, top: `calc(${76 + (index % 3) * 4}vh - ${Math.round(high * scale)}px)`, width: wide * scale,
      at: .8 + (index * 7 % 11) * .3, stay: alone ? 10.6 - .8 - (index * 7 % 11) * .3 : 5.9 - (index * 7 % 11) * .3 });
  });
  return [lightsOut(6.4), ...crowd];
};

document.addEventListener("keydown", () => {
  const dark = get("pixel-surprise").querySelector(".surprise-dark");
  // The secret word's own last key, or one more letter of the exercise, shouldn't end it before it starts.
  if (!dark || performance.now() - dark.startedAt < 900) return;
  pixelToast(pick(["YOU MOVED. THEY'RE GONE.", "LIGHTS ON!", "POOF.", "THEY DON'T LIKE TYPING."]));
}, true);

everydayScenes.push("enderblink", "endercloser", "endereyes");
rareScenes.push("endercrowd");
rareCheers.endercrowd = "DON'T LOOK UP!";
funWords.ender = [["enderblink", "endercloser", "endereyes", "endercrowd"], "BLINK BLINK!"];
funWords.creepy = [["endercloser", "endereyes", "endercrowd"], "SOMEONE'S HERE..."];
funWords.eeepy = [["endercloser", "endereyes", "endercrowd"], "CREEEEEPY!"]; // creeepy, creeeepy, creeeeepy...
funWords.spooky = [["endereyes"], "WHO'S THERE?"];
secretCheers.push("BLINK BLINK!", "BEHIND YOU!");

// ---- The watcher -----------------------------------------------------------------------------------
// Now and then he just stands beside the page and stares, without a word. Get the mouse near him, or keep typing for
// a bit, and he's gone. He's one still picture on the backdrop, so he costs nothing while he stands there.
let watcher = null;
function watcherLeaves() {
  if (!watcher) return;
  const { node, x, y, timer } = watcher;
  watcher = null;
  clearTimeout(timer);
  const puff = Array.from({ length: 10 }, () => {
    const bit = element("div", "surprise-spark");
    bit.style.cssText = `left: ${Math.round(x + between(-20, 20))}px; top: ${Math.round(y + between(-50, 50))}px; --c: ${pick(["#d65cff", "#f6c8ff", "#7b4fc9"])}; --dx: ${Math.round(between(-50, 50))}px; --dy: ${-Math.round(between(10, 80))}px; --delay: 0s`;
    return bit;
  });
  node.replaceWith(...puff);
  setTimeout(() => puff.forEach((bit) => bit.remove()), 2500);
}
function watcherAppears() {
  if (watcher || !peeksAllowed() || document.hidden) return;
  const margin = (innerWidth - Math.min(1176, innerWidth - 64)) / 4;
  if (margin < 60) return;
  const scale = 4, [wide, high] = spriteSizes.ender1;
  const x = chance(.5) ? innerWidth - margin : margin, bottom = 66;
  const node = element("div", "pixel-watcher");
  node.style.cssText = `left: ${Math.round(x - wide * scale / 2)}px; bottom: ${bottom}px`;
  node.append(pixelSprite("ender1", scale));
  get("pixel-pond").append(node);
  watcher = { node, x, y: innerHeight - bottom - high * scale / 2, keys: 0, timer: setTimeout(watcherLeaves, 25000) };
}
(function scheduleWatcher() {
  setTimeout(() => {
    watcherAppears();
    scheduleWatcher();
  }, between(50000, 110000));
})();
document.addEventListener("keydown", () => {
  if (watcher && ++watcher.keys >= 30) watcherLeaves();
}, true);
document.addEventListener("mousemove", (event) => {
  if (watcher && Math.hypot(event.clientX - watcher.x, event.clientY - watcher.y) < 130) watcherLeaves();
}, { passive: true });

// Same rules as the other finger checks: the joke is silly, the advice is real and matches the keyboard guide.
fingerCast.ender = () => walker("ender", 4, "1.6s");
fingerWarnings.push(
  { who: "ender", line: "Don't look at me. Don't look at the keyboard either. Eyes on the screen, and we stay friends." },
  { who: "ender", line: "I teleport. Your fingers don't. Reach for the key, then glide back home to A S D F and J K L ;." },
  { who: "ender", line: "I pick up one block at a time, carefully. Same with keys: get them right first, speed comes later." },
  { who: "ender", keys: "e", line: "E is for Ender, and for your LEFT MIDDLE finger. Wrong finger and I take one of your blocks. Just one." },
  { who: "ender", line: "I'm behind you. Don't look. Don't look at the keyboard either. Just feel for the bumps on F and J." },
  { who: "ender", line: "It's very quiet in here. Light taps, please. Loud typing wakes the others." },
  { who: "ender", line: "I've been watching your fingers. All ten of them. Bring each one back to the home row, or I'll keep counting." },
  { who: "ender", keys: "n", line: "N is for NIGHT, and for your RIGHT INDEX finger. Down from J, then back. Quickly. Before it gets dark." },
  { who: "ender", keys: "k", line: "K is your RIGHT MIDDLE finger's key. I put a block on it once. Nobody noticed. Don't tell." }
);
