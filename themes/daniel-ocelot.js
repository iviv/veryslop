"use strict";

// Block world's Ocelots, a fan cameo: very smart cats in glasses, full of facts. Their scenes, the
// secret words OCELOT, SMART and GENIUS and their lines. Loads after daniel.js.

// The Ocelot strolls along the bottom, pushes up its glasses and shares some facts.
surpriseScenes.ocelotfacts = () => {
  const facts = [
    "FUN FACT: \"TYPEWRITER\" IS ALL ON THE TOP ROW.", "FUN FACT: \"STEWARDESSES\" IS ALL LEFT HAND.",
    "FUN FACT: SPACE IS THE KEY YOU PRESS MOST.", "FUN FACT: QWERTY IS OVER 150 YEARS OLD.",
    "FUN FACT: OCELOTS CAN SWIM. I JUST CHOOSE NOT TO.", "FUN FACT: NO TWO CAT NOSES ARE ALIKE.",
    "FUN FACT: HONEY NEVER GOES BAD. YOU'RE WELCOME.", "FUN FACT: A GROUP OF CATS IS A CLOWDER.",
    "FUN FACT: THE FIRST TYPEWRITERS ONLY HAD CAPITALS.", "FUN FACT: OCTOPUSES HAVE THREE HEARTS.",
    "FUN FACT: OCELOTS ARE TWICE THE SIZE OF HOUSE CATS.",
    "FUN FACT: WOMBAT POOP IS CUBE-SHAPED. VERY BLOCK WORLD.", "FUN FACT: DOLPHINS HAVE NAMES. ONE IS GARY.",
    "FUN FACT: A BANANA IS A BERRY. A STRAWBERRY ISN'T.", "FUN FACT: DOLPHINS SLEEP WITH HALF A BRAIN. IT SHOWS.",
    "FUN FACT: LLAMA EARS LOOK LIKE BANANAS. ALPACA EARS DON'T."
  ];
  const [first, second] = shuffle(facts);
  return [stroller("ocelot", 4.5, { dur: 10, frame: ".45s", lines: [
    timedLine(pick(["AHEM. A FLAWLESS RUN. AS PREDICTED.", "EXCELLENT. MY CALCULATIONS WERE CORRECT.", "A PERFECT RUN. FASCINATING."]), .4, 2.4, 260),
    timedLine(first, 3, 2.4, 260),
    timedLine(second, 5.6, 2.4, 260)
  ] })];
};
// Rare: a whole panel of ocelots walks by, and they peer review each other.
surpriseScenes.ocelotpanel = () => {
  const lines = pick([
    ["FUN FACT: FINGERS REST ON THE HOME ROW.", "ACTUALLY, THEY START THERE. AND RETURN.", "CONSENSUS REACHED. NAP TIME."],
    ["A PERFECT RUN. PROBABILITY: LOW.", "AND YET, HERE WE ARE. FASCINATING.", "I'LL HAVE TO RECALCULATE EVERYTHING."],
    ["THEORY: PRACTICE MAKES PERFECT.", "COUNTER-THEORY: PRACTICE MAKES PROGRESS.", "BOTH CORRECT. I WROTE A PAPER ON IT."],
    ["FUN FACT: YOUR BRAIN LEARNS IN YOUR SLEEP.", "SO NAPPING IS STUDYING. I KNEW IT.", "I'VE BEEN STUDYING ALL DAY."],
    ["HYPOTHESIS: THIS HUMAN IS A GENIUS.", "EVIDENCE: ZERO TYPOS. CONVINCING.", "PEER REVIEW: APPROVED. PURR."]
  ]);
  return lines.map((text, index) => stroller("ocelot", 4 - index * .5, {
    dur: 9.5, delay: index * .8, frame: ".45s", lines: [timedLine(text, .6 + index * 2.4, 2.3, 230)]
  }));
};
everydayScenes.push("ocelotfacts");
rareScenes.push("ocelotpanel");
rareCheers.ocelotpanel = "THE OCELOT ACADEMY!";
funWords.ocelot = [["ocelotfacts"], "PURR-FECT LOGIC!"];
funWords.smart = [["ocelotfacts", "ocelotpanel"], "BIG BRAIN TIME!"];
funWords.genius = [["ocelotpanel"], "THE OCELOT ACADEMY!"];
secretCheers.push("BIG BRAIN!", "200 IQ!");

fingerCast.ocelot = () => walker("ocelot", 3.6, ".45s");
fingerWarnings.push(
  { who: "ocelot", line: "Fun fact: your fingers learn keys by feel, not by sight. Every peek at the keyboard slows that down. Eyes up." },
  { who: "ocelot", line: "Ten minutes every day beats one giant session once a week. Your brain learns while you sleep. Purr-fectly logical." },
  { who: "ocelot", line: "Accuracy first, speed second. A fast typo still has to be fixed, so it's actually slow. Simple math." },
  { who: "ocelot", keys: "qwertyuiop", line: "Every letter in TYPEWRITER is on the top row. Reach up from the home row, then come back down. Elementary." },
  { who: "ocelot", line: "My colleagues and I have reviewed your posture. Back straight, feet flat, shoulders loose. Our findings are final." },
  { who: "ocelot", keys: "zxcvbnm", line: "The bottom row: reach DOWN from the home row with the same finger, then come straight back. Basic geometry." },
  { who: "ocelot", keys: "s", line: "S is your LEFT RING finger's key. I've published three papers on it. They were all one word long: ring." },
  { who: "ocelot", keys: "l", line: "L is your RIGHT RING finger's key. I've calculated this with 99.9% certainty. The other 0.1% is a typo." }
);
addBanter("ocelot", [
  "STATISTICALLY, THAT WAS LIKELY.", "FASCINATING ERROR. NOTED.", "MY CALCULATIONS SAY: OOPS.",
  "HYPOTHESIS: WRONG FINGER.", "EVEN GENIUSES MAKE TYPOS. RARELY.", "ERROR LOGGED. LEARNING CONTINUES.",
  "ACCORDING TO SCIENCE: WHOOPSIE.", "I'VE ADDED THAT TO MY RESEARCH.", "A CLASSIC FINGER MIX-UP. SEE PAGE 12.",
  "PURR... RECALCULATING...", "ERRORS ARE JUST DATA. YUMMY DATA."
], [
  "DATA SAYS: YOU'RE IMPROVING.", "A+ FOR EFFORT. B+ FOR SPELLING.", "PEER REVIEWED: PRETTY GOOD.",
  "YOUR BRAIN JUST BUILT NEW PATHS.", "SCIENCE CONFIRMS: YOU ROCK.", "I'D WRITE A RESEARCH PAPER ON YOU.",
  "THE OCELOT ACADEMY APPROVES.", "I GIVE IT A SOLID 9.7. PURR.", "MY GLASSES FOGGED UP. IMPRESSIVE.",
  "TEXTBOOK TYPING. LITERALLY.", "YOU'RE SMARTER THAN MY COUSIN. HE'S A TIGER."
]);
