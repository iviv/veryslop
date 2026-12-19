"use strict";

// Block world's Blaze, a fan cameo: a fire mob doing stand-up, and the king of sick burns. It roasts the rest of the
// cast, never the kid: after a typo it burns the keyboard instead. Its sprite, a roast scene, the secret words BLAZE
// and ROAST, corner lines and finger checks. Loads after daniel-ender.js (addPixelSprite) and before daniel-banter.js.

addPixelSprite("blaze", { k: "#3a2206", y: "#ffd23f", Y: "#e8a317", o: "#ff8a1a", e: "#2b1a06", r: "#ffb02a", R: "#c87010" }, [
  "...kkkkkkkk...", "...kyyyyyYk...", "...kyYyyyyk...", "...keeyyeek...", "...kyyyyyyk...", "...kyokkoyk...",
  "...kyyyyyYk...", "...kkkkkkkk..."
], [
  ["r.R..rr..R.r..", "r.R..rr..R.r..", "R.r..RR..r.R..", "..r..rr..r....", "..R..RR..R....", ".....rr......."],
  [".r.R.rr.R.r...", ".r.R.rr.R.r...", ".R.r.RR.r.R...", "...r.rr.r.....", "...R.RR.R.....", ".....rr......."]
]);

// Roasts of the cast. Silly, never mean, and never about the kid.
const blazeRoasts = [
  "THE CREEPER IS SO SAD, HIS DIARY HAS A DIARY.", "THE ZOMBIE TYPES SO SLOW, HIS TYPOS HAVE GRANDKIDS.",
  "THE GHAST IS SO SARCASTIC, EVEN HIS TEARS ROLL THEIR EYES.", "THE PIG FLEW INTO A HOUSE. ON PURPOSE. HE CALLS THAT A PLAN.",
  "THE ENDERMAN TELEPORTS AWAY FROM EVERY CONVERSATION. SMART MAN.", "THE LAVA BLOCKS THINK THEY'RE HOT. I'M LITERALLY MADE OF FIRE.",
  "THE DOLPHIN'S BRAIN IS ONE BUBBLE. AND IT POPPED.", "THE VILLAGERS SAY 'HMMM' SO MUCH, THEIR HOUSES HUM BACK.",
  "STEVE HAS WORN THE SAME SHIRT FOR 15 YEARS. ICONIC. AND SMELLY.", "THE OCELOTS HAVE NINE DEGREES AND STILL CAN'T OPEN A DOOR.",
  "THE SLIME BOUNCES THROUGH LIFE WITH NO BONES AND NO PLAN.", "THE WOLVES CHASE THEIR OWN TAILS. AND LOSE.",
  "THE DRAGON HAS WINGS AND STILL TAKES THE LONG WAY.", "THE BIRDS BUILT A GLASS HOUSE. NEXT TO A PIG WITH A SLINGSHOT."
];
const blazeClosers = [
  "AND YOU... ZERO TYPOS. I GOT NOTHING. RESPECT.", "I CAME TO ROAST YOU, BUT YOU'RE TOO COOL. UGH.",
  "YOU? UNROASTABLE. I CHECKED TWICE.", "I'D ROAST YOU, BUT YOU TYPE TOO WELL. THAT'S THE BURN. ON ME."
];
const blazeBanter = [
  "THAT KEY DODGED YOU. EVEN THE KEYBOARD IS ROASTING.", "TYPO? THE LETTER WAS RIGHT THERE. IT WAVED.",
  "OOF. EVEN THE ZOMBIE SAW THAT ONE COMING.", "THAT TYPO WAS SO BIG IT HAS ITS OWN WEATHER.",
  "EASY, FINGERS. IT'S A KEYBOARD, NOT A DRUM.", "THAT KEY IS NOW FAMOUS FOR ESCAPING YOU.",
  "SICK TYPO. I'M ROASTING IT, NOT YOU. YOU'RE FINE.", "I'D ROAST YOU, BUT MOM SAYS NO BURNING NICE KIDS.",
  "SHAKE IT OFF. I BURN THINGS FOR A LIVING. I MISS TOO.", "THE KEYBOARD STARTED IT. I'M ROASTING IT LATER."
];
const blazeCheers = [
  "I WROTE 10 BURNS FOR YOU. ALL USELESS NOW. THANKS.", "WOW. I'LL ROAST THE KEYBOARD INSTEAD. IT DESERVES IT.",
  "THAT WAS SO HOT, I'M JEALOUS. AND I'M FIRE.", "NO NOTES. WHICH IS RUDE. I LOVE NOTES.",
  "FINE. YOU'RE UNROASTABLE. TODAY.", "BURN COUNT: ZERO. YOU WIN THIS ROUND."
];

