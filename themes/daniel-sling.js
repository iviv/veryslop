"use strict";

// Block world's pig slingshot: for once the pig gets launched. It sits in a wooden sling, gets pulled back, flies in an
// arc and smashes a three-floor block house full of smug little birds, which flap off complaining. The pig lands in the
// rubble and pretends it meant to do that. The secret word SLING plays it. Loads after daniel-ender.js (addPixelSprite).

addPixelSprite("bird", { k: "#1e1e1e", b: "#4a9be8", B: "#2f6fb4", w: "#f4f4f4", o: "#ff9a2a", e: "#1e1e1e" }, [], [
  ["...kkkk.kk", "..kbbbbkbk", ".kbebbbbbk", "okbbbbbbk.", "oowwwbbbk.", ".kwwwwbk..", "..kkkkk...", "...k.k...."],
  ["...kkkk...", "..kbbbbk..", ".kbebbbbk.", "okbbbbBBk.", "oowwwbBBBk", ".kwwwwbkk.", "..kkkkk...", "...k.k...."]
]);
addPixelSprite("sling", { w: "#a87a40", d: "#6b4a2b", r: "#3a2a1e" }, [
  "ww......ww", "wd......dw", "wdrrrrrrdw", ".wd....dw.", ".wd....dw.", "..wd..dw..", "...wddw...", "....wd....", "....wd....",
  "....wd....", "....wd....", "....wd....", "....wd....", "...wwdd..."
], [[], []]);
addPixelSprite("plank", { k: "#6b4a2b", p: "#c99a5b", P: "#a87a40" }, [
  "kkkkkkkkkkkk", "kppppppppppk", "kpPPPppppppk", "kppppppPPPpk", "kppppppppppk", "kkkkkkkkkkkk",
  "kppppppppppk", "kppPPPpppppk", "kpppppppPPpk", "kppppppppppk", "kppppppppppk", "kkkkkkkkkkkk"
], [[], []]);
addPixelSprite("glass", { k: "#7fb4c8", g: "#bfe8f5", G: "#ffffff" }, [
  "kkkkkkkkkkkk", "kggggggggggk", "kgGggggggggk", "kggGgggggggk", "kgggGggggggk", "kggggggggggk",
  "kggggggggGgk", "kgggggggGggk", "kggggggggggk", "kggggggggggk", "kggggggggggk", "kkkkkkkkkkkk"
], [[], []]);

// Everyone in this scene says dumb things. The pig yells all the way across.
const slingBefore = ["THIS ONE'S FOR ALL PIGS!", "I'VE ALWAYS WANTED TO FLY", "AIM FOR THE BIRDS!", "HOLD MY CARROT",
  "I HAVE A PLAN. IT'S BAD.", "WHAT'S THE WORST THAT COULD HAPPEN?", "MOM SAID I COULD", "I DIDN'T STRETCH FIRST",
  "IS THIS THE LINE FOR THE ROLLERCOASTER?", "TELL MY MUD I LOVE IT", "OK BUT WHO'S STEERING?", "I'M A BIRD NOW. TRUST ME."];
const slingYells = ["LEEEEEROYYYYY!", "OINK-ABUNGAAAA!", "WHEEEEEEEE!", "YOLOOOOOO!", "I REGRET NOTHIIIIING!", "CANNONBAAAALL!",
  "AAAAAAAAAAAA!", "GERONIMOOOOO!", "PIIIIG POWEEEER!", "I FORGOT MY SNAAACKS!", "MY FACE IS GOING VERY FAST!", "TO INFINITY AND OINK!",
  "OINK OINK OIIIIINK!", "SORRY NOT SORRYYYY!"];
