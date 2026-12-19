"use strict";

// More things for block world's cast to say, written for a 10-12 year old: jokes, empty threats, encouragement
// and silly phrases. Loads last and adds to the lists in daniel.js, daniel-ender.js and daniel-ghast.js.

// ---- After a typo, now and then: half comfort, half empty threat --------------------------------
typoVisitors.push(
  ["zombie", "THAT TYPO SMELLED DELICIOUS"], ["zombie", "I'LL ALLOW IT. THIS TIME."], ["zombie", "ONE MORE AND I EAT YOUR WI-FI"],
  ["baby", "ME DO THAT ALL THE TIME!"], ["baby", "ME TELL YOUR TEACHER. JK."],
  ["pig", "OINK. THAT WAS A MUD KEY."], ["pig", "I'M PUTTING THAT IN MY DIARY"], ["pig", "RESPAWNING YOUR FINGERS..."],
  ["chick", "PEEP! LAG! TOTALLY LAG!"], ["chick", "I SAW THAT. I'M TELLING MOM."],
  ["slime", "BLAME THE STICKY KEYS (ME)"], ["slime", "SPLAT! THAT KEY NEEDS A NERF"],
  ["villager", "HRRM. TYPO TAX: ONE EMERALD."], ["villager", "HMM. I SELL BACKSPACES. CHEAP."],
  ["dragon", "RAWR! I'LL ROAST THAT TYPO!"], ["dragon", "EVEN BOSSES MISS SOMETIMES"],
  ["knight", "A MERE SCRATCH! FIGHT ON!"], ["knight", "'TIS BUT A TYPO, SQUIRE!"],
  ["ender", "I TELEPORTED INTO THAT KEY. SORRY."], ["ender", "I'LL HIDE THAT TYPO IN A BLOCK"], ["ender", "NOBODY SAW THAT. EXCEPT ME."],
  ["ghast", "OH NO. A TYPO. HOW SHOCKING."], ["ghast", "WOW. THAT KEY WAS SO HARD. SURE."],
  ["ghast", "I'M WRITING THAT DOWN. FOREVER."], ["ghast", "DO IT AGAIN. I DARE YOU. (DON'T.)"]
);

// ---- After a finish with typos: it went fine --------------------------------------------------
finishCheers.push(
  ["zombie", "BRAIN LEVEL UP! (STILL TASTY)"], ["zombie", "+50 XP. NO BRAINS LOST."], ["zombie", "NOT BAD FOR A HUMAN"],
  ["baby", "ME PROUD! ME SO PROUD!"], ["baby", "AGAIN! AGAIN! AGAIN!"],
  ["dolphin", "EEE EEE! THAT'S A HIGH FIN!"], ["dolphin", "YOU SWAM THE WHOLE THING!"], ["dolphin", "FASTER THAN MY WI-FI!"],
  ["pig", "OINK! THAT'S PIG FOR WELL DONE!"], ["pig", "YOU EARNED A MUD BATH"],
  ["chick", "PEEP! YOU'RE GROWING FEATHERS!"], ["chick", "TINY STEPS! THAT'S MY THING!"],
  ["slime", "BOING! BOUNCE BACK!"], ["slime", "YOU STUCK WITH IT. RESPECT."],
  ["villager", "HRRM. FINE WORK. NO DISCOUNT."], ["villager", "HMM! AN EMERALD FOR EFFORT."],
  ["dragon", "RAWR! THAT'S DRAGON FOR AWESOME"], ["dragon", "BOSS FIGHT NEXT? YOU'RE READY."],
  ["knight", "WELL FOUGHT, SQUIRE!"], ["knight", "ARISE, SIR TYPES-A-LOT!"],
  ["ender", "I BLINKED AND YOU FINISHED!"], ["ender", "PRO IN TRAINING. GG."],
  ["ghast", "WOW. YOU FINISHED. I'M SO SURPRISED."], ["ghast", "OK FINE, THAT WAS DECENT. UGH."],
  ["ghast", "I'D CHEER, BUT I'M TOO COOL"], ["ghast", "NOT TERRIBLE. THAT'S MY BEST REVIEW."]
);

