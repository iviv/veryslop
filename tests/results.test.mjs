// What a result says and offers after an attempt.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { fakePage, loadScripts, trainerScripts } from "./load-scripts.mjs";

const site = loadScripts(trainerScripts("js/today.js"), fakePage());
const settings = site("settings");
const drillById = site("drillById");
const area = (id) => site("areaById").get(id);

// Stands in for a finished attempt: 100 keys in 30 seconds, with the given misses per key.
function finish(misses = {}, more = {}) {
  const mistakes = Object.values(misses).reduce((sum, count) => sum + count, 0);
  const round = {
    drill: null, practice: null, passage: null, sprint: null, characters: "x".repeat(100), position: 100, auto: new Set(), correct: 100,
    mistakes, misses: new Map(Object.entries(misses)), pileSizes: [], activeMs: 30000, lastKeyAt: null, failed: false, passed: true, ...more
  };
  site("(attempt) => { round = attempt; }")(round);
  return round;
}
const advice = (misses, more) => {
  finish(misses, more);
  return site("typoAdvice")(site("attemptAccuracy()"));
};

beforeEach(() => Object.assign(settings, { focus: "home", view: "course", done: [], drills: {}, best: {} }));

test("the tip names a key missed more than once", () => {
  assert.equal(advice({ g: 1, r: 3 }), "Watch the r key: 3 misses. Slow down for it and use your left index finger.");
  assert.match(advice({ " ": 2 }), /^Watch the Space key: 2 misses\./);
});

test("the tip doesn't call one typo several", () => {
  assert.match(advice({ " ": 1 }), /^One typo was on Space\./);
  assert.match(advice({ A: 1 }), /^One typo was a shifted character\./);
  assert.match(advice({ A: 1, B: 1, c: 1 }), /^Most typos were shifted characters\./);
});

test("otherwise the tip is about piling up, a bad start, accuracy or carrying on", () => {
  assert.match(advice({ a: 1, " ": 1 }, { pileSizes: [3, 4] }), /^You typed about 2\.5 more keys/);
  assert.match(advice({ a: 1 }, { failed: true, position: 5 }), /^The typos came early/);
  assert.match(advice(Object.fromEntries([..."abcdefghijklmnop"].map((key) => [key, 1]))), /^Accuracy was 86%/);
  assert.match(advice({ a: 1 }), /^Keep this pace/);
  assert.match(advice({ a: 1 }, { failed: true }), /^Take a breath/);
});

test("speed is only measured after a second of typing", () => {
  finish();
  assert.equal(site("attemptWpm()"), 40);
  finish({}, { activeMs: 999 });
  assert.equal(site("attemptWpm()"), null);
});

test("personal bests keep the best speed and accuracy, and a pace from passes only", () => {
  const drill = drillById.get("home/letters-1");
  const best = () => ({ ...settings.best[drill.id] });
  finish({}, { drill });
  assert.equal(site("recordBest")(90, 50), "");
  assert.deepEqual(best(), { wpm: 50, accuracy: 90 });
  assert.equal(site("recordBest")(97, 40), "Your most accurate run yet, up from 90%.");
  assert.deepEqual(best(), { wpm: 50, accuracy: 97, pace: 40 });
  assert.equal(site("recordBest")(96, 55), "New best: 5 wpm faster than before.");
  assert.deepEqual(best(), { wpm: 55, accuracy: 97, pace: 55 });
  finish({}, { drill, failed: true });
  assert.equal(site("recordBest")(100, 99), "");
  assert.deepEqual(best(), { wpm: 55, accuracy: 97, pace: 55 });
});

test("a course leads to its next unfinished drill, then its checkpoint, then the next course", () => {
  const { path } = area("home");
  const next = (drill) => site("nextChoice")(drill);
  const at = (index) => {
    settings.done = path.slice(0, index + 1).map((drill) => drill.id);
    settings.drills = { home: path[index].id };
    return next(path[index]);
  };
  assert.equal(at(0).label, "Next drill");
  assert.equal(at(0).drill, path[1]);
  assert.equal(at(path.findIndex((drill) => drill.checkpoint) - 1).label, "Take the checkpoint");
  assert.equal(at(path.length - 1).label, "Start Top row");
  settings.done.shift();
  assert.equal(next(path.at(-1)).label, "Continue");
});

test("a missed checkpoint offers its missed keys first", () => {
  const drill = drillById.get("home/keys-check");
  finish({ a: 1, s: 2, " ": 3 }, { drill, passed: false });
  assert.ok(site("resultChoices")(null).drillMissed);
  finish({ a: 1 }, { drill });
  const { drillMissed, practice } = site("resultChoices")(null);
  assert.equal(drillMissed, null);
  assert.equal(practice.label, "Practice missed keys");
  finish({ " ": 3 }, { drill, passed: false });
  assert.equal(site("resultChoices")(null).drillMissed, null);
});

test("a finished drill says what is left of its lesson", () => {
  const { list } = area("home").lessons[0];
  const note = (done) => {
    settings.done = list.slice(0, done).map((drill) => drill.id);
    return site("drillsLeftNote")(list[0]);
  };
  assert.equal(note(list.length - 2), "1 drill and the checkpoint to go in this lesson.");
  assert.equal(note(list.length - 1), "Only the checkpoint is left in this lesson.");
  assert.equal(note(list.length), "That's every drill in this lesson.");
});
