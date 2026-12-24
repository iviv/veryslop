// Exporting a profile to a file and importing it back.
import assert from "node:assert/strict";
import { test } from "node:test";
import { fakePage, loadScripts, trainerScripts } from "./load-scripts.mjs";

const key = "number-row-practice-v1";
const profilesKey = "number-row-practice-profiles";
const plain = (value) => JSON.parse(JSON.stringify(value));

// A page up to transfer.js, with a reload that only counts.
function load(saved = {}) {
  const page = fakePage(Object.fromEntries(Object.entries(saved).map(([name, value]) => [name, JSON.stringify(value)])));
  const reloads = { count: 0 };
  const site = loadScripts(trainerScripts("js/transfer.js"), {
    ...page, location: { reload: () => { reloads.count++; } }, confirm: () => true
  });
  return { page, site, reloads, stored: (name) => JSON.parse(page.localStorage.getItem(name)) };
}
const progress = {
  version: 5, focus: "top", done: ["home/letters-1"], welcomed: true, best: { x: { wpm: 40, accuracy: 97 } },
  history: [{ at: 1766000000000, kind: "drill", name: "Find F", ms: 60000, wpm: 40, accuracy: 97 }]
};

test("an exported profile imports as a new one with everything in it", () => {
  const from = load({ [key]: progress });
  const text = from.site("exportText")("Main");
  const to = load();
  to.site("(text) => { pendingImport = readExport(text); }")(text);
  to.site("importAsNew")();
  assert.equal(to.reloads.count, 1);
  const { active, list } = to.stored(profilesKey);
  assert.deepEqual(list.map(({ name }) => name), ["Main", "Main 2"]);
  assert.equal(active, list[1].id);
  const after = load({ [profilesKey]: { active, list }, [`${key}:${active}`]: to.stored(`${key}:${active}`) });
  assert.deepEqual(plain(after.site("settings")), plain(from.site("settings")));
});

test("replacing the current profile keeps its name and isn't overwritten on the way out", () => {
  const text = load({ [key]: progress }).site("exportText")("Other");
  const { site, stored, reloads } = load({ [key]: { version: 5, focus: "code" } });
  site("(text) => { pendingImport = readExport(text); }")(text);
  site("importOverActive")();
  site("saveSettings")();
  assert.equal(reloads.count, 1);
  assert.equal(stored(key).focus, "top");
  assert.equal(site("activeProfile")().name, "Main");
});

test("files that aren't exports are refused", () => {
  const { site } = load();
  const app = "touch-typing-practice";
  for (const text of ["", "{oops", "null", "[]", "5", "{}", JSON.stringify(progress), JSON.stringify({ app, format: 1, settings: [] })]) {
    assert.match(site("readExport")(text).error, /isn't an export/, text);
  }
  assert.match(site("readExport")(JSON.stringify({ app, format: 2, settings: {} })).error, /newer version/);
});

test("odd names and dates in a file are tidied", () => {
  const read = (extra) => load().site("readExport")(JSON.stringify({ app: "touch-typing-practice", format: 1, settings: {}, ...extra }));
  assert.equal(read({ name: "  A \n B  " }).name, "A B");
  assert.equal(read({ name: "x".repeat(50) }).name.length, 24);
  for (const name of [undefined, 5, "  "]) assert.equal(read({ name }).name, "Imported");
  assert.equal(read({ exportedAt: 1e300 }).exportedAt, null);
});

test("names stay unique and within the limit, and make safe file names", () => {
  const { site } = load();
  const long = "x".repeat(24);
  assert.equal(site("freeProfileName")("Ana", [{ name: "ana" }, { name: "Ana 2" }]), "Ana 3");
  assert.equal(site("freeProfileName")(long, [{ name: long }]), `${"x".repeat(22)} 2`);
  assert.equal(site("exportFileName")("Zoë / Work", new Date(2026, 0, 5)), "typing-zoë-work-2026-01-05.json");
  assert.equal(site("exportFileName")("***", new Date(2026, 0, 5)), "typing-profile-2026-01-05.json");
});
