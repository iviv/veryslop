// Slow keys, slow pairs and rhythm, from the gaps between keys.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { fakePage, loadScripts, trainerScripts } from "./load-scripts.mjs";

const site = loadScripts(trainerScripts("js/rounds.js"), fakePage());
const settings = site("settings");
const home = site("areaById").get("home");
const gaps = (...groups) => groups.flatMap(([count, ms, pair = null]) => Array.from({ length: count }, () => ({ ms, pair })));

beforeEach(() => {
  Object.assign(settings, { keyTimes: {}, pairTimes: {} });
});

test("a timed key counts for itself and its pair, but pairs across a space or line break don't", () => {
  site("round = { gaps: [] }");
  site("recordTiming")("a", "s", 100.4);
  site("recordTiming")(" ", "a", 300);
  assert.deepEqual([...settings.keyTimes.s], [100, 1]);
  assert.deepEqual([...settings.keyTimes.a], [300, 1]);
  assert.deepEqual(Object.keys(settings.pairTimes), ["as"]);
  assert.deepEqual([...site("round").gaps].map(({ pair }) => pair), ["as", null]);
});

test("totals are halved at the cap, keeping the average", () => {
  const store = {};
  for (let count = 0; count < 60; count++) site("addTiming")(store, "as", 200, 60);
  assert.deepEqual([...store.as], [6000, 30]);
});

test("slow keys need enough presses, belong to the focus, and come slowest first", () => {
  settings.keyTimes = { a: [20000, 200], s: [4000, 20], d: [6000, 20], f: [900, 3], q: [40000, 40], " ": [40000, 40] };
  assert.deepEqual([...site("slowKeysFor")(home)], ["d", "s"]);
  settings.keyTimes = { a: [5000, 50], d: [6000, 20] };
  assert.deepEqual([...site("slowKeysFor")(home)], [], "too little typing to judge");
});

test("slow pairs need examples in the material", () => {
  settings.keyTimes = { a: [20000, 200] };
  settings.pairTimes = { as: [1800, 6], sd: [3000, 6], df: [1800, 5], fg: [600, 6] };
  assert.deepEqual([...site("slowPairsFor")(home, ["ask", "fdf"])], ["as"]);
});

test("rhythm is the share of gaps near the median, once there are enough", () => {
  const rhythm = site("rhythmOf");
  assert.equal(rhythm(gaps([19, 100])), null);
  assert.equal(rhythm(gaps([20, 100])), 100);
  assert.equal(rhythm(gaps([15, 100], [3, 400], [2, 20])), 75);
});

test("the slowest pair was typed three times or more, well over the typical gap", () => {
  const slowest = site("slowestPairOf");
  assert.equal(slowest(gaps([20, 100, "as"], [2, 900, "sd"])), null);
  const { pair, ratio } = slowest(gaps([20, 100, "as"], [2, 900, "sd"], [3, 200, "df"], [3, 300, "fg"]));
  assert.equal(pair, "fg");
  assert.equal(ratio, 3);
});
