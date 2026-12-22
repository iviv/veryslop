"use strict";

// Block world's squid, a nervous wreck with ten arms (one for every finger, as it likes to point out) who inks when
// startled, and everything is startling. Its scene, the secret word SQUID, corner lines and finger checks. Its picture is
// on the cast sheet (make-cast.mjs). Loads after daniel-animals.js (timedLine) and before daniel-banter.js.

addPixelSprite("ink", { k: "#17141f", K: "#2b2638" }, [
  ".....kk.......", "..k..kkk...k..", ".....kkkk.....", "...kkkkkkkk...", "..kkKKkkkkkk..", ".kkKKkkkkkkkk.", ".kkKkkkkkkkkkk",
  "kkkkkkkkkkkkk.", ".kkkkkkkkkkkk.", "..kkkkkkkkkk..", "..kkkkkkkkk...", "...kk.kkk.....", "...k...k...k..", ".......k......"
], [[], []]);

// It floats across, tells itself to stay calm, gets a fright from something tiny and inks the whole page.
surpriseScenes.squidink = () => {
  const dur = 10, scale = 5, fright = 5.6;
  const squid = element("div");
  squid.append(
    timedLine(pick(["ZERO TYPOS! I'M CALM. SO CALM.", "HI. I'M FINE. WHY, WHO'S ASKING?", "TODAY I WILL NOT INK. I PROMISED MOM.", "I HAVE TEN ARMS AND ALL OF THEM ARE NERVOUS."]), .8, 2.3),
    timedLine(pick(["DEEP BREATHS. IN. OUT. BLUB.", "SEE? NO INK. I'M A GROWN SQUID.", "NOTHING CAN SCARE ME TODAY.", "I'VE BEEN INK-FREE FOR NINE MINUTES."]), 3.2, 2.2),
    timedLine(pick(["SORRY! SORRY! I'LL GET A SPONGE!", "THAT WASN'T ME. OK IT WAS ME.", "IT'S MODERN ART. TEN EMERALDS.", "DOES ANYONE HAVE A NEW SCREEN?"]), fright + .7, 2.8),
    walker("squid", scale, ".6s"));
  const chick = element("div", "surprise-ender");
  chick.style.cssText = `left: 74vw; top: calc(80vh - 50px); --at: ${fright - .7}s; --stay: 4s`;
  chick.append(element("span", "surprise-bubble", pick(["PEEP.", "HI.", "BOO?"])), pixelSprite("chick", 5));
  const pop = element("div", "surprise-pop", pick(["SPLORT!", "INK-CIDENT!", "BLOOORP!", "OOPS."]));
  pop.style.cssText = `left: 50vw; top: 22vh; --pop-at: ${fright}s`;
  // Spread over a grid of 4 by 3, a little out of place.
  const splats = Array.from({ length: 12 }, (_, index) => {
    const splat = element("div", "surprise-ink");
    splat.style.cssText = `left: ${Math.round(2 + (index % 4) * 24 + between(0, 10))}vw; top: ${Math.round(12 + Math.floor(index / 4) * 25 + between(0, 10))}vh; --at: ${(fright + between(0, .35)).toFixed(2)}s; --turn: ${pick([0, 90, 180, 270])}deg`;
    splat.append(pixelSprite("ink1", Math.round(between(6, 13))));
    return splat;
  });
  return [...splats, chick, surpriseRunner(squid, { top: "30vh", dur }), pop];
};
// A key press wipes the ink off at once, so nobody has to type through it.
document.addEventListener("keydown", () => document.querySelectorAll(".surprise-ink").forEach((splat) => splat.remove()), true);

everydayScenes.push("squidink", "squidink");
funWords.squid = [["squidink"], "SQUID INK-COMING!"];
secretCheers.push("INK-REDIBLE!", "SQUID GOALS!");

[
  "AAH! A TYPO! *INKS*", "I PRESSED TEN KEYS AT ONCE. ALL WRONG.", "WAS THAT ME? IT'S USUALLY ME.",
  "MY ARMS ARE IN A KNOT AGAIN", "DON'T PANIC! THAT'S MY JOB!", "I'LL COVER IT WITH INK. NOBODY WILL KNOW.",
  "ARM SIX DID IT. BAD ARM SIX.", "I'M SCARED OF THE SEMICOLON TOO", "I SAW MY REFLECTION. I SCREAMED. IT SCREAMED.",
  "KEEP CALM AND SQUID ON"
].forEach((line) => typoVisitors.push(["squid", line]));
[
  "INK-REDIBLE!", "TEN HIGH FIVES! NO, WAIT. FIVE HIGH TENS!", "I'M SO HAPPY I INKED A LITTLE",
  "YOU DID IT! I HID UNDER A ROCK!", "I HUGGED MYSELF. FIVE TIMES.", "YOU'RE SQUID-TASTIC! AND I'M STICKY!",
  "I WROTE YOU A CARD. IT'S ALL INK.", "GARY THE DOLPHIN SAYS EEE. I SAY AAH!",
  "THAT WAS TENSE. I HAVE TEN TENSE ARMS.", "WANT MY AUTOGRAPH? I BROUGHT THE INK."
].forEach((line) => finishCheers.push(["squid", line]));

// Same rules as every finger check: the joke is silly, the advice is real and matches the keyboard guide.
fingerCast.squid = () => walker("squid", 3.6, ".6s");
fingerWarnings.push(
  { who: "squid", line: "I have ten arms. You have ten fingers. We were BORN for this! Use all ten. I'm not crying, it's ink." },
  { who: "squid", line: "Every arm has its own job, or they tie themselves in a knot. Same with fingers. Start on A S D F and J K L ;." },
  { who: "squid", line: "Relax your hands! RELAX! Sorry. I yelled. Loose hands, light taps. I'll go calm down in a bucket." },
  { who: "squid", keys: "q", line: "Q is the scariest part of SQUID. LEFT PINKY, up from A, then hurry back home where it's safe." },
  { who: "squid", keys: "i", line: "I is for INK, and for your RIGHT MIDDLE finger. Up from K and back. No splashing. That's my thing." }
);
