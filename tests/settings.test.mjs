// What is kept, dropped and brought up to date when saved settings are read.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import vm from "node:vm";
import { fakePage, loadScripts, root, trainerScripts } from "./load-scripts.mjs";

const key = "number-row-practice-v1";
const profilesKey = "number-row-practice-profiles";
const scripts = trainerScripts("js/settings.js");
const load = (saved, extra = {}) => {
  const page = fakePage({ ...saved === undefined ? {} : { [key]: typeof saved === "string" ? saved : JSON.stringify(saved) }, ...extra });
  return { page, site: loadScripts(scripts, page) };
};
// Copied out of the scripts' own scope, so that comparisons see plain objects.
const settingsFrom = (...saved) => JSON.parse(JSON.stringify(load(...saved).site("settings")));
const defaults = settingsFrom();
const now = Date.now();
const result = { at: now, kind: "drill", name: "Find F", ms: 60000 };

test("a new visitor gets the defaults and the first-run choice", () => {
  assert.equal(defaults.welcomed, false);
  assert.equal(defaults.focus, "home");
  assert.equal(defaults.view, "course");
});

test("saved data of the wrong shape counts as nothing saved", () => {
  for (const saved of ["{oops", "[]", "[1,2]", '"text"', "5", "true", "null"]) assert.deepEqual(settingsFrom(saved), defaults, saved);
});

test("values that make no sense are dropped", () => {
  const names = ["focus", "view", "sprint", "layout", "theme", "festive", "passageLength", "dailyGoal", "drillLength"];
  const maps = ["drills", "practice", "textSource", "resetModes", "sprintBest", "sprintLast", "reviewed", "keyStats", "keyTimes", "pairTimes", "best"];
  for (const junk of ["constructor", "__proto__", -1, {}, [], null, true]) {
    const saved = Object.fromEntries([...names, ...maps].map((name) => [name, junk]));
    // `true` is how older versions saved the Thanksgiving theme.
    assert.deepEqual(settingsFrom(saved), { ...defaults, festive: junk === true ? "thanksgiving" : null }, String(junk));
    const inside = Object.fromEntries(maps.map((name) => [name, { home: junk, constructor: junk, alphabet: junk, a: junk, ab: junk }]));
    assert.deepEqual(settingsFrom(inside), defaults, String(junk));
  }
});

test("valid settings survive a save and a reload", () => {
  const saved = {
    ...defaults, focus: "code", view: "text", drills: { home: "home/letters-2" }, drillLength: 200, done: ["home/letters-1"], welcomed: true,
    resetModes: { course: "off", practice: "perfect", text: "streak", fun: "custom" }, typoLimit: 0, sprintBest: { alphabet: 4000 }, sprintLast: { alphabet: 5000 },
    practice: { home: "weak" }, textSource: { home: "books" }, hints: false, sound: true, ghost: false, theme: "dark", festive: "pixel", layout: "dock",
    keyStats: { a: [5, 1] }, keyTimes: { a: [900, 5] }, pairTimes: { ab: [900, 5] }, best: { "home/letters-1": { wpm: 40, accuracy: 97, pace: 38 } },
    fluent: ["home/keys-check"], dailyGoal: 0, reviewed: { "home/keys-check": now }, history: [result]
  };
  const { page, site } = load(saved);
  site("saveSettings")();
  assert.deepEqual(JSON.parse(page.localStorage.getItem(key)), saved);
});

test("saves from older versions are brought up to date", () => {
  const old = settingsFrom({ view: "lessons", lessonLength: 200, typoLimit: 99, festive: true, done: ["home/letters-1", "home/letters-1", "gone/1"] });
  assert.equal(old.view, "course");
  assert.equal(old.drillLength, 200);
  assert.equal(old.typoLimit, 20);
  assert.equal(old.festive, "thanksgiving");
  assert.deepEqual(old.done, ["home/letters-1"]);
  assert.equal(old.welcomed, true);
  // Runs 6 to 10 were turned around in version 5.
  const done = ["number/runs-1", "number/runs-6"];
  assert.deepEqual(settingsFrom({ version: 4, done }).done, ["number/runs-1"]);
  assert.deepEqual(settingsFrom({ version: 5, done }).done, done);
});

