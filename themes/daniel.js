"use strict";

// Block world, Daniel's theme: tips with secret words, surprise scenes after flawless runs, secret words and cheat mode.

// In block world, every third tip or so lets Daniel in on a secret word.
const takeDanielTip = shuffledBag([
  "Daniel secret: type OINK for pigs. Lots of pigs.",
  "Daniel secret: type ZOMBIE and watch that wall.",
  "Daniel secret: the dolphins come when you type DOLPHIN.",
  "Daniel secret: type GARY. Gary is a dolphin. Gary is confused.",
  "Daniel secret: type LLAMA. Or ALPACA. They can't agree which.",
  "Daniel secret: type SQUID. Bring a towel.",
  "Daniel secret: type FLOSS or DAB to start a dance-off.",
  "Daniel secret: type DISCO. The pigs brought sunglasses.",
  "Daniel secret: type PARTY to invite everybody.",
  "Daniel secret: feeling brave? Type CHAOS.",
  "Daniel secret: type ENDER. Try not to stare.",
  "Daniel secret: type GHAST. It will be SO thrilled. (It won't.)",
  "Daniel secret: type CREEPER. Bring tissues.",
  "Daniel secret: type SMART or OCELOT for a fun fact.",
  "Daniel secret: type VILLAGER or STEVE. Hrrm. Indubitably.",
  "Daniel secret: type PUPPY or WOLF. Warning: cuteness.",
  "Daniel secret: type GENIUS to meet the Ocelot Academy.",
  "Daniel secret: type SHEEP and try to stay awake.",
  "Daniel secret: type COW. Watch the sky.",
  "Daniel secret: type FISH. They lost the water.",
  "Daniel secret: type POLAR or BEAR. Bring a scarf.",
  "Daniel secret: type FARM and everybody comes along.",
  "Daniel secret: type JOKE. You have been warned.",
  "Daniel secret: type CREEPY. Or don't. They can wait.",
  "If someone tall is standing in the corner of the screen, just keep typing.",
  "Finish with zero typos and something silly happens."
]);

// ---- Block world surprises ----------------------------------------------------------------
// After a typo-free finish with the block world theme on, a short scene plays over the page.
// Everyday scenes rotate (never the same twice in a row); about one in ten is a rare scene, and every
// fifth flawless finish in a row always is. Some scenes hide small extras that only show up now and then.
const spriteSizes = {"grass":[12,12],"lava":[12,12],"diamondore":[12,12],"goldore":[12,12],"emeraldore":[12,12],"redore":[12,12],"gem":[12,9],"emerald":[8,9],"heart":[9,8],"apple":[10,11],"torch":[8,12],"chest":[12,10],"potion":[10,12],"cake":[12,11],"bread":[12,7],"bucket":[12,9],"bomb":[11,11],"slime":[10,10],"pig":[12,11],"chick":[10,10],"fish":[12,6],"mushroom":[10,10],"flower":[7,9],"star":[9,9],"coin":[8,8],"carrot":[10,11],"cookie":[8,8],"sword":[13,14],"pickaxe":[13,10],"arrow":[16,5],"xp":[5,5],"dragonup":[31,20],"dragondown":[31,20],"rider1":[15,16],"rider2":[15,16],"stonepick":[13,10],"crown":[7,5],"dcoin":[8,8],"zombie1":[16,19],"zombie2":[16,19]};
Object.assign(spriteSizes, {"dolphin":[26,12],"shades":[12,3],"hat":[5,6],"brick":[12,12],"blockpig1":[25,20],"blockpig2":[25,20],"zwalk1":[18,29],"zwalk2":[18,29],"bwalk1":[15,21],"bwalk2":[15,21],"zfloss1":[21,29],"zfloss2":[21,29],"zfloss3":[21,29],"bfloss1":[17,21],"bfloss2":[17,21],"bfloss3":[17,21],"vwalk1":[16,34],"vwalk2":[16,34],"vdab1":[23,34],"vdab2":[23,34],"wing1":[12,8],"wing2":[12,8]});

// The sheet made by make-cast.mjs has two poses per row, separated by one transparent unit. Where each pose is
// on it: [x, y, width, height].
const castSheet = "themes/daniel-cast.webp?v=202612222240";
const castFrames = {};
(() => {
  const rows = [
    ["ocelot", 19, 17], ["wolf", 19, 17], ["creeper", 11, 19],
    ["ender", 12, 30], ["ghast", 16, 18], ["blaze", 14, 17],
    ["cow", 21, 20], ["sheep", 20, 19], ["polarbear", 23, 17], ["fish", 17, 12],
    ["llama", 19, 27], ["alpaca", 18, 22], ["squid", 16, 23]
  ];
  const column = Math.max(...rows.map(([, w]) => w)) + 1;
  let y = 0;
  for (const [name, width, height] of rows) {
    for (let i = 0; i < 2; i++) {
      spriteSizes[`${name}${i + 1}`] = [width, height];
      castFrames[`${name}${i + 1}`] = [i * column, y, width, height];
    }
    y += height + 1;
  }
  castFrames.sheet = [column * 2, y];
})();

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

// One frame of a sprite. Most are a <use> of the vector art in the defs. A pose from the cast sheet gets its
// own <image> in a nested <svg> that crops it, because a bitmap reached through <use> can be dropped for a
// frame or two whenever the browser redraws it, and the walk cycle redraws it several times a second.
function spriteFrame(id) {
  const ns = "http://www.w3.org/2000/svg";
  const cast = castFrames[id];
  if (!cast) {
    const use = document.createElementNS(ns, "use");
    use.setAttribute("href", `#p-${id}`);
    return use;
  }
  const [x, y, width, height] = cast;
  const frame = document.createElementNS(ns, "svg");
  frame.classList.add("cast-frame");
  frame.setAttribute("width", width);
  frame.setAttribute("height", height);
  frame.setAttribute("viewBox", `${x} ${y} ${width} ${height}`);
  const image = document.createElementNS(ns, "image");
  image.setAttribute("href", castSheet);
  image.setAttribute("width", castFrames.sheet[0]);
  image.setAttribute("height", castFrames.sheet[1]);
  frame.append(image);
  return frame;
}

const everydayScenes = ["zombie", "dragon", "treasure", "slime", "fireworks", "parade", "slimes",
  "wallbreak", "flyingpigs", "pigdisco", "dolphins", "pigtower", "dance", "pigriders"];
const rareScenes = ["stampede", "jackpot", "squad", "pigrain", "zombieparty"];
const surpriseCheers = ["FLAWLESS!", "NO TYPOS!", "PERFECT RUN!", "CLEAN!", "GG!", "SMOOTH!", "NAILED IT!", "HIGH FIVE!"];
const secretCheers = ["DANIEL MODE!", "SPEEDRUN?!", "KEYBOARD WIZARD", "+100 XP", "LEGENDARY!", "OINK OINK!", "EEE EEE!", "BRAAAINS!",
  "SECRET UNLOCKED!", "SHHH! DON'T TELL!"];
