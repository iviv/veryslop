"use strict";

// Block world's sheep, cows, polar bears and fish: their scenes, the UFO, the joke stage, the secret words SHEEP, COW,
// MOO, UFO, POLAR, BEAR, FISH, FARM and JOKE, corner lines and finger checks. Their pictures are on the cast sheet
// (make-cast.mjs). Loads after daniel-ender.js (addPixelSprite) and before daniel-banter.js.

addPixelSprite("fence", { b: "#9a6b3a", B: "#6e4a25" }, [
  ".bb......bb.", ".bB......bB.", "bbbbbbbbbbbb", "BBBBBBBBBBBB", ".bB......bB.", ".bB......bB.",
  "bbbbbbbbbbbb", "BBBBBBBBBBBB", ".bB......bB.", ".bB......bB.", ".bB......bB."
], [[], []]);
addPixelSprite("ufo", { g: "#9fe8ff", G: "#5fb4d8", w: "#ffffff", m: "#b8bec8", M: "#7d8594", d: "#4b5160", a: "#7ed957", k: "#1d2a12" }, [
  "........gggggg........", "......ggwgggggGG......", ".....gwggaaaagGGG.....", ".....ggggakkagGGG.....",
  "...mmmmmmaaaammmmmm...", ".mmmmmmmmmmmmmmmmmmmm.", "mmmmmmmmmmmmmmmmmmmmmm"
], [
  ["MyMMMcMMMyMMMcMMMyMMMM", ".dddddddddddddddddddd.", "....dddddddddddddd...."],
  ["McMMMyMMMcMMMyMMMcMMMM", ".dddddddddddddddddddd.", "....dddddddddddddd...."]
].map((frame) => frame.map((row) => row.replaceAll("y", "w").replaceAll("c", "a"))));

// A line that shows for a while during a scene, over whoever it is added to.
function timedLine(text, at, dur = 2.4, wrap = 240) {
  const bubble = element("span", "surprise-bubble wrap surprise-timed", text);
  bubble.style.cssText = `--say-at: ${at}s; --say-dur: ${dur}s; --wrap: ${wrap}px`;
  return bubble;
}
// Someone from the cast sheet with their lines, walking along the ground from left to right.
function stroller(who, scale, { lines = [], frame = ".32s", dur = 9, delay = 0, floor = 80 } = {}) {
  const body = element("div");
  body.append(...lines, walker(who, scale, frame));
  return surpriseRunner(body, { top: `calc(${floor}vh - ${Math.round(spriteSizes[`${who}1`][1] * scale)}px)`, dur, delay });
}

// ---- Scenes ------------------------------------------------------------------------------------------
// Sheep jump a fence one by one while somebody counts them, until the counter (or a sheep) falls asleep.
surpriseScenes.sheepcount = () => {
  const scale = 3.6, count = 5, dur = 7, gap = 1.05;
  const sheepWidth = spriteSizes.sheep1[0] * scale;
  const fence = element("div");
  fence.style.cssText = `left: calc(50vw - ${6 * scale}px); top: calc(80vh - ${11 * scale}px)`;
  fence.append(pixelSprite("fence1", scale));
  // When a runner's middle passes the fence: it covers the window plus 220px in `dur` seconds, starting 160px outside.
  const atFence = (innerWidth / 2 + 160 - sheepWidth / 2) / (innerWidth + 220) * dur;
  const last = pick(["I'M SLEEP-JUMPING. ZZZ...", "FIVE... ZZZZZ...", "WHO'S COUNTING? OH. ZZZ."]);
  const flock = Array.from({ length: count }, (_, index) => {
    const delay = index * gap;
    const jump = element("div", "surprise-jump");
    jump.style.setProperty("--at", `${(delay + atFence - .55).toFixed(2)}s`);
    const line = index === count - 1 ? last : ["ONE!", "TWO!", "THREE!", "FOUR... *YAWN*"][index];
    jump.append(timedLine(line, delay + atFence - .5, index === count - 1 ? 2.6 : 1.2), walker("sheep", scale, ".26s"));
    return surpriseRunner(jump, { top: `calc(80vh - ${Math.round(spriteSizes.sheep1[1] * scale)}px)`, dur, delay });
  });
  return [fence, ...flock];
};

