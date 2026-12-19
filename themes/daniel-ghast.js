"use strict";

// Block world's Ghast, a fan cameo: a big floating cube with its eyes shut, and the most sarcastic thing in the
// game. Its sprite, its scene, the secret word GHAST and its finger checks. Loads after daniel-ender.js.

addPixelSprite("ghast", { k: "#2b2b2b", w: "#f4f4f4", l: "#d2d2d2", m: "#9a9a9a", r: "#c94c4c" }, [
  ".kkkkkkkkkkkkkk.", "kwwwwwwwwwwwwwlk", "kwwwwwwwwwwwwwlk", "kwwkkkwwwwkkkwlk", "kwwwwwwwwwwwwwlk", "kwwwmwwwwwwmwwlk",
  "kwwwmwwwwwwmwwlk", "kwwwwwwwwwwwwwlk", "kwwwwwkkkkwwwwlk", "kwwwwwkrrkwwwwlk", "kwwwwwkkkkwwwwlk", "kllllllllllllllk", ".kkkkkkkkkkkkkk."
], [
  ["..l..l..l..l..l", "..l..l..l..l..l", "..l..l..l..l..l", "..l.....l.....l", "..l.....l"],
  ["...l..l..l..l..l", "..l..l..l..l..l", "...l..l..l..l..l", "...l....l....l", "........l....l"]
]);

// The Ghast drifts across the top of the screen, unimpressed, and spits a fireball that fizzles out.
surpriseScenes.ghastfloat = () => {
  const ghast = element("div", "surprise-bob");
  const say = (text, at) => {
    const bubble = element("span", "surprise-bubble wrap surprise-timed", text);
    bubble.style.cssText = `--say-at: ${at}s; --say-dur: 2.6s; --wrap: 240px`;
    return bubble;
  };
  ghast.append(
    say(pick(["OH WOW. A FLAWLESS RUN. ALERT THE MEDIA.", "AMAZING. TRULY. I'M SO EXCITED. LOOK AT MY FACE.", "OH GOOD, YOU AGAIN.", "WOW. ZERO TYPOS. WANT A MEDAL?"]), .6),
    say(pick(["I'M NOT CRYING. IT'S ALLERGIES.", "I'D CLAP, BUT I HAVE TENTACLES.", "FINE. THAT WAS GOOD. DON'T TELL ANYONE.", "I'M ONLY HERE FOR THE SNACKS."]), 3.6),
    walker("ghast", 6, ".5s"));
  const fizzle = element("div", "surprise-pop", pick(["PFFT.", "MEH.", "*FIREBALL NOISES*", "WHATEVER."]));
  fizzle.style.cssText = "left: 50vw; top: 40vh; --pop-at: 6.4s";
  return [surpriseRunner(ghast, { top: "14vh", dur: 9, leftward: true }), fizzle];
};
everydayScenes.push("ghastfloat");
funWords.ghast = [["ghastfloat"], "OH. IT'S YOU."];
secretCheers.push("OH. IT'S YOU.", "MEH. FINE. WOW.");

// Same rules as every finger check: the joke is sarcastic, the advice is real and matches the keyboard guide.
fingerCast.ghast = () => walker("ghast", 3.4, ".5s");
fingerWarnings.push(
  { who: "ghast", line: "Oh sure, look at the keyboard. That's TOTALLY how pros do it. (It isn't. Eyes on the screen.)" },
  { who: "ghast", line: "Wow, using one finger for everything? Bold. Wrong, but bold. Use all ten, starting from the home row." },
  { who: "ghast", line: "Please, smash the keys harder. The neighbours can't hear you yet. (Light taps. Seriously.)" },
  { who: "ghast", line: "Yes, rush. Rushing always works. Said nobody. Ever. Get the keys right first, speed comes later." },
  { who: "ghast", line: "I'd tell you to relax your shoulders, but you never listen to me. Relax your shoulders." },
  { who: "ghast", keys: "a", line: "A is the LEFT PINKY'S key. I know, shocking. Pinkies have jobs. Who knew. Everyone. Everyone knew." },
  { who: "ghast", keys: "\n", line: "Return is the right pinky's job. But sure, use your whole hand. Very elegant. Like a sea lion." },
  { who: "ghast", keys: "bn", line: "B is LEFT index, N is RIGHT index. Swap them and I'll float above you sighing. Loudly. All day." }
);
