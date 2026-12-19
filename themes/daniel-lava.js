"use strict";

// Block world's lava blocks: little walking cubes of lava with half-shut eyes and a smirk, and the smuggest things in
// the game. Their sprite, a scene, the secret words LAVA and SMUG, corner lines and finger checks.
// Loads after daniel-ender.js (addPixelSprite) and before daniel-banter.js.

addPixelSprite("lavaguy", { r: "#c0301a", o: "#ff7a1a", y: "#ffd23f", k: "#3a1206", w: "#fff4d0" }, [
  "rrrrrrrrrrrr", "royyoooyyoor", "rooyoooooyor", "rkkkkoookkkr", "rowkkooowkkr", "roooooooooor",
  "roooyoooooor", "rooooooookor", "rookkkkkkoor", "rooooooooyor", "royoooyoooor", "rrrrrrrrrrrr"
], [
  ["..kk....kk..", "..kk....kk.."],
  ["...kk..kk...", "..kkk..kkk.."]
]);

// A lava block, maybe in sunglasses and a crown, because of course.
function smugLava(scale, { shades = false, crown = false, frame = ".3s" } = {}) {
  const wrap = element("div", "surprise-props");
  wrap.append(walker("lavaguy", scale, frame));
  const prop = (sprite, x, y) => {
    sprite.classList.add("surprise-prop");
    sprite.style.left = `${x * scale}px`;
    sprite.style.top = `${y * scale}px`;
    wrap.append(sprite);
  };
  if (shades) prop(pixelSprite("shades", scale), 0, 3);
  if (crown) prop(pixelSprite("crown", scale), 2.5, -5);
  return wrap;
}

const lavaBrag = [
  "OH, A FLAWLESS RUN? CUTE. I'VE BEEN FLAWLESS SINCE THE NETHER.", "I'M NOT HOT. I'M LEGENDARY.",
  "DIAMONDS? I MELT THOSE FOR BREAKFAST.", "NICE TYPING. I'D HIGH FIVE YOU, BUT YOU'D MELT.",
  "EVERYONE WANTS TO TOUCH LAVA. NOBODY CAN. THAT'S CALLED CLASS.", "MY HOBBIES: GLOWING. BEING BETTER THAN YOU.",
  "I TRIED BEING HUMBLE ONCE. IT WAS BORING.", "WATER? NEVER HEARD OF HER.",
  "THE FLOOR IS LAVA. YOU'RE WELCOME. I INVENTED THAT GAME.", "BUCKETS FIGHT EACH OTHER TO HOLD ME.",
  "I DON'T WALK. I FLOW. MAJESTICALLY.", "MY BUBBLES HAVE BUBBLES. THAT'S HOW RICH I AM.",
  "I'M SO HOT, THE SUN ASKS ME FOR TIPS.", "PEOPLE BUILD BRIDGES JUST TO AVOID ME. ICONIC."
];
const lavaBanter = [
  "A TYPO? I WOULD NEVER. I'M TOO HOT TO MAKE MISTAKES.", "OOPS. NOT ME, THOUGH. YOU.", "I'D HELP, BUT I'M BUSY BEING AMAZING",
  "CUTE TYPO. I'LL ALLOW IT. THIS ONCE.", "SIGH. AMATEURS.", "EVEN MY BUBBLES TYPE BETTER THAN THAT",
  "DON'T WORRY. NOT EVERYONE CAN BE ME.", "I'VE NEVER MISSED A KEY. I'M A LIQUID. I'M EVERYWHERE.",
  "THAT KEY WAS SCARED OF YOU. IT RESPECTS ME.", "I'D SAY 'IT HAPPENS', BUT IT NEVER HAPPENS TO ME"
];
const lavaCheers = [
  "NOT BAD. FOR A NON-LAVA.", "YOU'RE ALMOST AS COOL AS ME. ALMOST. NOT REALLY.", "I'LL ALLOW THAT PERFORMANCE",
  "YOU MAY NOW BASK IN MY GLOW", "THAT WAS HOT. NOT ME-HOT. BUT WARM.", "GOOD JOB. I KNOW, I'M VERY GENEROUS.",
  "I CLAPPED. YOU MISSED IT. I'M TOO FAST.", "FINE. YOU'RE MY SECOND FAVOURITE. AFTER ME."
];

// Three lava blocks strut along the ground, one at a time saying something unbearable, and leave a sizzle behind.
surpriseScenes.lavasmug = () => {
  const lines = lavaBrag.slice().sort(() => Math.random() - .5);
  const strut = (scale, delay, line, at, options) => {
    const block = element("div");
    const bubble = element("span", "surprise-bubble wrap surprise-timed", line);
    bubble.style.cssText = `--say-at: ${at}s; --say-dur: 2.5s; --wrap: 230px${options.crown ? `; translate: -50% ${-8 - 5 * scale}px` : ""}`;
    block.append(bubble, smugLava(scale, options));
    return surpriseRunner(block, { top: `calc(80vh - ${Math.round(14 * scale)}px)`, dur: 10, delay, leftward: true });
  };
  const sizzle = element("div", "surprise-pop", pick(["SIZZLE.", "*SMUG GLOWING*", "TSSSS.", "YOU'RE WELCOME."]));
  sizzle.style.cssText = "left: 50vw; top: 42vh; --pop-at: 8.4s";
  return [
    strut(5, 0, lines[0], .9, { shades: true, crown: chance(.4), frame: ".36s" }),
    strut(4, 1.3, lines[1], 3.4, { shades: chance(.5) }),
    strut(3.4, 2.4, lines[2], 5.8, {}),
    sizzle
  ];
};
everydayScenes.push("lavasmug");
funWords.lava = [["lavasmug"], "BOW TO THE LAVA."];
funWords.smug = [["lavasmug"], "TOO HOT TO HANDLE."];
secretCheers.push("BOW TO THE LAVA.", "TOO HOT TO HANDLE.");
lavaBanter.forEach((line) => typoVisitors.push(["lava", line]));
lavaCheers.forEach((line) => finishCheers.push(["lava", line]));

// Same rules as every finger check: the brag is silly, the advice is real and matches the keyboard guide.
fingerCast.lava = () => smugLava(4, { shades: true });
fingerWarnings.push(
  { who: "lava", line: "Looking down at the keys? I'm always looking down on everyone, and even I keep my eyes on the screen." },
  { who: "lava", line: "Tap lightly, like the keys are hot. I'd know. Quick, light taps beat smashing every time." },
  { who: "lava", line: "Sit up straight, like me. I'm a perfect cube. Feet flat, shoulders relaxed, wrists floating." },
  { who: "lava", keys: "fj", line: "F and J have little bumps so your index fingers find home without looking. Left on F, right on J. Even I'm impressed by that." },
  { who: "lava", keys: "p", line: "P is the RIGHT PINKY'S key. Pinkies are small, like your chances of being as cool as me." },
  { who: "lava", keys: "q", line: "Q is the LEFT PINKY'S key. Obviously. I knew that before keyboards were invented." },
  { who: "lava", keys: "t", line: "T is the LEFT INDEX finger's. Reach up from F. Elegant. Almost as elegant as me flowing." }
);
