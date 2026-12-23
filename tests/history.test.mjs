// Days, streaks and totals from saved results, the daily goal and the warm-up.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { fakePage, loadScripts, trainerScripts } from "./load-scripts.mjs";

// A time zone with daylight saving: in 2026 the clocks change on March 8 and November 1.
process.env.TZ = "America/New_York";
const site = loadScripts(trainerScripts("js/today.js"), fakePage());
const settings = site("settings");
const setNow = (time) => { site("Date").now = () => new Date(time).getTime(); };
const results = (...entries) => entries.map(([time, more]) => ({ at: new Date(time).getTime(), kind: "drill", name: "Find F", ms: 60000, ...more }));
const streaks = () => ({ ...site("practiceStreaks")() });

beforeEach(() => {
  setNow("2026-12-22T10:00:00");
  Object.assign(settings, { focus: "home", view: "course", history: [], done: [], reviewed: {}, dailyGoal: 10 });
});

test("a streak counts back from today, or from yesterday until today has a result", () => {
  assert.deepEqual(streaks(), { current: 0, longest: 0 });
  settings.history = results(["2026-12-21T23:59:59"], ["2026-12-21T08:00:00"], ["2026-12-20T00:00:00"]);
  assert.deepEqual(streaks(), { current: 2, longest: 2 });
  settings.history.unshift(...results(["2026-12-22T00:00:00"]));
  assert.deepEqual(streaks(), { current: 3, longest: 3 });
  setNow("2026-12-24T00:00:00");
  assert.deepEqual(streaks(), { current: 0, longest: 3 });
});

test("streaks run on across clock changes", () => {
  for (const days of [["2026-03-06", "2026-03-07", "2026-03-08", "2026-03-09"], ["2026-10-31", "2026-11-01", "2026-11-02", "2026-11-03"]]) {
    settings.history = results(...days.map((day, index) => [`${day}T${index % 2 ? "00:10" : "23:50"}:00`])).reverse();
    setNow(`${days.at(-1)}T12:00:00`);
    assert.deepEqual(streaks(), { current: 4, longest: 4 }, days[0]);
  }
});

test("results are dated by calendar day", () => {
  assert.equal(site("daysAgo")(new Date("2026-12-21T23:59:59").getTime()), 1);
  assert.equal(site("historyDay")(new Date("2026-12-22T00:00:00").getTime()), "Today");
  setNow("2026-03-09T00:05:00");
  assert.equal(site("historyDay")(new Date("2026-03-08T00:05:00").getTime()), "Yesterday");
});

test("totals leave out missing figures", () => {
  const summary = site("summarize")(results(
    ["2026-12-22T09:00:00", { wpm: 40, accuracy: 90, keys: 100, typos: 2 }],
    ["2026-12-22T08:00:00", { wpm: 60, accuracy: 100, keys: 50, typos: 0 }],
    ["2026-12-20T08:00:00", { kind: "sprint", wpm: null, accuracy: 95 }]
  ));
  assert.deepEqual({ ...summary }, { runs: 3, ms: 180000, keys: 150, typos: 2, days: 2, wpm: 50, bestWpm: 60, accuracy: 95 });
  assert.equal(site("summarize")([]).wpm, null);
});

test("shifted characters count toward the key that types them", () => {
  settings.keyStats = { a: [8, 2], A: [9, 1], "!": [3, 1], 1: [6, 0] };
  const totals = site("keyTotals")();
  assert.deepEqual({ ...totals.get("a") }, { misses: 3, attempts: 20, rate: 0.15 });
  assert.deepEqual({ ...totals.get("1") }, { misses: 1, attempts: 10, rate: 0.1 });
});

test("the daily goal counts typing since midnight and is announced once", () => {
  settings.history = results(["2026-12-22T00:00:00", { ms: 8 * 60000 }], ["2026-12-21T23:59:59", { ms: 60 * 60000 }]);
  assert.equal(site("typedToday")(), 8 * 60000);
  assert.equal(site("goalNote")(60000), "");
  assert.equal(site("goalNote")(2 * 60000), "That's your 10-minute goal for today.");
  settings.history.unshift(...results(["2026-12-22T09:00:00", { ms: 2 * 60000 }]));
  assert.equal(site("goalNote")(60000), "");
  settings.history = [];
  settings.dailyGoal = 0;
  assert.equal(site("goalNote")(60 * 60000), "");
});

test("a warm-up reviews the passed lesson that has waited longest", () => {
  const area = site("areaById").get("home");
  const review = () => {
    const { lesson, current } = site("reviewLesson")(area);
    return { number: lesson.number, current };
  };
  assert.deepEqual(review(), { number: 1, current: true });
  const checkpoint = (index) => area.lessons[index].list.at(-1).id;
  settings.done = [checkpoint(0), checkpoint(1)];
  settings.reviewed = { [checkpoint(0)]: 500 };
  assert.deepEqual(review(), { number: 2, current: false });
  settings.reviewed[checkpoint(1)] = 600;
  assert.deepEqual(review(), { number: 1, current: false });
});

test("a restarted warm-up still leads back to where it was first started", () => {
  site("startRound = () => {}; typingArea.scrollIntoView = () => {}");
  site("startWarmup")();
  assert.equal(settings.view, "practice");
  site("startWarmup")();
  assert.equal(site("warmupReturnLabel")(), "Back to the course");
  site("finishWarmup")();
  assert.equal(settings.view, "course");
});