// A UFO beams up a cow, thinks better of it and puts her back.
surpriseScenes.cowufo = () => {
  const cowScale = 4.6, ufoScale = 7, dur = 10;
  const cow = element("div", "surprise-abducted");
  cow.style.cssText = `left: calc(50vw - ${Math.round(10.5 * cowScale)}px); top: calc(80vh - ${Math.round(20 * cowScale)}px); --dur: ${dur}s`;
  cow.append(
    timedLine(pick(["NICE TYPING. MOO.", "JUST A NORMAL DAY. MOO.", "MOO. WHAT'S THAT LIGHT?"]), .3, 1.8),
    timedLine(pick(["MOOOOOOO?!", "NOT AGAIN!", "I HAVE A DENTIST APPOINTMENT!"]), 3, 1.9),
    timedLine(pick(["TWO STARS. NO SNACKS.", "THEY ASKED ME FOR MILK. RUDE.", "THEY HAVE NO GRASS UP THERE.", "I DROVE IT. DON'T TELL ANYONE."]), 8.2, 1.7),
    walker("cow", cowScale, ".8s"));
  const beam = element("div", "surprise-beam");
  beam.style.cssText = `left: calc(50vw - 90px); top: calc(16vh + ${9 * ufoScale}px); height: calc(64vh - ${9 * ufoScale}px); --dur: ${dur}s`;
  const ufo = element("div", "surprise-ufo");
  ufo.style.cssText = `left: calc(50vw - ${11 * ufoScale}px); top: 16vh; --dur: ${dur}s`;
  ufo.append(timedLine(pick(["TOO HEAVY. PUT IT BACK.", "THIS IS NOT THE KEYBOARD GENIUS.", "WRONG ONE. WE WANTED THE TYPIST."]), 5.6, 2), walker("ufo", ufoScale, ".4s"));
  return [beam, cow, ufo];
};

// Fish swim by in mid-air. They have questions about the water.
surpriseScenes.fishschool = () => {
  const [first, second, third] = pick([
    ["DID ANYONE SEE THE WATER?", "WHAT'S WATER?", "GUYS. ARE WE FLYING?"],
    ["STAY IN SCHOOL, KIDS.", "WE ARE A SCHOOL.", "IS THERE A TEST?"],
    ["KEEP SWIMMING!", "THIS ISN'T SWIMMING, KEVIN.", "SHHH. DON'T TELL GRAVITY."],
    ["O-FISH-ALLY FLAWLESS!", "COD YOU BELIEVE IT?", "STOP. YOU'RE GIVING ME A HADDOCK."]
  ]);
  const fish = (scale, top, delay, dur, line, at) => {
    const body = element("div", "surprise-bob");
    if (line) body.append(timedLine(line, at, 2.3, 200));
    body.append(walker("fish", scale, ".16s"));
    return surpriseRunner(body, { top: `${top}vh`, dur, delay });
  };
  return [
    fish(6, 34, 0, 9, first, .9), fish(4.4, 54, .9, 9, second, 3.3), fish(3.6, 26, 1.7, 9, third, 5.6),
    fish(2.6, 46, 1.4, 8.6), fish(2.4, 66, .5, 9.4), fish(2.8, 64, 2.4, 8.8),
    ...Array.from({ length: 12 }, () => {
      const bubble = element("div", "surprise-spark");
      bubble.style.cssText = `left: ${Math.round(between(8, 92))}vw; top: ${Math.round(between(35, 75))}vh; --c: #bfefff; --dx: ${Math.round(between(-20, 20))}px; --dy: ${-Math.round(between(90, 190))}px; --delay: ${between(.5, 7).toFixed(2)}s`;
      return bubble;
    })
  ];
};

