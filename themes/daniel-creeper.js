"use strict";

// Block world's Creeper, a fan cameo: very, very sad. Its scene, the secret word CREEPER and its
// lines. Loads after daniel.js.

// The Creeper shuffles across, tries to explode, and can't even do that.
surpriseScenes.creepersigh = () => [
  stroller("creeper", 5, { dur: 10, frame: ".9s", lines: [
    timedLine(pick(["OH. A FLAWLESS RUN. GOOD FOR YOU.", "HI. DON'T MIND ME. NOBODY DOES.", "I CAME TO CELEBRATE. *SIGH*"]), .4, 2.4, 260),
    timedLine(pick(["OK. BIG MOMENT. HERE I GO. SSSSSS...", "WATCH THIS. SSSSSSSS...", "TIME TO GO OUT WITH A BANG. SSSSS..."]), 3, 2.4, 260),
    timedLine(pick(["...NOTHING. AS USUAL.", "...I CAN'T EVEN EXPLODE RIGHT.", "...I'LL JUST GO BE GREEN SOMEWHERE."]), 5.6, 2.4, 260)
  ] }),
  popWord(pick(["PFFT.", "*SAD FIZZLE*", "...POP?", "MEH."]), "50vw", "50vh", 5.2)
];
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
addBanter("creeper", [
  "IT'S FINE. I'M USED TO FAILING.", "I TRIED TO EXPLODE ONCE. FIZZLED.", "TYPOS? I HAVE BIGGER PROBLEMS.",
  "NOBODY HUGS ME. SSSS. *SIGH*", "AT LEAST YOU HAVE HANDS", "I'D CRY, BUT IT'S NOT WORTH IT"
], [
  "YOU DID IT. HAPPY FOR YOU. *SIGH*", "THAT WAS GREAT. UNLIKE MY LIFE.", "I SMILED. INSIDE. A LITTLE.",
  "GOOD JOB. I'LL GO BE GREEN NOW.", "YOU FINISHED. I NEVER FINISH ANYTHING", "HAPPIEST I'VE BEEN ALL WEEK. MEH."
]);
