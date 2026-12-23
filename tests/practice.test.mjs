// What practice rounds, checkpoints and texts are made of.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { fakePage, loadScripts, trainerScripts } from "./load-scripts.mjs";

const site = loadScripts(trainerScripts("js/rounds.js"), fakePage());
const settings = site("settings");
const area = (id) => site("areaById").get(id);
const buildPractice = site("buildPractice");

beforeEach(() => {
  Object.assign(settings, { focus: "home", keyStats: {}, keyTimes: {}, pairTimes: {} });
});

test("a drill repeats its whole pattern to about the length, with no Space at the end", () => {
  const repeat = (pattern, length) => [...site("repeatPattern")(pattern, length)];
  assert.deepEqual(repeat("fj jf", 12), ["fj ", "jf ", "fj ", "jf"]);
  assert.deepEqual(repeat("4f5g", 12), ["4f5g", "4f5g", "4f5g"]);
  assert.equal(repeat("a pattern longer than the length", 4).join(""), "a pattern longer than the length");
});

test("a checkpoint is made of whole items from the lesson, its words and earlier lessons", () => {
  const checkpoints = site("drills").filter((drill) => drill.checkpoint && !drill.samples);
  for (const drill of checkpoints) {
    // Longest first, so an item that contains another is taken whole.
    const items = [...drill.pool, ...drill.words ?? [], ...drill.review ?? []].sort((a, b) => b.length - a.length);
    const text = site("checkpointText")(drill, 180);
    assert.ok(text.length >= 179, drill.id);
    let rest = `${text} `;
    while (rest) {
      const item = items.find((option) => rest.startsWith(`${option} `));
      assert.ok(item, `${drill.id}: ${rest}`);
      rest = rest.slice(item.length + 1);
    }
  }
});

test("weak keys are the ones missed most, once typed enough, and only this focus's", () => {
  settings.keyStats = { a: [90, 10], s: [50, 50], d: [2, 2], f: [100, 0], q: [1, 99], " ": [10, 90] };
  assert.deepEqual([...site("weakKeysFor")(area("home"))], ["s", "a"]);
});

test("weak keys in code include characters only the code samples use", () => {
  settings.keyStats = { _: [10, 10], "\n": [10, 10] };
  assert.deepEqual([...site("weakKeysFor")(area("code"))], ["_"]);
});

test("a weak-keys round leans on the weak keys, and is a mix until there are two", () => {
  settings.keyStats = { g: [5, 5] };
  assert.equal(buildPractice(area("home"), "weak", 200).mode, "mixed");
  settings.keyStats = { g: [5, 5], h: [5, 5] };
  const practice = buildPractice(area("home"), "weak", 2000);
  assert.equal(practice.mode, "weak");
  assert.deepEqual([...practice.keys], ["g", "h"]);
  const items = practice.text.split(" ");
  assert.ok(items.filter((item) => /[gh]/.test(item)).length > items.length / 2);
});

test("missed-key rounds use only the given keys and material", () => {
  settings.keyStats = { a: [5, 5], s: [5, 5] };
  const practice = buildPractice(area("home"), "weak", 200, ["j"], ["jf", "fd"]);
  assert.equal(practice.mode, "weak");
  assert.deepEqual([...practice.keys], ["j"]);
  assert.match(practice.text, /^((jf|fd|jjj)( |$))+$/);
});

test("code practice joins whole samples of the chosen language", () => {
  const practice = buildPractice(area("code"), "go", 240);
  assert.equal(practice.syntax.length, practice.text.length);
  let rest = practice.text;
  for (const { code } of site("codeSamples").filter((sample) => sample.group === "go")) rest = rest.replace(code, () => "");
  assert.equal(rest.trim(), "");
});

test("generated text reaches its length", () => {
  for (const { id } of site("focusAreas").filter((focus) => !focus.code)) {
    for (const [length, words] of [["short", 60], ["medium", 120], ["long", 220]]) {
      assert.ok(site("focusPassage")(area(id), length).words >= words, `${id} ${length}`);
    }
  }
});

test("changing the focus drops the practice round and passage made for the old one", () => {
  const current = () => [site("currentPractice"), site("currentPassage")];
  site(`currentPractice = buildPractice(areaById.get("home"), "rhythm", 120); currentPassage = focusPassage(areaById.get("home"), "short");`);
  site("setFocus")("home");
  assert.ok(current().every(Boolean));
  site("setFocus")("top");
  assert.equal(settings.focus, "top");
  assert.deepEqual(current(), [null, null]);
});