// ---- Finger checks: silly or rude, but the advice is real and matches the keyboard guide ---------
fingerWarnings.push(
  { who: "zombie", line: "Wrong finger on the wrong key? That's a speedrun to becoming my lunch. Home row: A S D F, J K L ;." },
  { who: "zombie", keys: "tg", line: "T and G belong to your LEFT index finger. I learned that the hard way. Now I learn nothing. I'm a zombie." },
  { who: "baby", line: "Me fast! You fast too! But first CORRECT. Fast and wrong is just wrong, but faster." },
  { who: "dolphin", line: "Pro tip from a pro dolphin: eyes on the screen. The keys aren't going anywhere. I checked." },
  { who: "pig", keys: "h", line: "H is RIGHT index. Slide left from J, tap, slide back. Smooth, like a pig on a waterslide." },
  { who: "pig", line: "Hands hover like they're over a hot pizza. Don't rest your wrists on the desk. Oink." },
  { who: "chick", keys: "z", line: "Peep! Z is the LEFT PINKY'S key. Small finger, small key, BIG deal." },
  { who: "slime", line: "Boing! Gamers have the fastest fingers. Know why? They never look down. Neither should you!" },
  { who: "villager", keys: "w", line: "Hrrm. W is the left ring finger's key. I'd charge for that tip, but I'm in a good mood. Hmm." },
  { who: "dragon", line: "RAWR! Respawn rule: after every key, your finger respawns on the home row. No exceptions." },
  { who: "dragon", keys: "y", line: "Y is a RIGHT index key, even though it sits next to T. Mix them up and I sit on your backpack. RAWR." },
  { who: "knight", keys: ";", line: "The semicolon is the right pinky's castle. Defend it! No other finger may enter." },
  { who: "knight", line: "A true knight types like a ninja: quiet taps, no smashing. Your keyboard is your sword. Be nice to it." },
  { who: "ender", keys: "o", line: "O is your RIGHT RING finger's key. I'd teleport over to check, but I trust you. Mostly." },
  { who: "ender", line: "Capitals: one hand holds Shift, the OTHER hand types the letter. Never the same hand. That's the rule." }
);

// ---- Silly phrases ---------------------------------------------------------------------------------
// The dolphin in the lava pools, the zombie through the wall, and the big banners.
typoVisitors.push(["dolphin", "BLAME MY FLIPPERS. I DO."], ["dolphin", "I MISSED THAT KEY TOO. AND THE OCEAN."]);
zombieLines.push("I WAS TOLD THERE'D BE PIZZA", "IS THIS THE CAFETERIA?", "MY HOMEWORK ATE MY DOG");
surpriseCheers.push("CRITICAL HIT!", "BOSS DEFEATED!", "ACHIEVEMENT UNLOCKED!", "GG!!!");
secretCheers.push("TOP SECRET!", "SNEAKY!");