// A polar bear and her cubs pad past in the snow. They are chill about it.
surpriseScenes.polarbears = () => [
  stroller("polarbear", 5.4, { dur: 9.5, frame: ".42s", lines: [
    timedLine(pick(["ZERO TYPOS. THAT'S ICE COLD.", "PRETTY COOL. AND I KNOW COOL.", "I CAME ALL THE WAY FROM THE NORTH POLE FOR THIS."]), .7),
    timedLine(pick(["I'D HUG YOU, BUT I'M A BEAR.", "IS IT HOT IN HERE, OR IS THAT LAVA?", "STAY FROSTY."]), 5.8)
  ] }),
  stroller("polarbear", 2.7, { dur: 9.5, delay: 1.2, frame: ".22s", lines: [timedLine(pick(["MOM, I'M COLD.", "ARE WE THERE YET?", "I ATE A SNOWBALL. AGAIN."]), 3.3)] }),
  stroller("polarbear", 2.4, { dur: 9.5, delay: 1.9, frame: ".2s" }),
  ...Array.from({ length: 22 }, () => fallingLoot(`${Math.round(between(1, 97))}vw`, between(0, 5), between(3.2, 5), Math.round(between(-40, 40)), "snowball1"))
];

// Rare: the whole farm goes for a walk, with a fish who insists he's a cow.
surpriseScenes.farmparade = () => {
  const bob = element("div", "surprise-bob");
  bob.append(timedLine("MOO. I MEAN BLUB.", 5.6, 2.4), walker("fish", 3.4, ".18s"));
  return [
    stroller("cow", 4.6, { dur: 8.5, lines: [timedLine("FOLLOW THE COW!", .7)] }),
    stroller("sheep", 3.8, { dur: 8.5, delay: 1, frame: ".26s", lines: [timedLine("BAA! I'M FOLLOWING!", 2.4)] }),
    stroller("polarbear", 4.4, { dur: 8.5, delay: 2, frame: ".38s", lines: [timedLine("I'M NOT EVEN FROM THIS FARM.", 4)] }),
    surpriseRunner(bob, { top: "62vh", dur: 8.5, delay: 3 }),
    ...fireworks(3, false)
  ];
};

