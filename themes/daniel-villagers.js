"use strict";

// Block world's villagers, who talk like very important professors, and Steve, a fan cameo, who makes fun of
// them (and sometimes comes by on his own). Their scenes, the secret words VILLAGER, TRADE and STEVE, and their lines. Loads after daniel-ender.js
// (addPixelSprite) and before daniel-banter.js.

addPixelSprite("steve", { h: "#4a2f1a", s: "#c7956b", S: "#a8744f", w: "#ffffff", i: "#4b3fa8", c: "#2fb5b5", C: "#1f8f8f", p: "#3a3fa8", P: "#272b7a", b: "#5a5a5a" }, [
  "..hhhhhhhh", "..hhhhhhhh", "..hsssssSh", "..swissiws", "..sssSSsss", "..sshhhhss", "..ssssssss",
  "cccccccccccc", "ccCccccccCcc", "ssccccccccss", "ssccCcccCcss", "ssccccccccss", "ssccccccccss", "..pppPpppp"
], [
  ["..ppp..ppp", "..ppp..ppp", "..pPp..pPp", "..ppp..ppp", "..bbb..bbb"],
  ["..ppp..ppp", "...pp..ppp", "...pP..pPp", "...pp...pp", "...bb...bbb"]
]);

// Three villagers stroll by, praising the run in the longest words they know. Steve follows and translates.
surpriseScenes.villagertalk = () => {
  const say = (text, at, dur = 2.2) => {
    const bubble = element("span", "surprise-bubble wrap surprise-timed", text);
    bubble.style.cssText = `--say-at: ${at}s; --say-dur: ${dur}s; --wrap: 230px`;
    return bubble;
  };
  const villager = (line, at, delay) => {
    const who = element("div");
    who.append(say(line, at), walker("vwalk", 3.4, ".3s"));
    return surpriseRunner(who, { top: `calc(80vh - ${Math.round(34 * 3.4)}px)`, dur: 9, delay, leftward: true });
  };
  const [first, second, third] = pick([
    ["I SAY! A MOST EXQUISITE SEQUENCE OF KEYSTROKES.", "INDUBITABLY. NOT ONE TYPOGRAPHICAL CATASTROPHE.", "HRRM. I SHALL NOTIFY THE ROYAL EMERALD SOCIETY."],
    ["HRRM. THE ACCURACY WAS POSITIVELY IMMACULATE.", "MOST DISTINGUISHED. I'M QUITE OVERWHELMED.", "PASS ME MY MONOCLE. I MUST SEE THIS AGAIN."],
    ["ONE OBSERVES A REMARKABLE DEXTERITY OF DIGITS.", "HMM. A VIRTUOSO OF THE QWERTY ARRANGEMENT.", "SPLENDID. I SHALL COMPOSE A SONNET. HRRM."]
  ]);
  const steve = element("div");
  steve.append(
    say(pick(["TRANSLATION: \"NICE.\"", "THAT TOOK THEM 20 WORDS TO SAY \"COOL\".", "GUYS. IT'S A KEYBOARD. CHILL."]), 5.9),
    say(pick(["ALSO, THEY CAN'T EVEN UNFOLD THEIR ARMS.", "LAST WEEK HE GOT LOST IN HIS OWN HOUSE.", "THEY SELL ONE STICK FOR AN EMERALD. RESPECT.", "YOUR NOSE HAS ITS OWN WEATHER, BRO."]), 8),
    walker("steve", 4, ".3s"));
  return [
    villager(first, .6, 0), villager(second, 2.5, .7), villager(third, 4.3, 1.4),
    surpriseRunner(steve, { top: `calc(80vh - ${Math.round(spriteSizes.steve1[1] * 4)}px)`, dur: 9, delay: 2.2, leftward: true })
  ];
};
// Sometimes Steve comes by on his own, with a pickaxe, and the sky rains loot.
surpriseScenes.stevesolo = () => {
  const say = (text, at) => {
    const bubble = element("span", "surprise-bubble wrap surprise-timed", text);
    bubble.style.cssText = `--say-at: ${at}s; --say-dur: 2.4s; --wrap: 230px`;
    return bubble;
  };
  const steve = element("div", "surprise-props");
  const pick1 = pick([
    ["FLAWLESS? NO WAY. THAT'S MY LINE.", "OK, I'M CRAFTING YOU A DIAMOND KEYBOARD."],
    ["SPEEDRUN STRATS, I SEE.", "HERE, TAKE SOME LOOT. YOU EARNED IT."],
    ["WHO'S TYPING THIS FAST? OH. YOU.", "THAT'S A WHOLE STACK OF XP, BRO."],
    ["NO VILLAGERS TODAY. JUST ME. NICE.", "MINING YOU SOME DIAMONDS. ONE SEC."],
    ["I CAME TO MINE. STAYED FOR THE TYPING.", "DIAMONDS! (DON'T TELL THE VILLAGERS)"]
  ]);
  steve.append(say(pick1[0], .5), say(pick1[1], 3.4), walker("steve", 4.4, ".3s"));
  const tool = element("div", "surprise-prop");
  tool.style.cssText = `left: ${Math.round(9 * 4.4)}px; top: ${Math.round(8 * 4.4)}px`;
  tool.append(pixelSprite("pickaxe", 2.6));
  steve.append(tool);
  return [
    surpriseRunner(steve, { top: `calc(80vh - ${Math.round(spriteSizes.steve1[1] * 4.4)}px)`, dur: 8.5 }),
    ...Array.from({ length: 9 }, (_, index) => fallingLoot(`${12 + index * 9}vw`, 3.6 + index * .3, 2.6, 0, pick(["gem", "gem", "emerald", "xp", "coin"])))
  ];
};
everydayScenes.push("villagertalk", "stevesolo");
funWords.villager = [["villagertalk"], "HRRM. INDEED."];
funWords.trade = [["villagertalk"], "TRADE OFFER!"];
funWords.steve = [["stevesolo", "stevesolo", "villagertalk"], "STEVE IS HERE!"];
secretCheers.push("HRRM. MAGNIFICENT.", "STEVE APPROVES!");