const takeDolphinLine = shuffledBag([
  "EEE EEE! (THAT MEANS HI)", "I CAN'T SPELL DOLPHIN", "IS THIS LAVA? SPICY!", "I FORGOT HOW TO SWIM",
  "WHAT IF FISH ARE JUST WET BIRDS", "I TYPE WITH MY NOSE", "WHO TURNED OFF THE OCEAN?", "I AM 90% SPLASH",
  "BUBBLES ARE JUST AIR HUGS", "I ATE A KEYBOARD. CRUNCHY.", "WAIT, WHERE'S THE WATER?", "I'M A FISH! (I'M NOT)",
  "QWERTY? MORE LIKE SQUIRTY", "MY BRAIN IS ONE BIG BUBBLE", "I LOST A RACE TO A ROCK", "THE SEA IS JUST BIG SOUP",
  "HELLO, I AM A BANANA", "I THINK I LEFT THE OVEN ON", "I CAN COUNT TO POTATO", "I'M NOT WET, YOU'RE WET",
  "DO PIGS SWIM? ASKING FOR A PIG", "I SNEEZED AND MADE A WAVE",
  "SEAWEED IS JUST OCEAN SALAD", "MY FAVORITE KEY IS EEE", "WHY IS THE FLOOR SO HOT?", "I TRIED TO HIGH FIVE. NO HANDS.",
  "I HAD A FIN-TASTIC IDEA. LOST IT.", "I'M ON A SEE-FOOD DIET",
  "I'M NOT LAZY, I'M ENERGY SAVING", "MY HOMEWORK GOT WET. TRUE STORY", "I GOT A B IN SWIMMING", "IF I HAD ARMS I'D DAB",
  "MY WI-FI IS UNDERWATER", "I'M FLUENT IN BUBBLE",
  "HAS ANYONE SEEN GARY?", "I'M GARY. I THINK.", "I THOUGHT I WAS A SUBMARINE", "MY BLOWHOLE JUST SAID A WORD",
  "I'M ALLERGIC TO WATER. OH NO.", "WHO PUT SALT IN THE SEA?", "I GOT LOST IN A PUDDLE", "ARE LEGS HEAVY?",
  "I MARRIED A BOAT ONCE", "THIS ISN'T MY OCEAN", "MY BEST FRIEND IS A BUCKET", "I CAN SMELL TUESDAY",
  "I TAUGHT A CRAB TO WALK. SIDEWAYS. OOPS.", "THE MOON OWES ME A FISH", "I PUT MY HAT ON A SHARK. HIS HAT NOW.",
  "SHRIMP ARE JUST SEA COMMAS", "UP IS JUST DOWN WITH CONFIDENCE", "I CAN FLY! NO I CAN'T! BYE!",
  "I HAVE A MEETING WITH A CLAM", "HOW DO YOU TURN OFF THE WET?", "I WON HIDE AND SEEK. IN 2019. STILL HIDING.",
  "MY OTHER FIN IS A FERRARI", "DO KEYBOARDS BITE? THIS ONE DID.", "I FORGOT WHY I JUMPED"
]);
const typoLines = ["OOPS! ME TOO. FLIPPERS.", "TYPO? I CALL THAT JAZZ.", "THAT KEY WAS SLIPPERY", "EVEN DOLPHINS MISS KEYS",
  "SHAKE IT OFF! EEE!", "I TYPE WITH MY NOSE, SO...", "IT'S FINE. I'M WET.",
  "MY FLIPPER SLIPPED TOO!", "TYPOS ARE JUST TINY SPLASHES", "YOU'RE DOING GREAT! EEE!", "KEEP GOING! I BELIEVE!"];
const zombieLines = ["OOPS. WRONG DOOR.", "SORRY ABOUT YOUR WALL!", "IS DANIEL HOME?", "I CAME FOR THE TYPOS",
  "HEEERE'S ZOMBIE!", "I'LL PAY FOR THAT. NOT.", "WHO PUT A WALL THERE?",
  "KNOCK KNOCK. TOO LATE.", "DOES THIS WALL COME IN BLUE?", "I'M HERE FOR THE SNACKS"];
let lastSurprise = null;
let surpriseTimer = null;
let flawlessStreak = 0;
const chance = (odds) => Math.random() < odds;
const between = (low, high) => low + Math.random() * (high - low);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const scenesAllowed = () => settings.festive === "pixel" && !reducedMotion.matches;
// How far the middle of the empty space beside the page is from the edge of the window.
const sideMargin = () => (innerWidth - Math.min(1176, innerWidth - 64)) / 4;

function pixelSprite(name, scale, frames) {
  const [width, height] = spriteSizes[frames ? `${name}1` : name] ?? spriteSizes[`${name}up`];
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("width", width * scale);
  svg.setAttribute("height", height * scale);
  svg.setAttribute("shape-rendering", "crispEdges");
  (frames ?? [name]).forEach((id, index) => {
    const use = spriteFrame(id);
    if (frames) use.classList.add(index ? "frame-b" : "frame-a");
    svg.append(use);
  });
  return svg;
}

function surpriseRunner(content, { top, dur, delay = 0, leftward = false, bubble = null }) {
  const runner = element("div", leftward ? "surprise-runner leftward" : "surprise-runner");
  runner.style.cssText = `--top: ${top}; --dur: ${dur}s; --delay: ${delay}s`;
  if (bubble) runner.append(element("span", "surprise-bubble", bubble));
  runner.append(content);
  return runner;
}

// A line that shows for a while during a scene, over whoever it is added to.
function timedLine(text, at, dur = 2.4, wrap = 240) {
  const bubble = element("span", "surprise-bubble wrap surprise-timed", text);
  bubble.style.cssText = `--say-at: ${at}s; --say-dur: ${dur}s; --wrap: ${wrap}px`;
  return bubble;
}

// A walker with their lines, going along the ground.
function stroller(who, scale, { lines = [], frame = ".32s", dur = 9, delay = 0, leftward = false } = {}) {
  const body = element("div");
  body.append(...lines, walker(who, scale, frame));
  return surpriseRunner(body, { top: `calc(80vh - ${Math.round(spriteSizes[`${who}1`][1] * scale)}px)`, dur, delay, leftward });
}

// A big comic-book word (BOOM!) that pops up around a point.
function popWord(text, left, top, at) {
  const pop = element("div", "surprise-pop", text);
  pop.style.cssText = `left: ${left}; top: ${top}; --pop-at: ${at}s`;
  return pop;
}

// One glowing bit of a burst: it flies off by `dx`, `dy` pixels and fades.
function spark({ left, top, colour, dx, dy, delay }) {
  const bit = element("div", "surprise-spark");
  bit.style.cssText = `left: ${left}; top: ${top}; --c: ${colour}; --dx: ${Math.round(dx)}px; --dy: ${Math.round(dy)}px; --delay: ${delay}s`;
  return bit;
}

// Something someone wears or carries, in pixels from their top left corner. `wearer` is a .surprise-props.
function addProp(wearer, prop, x, y) {
  prop.classList.add("surprise-prop");
  prop.style.left = `${x}px`;
  prop.style.top = `${y}px`;
  wearer.append(prop);
}

function fallingLoot(x, delay, dur, drift, name = pick(["coin", "coin", "gem", "emerald", "heart", "star", "xp"]), top = null) {
  const item = element("div", "surprise-drop");
  item.style.cssText = `left: ${x}; top: ${top ?? (name === "xp" ? "-20px" : "-40px")}; --delay: ${delay}s; --dur: ${dur}s; --drift: ${drift}px`;
  item.append(pixelSprite(name, name === "xp" ? 5 : 4));
  return item;
}

const hopping = (name, scale, extra = null) => {
  const hop = element("div", "surprise-hop");
  hop.append(pixelSprite(name, scale));
  if (extra) hop.append(extra);
  return hop;
};
const bouncing = (scale, delay = 0) => {
  const slime = element("div", "surprise-bounce");
  slime.style.animationDelay = `${delay}s`;
  slime.append(pixelSprite("slime", scale));
  return slime;
};

function dragonWith(rider) {
  const dragon = element("div");
  dragon.style.cssText = "position: relative; transform: scaleX(-1)";
  dragon.append(pixelSprite("dragon", 4, ["dragonup", "dragondown"]));
  if (rider) {
    const chick = pixelSprite("chick", 2.5);
    chick.classList.add("surprise-rider");
    dragon.append(chick);
  }
  return dragon;
}

// Loot dropped along a flight path, timed to fall from under whoever is flying over that spot.
const lootTrail = (count, top, flight, special = false) => Array.from({ length: count }, (_, i) => {
  const share = 1 - (i + .5) / count;
  const name = special && i === Math.floor(count / 2) ? "dcoin" : undefined;
  return fallingLoot(`${Math.round(share * 100)}vw`, (1 - share) * flight * .94 + .3, 2.8 + Math.random() * .8, Math.round(Math.random() * 40 - 20), name, top);
});

function fireworks(count, heart) {
  const colours = ["#ff5a5a", "#ffd83a", "#5ff0e6", "#7ed957", "#d97be0", "#ff9a3c"];
  const parts = [];
  for (let i = 0; i < count; i++) {
    const x = 12 + (76 / (count - 1)) * i + (Math.random() * 6 - 3);
    const rise = Math.round(innerHeight * (.42 + Math.random() * .22));
    const launch = i * .75 + Math.random() * .3;
    const climb = 1.3;
    const rocket = element("div", "surprise-rocket");
    rocket.style.cssText = `left: ${x}vw; top: calc(100vh - 20px); --rise: ${rise}px; --dur: ${climb}s; --delay: ${launch}s`;
    parts.push(rocket);
    const colour = pick(colours);
    const shape = heart && i === Math.floor(count / 2);
    const sparks = shape ? 24 : 16;
    for (let s = 0; s < sparks; s++) {
      const angle = (s / sparks) * Math.PI * 2;
      // A heart-shaped burst follows the classic heart curve; the others are rings.
      const [dx, dy] = shape
        ? [16 * Math.sin(angle) ** 3 * 5.5, -(13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle)) * 5.5]
        : [Math.cos(angle) * (70 + Math.random() * 30), Math.sin(angle) * (70 + Math.random() * 30)];
      parts.push(spark({ left: `${x}vw`, top: `calc(100vh - 20px - ${rise}px)`, colour: shape ? "#ff5a7a" : colour, dx, dy, delay: launch + climb }));
    }
  }
  return parts;
}