// ---- Ten more each ---------------------------------------------------------------------------------
// For every character: five after a typo, five after a finish with typos.
const moreBanter = {
  zombie: [
    ["I'M NOT MAD. I'M JUST UNDEAD."], ["TYPOS ARE MY FAVORITE SNACK"], ["I ALSO TRIP OVER STUFF. A LOT."],
    ["THAT KEY WAS CURSED. PROBABLY."], ["MY ARMS FELL OFF ONCE. YOU'RE FINE."],
    ["YOU TYPE BETTER THAN I WALK"], ["GG. GOOD GROANS."], ["10/10 WOULD CHASE AGAIN"],
    ["YOU'RE ALIVE AND TYPING. FLEX."], ["MY BRAIN IS JEALOUS OF YOURS"]
  ],
  baby: [
    ["OOPSIE! ME DO OOPSIE TOO!"], ["ME BITE THAT KEY FOR YOU"], ["ME TELL DAD ZOMBIE. HE SAY OK."],
    ["NO CRY! ME NO CRY! OK ME CRY."], ["ME HIDE TYPO UNDER BED"],
    ["YOU SO FAST! ME SO SMALL!"], ["ME DO HAPPY DANCE NOW"], ["ME GIVE YOU STICKER. IS MUD."],
    ["YOU BEST BIG KID EVER"], ["ME WANT TO BE YOU WHEN ME GROW"]
  ],
  dolphin: [
    ["I SPLASHED THE KEYBOARD. SORRY."], ["THAT WAS A FIN-TENTIONAL TYPO"], ["EEE EEE! (THAT MEANS OOPS)"],
    ["I SWAM INTO A WALL TODAY TOO"], ["NO WORRIES, IT'S ALL WATER"],
    ["YOU MAKE WAVES! GOOD ONES!"], ["THAT WAS OFF THE SCALE. FISH JOKE."], ["I'D DO A FLIP BUT IT'S LAVA"],
    ["YOU'RE KRILL-ING IT!"], ["WHALE DONE! (MY COUSIN SAYS HI)"]
  ],
  pig: [
    ["OINK. I DROPPED MY SANDWICH TOO."], ["MUD HAPPENS. KEEP ROLLING."], ["I SAW NOTHING. OINK."],
    ["THAT KEY WAS GREASY. BACON?"], ["I'M SNORTING. NOT LAUGHING. OK BOTH."],
    ["YOU'RE THE PIG'S PAJAMAS!"], ["OINK OINK = SUPER JOB"], ["I'D GIVE YOU A TRUFFLE BUT I ATE IT"],
    ["SWINE-TASTIC TYPING!"], ["YOU'RE HOG-SOME! I MEAN AWESOME!"]
  ],
  chick: [
    ["PEEP! I FELL OFF A FENCE TODAY"], ["PEEP PEEP! (THAT'S A HUG)"], ["I'M TINY AND I STILL BELIEVE IN YOU"],
    ["WRONG KEY? I'VE HAD WORSE DAYS"], ["DON'T TELL THE CHICKENS"],
    ["EGG-CELLENT WORK!"], ["YOU'RE ONE TOUGH COOKIE. CRUMB?"], ["CHEEP CHEEP HOORAY!"],
    ["YOU HATCHED A NEW SKILL!"], ["PEEP! THAT WAS CHICK-TASTIC!"]
  ],
  slime: [
    ["I'M MADE OF OOPS. IT'S FINE."], ["BOING! BOUNCE OFF IT!"], ["THAT TYPO IS STUCK TO ME NOW"],
    ["I SPLIT IN TWO WHEN I MESS UP"], ["GOOEY KEYS. NOT YOUR FAULT."],
    ["YOU'RE SLIME-PLY THE BEST!"], ["I'M JIGGLING WITH JOY"], ["GREEN WITH PRIDE (ALWAYS GREEN)"],
    ["THAT WAS GOO-D. VERY GOO-D."], ["BOING BOING! VICTORY BOUNCE!"]
  ],
  villager: [
    ["HRRM. I'VE SEEN WORSE. FROM ME."], ["HMM. I'LL SELL YOU A NEW KEY."], ["HRRRM. THAT'S A ONE-STAR TYPO."],
    ["MY NOSE TWITCHED. THAT MEANS OOPS."], ["HMM. NO REFUNDS ON TYPOS."],
    ["HRRM! TOP TRADER MATERIAL!"], ["HMM. I'D TRADE MY HOUSE FOR THAT."], ["HRRM. YOUR STOCK IS GOING UP."],
    ["HMMM! FIVE EMERALDS. FINAL OFFER."], ["HRRM. NOT BAD. NOT BAD AT ALL."]
  ],
  dragon: [
    ["RAWR! I SNEEZED FIRE. YOU'RE FINE."], ["EVEN I LOSE A SCALE SOMETIMES"], ["I'LL GUARD YOUR NEXT TRY"],
    ["MY WINGS GET TANGLED TOO"], ["ONE TYPO? I'VE BURNED CASTLES."],
    ["LEGENDARY! LIKE ME!"], ["I'M ADDING YOU TO MY HOARD"], ["RAWR = HIGH FIVE. WITH CLAWS."],
    ["YOU'RE FIRE! (NOT LITERALLY)"], ["THE DRAGON APPROVES. RARE!"]
  ],
  knight: [
    ["A KNIGHT FALLS. A KNIGHT RISES."], ["MY HORSE MISSES JUMPS TOO"], ["TO THE NEXT KEY, BRAVE ONE!"],
    ["MY ARMOR SQUEAKS. WE ALL HAVE FLAWS."], ["FEAR NOT! TYPOS HAVE NO SWORDS!"],
    ["HUZZAH! A WORTHY QUEST!"], ["I DUB THEE SIR TYPES-A-LOT!"], ["THE KINGDOM IS PROUD!"],
    ["FOR GLORY! AND SNACKS!"], ["A TRUE HERO OF THE KEYBOARD!"]
  ],
  ender: [
    ["I DROPPED A BLOCK ONCE. IT HAPPENS."], ["BLINK. AND THE TYPO IS GONE."], ["I DON'T LIKE WATER OR TYPOS"],
    ["I'M SHY, BUT YOU'RE DOING OK"], ["DON'T STARE AT ME. OR AT THE KEYS."],
    ["I TELEPORTED TO SAY: NICE."], ["TALL PRAISE FROM A TALL GUY"], ["I'LL TAKE THIS WIN FOR MY COLLECTION"],
    ["WORTH STARING AT. JUST ONCE."], ["YOU WARPED THROUGH THAT ONE"]
  ],
  ghast: [
    ["WOW. A TYPO. MY MIND IS BLOWN."], ["CONGRATS ON FINDING THE WRONG KEY"], ["I'M CRYING. FROM BOREDOM."],
    ["THAT WAS... A CHOICE."], ["SURE. TYPE WITH YOUR ELBOWS."],
    ["OH NO, YOU'RE GOOD. HOW ANNOYING."], ["FINE. I'M MILDLY IMPRESSED."], ["DON'T LET IT GO TO YOUR HEAD."],
    ["I GUESS THAT WAS OKAY. GUESS."], ["YAY. WOO. HOORAY. (I MEAN IT. KINDA.)"]
  ]
};
for (const [who, lines] of Object.entries(moreBanter)) {
  lines.slice(0, 5).forEach(([line]) => typoVisitors.push([who, line]));
  lines.slice(5).forEach(([line]) => finishCheers.push([who, line]));
}

// The Creeper and the Ocelot (daniel-creeper.js, daniel-ocelot.js).
creeperBanter.forEach((line) => typoVisitors.push(["creeper", line]));
creeperCheers.forEach((line) => finishCheers.push(["creeper", line]));
ocelotBanter.forEach((line) => typoVisitors.push(["ocelot", line]));
ocelotCheers.forEach((line) => finishCheers.push(["ocelot", line]));

// The villagers and Steve (daniel-villagers.js).
villagerBanter.forEach((line) => typoVisitors.push(["villager", line]));
villagerCheers.forEach((line) => finishCheers.push(["villager", line]));
steveBanter.forEach((line) => typoVisitors.push(["steve", line]));
steveCheers.forEach((line) => finishCheers.push(["steve", line]));

// The wolves (daniel-wolves.js).
wolfBanter.forEach((line) => typoVisitors.push(["wolf", line]));
wolfCheers.forEach((line) => finishCheers.push(["wolf", line]));