// The Blaze floats across like it owns the stage, roasts two of the cast, gives up on roasting you, and leaves to applause.
surpriseScenes.blazeroast = () => {
  const roasts = blazeRoasts.slice().sort(() => Math.random() - .5);
  const blaze = element("div", "surprise-bob");
  const say = (text, at) => {
    const bubble = element("span", "surprise-bubble wrap surprise-timed", text);
    bubble.style.cssText = `--say-at: ${at}s; --say-dur: 2.4s; --wrap: 250px`;
    return bubble;
  };
  blaze.append(say(roasts[0], 1.5), say(roasts[1], 4.1), say(pick(blazeClosers), 6.7), walker("blaze", 7, ".22s"));
  const pop = (text, at, left, top) => {
    const node = element("div", "surprise-pop", text);
    node.style.cssText = `left: ${left}; top: ${top}; --pop-at: ${at}s`;
    return node;
  };
  return [
    surpriseRunner(blaze, { top: "26vh", dur: 10.5, leftward: true }),
    pop(pick(["OHHHHH!", "SICK BURN!", "BURNED!"]), 3, "26vw", "62vh"),
    pop(pick(["BA-DUM-TSS!", "OOOOOH!", "ROASTED!"]), 5.8, "72vw", "64vh"),
    pop(pick(["*MIC DROP*", "*APPLAUSE*", "GOODNIGHT!"]), 8.8, "50vw", "44vh"),
    ...Array.from({ length: 8 }, (_, index) => fallingLoot(`${10 + index * 11}vw`, 8.6 + index * .12, 2.6, 0, "star"))
  ];
};
everydayScenes.push("blazeroast");
funWords.blaze = [["blazeroast"], "SICK BURN!"];
funWords.roast = [["blazeroast"], "ROAST TIME!"];
secretCheers.push("SICK BURN!", "ROASTED!");
blazeBanter.forEach((line) => typoVisitors.push(["blaze", line]));
blazeCheers.forEach((line) => finishCheers.push(["blaze", line]));

// Same rules as every finger check: the burn is a joke, the advice is real and matches the keyboard guide.
fingerCast.blaze = () => walker("blaze", 3.4, ".22s");
fingerWarnings.push(
  { who: "blaze", line: "Looking at the keys? Bold move. The screen is up there. Eyes up, fingers on the home row." },
  { who: "blaze", line: "Smashing the keys like that? The keyboard just filed a complaint. Light, quick taps." },
  { who: "blaze", line: "Wrists planted on the desk like a sleepy zombie? Keep them floating just above it." },
  { who: "blaze", keys: "y", line: "Y is the RIGHT INDEX finger's. Reach up from J. Any other finger isn't a strategy, it's a cry for help." },
  { who: "blaze", keys: "z", line: "Z belongs to the LEFT PINKY. Tiny finger, big job. Unlike some mobs I could mention." },
  { who: "blaze", keys: "x", line: "X is the LEFT RING finger's. It's been sitting there doing nothing. Put it to work." },
  { who: "blaze", keys: "o", line: "O is the RIGHT RING finger's, not your index. Your index is tired. Let it rest." }
);