// A sprite that loops through four frames in the given order (a frame may repeat), `step` seconds each.
function loopSprite(base, order, scale, step) {
  const svg = pixelSprite(base, scale, [`${base}1`, `${base}2`]);
  svg.replaceChildren();
  svg.classList.add("surprise-frames");
  svg.style.setProperty("--cycle", `${order.length * step}s`);
  order.forEach((frame, index) => {
    const use = spriteFrame(`${base}${frame}`);
    use.style.setProperty("--at", `${-((order.length - index) % order.length) * step}s`);
    svg.append(use);
  });
  return svg;
}

// The blocky sprites face the viewer and to the left; this turns one to face right.
function facingRight(node) {
  const flip = element("div", "surprise-flip");
  flip.append(node);
  return flip;
}

// How each member of the cast moves on top of its two poses, in sprite units and seconds: walkers rise a little
// in the middle of every step, and the floaters (ghast, blaze, fish, squid) drift up and down on a slow wave of their own.
const castMotion = {
  ocelot: { step: .35 }, wolf: { step: .4 }, creeper: { step: .25 }, ender: { step: .3 },
  cow: { step: .3 }, sheep: { step: .4 }, polarbear: { step: .25 }, llama: { step: .35 }, alpaca: { step: .4 }, fish: { float: .6, wave: 1.7 },
  squid: { float: .8, wave: 2 }, ghast: { float: .7, wave: 2.6 }, blaze: { float: .45, wave: 1.3, step: .1 }
};
const castSprites = new Set();
let castLoop = null;
const castImage = new Image();
castImage.src = castSheet;
const castReady = castImage.decode().then(() => true, () => true);

// A cast member drawn on a canvas, so a pose change is one redraw of pixels that are already decoded, and nothing
// is ever hidden and shown again (two layers swapping opacity blinked in Firefox). `frame` is how long each pose
// holds, as in walker(). Inside the surprise stage it slows down with the rest of the scene (playSlowly).
function castWalker(base, scale, frame) {
  const [width, height] = spriteSizes[`${base}1`];
  const motion = castMotion[base] ?? {};
  const pad = Math.ceil((motion.float ?? 0) + (motion.step ?? 0)) + 1; // headroom for rising, in sprite units
  const canvas = document.createElement("canvas");
  canvas.className = "cast-sprite";
  canvas.style.width = `${width * scale}px`;
  canvas.style.height = `${(height + pad) * scale}px`;
  canvas.style.marginTop = `${-pad * scale}px`;
  const ratio = Math.min(3, Math.max(1, devicePixelRatio || 1));
  canvas.width = Math.round(width * scale * ratio);
  canvas.height = Math.round((height + pad) * scale * ratio);
  const sprite = { canvas, base, width, height, pad, unit: scale * ratio, hold: parseFloat(frame) || .32, motion,
    clock: Math.random() * 10, seen: false, born: performance.now(), drawn: null };
  castSprites.add(sprite);
  drawCast(sprite);
  if (!castLoop) castLoop = requestAnimationFrame(tickCast);
  return canvas;
}

function drawCast(sprite) {
  const { canvas, base, width, height, pad, unit, hold, motion, clock } = sprite;
  const still = reducedMotion.matches;
  const pose = still ? 1 : Math.floor(clock / hold) % 2 + 1;
  // Rise and settle once per pose: highest halfway through the step, back on the ground as the feet swap.
  let lift = still ? 0 : (motion.step ?? 0) * Math.sin(Math.PI * ((clock / hold) % 1));
  if (!still && motion.float) lift += motion.float * (.5 + .5 * Math.sin((2 * Math.PI * clock) / motion.wave));
  const y = Math.round((pad - lift) * unit * 4) / 4;
  const key = `${pose} ${y}`;
  if (key === sprite.drawn || !castImage.complete || !castImage.naturalWidth) return;
  const [sx, sy] = castFrames[`${base}${pose}`];
  const k = castImage.naturalWidth / castFrames.sheet[0];
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(castImage, sx * k, sy * k, width * k, height * k, 0, y, width * unit, height * unit);
  sprite.drawn = key;
}

let castLast = null;
function tickCast(now) {
  const dt = castLast === null ? 0 : Math.min(.1, (now - castLast) / 1000);
  castLast = now;
  for (const sprite of castSprites) {
    if (sprite.canvas.isConnected) sprite.seen = true;
    else if (sprite.seen || now - sprite.born > 3000) { castSprites.delete(sprite); continue; }
    sprite.clock += dt * (sprite.canvas.closest(".pixel-surprise") ? sceneSpeed : 1);
    drawCast(sprite);
  }
  // Nothing moves with reduced motion, so one drawing is enough.
  if (reducedMotion.matches && castImage.complete) castSprites.clear();
  castLoop = castSprites.size ? requestAnimationFrame(tickCast) : null;
  if (!castLoop) castLast = null;
}
castReady.then(() => castSprites.forEach(drawCast));

const walker = (base, scale, frame = ".32s") => {
  if (castMotion[base]) return castWalker(base, scale, frame);
  const sprite = pixelSprite(base, scale, [`${base}1`, `${base}2`]);
  sprite.style.setProperty("--frame", frame);
  return sprite;
};

// A blocky pig, with optional sunglasses, a party hat, wings, or a baby zombie riding on its back.
function blockPig(scale, { walk = true, shades = false, hat = false, wings = false, rider = false } = {}) {
  const wrap = element("div", "surprise-props");
  wrap.append(walk ? walker("blockpig", scale) : pixelSprite("blockpig1", scale));
  const prop = (sprite, x, y) => addProp(wrap, sprite, x * scale, y * scale);
  if (shades) prop(pixelSprite("shades", scale), 0, 7);
  if (hat) prop(pixelSprite("hat", scale), 3.5, -2);
  if (wings) prop(walker("wing", scale, ".3s"), 11, -6);
  if (rider) prop(walker("bwalk", scale * .8, ".26s"), 9, -12);
  return wrap;
}

// A dolphin leaps out of the bottom of its layer and dives back in, maybe saying something silly at the top.
function dolphinLeap({ x, span, height, at = 0, leap = 2.6, line = null, scale = 4, wrap = 0 }) {
  const sideways = element("div", "surprise-leap-x");
  sideways.style.cssText = `left: ${Math.round(x)}px; top: 100%; --span: ${Math.round(span)}px; --leap: ${leap}s; --at: ${at}s`;
  const upDown = element("div", "surprise-leap-y");
  upDown.style.setProperty("--height", `${Math.round(height)}px`);
  const tilt = element("div", "surprise-leap-r");
  tilt.style.setProperty("--tilt", span > 0 ? "38deg" : "-38deg");
  const sprite = pixelSprite("dolphin", scale);
  tilt.append(span > 0 ? sprite : facingRight(sprite));
  if (line) {
    const bubble = element("span", wrap ? "surprise-bubble wrap" : "surprise-bubble", line);
    bubble.style.cssText = `--say-at: ${at + leap * .16}s; --say-dur: ${leap * .82}s${wrap ? `; --wrap: ${wrap}px` : ""}`;
    upDown.append(bubble);
  }
  upDown.append(tilt);
  sideways.append(upDown);
  const middle = 13 * scale;
  const splash = (left, delay) => Array.from({ length: 9 }, () => spark({
    left: `${Math.round(left)}px`, top: "calc(100% - 12px)", colour: pick(["#5ff0e6", "#ffffff", "#8fd3ff"]),
    dx: between(-50, 50), dy: -between(70, 150), delay
  }));
  return [sideways, ...splash(x + middle, at + .1), ...splash(x + span + middle, at + leap - .15)];
}