test("a passed checkpoint completes its lesson's new-key ladders", () => {
  const { site } = load({ version: 5, done: ["home/keys-check"] });
  const letters = site("drillById").get("home/keys-check").lesson.list.filter((drill) => drill.unit?.id === "letters");
  assert.ok(letters.length > 0);
  assert.ok(letters.every(site("isDone")));
});

test("history keeps the newest results that can be shown", () => {
  const broken = [null, 5, [], {}, { ...result, at: "today" }, { ...result, at: 1e300 }, { ...result, at: -8e15 }, { ...result, kind: "other" }, { ...result, name: 5 }, { ...result, ms: null }];
  assert.deepEqual(settingsFrom({ history: [...broken, result] }).history, [result]);
  const many = Array.from({ length: 400 }, (_, index) => ({ ...result, at: now - index }));
  assert.deepEqual(settingsFrom({ history: many }).history, many.slice(0, 300));
});

test("saving keeps drills another tab finished meanwhile", () => {
  const { page, site } = load({ version: 5, done: ["home/letters-1"] });
  page.localStorage.setItem(key, JSON.stringify({ version: 5, done: ["home/letters-2"], fluent: ["home/keys-check"] }));
  site("saveSettings")();
  const saved = JSON.parse(page.localStorage.getItem(key));
  assert.deepEqual(saved.done, ["home/letters-1", "home/letters-2"]);
  assert.deepEqual(saved.fluent, ["home/keys-check"]);
});

test("each profile has its own settings, and a deleted one isn't written back", () => {
  const list = [{ id: "default", name: "Main" }, { id: "p1", name: " Second " }, { id: "p1", name: "Again" }, { id: "No!", name: "x" }, null];
  const { page, site } = load({ focus: "top" }, {
    [profilesKey]: JSON.stringify({ active: "p1", list }), [`${key}:p1`]: JSON.stringify({ focus: "code" })
  });
  assert.equal(site("settings").focus, "code");
  assert.deepEqual([...site("readProfiles")().list].map(({ id, name }) => [id, name]), [["default", "Main"], ["p1", "Second"]]);
  page.localStorage.setItem(profilesKey, JSON.stringify({ active: "default", list: list.slice(0, 1) }));
  page.localStorage.setItem(`${key}:p1`, "deleted");
  site("saveSettings")();
  assert.equal(page.localStorage.getItem(`${key}:p1`), "deleted");
});

// index.html applies the saved look before the first paint, with its own copy of this logic.
test("the page's first paint agrees with the settings", () => {
  const head = readFileSync(path.join(root, "index.html"), "utf8").match(/<script>([^]*?)<\/script>/)[1];
  const looks = [{}, { theme: "dark", layout: "dock", festive: "pixel" }, { theme: "blue", layout: "top", festive: true }, { festive: "christmas" }, []];
  const profiles = [undefined, "null", { active: "p1", list: [{ id: "p1", name: "One" }] }, { active: "gone", list: [{ id: "p1", name: "One" }] },
    { active: "p1", list: [{ id: "p1", name: " " }] }];
  for (const look of looks) {
    for (const profile of profiles) {
      const page = fakePage({
        [key]: JSON.stringify(look), [`${key}:p1`]: JSON.stringify({ theme: "dark", layout: "focus" }),
        ...profile && { [profilesKey]: typeof profile === "string" ? profile : JSON.stringify(profile) }
      });
      const dataset = {};
      vm.runInNewContext(head, { ...page, document: { documentElement: { dataset } } });
      const settings = loadScripts(scripts, page)("settings");
      const expected = { theme: settings.theme ?? "light", layout: settings.layout, ...settings.festive && { festive: settings.festive } };
      assert.deepEqual(dataset, expected, JSON.stringify([look, profile]));
    }
  }
});
