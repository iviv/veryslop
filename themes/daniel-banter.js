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

// ---- Even sillier ----------------------------------------------------------------------------------
// For everyone but the dolphin (daniel-dolphins.js), the llama and the alpaca (daniel-llamas.js): five after a typo, five after a finish with typos.
const sillierBanter = {
  zombie: [
    ["MY NOSE FELL ON THAT KEY. SORRY.", "I LAUGHED SO HARD MY JAW FELL OFF", "HAVE YOU SEEN MY LEFT FOOT?",
      "I'D GIVE YOU A HAND. IT CAME OFF.", "BRAAAINS. OR TOAST. TOAST IS FINE."],
    ["I CLAPPED. NOW I NEED A NEW HAND.", "SO GOOD I ALMOST HAD A PULSE", "I'M VEGETARIAN NOW. GRAAAINS.",
      "MY MUMMY WOULD LOVE YOU", "I GIVE IT TWO THUMBS. HERE, CATCH."]
  ],
  baby: [
    ["ME ATE THE INSTRUCTIONS", "ME THINK KEY IS BROKEN. ME BROKE IT.", "NOT NAP TIME. YOU NAP TIME.",
      "ME PUT PEAS IN KEYBOARD", "ME IS THREE. HUNDRED."],
    ["ME DRAW YOU! IT IS A POTATO.", "YOU GET COOKIE. ME ATE COOKIE.", "ME TELL MY CHICKEN ABOUT YOU",
      "BIG CLAP! OW. MY FACE.", "YOU MY HERO. AND THE CHICKEN."]
  ],
  pig: [
    ["I THOUGHT THAT KEY WAS A SNACK", "I SLIPPED ON MY OWN SNOUT", "OINK. THAT'S GOING IN MY MUD-MOIRS.",
      "WHO GREASED THE KEYBOARD? (ME.)", "THE BIRDS ARE LAUGHING. IGNORE THEM."],
    ["I DID A CARTWHEEL. I'M STUCK.", "YOU'RE THE BEST THING SINCE SLOP", "I NAMED A PUDDLE AFTER YOU",
      "MY TAIL UNCURLED. THAT'S RARE.", "SOMEBODY LAUNCH ME, I'M SO HAPPY!"]
  ],
  chick: [
    ["PEEP! I'M STILL PART EGG.", "I TRIPPED OVER A CRUMB", "WHAT CAME FIRST, ME OR THAT TYPO?",
      "I FLAPPED. NOTHING HAPPENED.", "MY MOM CROSSED A ROAD. NO REASON."],
    ["I LAID AN EGG! WAIT, THAT'S A ROCK.", "PEEP! I FAINTED. I'M BACK.", "YOU'RE POULTRY IN MOTION!",
      "NOW TEACH ME. I HAVE NO FINGERS.", "TINY CLAP! TINY CLAP! TINY NAP."]
  ],
  slime: [
    ["I SAT ON THE KEYBOARD. SQUISH.", "THERE'S A SPOON IN ME. LONG STORY.", "I TRIED STAIRS TODAY. SPLAT.",
      "I SNEEZED. NOW THERE ARE FOUR OF ME.", "I HAVE NO BONES TO PICK WITH YOU"],
    ["ALL FOUR OF ME ARE CLAPPING", "THAT WAS SO SMOOTH. LIKE MY BACK.", "I'D HUG YOU, BUT YOU'D NEED A BATH",
      "YOU MELT MY HEART. IT'S ALL HEART.", "WOBBLE WOBBLE WINNER!"]
  ],
  villager: [
    ["HRRM. MY NOSE PRESSED IT. APOLOGIES.", "HMM. I SHALL FAINT. ELEGANTLY.", "EGADS! A ROGUE CONSONANT!",
      "HRRM. I BLAME THE TURNIPS.", "I'D POINT AT IT, BUT MY ARMS ARE STUCK"],
    ["I'D APPLAUD, BUT, WELL. ARMS.", "HRRM! I'M NAMING MY TURNIP AFTER YOU.", "MOST SPIFFING! TOODLE-PIP! HRRM.",
      "MY EYEBROW ROSE. I ONLY HAVE ONE.", "ONE EMERALD PLEASE. FOR WATCHING."]
  ],
  dragon: [
    ["I SNEEZED ON MY HOMEWORK. IT'S ASH.", "I BURPED. THAT WAS THE THUNDER.", "I'M AFRAID OF MOTHS. TELL NO ONE.",
      "RAWR! OOPS, WRONG CASTLE.", "I SAT ON A KNIGHT ONCE. HE SAID OW."],
    ["I'LL TOAST TO THAT! AND THE BREAD.", "RAWR! I DID A HAPPY FIRE.", "MARSHMALLOWS FOR EVERYONE!",
      "YOU MAY PET ME. ONCE. OK, TWICE.", "MY GOLD AND I ARE BOTH IMPRESSED"]
  ],
  knight: [
    ["ALAS! I'M WEARING MY HELMET BACKWARDS.", "I ONCE LOST A DUEL TO A DOOR", "MY SWORD IS A SPOON. LONG WAR.",
      "FORSOOTH! WHATEVER THAT MEANS!", "I HAVE AN ITCH. INSIDE THE ARMOR."],
    ["I SHALL WRITE A BALLAD! LA LA. DONE.", "TAKE MY HORSE! NO, WAIT. GIVE HIM BACK.", "I BOWED. NOW I CAN'T GET UP.",
      "HUZZAH! MY KNEES SQUEAK FOR YOU!", "A FEAST! I BROUGHT ONE GRAPE."]
  ],
  ender: [
    ["I TELEPORTED INTO A FRIDGE TODAY", "I STOLE THAT LETTER. IT'S MINE NOW.", "I'M HOLDING DIRT. IT CALMS ME.",
      "I WENT TO SCARE A CAT. IT WON.", "I BUMPED MY HEAD. ON THE MOON."],
    ["I'D HIGH FIVE YOU. VERY, VERY HIGH.", "I BROUGHT YOU DIRT. IT'S A GIFT.", "I MOVED YOUR COUCH TO CELEBRATE",
      "I PRACTICED SMILING. IS THIS IT?", "GOOD JOB. I'M IN YOUR FRIDGE."]
  ],
  ghast: [
    ["OH, WAS THAT ON PURPOSE? ART.", "HOLD ON, LET ME GET MY TINY VIOLIN", "I'VE SEEN POTATOES TYPE. SAME.",
      "WOW. THE ALPHABET IS IN SHOCK.", "I'M A FLOATING SOCK AND I'M WORRIED"],
    ["I ALMOST SMILED. IT WAS GAS.", "I'D THROW CONFETTI. TOO MUCH EFFORT.", "GREAT. NOW I HAVE TO BE NICE.",
      "WOW. MY TENTACLE GOT GOOSEBUMPS.", "SLOW CLAP. NO HANDS. IMAGINE IT."]
  ],
  creeper: [
    ["I HUGGED A TREE. IT LEFT.", "MY SHADOW ASKED FOR SPACE. *SIGH*", "THAT TYPO HAS MORE FRIENDS THAN ME",
      "MY IMAGINARY FRIEND IS BUSY TODAY", "I SAID HI TO A ROCK. NO REPLY."],
    ["I THREW A PARTY FOR YOU. JUST ME.", "I MADE YOU A CAKE. IT'S SAD TOO.", "I ALMOST WENT BOOM WITH JOY. ALMOST.",
      "CAN I KEEP THIS MOMENT? IN A JAR?", "YOU WAVED AT ME? OH. YOU WERE TYPING."]
  ],
  ocelot: [
    ["I SAT ON YOUR KEYBOARD. FOR SCIENCE.", "SCHRODINGER'S TYPO. DON'T OPEN THE BOX.", "I KNOCKED THAT LETTER OFF THE TABLE",
      "MY RESEARCH: STRING IS SUSPICIOUS.", "THE RED DOT DISTRACTED YOU. IT'S REAL."],
    ["I'VE PROVEN YOU'RE GREAT. IN CRAYON.", "MY THESIS: YOU ROCK. ALSO, TUNA.", "EUREKA! OH, THAT'S JUST A BOX. MINE.",
      "I AWARD YOU ONE HAIRBALL. AN HONOR.", "E = MEOW SQUARED. YOU EARNED THAT."]
  ],
  wolf: [
    ["I BARKED AT THE TYPO. IT'S SCARED.", "I ATE A SOCK. WHAT DID YOU DO?", "WAS THAT KEY A SQUIRREL?!",
      "I GOT DISTRACTED TOO. BUTTERFLY!", "I'D FETCH THE RIGHT KEY. *BRINGS SHOE*"],
    ["YOU DID A THING! I LOVE THINGS!", "I SPUN IN A CIRCLE. TWELVE TIMES.", "BORK! THAT'S A FIVE-STAR REVIEW.",
      "I DUG YOU A HOLE! IT'S A HOLE!", "BEST DAY EVER! AGAIN! LIKE YESTERDAY!"]
  ],
  steve: [
    ["I DUG STRAIGHT DOWN ONCE. ONCE.", "I SLEPT IN A HOLE. NO JUDGING.", "MY HOUSE IS A CUBE. SO IS MY HEAD.",
      "I ATE RAW CHICKEN. YOU'RE DOING FINE.", "BRB, PUNCHING THAT KEY."],
    ["I'D CLAP, BUT MY HANDS ARE SQUARE", "I BUILT YOU A STATUE. IT'S DIRT.", "HAVE A PORK CHOP. SORRY, PIG.",
      "THAT DESERVES A BLOCK PARTY!", "YOU ROCK. I MINED THAT PUN MYSELF."]
  ],
  lava: [
    ["I'D FAN MYSELF, BUT I'M THE HEAT", "MY SHADOW IS PRETTIER THAN THAT TYPO", "HOLD ON. ADMIRING MYSELF. OK. WHAT?",
      "I WINKED AT A SNOWMAN. HE'S A PUDDLE.", "EVEN MY BURPS ARE GOLDEN"],
    ["YOU MAY KISS MY BUBBLE. DON'T.", "I NAMED A SPARK AFTER YOU. A SMALL ONE.", "MY FAN CLUB IS ME. YOU CAN JOIN.",
      "ALMOST AS SMOOTH AS MY FOREHEAD", "I'LL SIGN YOUR KEYBOARD. IT'LL MELT."]
  ],
  blaze: [
    ["THAT KEY RAN HOME TO ITS MOM", "I'VE SEEN TOAST WITH BETTER AIM. I MADE IT.", "THE SPACE BAR SAW THAT. IT NEEDS SPACE.",
      "THAT TYPO WALKED IN LIKE IT PAID RENT", "THE ESCAPE KEY IS TRYING TO ESCAPE"],
    ["THE KEYBOARD WANTS A NAP. AND A HUG.", "EVEN MY SMOKE IS CLAPPING", "CAPS LOCK IS SCREAMING YOUR NAME",
      "SOMEBODY CALL A FIREFIGHTER. OH WAIT. DON'T.", "YOU COOKED! AND I'M THE STOVE!"]
  ],
  sheep: [
    ["I'M WEARING MYSELF INSIDE OUT", "BAA. SORRY, THAT'S ALL I PREPARED.", "I GOT STATIC. I'M A CLOUD NOW.",
      "EVERYONE ELSE MADE THAT TYPO, SO I DID", "I SHRANK IN THE WASH"],
    ["I KNITTED YOU A SCARF. IT'S MY LEG.", "BAA! BAA! BAA! (STANDING OVATION)", "SO GOOD I LOST COUNT OF MYSELF",
      "YOU'RE THE GOAT! I'M THE SHEEP!", "I'M SO PROUD, I FLUFFED"]
  ],
  cow: [
    ["I SNEEZED AND MADE YOGURT", "A UFO TOOK THAT KEY. IT TOOK ME TOO.", "I'VE BEEN CHEWING SINCE MONDAY",
      "MOO. SORRY, WRONG NUMBER.", "I TRIPPED OVER THE MOON. NOT OVER IT."],
    ["ALL FOUR STOMACHS HAVE BUTTERFLIES", "I TOLD THE ALIENS ABOUT YOU", "MOO! THAT'S COW FOR MOO!",
      "I'D TIP MY HAT. PLEASE DON'T TIP ME.", "HAVE SOME GRASS. IT'S THE GOOD GRASS."]
  ],
  polarbear: [
    ["MY TONGUE IS STUCK TO THE KEYBOARD", "I HUGGED A SNOWMAN. HE DIDN'T HUG BACK.", "I LOST MY KEYS. THEY'RE WHITE.",
      "I PUT ICE IN MY ICE", "BRAIN FREEZE. FULL BODY."],
    ["I SLID INTO A PENGUIN TO TELL HIM", "HAVE A SNOW CONE. IT'S JUST THE FLOOR.", "I'M WARM INSIDE. SOMEBODY HELP.",
      "I DID A BELLY FLOP. THE LAKE WAS SHUT.", "THAT WAS ICE. I MEAN NICE. I MEAN ICE."]
  ],
  fish: [
    ["HI! I'M NEW HERE. SINCE FOREVER.", "I SWAM INTO THE GLASS. AGAIN. AGAIN.", "IS THIS WATER OR AM I FLYING?",
      "THE CASTLE! I'VE NEVER SEEN THAT CASTLE!", "BLUB. THAT WAS MY WHOLE SPEECH."],
    ["CONGRATULATIONS ON... WHO ARE YOU?", "I'D CLAP, BUT I'D SINK", "BLUB BLUB HOORAY! WHAT HAPPENED?",
      "I'LL NEVER FORGET THIS. FORGET WHAT?", "I BLEW A BUBBLE. IT LOOKS LIKE YOU."]
  ]
};
for (const [who, [afterTypo, afterFinish]] of Object.entries(sillierBanter)) {
  afterTypo.forEach((line) => typoVisitors.push([who, line]));
  afterFinish.forEach((line) => finishCheers.push([who, line]));
}