fingerCast.steve = () => walker("steve", 3.6, ".3s");
fingerWarnings.push(
  // The villagers, being terribly sophisticated about it.
  { who: "villager", line: "Hrrm. One observes your fingers have abandoned the home row. Kindly return them to A S D F and J K L ;. Posthaste." },
  { who: "villager", line: "Hmm. A distinguished typist never gazes upon the keyboard. One's eyes remain upon the screen. Hrrm." },
  { who: "villager", line: "I must insist: Space is struck with the thumb. Anything else is frightfully uncivilised. Hmm." },
  { who: "villager", line: "Pray, curve your fingers gently, as though holding a tiny, priceless egg. Hrrm. I would know. I collect eggs." },
  { who: "villager", keys: "e", line: "Hrrm. The letter E is the jurisdiction of your LEFT MIDDLE finger. I have the paperwork, notarised. Hmm." },
  { who: "villager", keys: "p", line: "Hmm. P is the right pinky's responsibility. Delegation, my dear apprentice, is the secret of prosperity." },
  { who: "villager", keys: "m", line: "Hrrrm. M belongs to your RIGHT INDEX finger, just below J. I have charged three emeralds for lesser wisdom." },
  // Steve, not being sophisticated at all.
  { who: "steve", line: "Villagers keep their arms folded all day. Don't be a villager. Fingers on A S D F and J K L ;, ready to go." },
  { who: "steve", line: "Don't look down at the keys. Last time I looked down, I fell in a cave. Eyes on the screen." },
  { who: "steve", line: "Thumbs go on Space. Villagers don't have thumbs. That's why they say \"hrrm\" instead of typing." },
  { who: "steve", keys: "j", line: "J has a bump. Your right index finger lives there. The villagers call it a \"tactile navigational aid\". It's a bump." },
  { who: "steve", keys: "r", line: "R is LEFT index, up from F. Wrong finger and I'm building a dirt house on your desk. A big one." }
);
const villagerBanter = [
  "HRRM. A MINOR KEYBOARDIAL MISHAP.", "HMM. MOST IRREGULAR. MOST IRREGULAR.", "I DETECT A SMIDGEN OF INACCURACY",
  "HRRM. PERHAPS A SOUPÇON OF FINESSE?", "AN ERROR? HOW DREADFULLY QUAINT.", "HMM. I SHALL NOTE IT IN MY LEDGER.",
  "MY MONOCLE FELL OUT. HRRM.", "QUITE THE KERFUFFLE, HMM?", "HMM. AN UNFORTUNATE FINGERISM."
];
const villagerCheers = [
  "HRRM. A SPLENDID TRANSACTION OF KEYS.", "MAGNIFICENT. TRULY MAGNIFICENT. HMM.", "I SHALL COMMISSION A PORTRAIT.",
  "HMM. YOUR PROWESS IS NOTEWORTHY.", "BRAVO. MY ARMS ARE FOLDED IN AWE.", "A MOST DISTINGUISHED EFFORT. HRRM.",
  "I PROMOTE YOU TO MASTER TYPIST", "EXEMPLARY! I SHAN'T RAISE PRICES.", "HMM. I AM MOVED. EMOTIONALLY. HRRM."
];
const steveBanter = [
  "CHILL. VILLAGERS TYPE WITH THEIR NOSE.", "EVEN I PUNCH THE WRONG TREE SOMETIMES.", "RESPAWN! GO AGAIN!",
  "AT LEAST YOU DIDN'T SAY \"HRRM\".", "MISTAKES = XP. TRUST ME.", "THAT TYPO WAS FANCIER THAN A VILLAGER."
];
const steveCheers = [
  "NICE! THE VILLAGERS ARE JEALOUS.", "BETTER THAN ANY VILLAGER TRADE.", "GG! NO EMERALDS NEEDED.",
  "YOU TYPE FASTER THAN I PUNCH TREES.", "LEGEND. I'D CRAFT YOU A TROPHY.", "THE VILLAGERS SAID \"HRRM\" IN AWE."
];
