"use strict";

// Block world's Ocelot, a fan cameo: a very smart cat in glasses, full of facts. Its sprite, its scene, the
// secret words OCELOT and SMART and its lines. Loads after daniel-ender.js (addPixelSprite) and before daniel-banter.js.

addPixelSprite("ocelot", { k: "#1e1e1e", y: "#e8b84a", s: "#7a5418", w: "#ffffff", G: "#9fd8ff" }, [
  "............kk.kk.", "...........kyykyyk", "...........kyyyyyk", "..........kGGkGGyk", "..........kGkkGkyk", ".kk.......kyyyywyk",
  "kyyk......kyyykkk", "kyk.kkkkkkkyyyyk", ".kykyyysyyyysyyk", "..kyyyyyysyyyyyk", "..kysyyyyyysyyyk", "..kyyyyyyyyyyyyk", "..kkkkkkkkkkkkkk"
], [
  ["..kyk.......kyk", "..kyk.......kyk", "..kkk.......kkk"],
  ["...kyk.....kyk", "...kyk.....kyk", "...kkk.....kkk"]
]);

// The Ocelot strolls along the bottom, pushes up its glasses and shares some facts.
surpriseScenes.ocelotfacts = () => {
  const scale = 4.5, tall = Math.round(spriteSizes.ocelot1[1] * scale);
  const cat = element("div");
  const facts = [
    "FUN FACT: \"TYPEWRITER\" IS ALL ON THE TOP ROW.", "FUN FACT: \"STEWARDESSES\" IS ALL LEFT HAND.",
    "FUN FACT: SPACE IS THE KEY YOU PRESS MOST.", "FUN FACT: QWERTY IS OVER 150 YEARS OLD.",
    "FUN FACT: OCELOTS CAN SWIM. I JUST CHOOSE NOT TO.", "FUN FACT: NO TWO CAT NOSES ARE ALIKE.",
    "FUN FACT: HONEY NEVER GOES BAD. YOU'RE WELCOME."
  ];
  const [first, second] = [...facts].sort(() => Math.random() - .5);
  [[pick(["AHEM. A FLAWLESS RUN. AS PREDICTED.", "EXCELLENT. MY CALCULATIONS WERE CORRECT.", "A PERFECT RUN. FASCINATING."]), .4],
    [first, 3], [second, 5.6]].forEach(([text, at]) => {
    const bubble = element("span", "surprise-bubble wrap surprise-timed", text);
    bubble.style.cssText = `--say-at: ${at}s; --say-dur: 2.4s; --wrap: 260px`;
    cat.append(bubble);
  });
  cat.append(walker("ocelot", scale, ".45s"));
  return [surpriseRunner(cat, { top: `calc(80vh - ${tall}px)`, dur: 10 })];
};
everydayScenes.push("ocelotfacts");
funWords.ocelot = [["ocelotfacts"], "PURR-FECT LOGIC!"];
funWords.smart = [["ocelotfacts"], "BIG BRAIN TIME!"];
secretCheers.push("BIG BRAIN!", "200 IQ!");

fingerCast.ocelot = () => walker("ocelot", 3.6, ".45s");
fingerWarnings.push(
  { who: "ocelot", line: "Fun fact: your fingers learn keys by feel, not by sight. Every peek at the keyboard slows that down. Eyes up." },
  { who: "ocelot", line: "Ten minutes every day beats one giant session once a week. Your brain learns while you sleep. Purr-fectly logical." },
  { who: "ocelot", line: "Accuracy first, speed second. A fast typo still has to be fixed, so it's actually slow. Simple math." },
  { who: "ocelot", keys: "qwertyuiop", line: "Every letter in TYPEWRITER is on the top row. Reach up from the home row, then come back down. Elementary." },
  { who: "ocelot", keys: "l", line: "L is your RIGHT RING finger's key. I've calculated this with 99.9% certainty. The other 0.1% is a typo." }
);
const ocelotBanter = [
  "STATISTICALLY, THAT WAS LIKELY.", "FASCINATING ERROR. NOTED.", "MY CALCULATIONS SAY: OOPS.",
  "HYPOTHESIS: WRONG FINGER.", "EVEN GENIUSES MAKE TYPOS. RARELY.", "ERROR LOGGED. LEARNING CONTINUES."
];
const ocelotCheers = [
  "DATA SAYS: YOU'RE IMPROVING.", "A+ FOR EFFORT. B+ FOR SPELLING.", "PEER REVIEWED: PRETTY GOOD.",
  "YOUR BRAIN JUST BUILT NEW PATHS.", "SCIENCE CONFIRMS: YOU ROCK.", "I'D WRITE A RESEARCH PAPER ON YOU."
];