// More for the scenes: the zombie through the wall, the pig in the sling and its birds, the lava blocks and the Blaze.
zombieLines.push("SORRY, I THOUGHT THIS WAS A DOOR", "I HAVE A COUPON FOR ONE BRAIN", "DID SOMEONE ORDER A ZOMBIE?",
  "THE DOORBELL SCARES ME", "I'M LOOKING FOR MY OTHER SHOE");
slingBefore.push("I PACKED A SANDWICH FOR THE WAY", "THE MANUAL SAID \"DON'T\"", "IS IT TOO LATE TO BE A COW?");
slingYells.push("ARE WE THERE YEEEEET?", "I LEFT THE MUD ONNNNN!", "BACON VOYAAAAGE!");
slingAfter.push("IS MY SNOUT ON STRAIGHT?", "I BROUGHT SNACKS. THEY'RE FLAT.", "FIVE STARS. I SEE ALL FIVE.");
slingSmug.push("WE READ A BOOK ABOUT WALLS", "THAT PIG CAN'T EVEN DRIVE");
slingUpset.push("I HAD JUST PICKED CURTAINS!", "WE'RE GETTING A MOAT", "DOES INSURANCE COVER PIG?");
lavaBrag.push("I LOOKED IN A MIRROR ONCE. IT BLUSHED.", "MY PILLOW IS ON FIRE. ON PURPOSE. IT'S CALLED STYLE.",
  "I DON'T HAVE BAD HAIR DAYS. I DON'T HAVE HAIR. PERFECTION.");