// A zombie walks up to a brick wall, knocks, smashes straight through it, and a crowd follows through the hole.
function wallBreak(crowd = ["baby", "baby"]) {
  const scale = 4, size = 12 * scale, rows = 4, cols = 2;
  const floor = Math.round(innerHeight * .8);
  const wallX = Math.round(innerWidth * .58);
  const dur = 8.6, breakAt = dur * .46;
  const wall = element("div", "surprise-wall");
  wall.style.cssText = `left: ${wallX}px; top: ${floor - rows * size}px; width: ${cols * size}px; height: ${rows * size}px; --shake-at: ${dur * .32 + .1}s`;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const brick = element("div", "surprise-brick");
      brick.style.cssText = `position: absolute; left: ${col * size}px; top: ${row * size}px; --break-at: ${breakAt}s; --dx: ${Math.round(between(-80, 320))}px; --up: ${-Math.round(between(40, 200))}px; --rot: ${Math.round(between(-420, 420))}deg`;
      brick.append(pixelSprite("brick", scale));
      wall.append(brick);
    }
  }
  const zombieWidth = 18 * scale, zombieHeight = 29 * scale;
  const zombie = element("div", "surprise-walk");
  zombie.style.cssText = `--top: ${floor - zombieHeight}px; --dur: ${dur}s; --stop: ${wallX - zombieWidth + 12}px`;
  const after = element("span", "surprise-bubble surprise-timed", pick(zombieLines));
  after.style.cssText = `--say-at: ${breakAt + .5}s; --say-dur: ${dur - breakAt - 1}s`;
  zombie.append(after, facingRight(walker("zwalk", scale, ".34s")));
  const knock = element("div", "surprise-say surprise-timed", pick(["KNOCK KNOCK!", "ANYBODY HOME?", "LITTLE PIG, LET ME IN!"]));
  knock.style.cssText = `left: ${wallX - zombieWidth / 2}px; top: ${floor - zombieHeight - 46}px; translate: -50% 0; --say-at: ${dur * .3}s; --say-dur: ${dur * .16}s`;
  const boom = popWord(pick(["BOOM!", "CRASH!", "KA-POW!", "SMASH!"]), `${wallX + size}px`, `${floor - rows * size - 30}px`, breakAt);
  const dust = Array.from({ length: 14 }, () => spark({
    left: `${wallX + size}px`, top: `${floor - Math.round(between(20, rows * size))}px`, colour: pick(["#b0a89a", "#d8c3a5", "#8a8a8a"]),
    dx: between(-120, 160), dy: -between(40, 140), delay: breakAt
  }));
  const followers = crowd.map((kind, index) => {
    const [content, height] = {
      baby: () => [walker("bwalk", 3.4, ".24s"), 21 * 3.4],
      zombie: () => [walker("zwalk", 3.4, ".34s"), 29 * 3.4],
      villager: () => [walker("vwalk", 3.4, ".3s"), 34 * 3.4],
      pig: () => [blockPig(3, { hat: true }), 20 * 3]
    }[kind]();
    const bubble = index === 0 ? pick(["WAIT FOR US!", "ME TOO! ME TOO!", "IS THIS THE PARTY?"]) : null;
    return surpriseRunner(facingRight(content), { top: `${floor - Math.round(height)}px`, dur: 4.6, delay: breakAt + .2 + index * .42, bubble });
  });
  return [wall, knock, boom, zombie, ...dust, ...followers];
}

function dolphinShow() {
  const width = innerWidth;
  return [
    { x: width * .06, span: width * .26, at: 0 },
    { x: width * .8, span: -width * .26, at: 1.4 },
    { x: width * .3, span: width * .24, at: 2.8 },
    { x: width * .64, span: -width * .22, at: 4.2 }
  ].flatMap((leap) => dolphinLeap({ ...leap, height: innerHeight * between(.5, .62), line: takeDolphinLine() }));
}

function flyingPigs() {
  return [0, 1, 2].map((index) => {
    const bob = element("div", "surprise-bob");
    bob.style.animationDelay = `${-index * .25}s`;
    bob.append(blockPig(index === 1 ? 3.2 : 2.6, { walk: false, wings: true, shades: index === 2 }));
    const bubble = index === 0 ? pick(["WHEN PIGS FLY!", "I BELIEVE I CAN FLY", "LOOK MA, NO HANDS!", "OINK! I'M A BIRD NOW", "PLANE? NO. PIG.", "WHERE ARE THE BRAKES?", "I ATE A CLOUD. NEEDS SALT."]) : index === 2 ? "WHEEE!" : null;
    return surpriseRunner(bob, { top: `${16 + index * 15}vh`, dur: 7.4 - index * .5, delay: index * .8, leftward: true, bubble });
  });
}