// ---- Joke time ---------------------------------------------------------------------------------------
// Who tells it, the question and the answer.
const takeJoke = shuffledBag([
  ["cow", "WHAT DO YOU CALL A COW WITH NO LEGS?", "GROUND BEEF. WAIT. HEY!"],
  ["cow", "WHAT DO YOU CALL A COW THAT PLAYS GUITAR?", "A MOO-SICIAN."],
  ["cow", "WHERE DO COWS GO ON SATURDAY NIGHT?", "TO THE MOO-VIES."],
  ["cow", "KNOCK KNOCK. WHO'S THERE? INTERRUPTING COW. INTERR...", "MOOOOOO!"],
  ["cow", "WHY DO COWS WEAR BELLS?", "BECAUSE THEIR HORNS DON'T WORK."],
  ["sheep", "WHERE DO SHEEP GET A HAIRCUT?", "AT THE BAA-BAA SHOP."],
  ["sheep", "WHAT DO YOU CALL A SHEEP COVERED IN CHOCOLATE?", "A CANDY BAA."],
  ["sheep", "WHAT DO YOU GET IF YOU CROSS A SHEEP AND A KANGAROO?", "A WOOLLY JUMPER."],
  ["sheep", "HOW MANY SHEEP DOES IT TAKE TO KNIT A SWEATER?", "DON'T BE SILLY. SHEEP CAN'T KNIT."],
  ["polarbear", "WHAT DO POLAR BEARS EAT FOR LUNCH?", "ICE BERG-ERS."],
  ["polarbear", "WHY DO POLAR BEARS HAVE FUR COATS?", "BECAUSE WE LOOK SILLY IN JACKETS."],
  ["polarbear", "HOW MUCH DOES A POLAR BEAR WEIGH?", "ENOUGH TO BREAK THE ICE. HI, I'M BEAR."],
  ["polarbear", "WHAT DO YOU CALL A BEAR WITH NO TEETH?", "A GUMMY BEAR."],
  ["fish", "WHY ARE FISH SO SMART?", "WE LIVE IN SCHOOLS."],
  ["fish", "WHAT DO YOU CALL A FISH WITH NO EYES?", "FSH."],
  ["fish", "WHAT DID THE FISH SAY WHEN IT HIT THE WALL?", "DAM."],
  ["fish", "WHY DON'T FISH PLAY BASKETBALL?", "WE'RE AFRAID OF THE NET."],
  ["creeper", "WHAT'S A CREEPER'S FAVORITE SUBJECT?", "HISSSS-TORY. *SIGH*"],
  ["creeper", "WHY DID NOBODY COME TO MY PARTY?", "THEY HEARD IT WOULD BE A BLAST."],
  ["ender", "WHY AM I SO BAD AT HIDE AND SEEK?", "I KEEP PICKING UP THE HIDING PLACE."],
  ["ender", "WHAT'S TALL, DARK, AND RIGHT BEHIND YOU?", "NOTHING. DON'T CHECK."],
  ["ghast", "WHY DID THE GHAST CROSS THE ROAD?", "IT DIDN'T. ROADS ARE BENEATH ME. LITERALLY."],
  ["ocelot", "WHAT IS A CAT'S FAVORITE COLOR?", "PURR-PLE. THIS IS PEER REVIEWED."],
  ["ocelot", "WHY WAS THE MATH BOOK SAD?", "IT HAD TOO MANY PROBLEMS."],
  ["wolf", "WHAT DO YOU CALL A DOG MAGICIAN?", "A LABRACADABRADOR!"],
  ["blaze", "WHY DID THE KEYBOARD GO TO THE DOCTOR?", "IT LOST CONTROL. GET IT? CONTROL?"],
  ["blaze", "WHY WAS THE COMPUTER COLD?", "IT LEFT ITS WINDOWS OPEN."],
  ["steve", "WHAT'S A MINER'S FAVORITE MUSIC?", "ROCK. OBVIOUSLY."],
  ["steve", "WHY COULDN'T I FINISH MY HOUSE?", "I HIT A MENTAL BLOCK."],
  ["cow", "WHAT DO YOU CALL A COW IN AN EARTHQUAKE?", "A MILKSHAKE. I'M STILL WOBBLING."],
  ["sheep", "WHY DID THE SHEEP GET A TICKET?", "SHE MADE A EWE TURN."],
  ["polarbear", "WHAT'S WHITE, FLUFFY AND LOST?", "ME. WHICH WAY IS NORTH?"],
  ["fish", "WHAT DO YOU CALL A FISH IN A BOW TIE?", "SO-FISH-TICATED."],
  ["fish", "WANT TO HEAR A JOKE ABOUT MY MEMORY?", "WANT TO HEAR A JOKE ABOUT MY MEMORY?"],
  ["creeper", "WHY DON'T CREEPERS GET HUGS?", "THAT WASN'T A JOKE. I'M ASKING."],
  ["ender", "WHY DID I TAKE YOUR FRONT DOOR?", "I WANTED TO MAKE AN ENTRANCE."],
  ["ghast", "WHAT'S BIG, WHITE AND BORED?", "THIS JOKE. ALSO ME."],
  ["ocelot", "WHY DON'T CATS PLAY CARDS IN THE JUNGLE?", "TOO MANY CHEETAHS. I'M RELATED TO TWO."],
  ["wolf", "WHAT'S A PUP'S FAVORITE PIZZA?", "PUPPERONI! DID SOMEONE SAY PIZZA?"],
  ["blaze", "WHY DID THE KEYBOARD GET NO SLEEP?", "IT HAD TWO SHIFTS."],
  ["steve", "WHY DID I BRING A LADDER TO SCHOOL?", "I HEARD IT WAS A HIGH SCHOOL."],
  ["lavaguy", "WHAT'S HOT, ORANGE AND PERFECT?", "I HAVE A MIRROR. I'LL WAIT."],
  ["llama", "WHAT DO YOU CALL A LLAMA WHO WON'T STOP ARGUING?", "A DRAMA LLAMA. IT'S THE ALPACA."],
  ["alpaca", "WHAT DO YOU CALL THE END OF THE WORLD?", "THE ALPACA-LYPSE. NO LLAMAS SURVIVE."],
  ["squid", "HOW DOES A SQUID GO TO WAR?", "WELL-ARMED. PLEASE DON'T MAKE ME GO."],
  ["squid", "WHAT DO YOU CALL TEN SQUID IN A PHOTO?", "A SQUID PRO GROUP. SOMEBODY INKED."],
  ["squid", "HOW DO YOU MAKE A SQUID LAUGH?", "TEN TICKLES. GET IT? TENTACLES!"]
]);
const jokeScales = { ender: 4.4, ghast: 5.4, creeper: 5, blaze: 5.4, steve: 4.6, fish: 6 };
surpriseScenes.joketime = () => {
  const [who, setup, answer] = takeJoke();
  const pop = (text, at, left) => {
    const node = element("div", "surprise-pop", text);
    node.style.cssText = `left: ${left}; top: 46vh; --pop-at: ${at}s`;
    return node;
  };
  return [
    stroller(who, jokeScales[who] ?? 4.6, { dur: 10, lines: [timedLine(setup, .9, 3, 260), timedLine(answer, 4.2, 3, 260)] }),
    pop(pick(["BA-DUM-TSS!", "HA! HA! HA!", "*GROAN*", "GOOD ONE!"]), 5.4, "74vw"),
    ...(chance(.5) ? [pop(pick(["*CRICKETS*", "BOOOO! (ENCORE!)", "MOM, IT'S DOING JOKES AGAIN"]), 7.4, "34vw")] : [])
  ];
};

