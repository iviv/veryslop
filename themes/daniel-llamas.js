"use strict";

// Block world's llama and alpaca, who never stop arguing about who is who and what the difference is. (It's real: the
// llama is about twice as big with long banana ears; the alpaca is small and fluffy with short pointy ones. Both spit.)
// Their standoff, the secret words LLAMA, ALPACA and DRAMA, corner arguments and finger checks. Their pictures are on
// the cast sheet (make-cast.mjs). Loads after daniel-animals.js (takeJoke's stage) and before daniel-banter.js.

// Llama, alpaca, llama, alpaca.
const takeLlamaArgument = shuffledBag([
  ["I'M THE LLAMA.", "NO, I'M THE LLAMA.", "YOU'RE THE ALPACA!", "OH NO. SINCE WHEN?!"],
  ["LLAMAS HAVE BANANA EARS.", "I ATE MY BANANA EARS.", "THAT'S NOT HOW EARS WORK!", "WHAT? I CAN'T HEAR YOU. NO EARS."],
  ["I'M TWICE YOUR SIZE.", "I'M TWICE YOUR FLUFF.", "FLUFF ISN'T A SIZE!", "TELL THAT TO MY HAT SHOP."],
  ["LLAMA HAS TWO L'S.", "ALPACA HAS THREE A'S.", "THREE BEATS TWO...", "I WIN! WHAT DID I WIN?"],
  ["YOU'RE JUST A SMALL LLAMA.", "YOU'RE JUST A LONG ALPACA.", "TAKE THAT BACK!", "NO. IT'S TOO LONG."],
  ["I CARRY THINGS UP MOUNTAINS.", "I CARRY THIS HAIRDO.", "THAT'S NOT A JOB!", "IT TAKES AN HOUR EVERY MORNING!"],
  ["WE LOOK NOTHING ALIKE.", "I THOUGHT YOU WERE A MIRROR.", "I'M WEARING A BLANKET!", "I THOUGHT I LOOKED COZY."],
  ["ASK ANYONE. I'M THE LLAMA.", "I ASKED A SHEEP.", "WHAT DID THE SHEEP SAY?", "BAA. SO IT'S A TIE."],
  ["LET'S SETTLE THIS. SPELL LLAMA.", "L... L... L... L...", "THAT'S TOO MANY L'S!", "I'M A VERY BIG LLAMA."],
  ["I'M ON A WALLPAPER. ARE YOU?", "THAT WAS ME!", "IT HAS MY BLANKET ON!", "I BORROWED IT. IT ITCHES."],
  ["OK. YOU BE THE LLAMA TODAY.", "GREAT! THEN WHO ARE YOU?", "...I DIDN'T THINK THIS THROUGH.", "HI, ALPACA! I'M LLAMA!"],
  ["ALPACA MY BAGS AND LEAVE!", "THAT'S MY JOKE!", "IT'S A LLAMA JOKE NOW.", "NO PROB-LLAMA. WAIT. GIVE IT BACK!"],
  ["LLAMAS NEVER SPIT FIRST.", "ALPACAS NEVER SPIT AT ALL.", "YOU SPAT AT ME AT BREAKFAST!", "THAT WAS A SMOOTHIE."],
  ["MY PASSPORT SAYS LLAMA.", "MINE SAYS DO NOT EAT.", "THAT'S A NAPKIN!", "THEN WHY DOES IT HAVE MY FACE ON?"]
]);