const surpriseScenes = {
  // A zombie walks into a brick wall, then right through it. Baby zombies follow through the hole.
  wallbreak: () => wallBreak(chance(.3) ? ["baby", "baby", "baby"] : ["baby", "baby"]),
  // Pigs with wings fly over.
  flyingpigs: flyingPigs,
  // Pigs in sunglasses (and party hats) dance under disco lights.
  pigdisco: () => {
    const set = element("div", "surprise-set");
    const lights = Array.from({ length: 22 }, () => {
      const light = element("div", "surprise-blink");
      light.style.cssText = `left: ${Math.round(between(2, 96))}vw; top: ${Math.round(between(4, 90))}vh; --c: ${pick(["#ff5ac8", "#5ff0e6", "#ffd83a", "#7ed957", "#d97be0"])}; --delay: ${-between(0, .5).toFixed(2)}s`;
      return light;
    });
    const pigs = [0, 1, 2, 3].map((index) => {
      const spot = element("div");
      spot.style.cssText = `left: ${10 + index * 21}vw; top: 62vh`;
      const dancer = element("div", "surprise-dance");
      dancer.style.setProperty("--delay", `${-index * .2}s`);
      dancer.append(blockPig(3, { shades: true, hat: index % 2 === 1 }));
      if (index === 1) spot.append(element("span", "surprise-bubble", pick(["OINK OINK, BABY!", "DEAL WITH IT.", "SNOUT GROOVE!", "MUD IS MY DANCE FLOOR", "I CAN'T SEE A THING.", "WHO TURNED OFF THE SUN?"])));
      spot.append(dancer);
      return spot;
    });
    set.append(element("div", "surprise-disco"), ...lights, ...pigs);
    return [set];
  },
  // Dolphins leap across the bottom of the screen, each saying something silly.
  dolphins: dolphinShow,
  // Pigs drop out of the sky into a tower, which wobbles and falls over.
  pigtower: () => {
    const scale = 3, step = 13 * scale, count = 5;
    const tower = element("div", "surprise-tower");
    tower.style.cssText = `left: calc(50vw - ${12 * scale}px); top: 84vh`;
    for (let index = 0; index < count; index++) {
      const drop = element("div", "surprise-stack");
      drop.style.cssText = `bottom: ${index * step}px; --delay: ${index * .65}s`;
      drop.append(blockPig(scale, { walk: false, hat: index === count - 1 }));
      if (index === count - 1) {
        const bubble = element("span", "surprise-bubble surprise-timed", pick(["I CAN SEE MY HOUSE!", "TALLEST PIG EVER!", "DON'T SNEEZE...", "WHO'S IN CHARGE HERE?", "WHOSE HOOF IS IN MY EAR?", "I NEED TO GO TO THE BATHROOM"]));
        bubble.style.cssText = `--say-at: ${index * .65 + 1}s; --say-dur: 2.4s`;
        drop.append(bubble);
      }
      tower.append(drop);
    }
    const uhOh = element("div", "surprise-say surprise-timed", "UH OH.");
    uhOh.style.cssText = `left: calc(50vw + 70px); top: calc(84vh - ${count * step + 60}px); --say-at: 5.3s; --say-dur: 2s`;
    return [tower, uhOh];
  },
  // Zombies and baby zombies do the floss while a villager dabs in the middle.
  dance: () => {
    const set = element("div", "surprise-set");
    const cast = [["zfloss", 29], ["bfloss", 21], ["vdab", 34], ["bfloss", 21], ["zfloss", 29]];
    set.append(...cast.map(([base, height], index) => {
      const scale = 3.4;
      const spot = element("div");
      spot.style.cssText = `left: ${8 + index * 18}vw; top: calc(78vh - ${Math.round(height * scale)}px)`;
      const sprite = base === "vdab" ? loopSprite("vdab", [1, 2, 2, 2], scale, .3) : loopSprite(base, [1, 2, 3, 2], scale, .15);
      if (index === 0) spot.append(element("span", "surprise-bubble", pick(["FLOSS TIME!", "MY HIPS DON'T LIE", "BRAINS? NO. MOVES.", "OOPS. THERE GOES MY ARM."])));
      if (base === "vdab") spot.append(element("span", "surprise-bubble", pick(["DAB!", "DAB ON 'EM!", "HMMM... DAB."])));
      if (index === 3) spot.append(element("span", "surprise-bubble", "I'M LEARNING!"));
      spot.append(sprite);
      return spot;
    }));
    return [set];
  },
  // Baby zombies race by, riding pigs.
  pigriders: () => [0, 1, 2].map((index) => surpriseRunner(blockPig(3, { rider: true }), {
    top: `${50 + index * 10}vh`, dur: 6.2, delay: index * .7, leftward: true,
    bubble: index === 0 ? pick(["GIDDY-UP, PIGGY!", "BABY ZOMBIE EXPRESS!", "YEEHAW!", "NO BRAKES!", "ARE WE THE BUS?"]) : null
  })),

  // A zombie flees from a tiny chick. Sometimes the chick wears a crown; sometimes the zombie drops a carrot.
  zombie: () => {
    const zombie = pixelSprite("zombie", 4, ["zombie1", "zombie2"]);
    zombie.style.setProperty("--frame", ".3s");
    let crown = null;
    if (chance(.3)) {
      crown = pixelSprite("crown", 2.5);
      crown.classList.add("surprise-crown");
    }
    const scene = [
      surpriseRunner(zombie, { top: "60vh", dur: 6.2, bubble: pick(["AAAH!", "RUN!", "NOPE!", "TOO FAST!", "NOT THE FACE!"]) }),
      surpriseRunner(hopping("chick", 4, crown), { top: "calc(60vh + 34px)", dur: 6.2, delay: .9 })
    ];
    if (chance(.25)) scene.push(fallingLoot("45vw", 3, 2.6, 30, "carrot", "calc(60vh + 30px)"));
    return scene;
  },
  // A dragon swoops across, dropping loot. Sometimes a chick rides along, and a golden D coin is in the loot.
  dragon: () => [surpriseRunner(dragonWith(chance(.3)), { top: "26vh", dur: 6.8, leftward: true }), ...lootTrail(11, "calc(26vh + 40px)", 6.8, chance(.2))],
  // Loot rains down. Now and then a golden D coin is hidden in it.
  treasure: () => {
    const rain = Array.from({ length: 34 }, () =>
      fallingLoot(`${Math.round(Math.random() * 96)}vw`, Math.random() * 2.4, 2.8 + Math.random() * 1.6, Math.round(Math.random() * 60 - 30)));
    if (chance(.2)) rain.push(fallingLoot(`${Math.round(20 + Math.random() * 60)}vw`, 2.6, 4.2, 0, "dcoin"));
    return rain;
  },
  // A slime boings across. Sometimes a tiny one trails far behind, asking it to wait.
  slime: () => {
    const scene = [surpriseRunner(bouncing(6), { top: "62vh", dur: 7.4, bubble: pick(["BOING!", "BLOOP!", "GG!"]) })];
    if (chance(.35)) scene.push(surpriseRunner(bouncing(2.5, .3), { top: "calc(62vh + 36px)", dur: 7.4, delay: 2.2, bubble: "WAIT!" }));
    return scene;
  },
  // Fireworks. Now and then one bursts into a heart.
  fireworks: () => [element("div", "surprise-glow"), ...fireworks(5, chance(.2))],
  // Chicks march across in single file. Sometimes the last one is the knight on his chicken.
  parade: () => {
    const scene = Array.from({ length: 6 }, (_, i) => surpriseRunner(hopping("chick", 4), { top: "calc(62vh + 20px)", dur: 7, delay: i * .55, bubble: i === 0 ? "FOLLOW ME!" : null }));
    if (chance(.25)) {
      const knight = pixelSprite("rider", 3, ["rider1", "rider2"]);
      knight.style.setProperty("--frame", ".4s");
      scene.push(surpriseRunner(knight, { top: "calc(62vh + 12px)", dur: 7, delay: 6 * .55 + .4 }));
    }
    return scene;
  },
  // A slime family: big, medium and small, each bouncing to its own beat.
  slimes: () => [
    surpriseRunner(bouncing(7), { top: "58vh", dur: 7.6, bubble: "FAMILY TRIP!" }),
    surpriseRunner(bouncing(4.5, .4), { top: "calc(58vh + 26px)", dur: 7.6, delay: .9 }),
    surpriseRunner(bouncing(2.5, .2), { top: "calc(58vh + 48px)", dur: 7.6, delay: 1.7 })
  ],

  // Rare: a stampede of chickens with the knight leading the charge.
  stampede: () => {
    const scene = [];
    for (let i = 0; i < 7; i++) {
      const knight = i % 3 === 0;
      const runner = knight ? pixelSprite("rider", 3, ["rider1", "rider2"]) : hopping("chick", 3.5);
      if (knight) runner.style.setProperty("--frame", ".3s");
      scene.push(surpriseRunner(runner, { top: `calc(${52 + (i % 3) * 7}vh + ${knight ? 0 : 10}px)`, dur: 5.6, delay: i * .35, bubble: i === 0 ? "CHAAARGE!" : null }));
    }
    return scene;
  },
  // Rare: a jackpot of gems and ore, with a giant gem in the middle.
  jackpot: () => {
    const big = element("div", "surprise-drop");
    big.style.cssText = "left: calc(50vw - 72px); top: -120px; --delay: .2s; --dur: 4.6s; --drift: 0px";
    big.append(pixelSprite("gem", 12));
    return [element("div", "surprise-glow"), big, ...Array.from({ length: 46 }, () =>
      fallingLoot(`${Math.round(Math.random() * 96)}vw`, Math.random() * 3, 2.6 + Math.random() * 1.8, Math.round(Math.random() * 50 - 25), pick(["gem", "gem", "emerald", "diamondore", "goldore", "coin"])))];
  },
  // Rare: three dragons in formation, dropping a trail of loot.
  squad: () => [
    surpriseRunner(dragonWith(chance(.5)), { top: "22vh", dur: 6.8, leftward: true }),
    surpriseRunner(dragonWith(false), { top: "12vh", dur: 6.8, delay: .6, leftward: true }),
    surpriseRunner(dragonWith(false), { top: "32vh", dur: 6.8, delay: .6, leftward: true }),
    ...lootTrail(9, "calc(22vh + 40px)", 6.8, true)
  ],
  // Rare: it rains pigs. Some wear sunglasses, some have wings (they still fall).
  pigrain: () => [element("div", "surprise-glow"), ...Array.from({ length: 26 }, () => {
    const pig = element("div", "surprise-drop");
    pig.style.cssText = `left: ${Math.round(between(0, 92))}vw; top: -90px; --delay: ${between(0, 3.2).toFixed(2)}s; --dur: ${between(2.8, 4.4).toFixed(2)}s; --drift: ${Math.round(between(-40, 40))}px`;
    const spin = element("div", "surprise-spin");
    spin.style.setProperty("--spin-dur", `${between(1, 2.4).toFixed(2)}s`);
    spin.append(blockPig(between(1.6, 2.8), { walk: false, shades: chance(.2), wings: chance(.15) }));
    pig.append(spin);
    return pig;
  })],
  // Rare: the wall comes down and everybody pours through: zombies, baby zombies, a villager and pigs in party hats.
  zombieparty: () => [...wallBreak(["baby", "pig", "villager", "baby", "zombie", "pig"]), ...fireworks(3, false)],
  // Secret word only: all at once.
  chaos: () => [...wallBreak(), ...dolphinShow(), ...flyingPigs()]
};

const rareCheers = { stampede: "STAMPEDE!", jackpot: "JACKPOT!", squad: "DRAGON SQUAD!", pigrain: "IT'S RAINING PIGS!", zombieparty: "ZOMBIE PARTY!" };

// Scenes play at this fraction of the speed their timings are written for, so there is time to read the jokes.
// Lower is slower; 1 is the original speed.
const sceneSpeed = .55;
function playSlowly(...nodes) {
  for (const node of nodes) {
    for (const animation of node.getAnimations({ subtree: true })) animation.playbackRate = sceneSpeed;
  }
}

// Empties the stage when a scene is over, but leaves anyone in the corner: they duck away by themselves.
function clearStageAfter(milliseconds) {
  clearTimeout(surpriseTimer);
  surpriseTimer = setTimeout(() => {
    get("pixel-surprise").querySelectorAll(":scope > :not(.surprise-peek)").forEach((node) => node.remove());
  }, milliseconds);
}

// Someone pops up in the bottom-right corner, says one line and ducks away. A `reply` ([who, line]) pops up after that.
function cornerPeek(who, line, reply = null) {
  const stage = get("pixel-surprise");
  stage.querySelectorAll(".surprise-peek").forEach((node) => node.remove());
  const peek = element("div", `surprise-peek ${who}`);
  peek.append(element("span", "surprise-bubble", line), who === "dolphin" ? pixelSprite("dolphin", 3) : fingerCast[who]());
  peek.addEventListener("animationend", (event) => {
    if (event.target !== peek) return;
    peek.remove();
    if (reply && scenesAllowed()) cornerPeek(...reply);
  });
  stage.append(peek);
  playSlowly(peek);
}

// Now and then after a typo, somebody turns up to say it happens to them too, or to make an empty threat.
// After a finish with typos, somebody says it went fine. The other files add most of the lines.
const typoVisitors = typoLines.map((line) => ["dolphin", line]);
const finishCheers = [];
function addBanter(who, afterTypo, afterFinish) {
  afterTypo.forEach((line) => typoVisitors.push([who, line]));
  afterFinish.forEach((line) => finishCheers.push([who, line]));
}
let typoVisitAt = -Infinity;
function typoVisit() {
  if (!scenesAllowed() || performance.now() - typoVisitAt < 25000 || !chance(.25)) return;
  typoVisitAt = performance.now();
  cornerPeek(...pick(typoVisitors));
}