everydayScenes.push("sheepcount", "cowufo", "fishschool", "polarbears", "joketime", "joketime");
rareScenes.push("farmparade");
rareCheers.farmparade = "THE WHOLE FARM!";
funWords.sheep = [["sheepcount"], "BAAAAA!"];
funWords.cow = [["cowufo"], "MOOOOO!"];
funWords.moo = [["cowufo"], "MOOOOO!"];
funWords.ufo = [["cowufo"], "WE COME IN PEACE!"];
funWords.fish = [["fishschool"], "BLUB BLUB!"];
funWords.polar = [["polarbears"], "BRRRRR!"];
funWords.bear = [["polarbears"], "BEAR HUG!"];
funWords.farm = [["farmparade"], "THE WHOLE FARM!"];
funWords.joke = [["joketime"], "JOKE TIME!"];
secretCheers.push("MOOOO!", "BAAAA!", "BLUB BLUB!", "ICE COLD!");

// ---- Corner lines ------------------------------------------------------------------------------------
const animalBanter = {
  sheep: [
    "BAA-D KEY. NOT YOUR FAULT.", "I FELL ASLEEP COUNTING MYSELF.", "EWE CAN DO IT!", "I FOLLOWED THAT TYPO OFF A CLIFF.",
    "MY WOOL IS IN MY EYES TOO.", "SHEAR BAD LUCK."
  ],
  cow: [
    "MOO. NO USE CRYING OVER SPILLED KEYS.", "I STEPPED IN SOMETHING WORSE.", "THAT WAS UDDERLY FINE.", "KEEP MOO-VING!",
    "HOLY COW. THAT'S ME.", "I HAVE FOUR STOMACHS AND ZERO THUMBS."
  ],
  polarbear: [
    "IT'S OK. JUST CHILL.", "I SLIPPED TOO. IT'S ICE.", "BRRR. THAT KEY WAS COLD.", "SNOW BIG DEAL.",
    "I CAN'T BEAR TO WATCH. KIDDING.", "MY PAWS HIT NINE KEYS AT ONCE."
  ],
  fish: [
    "BLUB. WHAT WERE WE DOING?", "SOMETHING SMELLS FISHY. IT'S ME.", "I FORGOT THAT TYPO ALREADY.", "WRONG KEY. RIGHT POND.",
    "OH WELL. PLENTY OF KEYS IN THE SEA.", "I HAVE NO HANDS AND NO REGRETS."
  ],
  ender: [
    "I SAW THAT. I SEE EVERYTHING.", "THAT WASN'T YOU. THAT WAS ME.", "DON'T TURN AROUND. JUST TYPE.", "I WAS STANDING THERE THE WHOLE TIME.",
    "SOMETHING MOVED YOUR KEY. HEH.", "YOUR CHAIR SAYS HI."
  ]
};
const animalCheers = {
  sheep: ["WOOL DONE!", "YOU'RE SHEAR GENIUS!", "I'D FOLLOW YOU ANYWHERE. I'M A SHEEP.", "BAA-RILLIANT!", "THAT DIDN'T PUT ME TO SLEEP!"],
  cow: ["LEGEN-DAIRY!", "MOO-VELOUS!", "YOU'RE OUTSTANDING. LIKE ME, IN A FIELD.", "THAT DESERVES A MILKSHAKE.", "I'M MOO-VED. TRULY."],
  polarbear: ["COOL. VERY COOL. POLAR COOL.", "YOU BROKE THE ICE!", "THAT WAS BEAR-Y GOOD.", "HIGH PAW!", "I'LL HIBERNATE HAPPY NOW."],
  fish: ["FIN-ISHED! GET IT?", "THAT WAS REEL-Y GOOD!", "O-FISH-ALLY AWESOME!", "YOU'RE OFF THE HOOK!", "WOW! WHAT WAS IT AGAIN?"],
  ender: ["I WATCHED EVERY KEY. NICE.", "I'M BEHIND THE SCREEN. CLAPPING.", "YOU'RE GOOD. TOO GOOD. *STARES*", "SEE YOU TONIGHT. IN THE GAME. MAYBE."]
};
for (const [who, lines] of Object.entries(animalBanter)) lines.forEach((line) => typoVisitors.push([who, line]));
for (const [who, lines] of Object.entries(animalCheers)) lines.forEach((line) => finishCheers.push([who, line]));

