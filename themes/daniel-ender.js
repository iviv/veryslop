"use strict";

// Block world's Enderman, a fan cameo: his sprite, his teleporting scene, the secret word ENDER and his finger
// checks. Loads after daniel.js and adds to its lists.

// Adds a two-frame pixel sprite, `${name}1` and `${name}2`, for walker() and pixelSprite(). Each row is a string
// with one character per pixel ("." is empty), each character a key of `ink`. Also used by daniel-ghast.js.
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

// One body, two sets of legs for the two walking frames.
addPixelSprite("ender", { k: "#2b2b2b", e: "#1c1a24", E: "#0c0b10", v: "#d65cff", V: "#f6c8ff" }, [
  ".kkkkkkkkkk", ".keeeeeeeeEk", ".keeeeeeeeEk", ".keeeeeeeeEk", ".kevVveevVvk", ".keeeeeeeeEk", ".keeeeeeeeEk", ".kkkkkkkkkkk",
  "..eeeeeeee", "..e.eeEe.e", "..e.eeEe.e", "..e.eeEe.e", "..e.eeEe.e", "..e.eeEe.e", "..e.eeEe.e", "..e.eEEe.e", "..e.e..e.e",
  "..e.e..e.e", "..e.e..e.e", "..E.e..e.E"
], [
  ["....e..e", "....e..e", "....e..e", "....e..e", "....e..e", "....e..e", "....e..e", "....e..e", "....e..e", "....E..E"],
  ["....e..e", "....e..e", "....e..e", "...e....e", "...e....e", "...e....e", "..e......e", "..e......e", "..e......e", "..E......E"]
]);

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
everydayScenes.push("enderblink");
funWords.ender = [["enderblink"], "BLINK BLINK!"];
secretCheers.push("BLINK BLINK!");

// Same rules as the other finger checks: the joke is silly, the advice is real and matches the keyboard guide.
fingerCast.ender = () => walker("ender", 4, "1.6s");
fingerWarnings.push(
  { who: "ender", line: "Don't look at me. Don't look at the keyboard either. Eyes on the screen, and we stay friends." },
  { who: "ender", line: "I teleport. Your fingers don't. Reach for the key, then glide back home to A S D F and J K L ;." },
  { who: "ender", line: "I pick up one block at a time, carefully. Same with keys: get them right first, speed comes later." },
  { who: "ender", keys: "e", line: "E is for Ender, and for your LEFT MIDDLE finger. Wrong finger and I take one of your blocks. Just one." },
  { who: "ender", keys: "k", line: "K is your RIGHT MIDDLE finger's key. I put a block on it once. Nobody noticed. Don't tell." }
);