// Every so often a dolphin leaps out of a lava pool beside the page and says something silly.
// It only happens when the side margins are wide enough to show it.
function ambientDolphin() {
  if (!scenesAllowed() || document.hidden) return;
  const margin = sideMargin();
  if (margin < 60) return;
  const scale = 2.5, span = 50, onRight = chance(.5);
  const center = onRight ? innerWidth - margin : margin;
  const parts = dolphinLeap({
    x: center - 13 * scale - span / 2 * (onRight ? -1 : 1), span: onRight ? -span : span, height: between(190, 270),
    leap: 2.4, line: takeDolphinLine(), scale, wrap: Math.min(170, margin * 2 - 24)
  });
  get("pixel-pond").append(...parts);
  playSlowly(...parts);
  setTimeout(() => parts.forEach((part) => part.remove()), 6500 / sceneSpeed);
}
(function scheduleDolphin() {
  setTimeout(() => {
    ambientDolphin();
    scheduleDolphin();
  }, between(14000, 26000));
})();

function pixelSurprise(name, cheer) {
  if (!scenesAllowed()) return;
  const milestone = flawlessStreak > 0 && flawlessStreak % 5 === 0;
  const choice = name ?? (milestone || chance(.1) ? pick(rareScenes) : pick(everydayScenes.filter((option) => option !== lastSurprise)));
  lastSurprise = choice;
  let text = cheer ?? rareCheers[choice] ?? pick(surpriseCheers);
  if (!cheer && flawlessStreak >= 3 && (milestone || chance(.5))) text = `x${flawlessStreak} STREAK!`;
  else if (!cheer && !rareCheers[choice] && chance(.08)) text = pick(secretCheers);
  const stage = get("pixel-surprise");
  stage.replaceChildren(element("div", "surprise-toast", text), ...surpriseScenes[choice]());
  playSlowly(stage);
  clearStageAfter(12000 / sceneSpeed);
}

// ---- Slot machine keys ------------------------------------------------------------------------
// After a typo-free finish, three neighbouring letter keys spin like the reels of a slot machine, stop one
// at a time, hold, and roll on back to their letters. About one finish in three is three of a kind and the
// keys light up; every fifth flawless finish in a row is a jackpot of golden D coins.
const slotSymbols = ["coin", "gem", "heart", "star", "apple", "cake", "slime", "pig", "diamondore"];
const slotRows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
let slotRun = null;

// Fills a reel with a strip of faces and rolls it downward from `from` to `to`: a small pull back, a fast spin,
// a braking run that overshoots a little, and a settle. A one-character face is the key's own letter;
// any other face names a sprite.
function rollReel(reel, from, to, duration, delay = 0) {
  const windup = Math.min(90, duration * .07), settle = Math.min(160, duration * .12), brake = Math.min(480, duration * .4);
  const speed = .02; // cells per millisecond at full spin
  const travel = Math.max(2, Math.round(speed * (duration - windup - settle - brake) + speed * brake / 3));
  const faces = [to, ...Array.from({ length: travel - 1 }, () => pick(slotSymbols)), from];
  const strip = element("span", "slot-strip");
  strip.style.height = `${faces.length * 100}%`;
  strip.append(...faces.map((face) => {
    const cell = element("span", "slot-cell");
    cell.append(face.length === 1 ? element("span", "slot-letter", face) : pixelSprite(face, 1));
    return cell;
  }));
  reel.replaceChildren(strip);
  // `moved` is how many cells the strip has rolled; the strip's own height is faces.length cells.
  const at = (moved) => ({ transform: `translateY(${(-(travel - moved) / faces.length * 100).toFixed(3)}%)` });
  const brakeFrom = travel - speed * brake / 3;
  return strip.animate([
    { ...at(0), easing: "ease-out" },
    { ...at(-.12), offset: windup / duration, easing: "linear" },
    { ...at(brakeFrom), offset: (duration - settle - brake) / duration, easing: "cubic-bezier(.33, 1, .68, 1)" },
    { ...at(travel + .14), offset: (duration - settle) / duration, easing: "ease-in-out" },
    at(travel)
  ], { duration, delay, fill: "both" });
}

function clearSlots() {
  if (!slotRun) return;
  slotRun.timers.forEach(clearTimeout);
  slotRun.animations.forEach((animation) => animation.cancel());
  for (const key of slotRun.keys) {
    key.classList.remove("slot-spin", "slot-win");
    key.querySelectorAll(".slot-reel, .slot-bubble").forEach((node) => node.remove());
  }
  slotRun = null;
}

// Rolls the reels back to their letters. `quick` is for a new exercise starting while they still show symbols.
function rollSlotsBack(run, quick = false) {
  if (slotRun !== run || run.rolling) return;
  run.rolling = true;
  run.timers.forEach(clearTimeout);
  run.animations.forEach((animation) => animation.cancel());
  run.animations = run.keys.map((key, index) => {
    key.classList.remove("slot-win");
    key.querySelector(".slot-bubble")?.remove();
    const reel = key.querySelector(".slot-reel");
    reel.classList.add("fading");
    return rollReel(reel, run.faces[index], run.letters[index], quick ? 260 : 700, quick ? 0 : index * 150);
  });
  Promise.all(run.animations.map((animation) => animation.finished)).then(() => {
    if (slotRun === run) clearSlots();
  }, () => {});
}

function spinSlotKeys(jackpot = false) {
  if (!scenesAllowed()) return;
  if (keyboardFigure.hidden || keyboard.getClientRects().length === 0) return;
  clearSlots();
  const row = pick(slotRows);
  const start = Math.floor(Math.random() * (row.length - 2));
  const keys = [...row.slice(start, start + 3)].map((letter) => keyMap.get(letter).key);
  const triple = jackpot || chance(.3);
  let faces = Array.from({ length: 3 }, () => pick(slotSymbols));
  if (triple) faces = Array(3).fill(jackpot ? "dcoin" : faces[0]);
  else if (faces[0] === faces[1] && faces[1] === faces[2]) faces[2] = pick(slotSymbols.filter((symbol) => symbol !== faces[0]));
  const run = { keys, faces, letters: keys.map((key) => key.querySelector(".base").textContent), timers: [], animations: [], rolling: false };
  slotRun = run;
  const stops = [1300, 1750, 2200];
  run.animations = keys.map((key, index) => {
    const reel = element("span", "slot-reel");
    key.classList.add("slot-spin");
    key.append(reel);
    // Each reel clunks as it lands.
    run.timers.push(setTimeout(() => {
      if (settings.sound && soundContext()) playPress(" ");
    }, stops[index] - 160));
    return rollReel(reel, run.letters[index], faces[index], stops[index]);
  });
  const settled = stops.at(-1) + 60;
  const nearMiss = !triple && faces[0] === faces[1];
  if (triple || nearMiss) {
    run.timers.push(setTimeout(() => {
      if (triple) keys.forEach((key) => key.classList.add("slot-win"));
      const line = jackpot ? "JACKPOT!" : triple ? pick(["THREE OF A KIND!", "WINNER!", "TRIPLE!", "BIG WIN!"]) : "SO CLOSE!";
      keys[1].append(element("span", "surprise-bubble slot-bubble", line));
    }, settled));
  }
  run.timers.push(setTimeout(() => rollSlotsBack(run), settled + (triple ? 2600 : nearMiss ? 1800 : 1400)));
}

// A new exercise hides the result banner; any reels still showing symbols roll straight back to their letters.
new MutationObserver(() => {
  if (resultBanner.hidden && slotRun) rollSlotsBack(slotRun, true);
}).observe(resultBanner, { attributes: true, attributeFilter: ["hidden"] });

// Counts typo-free finishes in a row (this session) and plays a surprise for each one.
function noteFinish(flawless) {
  dismissFingerCheck();
  flawlessStreak = flawless ? flawlessStreak + 1 : 0;
  if (!flawless) {
    if (scenesAllowed()) cornerPeek(...pick(finishCheers));
    return;
  }
  pixelSurprise();
  spinSlotKeys(flawlessStreak % 5 === 0);
}

// The block world theme has no button: typing "daniel" anywhere turns it on, and typing it again turns it off.
const secretWord = "daniel";
let secretTyped = "";

// The character this key press types, in lowercase; null for shortcuts, held keys and text fields.
function typedCharacter(event) {
  if (event.key.length !== 1 || event.metaKey || event.ctrlKey || event.altKey || event.repeat) return null;
  if (event.target.closest("input, select, textarea, [contenteditable]")) return null;
  return event.key.toLowerCase();
}