// They march in from both sides, argue nose to nose until somebody spits, and storm off past each other.
surpriseScenes.llamadrama = () => {
  const dur = 11.8, scale = 4.6, gap = Math.round(Math.min(110, innerWidth * .14)), wrap = Math.round(Math.min(220, innerWidth * .42));
  const lines = takeLlamaArgument();
  const stand = (who, side) => {
    const [width, height] = spriteSizes[`${who}1`].map((size) => Math.round(size * scale));
    const node = element("div", "surprise-standoff");
    const sprite = walker(who, scale, ".5s");
    node.style.cssText = `left: calc(50vw + ${side < 0 ? -gap - width : gap}px); top: calc(80vh - ${height}px); --dur: ${dur}s; --from: ${side * 70}vw; --to: ${-side * 80}vw`;
    lines.forEach((line, index) => {
      if (index % 2 === (side < 0 ? 0 : 1)) node.append(timedLine(line, 1.7 + index * 2.15, 2.1, wrap));
    });
    node.append(side < 0 ? sprite : facingRight(sprite));
    return node;
  };
  // Whoever spits, it flies from one nose to the other.
  const toRight = chance(.5);
  const spit = element("div", "surprise-spit");
  spit.style.cssText = `left: calc(50vw + ${toRight ? -gap : gap - 12}px); top: calc(80vh - ${Math.round((toRight ? 19 : 14) * scale)}px); --at: 10s; --dx: ${(toRight ? 1 : -1) * (gap * 2 - 12)}px`;
  const pop = element("div", "surprise-pop", pick(["PTOOEY!", "SPLAT!", "RUDE!", "DRAMA LLAMA!", "ALPACA PUNCH!"]));
  pop.style.cssText = "left: 50vw; top: 34vh; --pop-at: 10.35s";
  return [stand("llama", -1), stand("alpaca", 1), spit, pop];
};
everydayScenes.push("llamadrama", "llamadrama");
funWords.llama = [["llamadrama"], "I'M THE LLAMA!"];
funWords.alpaca = [["llamadrama"], "I'M NOT A LLAMA!"];
funWords.drama = [["llamadrama"], "LLAMA DRAMA!"];
secretCheers.push("NO PROB-LLAMA!", "LLAMA DRAMA!");

// In the corner one says something, and the other turns up right after to disagree.
const llamaCorner = (list, pairs) => pairs.forEach(([llama, alpaca, alpacaFirst]) => {
  const one = ["llama", llama], two = ["alpaca", alpaca];
  list.push(alpacaFirst ? [...two, one] : [...one, two]);
});
llamaCorner(typoVisitors, [
  ["THE ALPACA PRESSED THAT KEY", "THE LLAMA PRESSED IT. I WAS AT THE HAIRDRESSER."],
  ["NO PROB-LLAMA!", "NO PROB-ALPACA! HMM. LESS CATCHY."],
  ["THAT'S HOW ALPACAS TYPE", "THAT'S HOW LLAMAS TYPE. WITH THEIR EARS."],
  ["I'M THE LLAMA, BY THE WAY", "THAT'S WHAT A FAKE LLAMA WOULD SAY"],
  ["WRONG. I SPELLED LLAMA WITH ONE L ONCE.", "I SPELL LLAMA A-L-P-A-C-A", true],
  ["I'M NOT YELLING. I'M TALL.", "STOP YELLING, YOU LONG SHEEP", true],
  ["YOU'RE A PILLOW WITH LEGS", "TYPOS HAPPEN. I'M SOFT ABOUT IT.", true]
]);
llamaCorner(finishCheers, [
  ["GREAT JOB! SIGNED, THE LLAMA.", "GREAT JOB! SIGNED, THE OTHER LLAMA. I MEAN NO!"],
  ["YOU TYPE LIKE A LLAMA! BIG COMPLIMENT.", "LIKE AN ALPACA. SMALLER COMPLIMENT. FLUFFIER."],
  ["I'D HUG YOU, BUT I'M CARRYING STUFF", "I'LL HUG YOU. I'M 90% HUG."],
  ["NO, I'M PROUDER. I HAVE MORE NECK.", "I'M SO PROUD OF YOU", true],
  ["I SAID IT FIRST. IN MY HEAD.", "THAT WAS ALPACA-LYPTICALLY GOOD!", true],
  ["WE AGREED ON SOMETHING? I FEEL SICK.", "YOU'RE AWESOME. EVEN THE LLAMA THINKS SO.", true]
]);

// Same rules as every finger check: the joke is silly, the advice is real and matches the keyboard guide.
fingerCast.llama = () => walker("llama", 3.2, ".6s");
fingerCast.alpaca = () => walker("alpaca", 3.6, ".6s");
fingerWarnings.push(
  { who: "llama", keys: "l", line: "L is for LLAMA, and for your RIGHT RING finger. It already lives there. Llama needs it twice. Alpaca needs it once. I win." },
  { who: "llama", line: "Neck long, back straight, shoulders down. Sit like a llama. The alpaca sits like a beanbag." },
  { who: "llama", line: "I look far ahead when I climb a mountain, never at my feet. Eyes on the screen, not on the keys." },
  { who: "alpaca", keys: "a", line: "A is for ALPACA, and for your LEFT PINKY. I need it three times. That's three times as important as a llama." },
  { who: "alpaca", line: "Soft taps, please. Soft like me. The llama stomps on keys and then blames me for the noise." },
  { who: "alpaca", line: "Know who's who! Left fingers: A S D F. Right fingers: J K L ;. See, some of us can tell things apart." }
);
