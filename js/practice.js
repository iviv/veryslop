"use strict";

// ---- Practice and text generation ------------------------------------------

function practiceItem(area, typeId) {
  const units = area.units.filter((unit) => !unit.review && unit.practice !== false);
  const unit = typeId === "mixed" ? pick(units) : units.find((option) => option.id === typeId);
  if (unit.generate && Math.random() < 0.5) return unit.generate();
  return pick(unit.items);
}

function weakKeysFor(area) {
  return Object.entries(settings.keyStats)
    .map(([key, [hits, misses]]) => ({ key, attempts: hits + misses, rate: misses / Math.max(1, hits + misses) }))
    .filter(({ key, attempts, rate }) => attempts >= 5 && rate > 0 && key !== " " && area.characters.has(key))
    .sort((a, b) => b.rate - a.rate || b.attempts - a.attempts)
    .slice(0, 6)
    .map(({ key }) => key);
}

// What a Weak keys round works on: the keys you miss most, then keys and pairs of keys that slow you down.
// `missed` (keys from one attempt) stands in for all of it when a result offers to practice those keys.
function weakTargetsFor(area, missed = null) {
  if (missed) return { keys: missed, pairs: [] };
  const missedKeys = weakKeysFor(area).slice(0, 4);
  const slowKeys = slowKeysFor(area).filter((key) => !missedKeys.includes(key)).slice(0, Math.min(2, 5 - missedKeys.length));
  const texts = area.code ? codeSamples.map((sample) => sample.code) : area.pool;
  const pairs = slowPairsFor(area, texts).slice(0, 2);
  return { keys: [...missedKeys, ...slowKeys], pairs };
}

// Weak-key rounds favour real course material that contains the key or pair, then fall back to simple repeats.
// Slow pairs only come from material that has them, so they always have a match.
function weakItem(targets, pool) {
  const target = pick([...targets.keys, ...targets.pairs]);
  const matches = pool.filter((item) => item.includes(target));
  if (matches.length > 0 && (target.length > 1 || Math.random() < 0.7)) return pick(matches);
  const home = homeOf[target];
  return home ? `${home}${target}${home}` : `${target}${target}${target}`;
}

// Code practice: whole samples, never cut mid-way, until the round reaches about its length in typed keys.
function codePractice(mode, { keys, pairs }, length) {
  let pool = mode === "mixed" ? codeSamples : codeSamples.filter((sample) => sample.group === mode);
  if (mode === "weak") {
    const hits = (sample) => [...sample.code].filter((character) => keys.includes(character)).length
      + pairs.reduce((sum, pair) => sum + 2 * (sample.code.split(pair).length - 1), 0);
    const share = (sample) => hits(sample) / sample.typed;
    pool = [...codeSamples].sort((a, b) => share(b) - share(a)).slice(0, Math.ceil(codeSamples.length * .4));
  }
  const chosen = [];
  let size = 0;
  for (const sample of shuffle(pool)) {
    if (size >= length) break;
    if (chosen.length > 0 && size + sample.typed > length * 1.4) continue;
    chosen.push(sample);
    size += sample.typed + 2;
  }
  return joinCode(chosen);
}

// A practice round. Weak keys come from long-term stats, or from `missed`: the keys missed in one attempt,
// when a result offers to practice them. `pool` limits the material, so a lesson's missed keys are practiced
// with what the course has taught so far.
function buildPractice(area, typeId, length, missed = null, pool = null) {
  const type = area.practiceTypes.some((option) => option.id === typeId) ? typeId : "mixed";
  const targets = type === "weak" ? weakTargetsFor(area, missed) : { keys: [], pairs: [] };
  // Too little to go on makes the round a mix.
  const mode = type === "weak" && targets.keys.length + targets.pairs.length < (missed ? 1 : 2) ? "mixed" : type;
  const practice = { type, mode, ...targets, missed: !!missed };
  if (area.code) return { ...practice, code: true, ...codePractice(mode, targets, length) };
  const parts = [];
  let size = 0;
  while (size < length) {
    const item = mode === "weak"
      ? (Math.random() < 0.75 ? weakItem(targets, pool ?? area.pool) : pool ? pick(pool) : practiceItem(area, "mixed"))
      : practiceItem(area, mode);
    if (item === parts.at(-1)) continue;
    parts.push(item);
    size += item.length + 1;
  }
  return { ...practice, text: parts.join(" ") };
}

