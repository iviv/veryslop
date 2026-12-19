"use strict";

// Block world's wolves, a fan cameo: very cute, very good dogs. A wolf and her pups, the secret words WOLF and PUPPY,
// and their lines. Loads after daniel-ender.js (addPixelSprite) and before daniel-banter.js.

addPixelSprite("wolf", { k: "#1e1e1e", w: "#f2f2f2", l: "#cfcfcf", r: "#e23b3b", p: "#ff9fb0", n: "#2b2b2b" }, [
  ".............kk.kk.", "............kwwkwwk", "............kwwwwwk", "...........kwwwkwwkk", "k..........kwwwwwwnk",
  "kwk.........kwwwpkk", ".kwk..kkkkkkrrrrrk", "..kwkkwwwwwwwwwwk", "...kwwwwwwwwwwwlk", "...kwwwwwwwwwwwlk", "...kllllllllllllk", "...kkkkkkkkkkkkkk"
], [
  ["...kwk.....kwk", "...kwk.....kwk", "...kkk.....kkk"],
  ["....kwk...kwk", "....kwk...kwk", "....kkk...kkk"]
]);

// A wolf trots by with her pups, and hearts fall everywhere.
surpriseScenes.wolfpups = () => {
  const trot = (scale, delay, line, at, frame) => {
    const dog = element("div");
    if (line) {
      const bubble = element("span", "surprise-bubble wrap surprise-timed", line);
      bubble.style.cssText = `--say-at: ${at}s; --say-dur: 2.3s; --wrap: 220px`;
      dog.append(bubble);
    }
    dog.append(walker("wolf", scale, frame));
    return surpriseRunner(dog, { top: `calc(80vh - ${Math.round(spriteSizes.wolf1[1] * scale)}px)`, dur: 8.5, delay });
  };
  return [
    trot(4, 0, pick(["WHO'S A GOOD TYPIST? YOU ARE!", "AWOOO! THAT WAS PAW-SOME!", "PERFECT RUN! TAIL WAGS FOR EVERYONE!"]), .7, ".3s"),
    trot(2.2, 1, pick(["WAIT UP, MOM!", "ME TOO! ME TOO!", "IS IT SNACK TIME?"]), 2.9, ".18s"),
    trot(2, 1.6, pick(["I'M SMALL BUT I'M FAST!", "AWOO! (THAT WAS MY BEST HOWL)", "I FOUND A STICK!"]), 4.8, ".16s"),
    trot(1.8, 2.2, null, 0, ".15s"),
    ...Array.from({ length: 10 }, (_, index) => fallingLoot(`${8 + index * 9}vw`, 1.5 + index * .35, 2.8, 0, "heart"))
  ];
};
everydayScenes.push("wolfpups");
funWords.wolf = [["wolfpups"], "AWOOOO!"];
funWords.puppy = [["wolfpups"], "PUPPIES!!!"];
secretCheers.push("AWOOO!", "PUPPY POWER!");

fingerCast.wolf = () => walker("wolf", 3.4, ".3s");
fingerWarnings.push(
  { who: "wolf", line: "Sit. Stay. Good fingers! Stay right there on A S D F and J K L ;. Who's a good finger? You are!" },
  { who: "wolf", line: "Wolves stick together. So should your fingers: all ten on the home row, ready to pounce." },
  { who: "wolf", line: "Eyes on the screen! If you look down, I'll think you dropped a snack and come looking." },
  { who: "wolf", keys: "w", line: "W is for WOLF, and for your LEFT RING finger. Wrong finger? Sad puppy eyes. You can't resist them." },
  { who: "wolf", keys: ";", line: "The semicolon is the right pinky's key. It looks like two little paw prints. That's why it's my favourite." }
);
const wolfBanter = [
  "AWOO? IT'S OK! *WAGS TAIL*", "I CHASE MY TAIL AND MISS. SAME.", "BOOP! TRY AGAIN!",
  "I'LL BURY THAT TYPO FOR YOU", "*HEAD TILT* WHAT'S A TYPO?", "PUPPY EYES ON. YOU GOT THIS."
];
const wolfCheers = [
  "GOOD HUMAN! BEST HUMAN!", "AWOOO! THAT'S A HAPPY HOWL!", "TAIL WAGGING AT MAX SPEED",
  "CAN WE PLAY FETCH NOW?", "YOU EARNED ALL THE BELLY RUBS", "I'M SO PROUD I DID A ZOOMIE"
];
