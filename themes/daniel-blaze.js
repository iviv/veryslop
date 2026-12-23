"use strict";

// Block world's Blaze, a fan cameo: a fire mob doing stand-up, and the king of sick burns. It roasts the rest of the
// cast, never the kid: after a typo it burns the keyboard instead. A roast scene, the secret words BLAZE
// and ROAST, corner lines and finger checks. Loads after daniel.js and before daniel-banter.js.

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
  const roasts = shuffle(blazeRoasts);
  const blaze = element("div", "surprise-bob");
  blaze.append(timedLine(roasts[0], 1.5, 2.4, 250), timedLine(roasts[1], 4.1, 2.4, 250), timedLine(pick(blazeClosers), 6.7, 2.4, 250), walker("blaze", 7, ".22s"));
  return [
    surpriseRunner(blaze, { top: "26vh", dur: 10.5, leftward: true }),
    popWord(pick(["OHHHHH!", "SICK BURN!", "BURNED!"]), "26vw", "62vh", 3),
    popWord(pick(["BA-DUM-TSS!", "OOOOOH!", "ROASTED!"]), "72vw", "64vh", 5.8),
    popWord(pick(["*MIC DROP*", "*APPLAUSE*", "GOODNIGHT!"]), "50vw", "44vh", 8.8),
    ...Array.from({ length: 8 }, (_, index) => fallingLoot(`${10 + index * 11}vw`, 8.6 + index * .12, 2.6, 0, "star"))
  ];
};
everydayScenes.push("blazeroast");
funWords.blaze = [["blazeroast"], "SICK BURN!"];
funWords.roast = [["blazeroast"], "ROAST TIME!"];
secretCheers.push("SICK BURN!", "ROASTED!");
addBanter("blaze", blazeBanter, blazeCheers);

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