const slingAfter = ["I MEANT TO DO THAT.", "TEN OUT OF TEN. WOULD FLY AGAIN.", "OINK. (THAT MEANS BULLSEYE)", "WHO NEEDS WINGS?",
  "AGAIN! AGAIN!", "I CAN SEE SOUNDS", "WHICH WAY IS UP?", "I PLANNED THAT. ALL OF IT.", "MY CURLY TAIL IS STRAIGHT NOW",
  "I'M OK! THE HOUSE ISN'T.", "DID I WIN?", "NAILED IT. FACE FIRST."];
const slingSmug = ["NICE TRY, PIG!", "WE'RE SAFE IN HERE", "PIGS CAN'T FLY. EVERYONE KNOWS.", "TWEET TWEET, LOSER",
  "OUR HOUSE IS PIG-PROOF", "I'M NOT SCARED. I'M A BIRD.", "IS THAT A FLYING HAM?", "LOL. LMAO EVEN.",
  "WE HAVE GLASS. GLASS IS STRONG, RIGHT?", "BRB, EATING SEEDS"];
const slingUpset = ["MY NEST!!!", "RUDE!", "I JUST CLEANED THAT!", "TWEET?! TWEET!!!", "CALL THE BIRD POLICE!", "THAT'S ILLEGAL!",
  "WE HAD A 5-STAR REVIEW!", "THIS IS WHY WE CAN'T HAVE NICE NESTS", "I'M TELLING MY MOM", "PIGS CAN FLY?!",
  "I'M MOVING TO A TREE", "CHIRP?! CHIRP!!!", "MY SEED COLLECTION!"];

