"use strict";

// Block world's Creeper, a fan cameo: very, very sad. Its sprite, its scene, the secret word CREEPER and its
// lines. Loads after daniel-ender.js (addPixelSprite) and before daniel-banter.js.

addPixelSprite("creeper", { k: "#1e1e1e", g: "#5fb83a", G: "#3f8a26", d: "#8fd46a", b: "#8fd3ff" }, [
  "kkkkkkkkkk", "kgGgdgGggk", "kGggggdggk", "kgkkggkkgk", "kgkkggkkGk", "kdbggggggk", "kgbgkkgGgk", "kggkkkkggk", "kggkggkgdk", "kkkkkkkkkk",
  "..kgGdgk", "..kgggGk", "..kdgggk", "..kgGggk", "..kggdgk", "..kGgggk"
], [
  [".kgGkkGgk", ".kggk.kggk", ".kkkk.kkkk"],
  ["..kgGgGgk", "..kggkggk", "..kkkkkkk"]
]);

// The Creeper shuffles across, tries to explode, and can't even do that.
surpriseScenes.creepersigh = () => {
  const scale = 5, tall = Math.round(spriteSizes.creeper1[1] * scale);
  const creeper = element("div");
  const say = (text, at) => {
    const bubble = element("span", "surprise-bubble wrap surprise-timed", text);
    bubble.style.cssText = `--say-at: ${at}s; --say-dur: 2.4s; --wrap: 260px`;
    return bubble;
  };
  creeper.append(
    say(pick(["OH. A FLAWLESS RUN. GOOD FOR YOU.", "HI. DON'T MIND ME. NOBODY DOES.", "I CAME TO CELEBRATE. *SIGH*"]), .4),
    say(pick(["OK. BIG MOMENT. HERE I GO. SSSSSS...", "WATCH THIS. SSSSSSSS...", "TIME TO GO OUT WITH A BANG. SSSSS..."]), 3),
    say(pick(["...NOTHING. AS USUAL.", "...I CAN'T EVEN EXPLODE RIGHT.", "...I'LL JUST GO BE GREEN SOMEWHERE."]), 5.6),
    walker("creeper", scale, ".9s"));
  const fizzle = element("div", "surprise-pop", pick(["PFFT.", "*SAD FIZZLE*", "...POP?", "MEH."]));
  fizzle.style.cssText = "left: 50vw; top: 50vh; --pop-at: 5.2s";
  return [surpriseRunner(creeper, { top: `calc(80vh - ${tall}px)`, dur: 10 }), fizzle];
};
everydayScenes.push("creepersigh");
funWords.creeper = [["creepersigh"], "SSSS... *SIGH*"];
secretCheers.push("*SAD HISS*");

fingerCast.creeper = () => walker("creeper", 4, ".9s");
fingerWarnings.push(
  { who: "creeper", line: "I don't even have arms. You have two, with five fingers each. Please use all of them. For me." },
  { who: "creeper", line: "Eyes on the screen. Don't look down. Looking down is my whole personality, and look where it got me." },
  { who: "creeper", line: "Sssss... sorry, that's just me sighing. Rest your fingers on A S D F and J K L ;. It helps. You, not me." },
  { who: "creeper", keys: "x", line: "X is your LEFT RING finger's key. X is also what I draw on every day of my calendar. Sigh." },
  { who: "creeper", keys: "v", line: "V is LEFT index, just below F. I tried to blow up once. It went V-ery badly. Left index, please." }
);
const creeperBanter = [
  "IT'S FINE. I'M USED TO FAILING.", "I TRIED TO EXPLODE ONCE. FIZZLED.", "TYPOS? I HAVE BIGGER PROBLEMS.",
  "NOBODY HUGS ME. SSSS. *SIGH*", "AT LEAST YOU HAVE HANDS", "I'D CRY, BUT IT'S NOT WORTH IT"
];
const creeperCheers = [
  "YOU DID IT. HAPPY FOR YOU. *SIGH*", "THAT WAS GREAT. UNLIKE MY LIFE.", "I SMILED. INSIDE. A LITTLE.",
  "GOOD JOB. I'LL GO BE GREEN NOW.", "YOU FINISHED. I NEVER FINISH ANYTHING", "HAPPIEST I'VE BEEN ALL WEEK. MEH."
];