// Same rules as every finger check: the joke is silly, the advice is real and matches the keyboard guide.
fingerCast.sheep = () => walker("sheep", 3.6, ".5s");
fingerCast.cow = () => walker("cow", 3.8, ".6s");
fingerCast.polarbear = () => walker("polarbear", 3.8, ".6s");
fingerCast.fish = () => walker("fish", 4.6, ".2s");
fingerWarnings.push(
  { who: "sheep", line: "Baa! Don't follow the flock. Each finger has its own keys. Start on A S D F and J K L ;." },
  { who: "sheep", line: "Soft taps, soft like wool. No stomping on the keys. Baa." },
  { who: "sheep", keys: "b", line: "B is for BAA, and for your LEFT INDEX finger. It's a stretch. Sheep never stretch. Be better than sheep." },
  { who: "sheep", keys: "s", line: "S is for SHEEP, and for your LEFT RING finger. It already lives there. So cosy." },
  { who: "cow", line: "Moo. I have hooves, so I hit six keys at once. You have fingers. One key at a time, please." },
  { who: "cow", line: "Thumbs on Space. I'd use mine, but I'm a cow. This is the saddest day of my life. Moo." },
  { who: "cow", keys: "m", line: "M is for MOO, and for your RIGHT INDEX finger. Down from J, tap, back up. Moo-ve it." },
  { who: "cow", keys: "c", line: "C is for COW, and for your LEFT MIDDLE finger. Down from D and back. Udderly simple." },
  { who: "polarbear", line: "Chill. Shoulders down, wrists floating, eyes on the screen. Nobody types well when they're frozen stiff." },
  { who: "polarbear", line: "Don't rush. Thin ice. One correct key, then the next. Speed comes when the ice is thick." },
  { who: "polarbear", keys: "p", line: "P is for POLAR, and for your RIGHT PINKY. Up from ; and back. Smallest finger, coolest letter." },
  { who: "polarbear", keys: "i", line: "I is for ICE, and for your RIGHT MIDDLE finger. Slide up from K, slide back down. Smooth." },
  { who: "fish", line: "Blub. My memory is three seconds long. Yours isn't. Let your fingers remember the keys, and don't look down." },
  { who: "fish", line: "Eyes on the screen. Eyes on the... what were we doing? Oh! Fingers on the home row. Blub." },
  { who: "fish", keys: "f", line: "F is for FISH, and for your LEFT INDEX finger. There's a bump on it. I like bumps. Blub." },
  { who: "fish", keys: "w", line: "W is for WATER, and for your LEFT RING finger. Has anyone seen the water? I'm getting worried." }
);