surpriseScenes.pigsling = () => {
  const floor = Math.round(innerHeight * .8), cell = 44, scale = cell / 12;
  const slingScale = 4, slingX = Math.round(innerWidth * .12);
  const towerX = Math.round(innerWidth * .62), launch = 2.1, flight = 1.3, hit = launch + flight;
  // The sling, and the pig sitting in it.
  const sling = element("div");
  sling.style.cssText = `left: ${slingX}px; top: ${floor - 14 * slingScale}px`;
  sling.append(pixelSprite("sling1", slingScale));
  const pigScale = 2.4, pigW = 25 * pigScale, pigH = 20 * pigScale;
  const startX = slingX + 5 * slingScale - pigW / 2, startY = floor - 14 * slingScale - pigH + 12;
  const targetX = towerX - pigW + 14, targetY = floor - cell * 3.5 - pigH / 2;
  const fly = element("div", "sling-fly");
  fly.style.cssText = `left: ${Math.round(startX)}px; top: ${Math.round(startY)}px; --dx: ${Math.round(targetX - startX + 30)}px; ` +
    `--drop: ${Math.round(targetY - startY)}px; --peak: ${-Math.round(Math.min(innerHeight * .3, 240))}px; ` +
    `--fall: ${Math.round(floor - pigH - targetY)}px; --launch: ${launch}s; --flight: ${flight}s; --hit: ${hit}s`;
  const arc = element("div", "sling-arc"), drop = element("div", "sling-drop"), pull = element("div", "sling-pull");
  const spin = element("div", "sling-spin");
  spin.append(blockPig(pigScale, { walk: false, shades: chance(.5) }));
  const before = element("span", "surprise-bubble wrap surprise-timed", pick(slingBefore));
  before.style.cssText = `--say-at: .3s; --say-dur: 1.7s; --wrap: 200px`;
  const after = element("span", "surprise-bubble wrap surprise-timed", pick(slingAfter));
  after.style.cssText = `--say-at: ${hit + 1.6}s; --say-dur: 3.6s; --wrap: 200px`;
  spin.prepend(before);
  // The yell rides along with the pig but doesn't spin with it.
  const yell = element("span", "surprise-bubble surprise-timed", pick(slingYells));
  yell.style.cssText = `--say-at: ${launch}s; --say-dur: ${flight + .3}s`;
  arc.append(yell);
  pull.append(spin);
  drop.append(pull);
  arc.prepend(drop);
  fly.append(arc, after);
  // The house: wooden posts, a stone floor, glass walls, a plank roof and a little brick top. Birds on every floor.
  const layout = [
    [0, 0, "plank"], [2, 0, "plank"], [0, 1, "plank"], [2, 1, "plank"],
    [0, 2, "brick"], [1, 2, "brick"], [2, 2, "brick"],
    [0, 3, "glass"], [2, 3, "glass"], [0, 4, "glass"], [2, 4, "glass"],
    [0, 5, "plank"], [1, 5, "plank"], [2, 5, "plank"],
    [1, 6, "brick"]
  ];
  const blocks = layout.map(([col, row, kind]) => {
    const block = element("div", "surprise-brick");
    block.style.cssText = `left: ${towerX + col * cell}px; top: ${floor - (row + 1) * cell}px; --break-at: ${(hit + row * .03).toFixed(2)}s; ` +
      `--dx: ${Math.round(between(40, 380))}px; --up: ${-Math.round(between(60, 240))}px; --rot: ${Math.round(between(-540, 540))}deg`;
    block.append(pixelSprite(`${kind}1` in spriteSizes ? `${kind}1` : kind, scale));
    return block;
  });
  const smug = slingSmug, upset = slingUpset.slice();
  const birdSpots = [[1, 0], [1, 3], [1, 7]];
  const birds = birdSpots.map(([col, row], index) => {
    const bird = element("div", "sling-bird");
    const fx = Math.round(between(-80, 260)), fy = -Math.round(between(innerHeight * .5, innerHeight * .8));
    bird.style.cssText = `left: ${towerX + col * cell + 7}px; top: ${floor - row * cell - 8 * 3.2}px; --flee-at: ${(hit + .1 + index * .12).toFixed(2)}s; --fx: ${fx}px; --fy: ${fy}px`;
    if (index === 1) {
      const line = element("span", "surprise-bubble wrap surprise-timed", pick(smug));
      line.style.cssText = `--say-at: 1s; --say-dur: 2s; --wrap: 190px`;
      bird.append(line);
    }
    if (index !== 1) {
      const line = element("span", "surprise-bubble wrap surprise-timed", upset.splice(Math.floor(Math.random() * upset.length), 1)[0]);
      line.style.cssText = `--say-at: ${(hit + .5 + index * .4).toFixed(2)}s; --say-dur: 2s; --wrap: 170px`;
      bird.append(line);
    }
    bird.append(walker("bird", 3.2, index === 1 ? ".22s" : ".3s"));
    return bird;
  });
  const boom = element("div", "surprise-pop", pick(["HAM-PACT!", "OINK-POW!", "CRASH!", "BOOM!"]));
  boom.style.cssText = `left: ${towerX + cell * 1.5}px; top: ${floor - cell * 5}px; --pop-at: ${hit}s`;
  const dust = Array.from({ length: 18 }, () => {
    const puff = element("div", "surprise-spark");
    puff.style.cssText = `left: ${towerX + Math.round(between(0, cell * 3))}px; top: ${floor - Math.round(between(10, cell * 6))}px; ` +
      `--c: ${pick(["#b0a89a", "#d8c3a5", "#bfe8f5", "#c99a5b", "#ffffff"])}; --dx: ${Math.round(between(-140, 200))}px; --dy: ${-Math.round(between(40, 160))}px; --delay: ${hit}s`;
    return puff;
  });
  const feathers = Array.from({ length: 8 }, (_, index) => fallingLoot(`${towerX + 10 + index * 16}px`, hit + .3 + index * .1, 3.4, Math.round(between(-60, 60)), "star", `${floor - cell * 6}px`));
  return [sling, ...blocks, ...birds, fly, boom, ...dust, ...feathers];
};
everydayScenes.push("pigsling", "pigsling");
funWords.sling = [["pigsling"], "PIG, LAUNCHED!"];
funWords.slingshot = [["pigsling"], "PIG, LAUNCHED!"];
funWords.oink[0].push("pigsling");
secretCheers.push("PIG, LAUNCHED!", "BULLSEYE!");
