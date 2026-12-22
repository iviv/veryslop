"use strict";

// Block world's dolphin double act: two dolphins, one of them called Gary, who take turns leaping up to tell a joke and
// mostly get it wrong. Their scene, the secret words GARY and FLIPPER, corner lines and finger checks. The one-liners
// for single leaps are in daniel.js (takeDolphinLine). Loads after daniel.js and before daniel-banter.js.

// One line per leap, two to four leaps. The first dolphin starts and they take turns.
const takeDolphinJoke = shuffledBag([
  ["WHY DID THE DOLPHIN CROSS THE ROAD?", "WHAT'S A ROAD?", "NO IDEA. GREAT JOKE THOUGH."],
  ["KNOCK KNOCK! IT'S EEE.", "EEE WHO?", "NO. OWLS SAY WHO. WE SAY EEE."],
  ["WHY ARE DOLPHINS SO SMART?", "WE LIVE IN SCHOOLS!", "THAT'S FISH, GARY.", "OH. THEN WE'RE NOT."],
  ["I SPY SOMETHING BLUE.", "IS IT THE OCEAN?", "HOW DO YOU KEEP WINNING?!"],
  ["WHAT'S TWO PLUS TWO?", "FISH.", "CORRECT."],
  ["DID YOU SPLASH ME BY ACCIDENT?", "NO. I DID IT ON PORPOISE."],
  ["WHAT DID THE OCEAN SAY TO THE BEACH?", "NOTHING. IT JUST WAVED.", "RUDE. I'D HAVE SAID EEE."],
  ["WHERE DO DOLPHINS SLEEP?", "ON THE SEABED.", "SO THAT'S WHY MY PILLOW PINCHES."],
  ["HOW DO DOLPHINS MAKE BIG DECISIONS?", "WE FLIPPER COIN."],
  ["WHAT HAS TWO FLIPPERS AND CAN'T COUNT?", "ALL SEVEN OF US!"],
  ["WHAT DO YOU CALL A DOLPHIN WITH NO I?", "A DOLPHN.", "I CAN'T EVEN SAY THAT."],
  ["GARY, WHAT TIME IS IT?", "WET O'CLOCK.", "AGAIN?!"],
  ["MARCO!", "NO, I'M GARY.", "OH. SORRY, GARY."],
  ["HOLD MY SEAWEED.", "WITH WHAT? WE HAVE NO HANDS.", "THEN WHO'S BEEN HOLDING IT?!"],
  ["GARY, WE'RE SWIMMING IN LAVA.", "SO THAT'S WHY I SMELL TOAST."],
  ["MY LEFT FLIPPER HURTS.", "THAT'S YOUR RIGHT ONE.", "THEN IT'S WORSE THAN I THOUGHT!"],
  ["WHY DON'T WE EVER PLAY CARDS?", "BECAUSE YOU ATE THEM, GARY.", "OH YEAH. THE KING WAS SALTY."],
  ["WANT TO HEAR A SECRET?", "YES!", "EEEEEEEEEE!", "WOW. I WON'T TELL ANYONE."],
  ["I WROTE A SONG. EEE EEE EEE.", "WHAT'S IT CALLED?", "EEE. IT'S ABOUT A SANDWICH."],
  ["WHAT'S YOUR SUPERPOWER?", "I CAN HOLD MY BREATH.", "GARY, WE'RE IN THE AIR.", "THEN I'M DOING GREAT!"]
]);

// The two leap toward each other from opposite sides, one line at a time.
surpriseScenes.dolphinduo = () => {
  const width = innerWidth, leap = 2.7, lines = takeDolphinJoke();
  const wrap = Math.round(Math.min(260, width * .5));
  const leaps = lines.flatMap((line, index) => {
    const first = index % 2 === 0;
    return dolphinLeap({
      x: width * (first ? .14 : .78), span: width * (first ? .22 : -.22), height: innerHeight * .52,
      at: index * leap, leap, line, scale: 4.4, wrap
    });
  });
  const laugh = element("div", "surprise-pop", pick(["BA-DUM-SPLASH!", "EEE EEE EEE!", "*WET APPLAUSE*", "*ONE CLAM CLAPS*", "SPLOOSH!", "GARY, NO."]));
  laugh.style.cssText = `left: 50vw; top: 24vh; --pop-at: ${(lines.length - .35) * leap}s`;
  return [...leaps, laugh];
};
everydayScenes.push("dolphinduo", "dolphinduo");
funWords.dolphin[0].push("dolphinduo");
funWords.gary = [["dolphinduo"], "IT'S GARY!"];
funWords.flipper = [["dolphinduo"], "FLIPPER FIVE!"];
secretCheers.push("GARY APPROVES!", "FLIPPER FIVE!");

[
  "GARY DID IT. I SAW GARY.", "I PRESSED THAT KEY WITH MY FOREHEAD", "OOPS. WAS THAT KEY LOAD-BEARING?",
  "THAT TYPO CAN SWIM. LET IT GO.", "I ONCE SPELLED FISH WITH A 7", "THE KEYBOARD STARTED IT. EEE!",
  "I'D HELP, BUT I'M A DOLPHIN", "THAT WASN'T A TYPO. THAT WAS DOLPHIN.", "YOU BLINKED. I DON'T KNOW HOW TO BLINK."
].forEach((line) => typoVisitors.push(["dolphin", line]));
[
  "I CLAPPED! NOW I'M UPSIDE DOWN.", "GARY CRIED. GARY IS SO PROUD.", "YOU WIN ONE (1) SLIGHTLY WET FISH",
  "I TOLD THE WHOLE OCEAN. IT WAVED.", "SO GOOD I FORGOT TO BREATHE AIR", "TEN OUT OF FISH!",
  "YOU DID THAT ON PORPOISE!", "FLIPPER FIVE! *MISSES*", "I UNDERSTOOD NONE OF IT. AMAZING!"
].forEach((line) => finishCheers.push(["dolphin", line]));

// Same rules as every finger check: the joke is silly, the advice is real and matches the keyboard guide.
fingerWarnings.push(
  { who: "dolphin", line: "Gary looked down at his keyboard and swam into a boat. Eyes on the screen. Do it for Gary." },
  { who: "dolphin", line: "Slow is smooth, smooth is fast, and fast is a tuna. Right keys first. Then be the tuna." },
  { who: "dolphin", keys: "g", line: "G is for GARY, and for your LEFT INDEX finger. Slide over from F, tap, slide back. Gary says EEE." },
  { who: "dolphin", keys: "d", line: "D is for DOLPHIN, and for your LEFT MIDDLE finger. It already lives there! I live in a puddle." },
  { who: "dolphin", keys: "u", line: "U is your RIGHT INDEX finger's key. Up from J, like a leap! Then back down. Splash is optional." },
  { who: "dolphin", keys: ",", line: "Comma is your RIGHT MIDDLE finger's key, down from K. It looks like a shrimp. Do not eat it. I did." }
);