// Code text: one, two or three samples in a single language, so the passage reads like one file.
const codeTextSamples = { short: 1, medium: 2, long: 3 };

function codePassage(lengthKey) {
  const count = codeTextSamples[lengthKey];
  const groups = shuffle(codeGroups.map((group) => group.id));
  const group = groups.find((id) => codeSamples.filter((sample) => sample.group === id).length >= count) ?? groups[0];
  const chosen = shuffle(codeSamples.filter((sample) => sample.group === group)).slice(0, count);
  const { text, syntax } = joinCode(chosen);
  const name = codeGroups.find((option) => option.id === group).name;
  return {
    title: chosen.length === 1 ? chosen[0].title : `${name} exercises`, author: name, url: null, generated: true,
    code: true, text, syntax, lines: text.split("\n").length
  };
}

// Focus text joins shuffled sentences or words until the passage reaches its minimum length.
function focusPassage(area, lengthKey) {
  if (area.code) return codePassage(lengthKey);
  const minimum = { short: 60, medium: 120, long: 220 }[lengthKey];
  const parts = [];
  let words = 0;
  while (words < minimum) {
    for (const piece of shuffle(area.text.list)) {
      if (words >= minimum) break;
      if (piece === parts.at(-1)) continue;
      parts.push(piece);
      words += piece.split(" ").length;
    }
  }
  const text = parts.join(" ");
  return { title: area.text.name, author: area.name, url: null, generated: true, text, words: text.split(" ").length };
}

let currentPassage = null;
let currentPractice = null;
let currentSprint = null;

// Passages and practice rounds belong to the focus they were made for, so they go when it changes.
function setFocus(id) {
  if (id === settings.focus) return;
  settings.focus = id;
  currentPassage = null;
  currentPractice = null;
}

function drawPassage() {
  const area = currentArea();
  if (settings.textSource[area.id] !== "books") return focusPassage(area, settings.passageLength);
  const take = bookBags[settings.passageLength];
  const passage = take();
  return passage === currentPassage ? take() : passage;
}

function newPassage() {
  currentPassage = drawPassage();
  startRound();
  typingArea.scrollIntoView({ block: "nearest" });
}

function newPractice() {
  currentPractice = null;
  startRound();
  typingArea.scrollIntoView({ block: "nearest" });
}

// Lesson and library drills: the pattern repeated whole, to about `length` keys, with no Space after the last one.
function repeatPattern(pattern, length) {
  const needsSpaces = pattern.includes(" ");
  const cycle = needsSpaces ? pattern + " " : pattern;
  const text = cycle.repeat(Math.max(1, Math.round(length / cycle.length))).trimEnd();
  if (needsSpaces) return text.match(/\S+ ?/g);

  // Wrap at pattern boundaries without adding any extra keystrokes.
  const chunks = [];
  for (let index = 0; index < text.length; index += cycle.length) {
    chunks.push(text.slice(index, index + cycle.length));
  }
  return chunks;
}

// A checkpoint: whole items in a fresh mix, to about `length` keys. Each attempt gets a new one, so a pass shows
// the skill rather than a memorized line. About a fifth comes from earlier lessons (`review`), in the letter rows
// about three fifths is real words using only the keys taught so far (`words`), and the rest is the lesson's own drills.
function checkpointText(drill, length) {
  const own = shuffledBag(drill.pool);
  const words = drill.words ? shuffledBag(drill.words) : null;
  const review = drill.review ? shuffledBag(drill.review) : null;
  const take = () => {
    const roll = Math.random();
    if (review && roll < 0.2) return review();
    if (words && roll < 0.8) return words();
    return own();
  };
  const parts = [];
  let size = 0;
  while (size < length) {
    let item = take();
    if (item === parts.at(-1)) item = take();
    parts.push(item);
    size += item.length + 1;
  }
  return parts.join(" ");
}

// A code checkpoint: one of its samples, never the same one twice in a row.
let lastCheckpointSample = null;
function checkpointSample(drill) {
  const options = drill.samples.filter((sample) => sample !== lastCheckpointSample);
  lastCheckpointSample = pick(options.length ? options : drill.samples);
  return lastCheckpointSample;
}