blazeRoasts.push("THE DOLPHIN LOST A STARING CONTEST. TO A WINDOW.", "THE KNIGHT GOT STUCK IN HIS ARMOR. HE CALLS IT CAMPING.",
  "THE COW GOT ABDUCTED AND THE ALIENS LEFT A BAD REVIEW.", "THE SHEEP FOLLOWED A SHOPPING CART FOR THREE DAYS.",
  "THE FISH FORGOT THIS ROAST ALREADY. SO I'LL DO IT AGAIN.", "THE POLAR BEAR BOUGHT A FRIDGE. FOR THE COLD.");

// Same rules as every finger check: the joke is silly, the advice is real and matches the keyboard guide.
fingerWarnings.push(
  { who: "zombie", keys: "v", line: "V is your LEFT INDEX finger's key, down from F. My index finger is in a drawer somewhere. Use yours." },
  { who: "baby", keys: "m", line: "M is for ME! Right index finger, down from J. Then go back home. Me never go home. Me lost." },
  { who: "pig", line: "I put peanut butter on my keyboard so I'd stop smashing it. Don't do that. Just tap lightly. Oink." },
  { who: "chick", line: "Peep! Sit up tall and keep your feet flat. I'm sitting up tall right now. This is it. This is tall." },
  { who: "slime", line: "Be loose like me! Floppy shoulders, soft hands. But keep your bones. You need those. I checked." },
  { who: "villager", keys: ".", line: "Hrrm. The period is the RIGHT RING finger's, down from L. A tiny dot. I once sold one for nine emeralds." },
  { who: "dragon", line: "RAWR! Bent wrists make grumpy dragons. Keep them straight and floating. Like me, but with less fire." },
  { who: "knight", keys: "/", line: "The slash! A mighty sword for the RIGHT PINKY, down from ;. Swing it gently. I have broken four keyboards." }
);