// The letters of a secret word were typed into the exercise; starts it over so they don't count as typos.
// With the course map or the history open they went nowhere, and the exercise behind it stays as it was.
function restartAfterSecret() {
  if (libraryOpen || historyOpen || round.endedAt !== null || round.position + round.mistakes === 0) return false;
  startRound(false);
  return true;
}

function noteSecretKey(event) {
  const character = typedCharacter(event);
  if (character === null) return;
  secretTyped = (secretTyped + character).slice(-secretWord.length);
  if (secretTyped !== secretWord) return;
  secretTyped = "";
  event.preventDefault();
  settings.festive = settings.festive === "pixel" ? null : "pixel";
  saveSettings();
  applyFestiveTheme();
  if (!restartAfterSecret()) showFingerCheck(round.endedAt === null && welcomePanel.hidden && !libraryOpen && !historyOpen);
  if (settings.festive === "pixel") setTimeout(() => pixelSurprise(pick(["zombie", "wallbreak", "dance"]), "HI DANIEL!"), 150);
}

// More secret words for block world only. If the exercise was asking for
// exactly those letters, it was just typing and nothing happens; otherwise the exercise starts over.
// Each word has [scenes to pick from, banner], or a function to call.
const funWords = {
  oink: [["flyingpigs", "pigdisco", "pigtower", "pigriders", "pigrain"], "OINK OINK!"],
  zombie: [["wallbreak"], "BRAAAINS!"],
  dolphin: [["dolphins"], "EEE EEE!"],
  disco: [["pigdisco"], "PIG DISCO!"],
  floss: [["dance"], "FLOSS TIME!"],
  dab: [["dance"], "DAB!"],
  party: [["zombieparty"], "PARTY TIME!"],
  chaos: [["chaos"], "TOTAL CHAOS!"]
};
let funTyped = "";

function noteFunWord(event) {
  if (settings.festive !== "pixel" || event.defaultPrevented) return;
  const character = typedCharacter(event);
  if (character === null) return;
  // As long as the longest word. It isn't emptied after a match, so SLINGSHOT still counts after SLING.
  funTyped = (funTyped + character).slice(-9);
  const word = Object.keys(funWords).find((candidate) => funTyped.endsWith(candidate));
  if (!word) return;
  const inRound = resultBanner.hidden && round.endedAt === null;
  if (inRound && round.pending.length === 0
    && round.characters.slice(round.position - word.length + 1, round.position + 1).toLowerCase() === word) return;
  event.preventDefault();
  restartAfterSecret();
  const action = funWords[word];
  if (typeof action === "function") return action();
  const [scenes, cheer] = action;
  setTimeout(() => pixelSurprise(pick(scenes), cheer), 120);
}

// Cheat mode (block world only, this session only): three backticks turn it on or off, and with it on,
// typing a, b, c finishes the current exercise as a flawless win. Cheat wins are never saved.
const cheatToggle = "```";
const cheatWord = "abc";
let cheatTyped = "";
let cheatMode = false;

function pixelToast(text) {
  get("pixel-surprise").replaceChildren(element("div", "surprise-toast", text));
  clearStageAfter(5000);
}

function cheatWin() {
  if (!resultBanner.hidden || round.endedAt !== null) startRound(false);
  const total = round.characters.length;
  Object.assign(round, { cheated: true, pending: [], position: total, correct: total, mistakes: 0, lastWrong: null, lastKeyAt: null, activeMs: Math.max(1200, total * 55) });
  round.typoPositions.clear();
  round.misses.clear();
  for (const cell of round.cells) cell.classList.add("done");
  renderPending();
  updateProgress();
  finishRound();
}

function noteCheatKey(event) {
  if (settings.festive !== "pixel" || event.defaultPrevented) return;
  const character = typedCharacter(event);
  if (character === null) return;
  // A backtick the exercise is asking for is just typing, not part of the code.
  const expected = resultBanner.hidden && round.endedAt === null ? round.characters[round.position] : null;
  cheatTyped = (cheatTyped + (character === "`" && expected === "`" ? "·" : character)).slice(-cheatToggle.length);
  if (cheatTyped === cheatToggle) {
    cheatTyped = "";
    event.preventDefault();
    cheatMode = !cheatMode;
    if (cheatMode) document.documentElement.dataset.cheats = "on";
    else delete document.documentElement.dataset.cheats;
    restartAfterSecret();
    pixelToast(cheatMode ? "CHEATS ON" : "CHEATS OFF");
    return;
  }
  if (cheatMode && cheatTyped === cheatWord) {
    cheatTyped = "";
    event.preventDefault();
    cheatWin();
  }
}

// ---- Finger check ------------------------------------------------------------------------------
// Before each exercise in block world, someone from block world pops up in the bottom corner with a joke about
// putting fingers on the right keys, and ducks away on the first key. The jokes are silly, but the advice in each
// one is real and matches the keyboard guide's fingering (content.js, keyboard.js). A line with `keys` only
// comes up when the exercise has at least one of those keys.
const fingerWarnings = [
  // The zombie wants to eat any finger in the wrong place.
  { who: "zombie", line: "Left fingers on A S D F. Right fingers on J K L ;. Any finger that wanders off is my snack." },
  { who: "zombie", line: "Feel the little bumps on F and J? Your index fingers live there. Fingers that move out get nibbled." },
  { who: "zombie", line: "Space is for THUMBS. Press it with any other finger and I bite that finger. Braaains!" },
  { who: "zombie", line: "After every reach, the finger goes back to the home row. Fingers that don't come home... I find them." },
  { who: "zombie", line: "Capital letter? Hold Shift with the OTHER hand. Same-hand Shift looks crunchy. Mmm." },
  { who: "zombie", line: "No peeking at the keys! Peekers get nibbled. Eyes on the screen, find the keys by feel." },
  { who: "zombie", line: "Your pinkies rest on A and ;. A lazy pinky is a tasty pinky." },
  { who: "zombie", line: "Curve your fingers like you're holding a tiny apple. Flat fingers look like zombie pancakes." },
  { who: "zombie", line: "I used the wrong fingers once. Now I have no fingers. Learn from me: A S D F, J K L ;." },
  { who: "zombie", line: "Typing with one finger? That finger gets VERY tired. And VERY tasty. Use all ten." },
  { who: "zombie", keys: "qaz", line: "Q, A and Z belong to your left pinky. Use any other finger and I nibble it. Fair is fair." },
  { who: "zombie", keys: "yhn", line: "Y, H and N are RIGHT index keys. Grab them with your left hand and that hand is lunch." },
  { who: "zombie", keys: "b", line: "B is a LEFT index key, even if it looks far. Right hand reaching for B? CHOMP." },
  { who: "zombie", keys: "4567", line: "4 and 5: left index. 6 and 7: right index. Mix them up and I start counting your fingers." },
  { who: "zombie", keys: "\n", line: "Return is the right pinky's job. Slap it with your whole hand and I take the hand. Kidding. Mostly." },
  { who: "baby", line: "Me small. Me still bite. Left pinky on A, right pinky on ;. Now!" },
  { who: "baby", line: "Me so hungry. Me only eat wrong fingers. Keep yours on the home row and me stay hungry. Sad." },
  // The dolphin has no fingers and can't believe you aren't using yours properly.
  { who: "dolphin", line: "If I had fingers, I'd keep them on the home row all day. You HAVE fingers! Ten of them!" },
  { who: "dolphin", line: "I type with my NOSE and I still hit the right keys. You have fingers. Index fingers on F and J!" },
  { who: "dolphin", line: "I'd trade the whole ocean for ten fingers. And I'd put them on A S D F and J K L ;. Every time." },
  { who: "dolphin", line: "EEE EEE! That means: thumbs on Space. Not your index finger. THUMBS. I'd give anything for thumbs." },
  { who: "dolphin", line: "You have two pinkies and you let them do nothing? I have ZERO pinkies. Zero!" },
  { who: "dolphin", line: "My flippers can't feel the bumps on F and J. Your fingers can! That's how you find home without looking." },
  { who: "dolphin", line: "If I had fingers, I'd never look down at the keyboard. Eyes on the screen, like a pro. Hint hint." },
  { who: "dolphin", keys: "swxlo", line: "S, W and X are left ring finger keys. L and O are right ring finger keys. I don't even have ring fingers. You have two!" },
  { who: "dolphin", keys: "p;", line: "If I had a right pinky, I'd press P and ; with it every single time. You have one. Use it!" },
  { who: "dolphin", keys: "ei", line: "The E key is for your left middle finger, the I key for your right. I'd use mine if I had any. Sad flippers." },
  // The pig always uses the correct hooves, and wants you to know it.
  { who: "pig", line: "I always use the correct hooves. Left hoof on A S D F, right hoof on J K L ;. Very proper. Oink." },
  { who: "pig", line: "Even I press Space with my thumb-hooves. Thumbs on Space, please. Oink." },
  { who: "pig", line: "A proper pig goes back to the home row after every reach. Like going back to the mud. Ahh." },
  { who: "pig", line: "Pigs never look at the keyboard. We type by feel. And by smell. You can skip the smell part." },
  { who: "pig", line: "Capital L? Left Shift. Capital A? Right Shift. Always the opposite hoof. Easy peasy, oinky squeezy." },
  { who: "pig", line: "Snout check: index fingers on the F and J bumps. Feel them? Excellent. Oink of approval." },
  { who: "pig", line: "Slow and correct beats fast and sloppy. Mud should be sloppy. Fingers should not." },
  { who: "pig", line: "Wrists straight, fingers curved, shoulders relaxed. I'm a PIG and I do it. What's your excuse?" },
  { who: "pig", keys: "cm", line: "C is left middle finger. M is right index finger. I never mix them up, because I'm perfect. Oink." },
  { who: "pig", keys: ",.", line: "Comma: right middle finger. Period: right ring finger. Pig grammar is VERY proper." },
  { who: "pig", keys: "/'", line: "Slash and quote both belong to the right pinky. My hooves never miss. Well, almost never." },
  // The rest of the gang.
  { who: "chick", line: "Peep! Every finger has its own keys. Don't make one finger do all the work. Peep!" },
  { who: "chick", keys: "rtfgvb", line: "Peep! R, T, F, G, V and B all belong to your left index finger. Busy little finger!" },
  { who: "chick", keys: "yuhjnm", line: "Peep peep! Y, U, H, J, N and M are all right index finger keys. The busiest finger in town!" },
  { who: "slime", line: "Boing! Bouncing is for slimes. Fingers tap lightly, then spring right back to the home row." },
  { who: "villager", keys: "x", line: "Hrrm. Trade offer: you press X with your left ring finger, I give you one emerald. Hmmm." },
  { who: "villager", keys: "z", line: "Hmmm. Z is the left pinky's key. Not the ring finger. Hrrrm." },
  { who: "dragon", line: "RAWR! I guard treasure. You guard the home row. Fingers on A S D F and J K L ; before you start!" },
  { who: "dragon", keys: "1234567890", line: "Numbers: reach up from the home row with the same finger. 1 is left pinky, 0 is right pinky. RAWR!" },
  { who: "knight", line: "By my honour: thumbs on Space, index fingers on F and J, and NO peeking. Onward!" },
  { who: "knight", keys: "-=[]", line: "Hark! Hyphen, equals and the brackets belong to the right pinky. A long reach, but a noble one." },
  // More from everyone.
  { who: "zombie", keys: "ujm", line: "U, J and M: right index finger. Use the middle one instead and I take the middle one. Fair trade." },
  { who: "zombie", line: "Shoulders down, wrists floating. Tense hands taste sour. I prefer relaxed snacks." },
  { who: "baby", line: "Me learn typing too! Me press Space with thumb! You use thumb too, or me chew your shoe." },
  { who: "baby", keys: "d", line: "D is middle finger! LEFT middle! Me know! Me smart! Me also eat crayons." },
  { who: "dolphin", line: "I click to talk. You click keys. Light taps, no smashing! The keyboard has feelings. Probably." },
  { who: "dolphin", keys: "9ol.", line: "9, O, L and period: all right ring finger. A whole column! I don't have columns. I have a blowhole." },
  { who: "pig", keys: "g", line: "G is a LEFT index key. Slide over from F, press, slide back. Like sneaking a truffle. Oink." },
  { who: "pig", line: "Sit up straight, feet flat on the floor. A slouching pig is just a sad pillow. Oink." },
  { who: "chick", keys: "qp", line: "Peep! Q is the left pinky's, P is the right pinky's. Tiny fingers, big jobs. Like me!" },
  { who: "slime", line: "Boing! I'm sticky, but your fingers shouldn't be. Tap the key and let go. Don't hold it down!" },
  { who: "villager", line: "Hrrm. Looking at the keyboard costs three emeralds. Looking at the screen is free. Good deal, hmm?" },
  { who: "villager", keys: "n", line: "Hmmm. N is for nose, and for RIGHT INDEX finger. I know a lot about noses. Hrrm." },
  { who: "dragon", keys: "`", line: "RAWR! Backtick lives in the top left corner. Left pinky only. I don't share treasure, and pinkies don't share keys." },
  { who: "dragon", line: "RAWR! Even dragons start slow. Get every key right, and the speed comes by itself. Then we fly." },
  { who: "knight", line: "Even knights rest between battles. Rest your fingers on the home row between words. Onward, squire!" },
  { who: "knight", keys: "c", line: "Hark! C is for courage, and for your LEFT MIDDLE finger. Charge, but with the right finger!" }
];
// Everyone faces right, toward their speech bubble.
const fingerCast = {
  zombie: () => pixelSprite("zombie", 4, ["zombie1", "zombie2"]),
  baby: () => facingRight(walker("bwalk", 3.6, ".4s")),
  dolphin: () => facingRight(pixelSprite("dolphin", 3.4)),
  pig: () => facingRight(blockPig(3.2, { walk: false, shades: true })),
  chick: () => hopping("chick", 4.4),
  slime: () => pixelSprite("slime", 6),
  villager: () => facingRight(pixelSprite("vwalk1", 3)),
  dragon: () => pixelSprite("dragon", 3, ["dragonup", "dragondown"]),
  knight: () => pixelSprite("rider", 3.6, ["rider1", "rider2"])
};
const fingerCheckBox = get("finger-check");
const usedWarnings = new Set();
let lastWarner = null;

// A line that hasn't come up yet (all of them once every line has), from someone other than last time.
// Lines about this exercise's own keys come up a bit more often than their share.
function takeFingerWarning() {
  const text = round.characters.toLowerCase();
  const fits = fingerWarnings.filter((warning) => !warning.keys || [...warning.keys].some((key) => text.includes(key)));
  let fresh = fits.filter((warning) => !usedWarnings.has(warning));
  if (fresh.length === 0) {
    fits.forEach((warning) => usedWarnings.delete(warning));
    fresh = fits;
  }
  const someoneNew = fresh.filter((warning) => warning.who !== lastWarner);
  if (someoneNew.length) fresh = someoneNew;
  const aboutTheseKeys = fresh.filter((warning) => warning.keys);
  const warning = aboutTheseKeys.length && chance(.4) ? pick(aboutTheseKeys) : pick(fresh);
  usedWarnings.add(warning);
  lastWarner = warning.who;
  return warning;
}

// Empties the corner too: a walker (castWalker) keeps being redrawn for as long as it's on the page.
function hideFingerCheck() {
  fingerCheckBox.hidden = true;
  fingerCheckBox.classList.remove("leaving");
  fingerCheckBox.replaceChildren();
}

// Called as each exercise starts; `show` is false while the welcome choice is up.
function showFingerCheck(show = true) {
  if (!show || settings.festive !== "pixel") return hideFingerCheck();
  const { who, line } = takeFingerWarning();
  const say = element("div", "finger-check-say");
  say.append(element("strong", "finger-check-title", "FINGER CHECK!"), element("span", "", line));
  const speaker = element("div", `finger-check-who ${who}`);
  speaker.append(fingerCast[who]());
  fingerCheckBox.classList.remove("leaving");
  // Hiding it first, with a layout in between, restarts the pop-up animation when one is already showing.
  fingerCheckBox.hidden = true;
  fingerCheckBox.getBoundingClientRect();
  fingerCheckBox.replaceChildren(speaker, say);
  fingerCheckBox.hidden = false;
}

// The first key of the exercise (or leaving it) sends whoever it was back down.
function dismissFingerCheck() {
  if (fingerCheckBox.hidden || fingerCheckBox.classList.contains("leaving")) return;
  if (reducedMotion.matches) hideFingerCheck();
  else fingerCheckBox.classList.add("leaving");
}
fingerCheckBox.addEventListener("animationend", (event) => {
  if (event.animationName === "finger-check-out") hideFingerCheck();
});
// The course map and history pages cover the exercise, so the finger check goes too.
const coverWatch = new MutationObserver(() => {
  if (!library.hidden || !get("history").hidden) dismissFingerCheck();
});
for (const page of [library, get("history")]) coverWatch.observe(page, { attributes: true, attributeFilter: ["hidden"] });

// ---- Leaving block world -------------------------------------------------------------------------
// Turning the theme off, or switching to a holiday theme, stops whatever is still playing.
new MutationObserver(() => {
  if (settings.festive === "pixel") return;
  clearTimeout(surpriseTimer);
  get("pixel-surprise").replaceChildren();
  clearSlots();
  hideFingerCheck();
}).observe(document.documentElement, { attributes: true, attributeFilter: ["data-festive"] });
