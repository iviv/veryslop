"use strict";

// ---- Results -----------------------------------------------------------------

const attemptAccuracy = () => round.correct + round.mistakes ? Math.round(round.correct / (round.correct + round.mistakes) * 100) : 100;

// Null until there's a second of typing to measure.
function attemptWpm() {
  const duration = activeTime();
  return duration >= 1000 ? Math.round(round.correct * 12000 / duration) : null;
}

// The one thing worth saying about an attempt's typos, most telling first.
function typoAdvice(accuracy) {
  const missesOf = (matches) => [...round.misses].reduce((sum, [key, count]) => sum + (matches(key) ? count : 0), 0);
  const [topKey, topCount] = [...round.misses].sort((a, b) => b[1] - a[1])[0];
  const topEntry = keyMap.get(topKey);
  if (topCount >= 2 && topEntry) {
    return `Watch the ${topKey === " " ? "Space" : keyName(topKey)} key: ${topCount} misses. Slow down for it and use your ${fingerText(topEntry).toLowerCase()}.`;
  }
  // In Delete to continue, each pile counts the typo plus every key typed after it before the first delete.
  const piles = round.pileSizes;
  const keysPastTypo = piles.length ? piles.reduce((sum, size) => sum + size - 1, 0) / piles.length : 0;
  if (keysPastTypo >= 1.5) {
    return `You typed about ${keysPastTypo.toFixed(1)} more keys after each typo before deleting. Stop as soon as a key feels wrong.`;
  }
  const shifted = missesOf((key) => keyMap.get(key)?.shifted);
  if (shifted / round.mistakes >= 0.5) {
    return `${shifted > 1 ? "Most typos were shifted characters" : "One typo was a shifted character"}. Hold Shift with the opposite hand before you press the key.`;
  }
  const spaces = missesOf((key) => key === " ");
  if (spaces / round.mistakes >= 0.5) {
    return `${spaces > 1 ? "Several typos were" : "One typo was"} on Space. Tap it with a thumb and keep your fingers on the home row.`;
  }
  if (round.failed && round.position < round.characters.length * 0.2) {
    return "The typos came early. Start slower and build speed once the rhythm feels steady.";
  }
  if (accuracy < 90) return `Accuracy was ${accuracy}%. Ease off the pace: clean keystrokes build speed faster than fixing typos.`;
  return round.failed || (round.drill?.checkpoint && !round.passed)
    ? "Take a breath and go again. Aim for a clean run over a fast one."
    : "Keep this pace and stay relaxed on the next one.";
}

let resultActions = null;
// When the banner appeared; keys in the first moments after it are ignored, so typing momentum can't dismiss it.
let resultShownAt = 0;
const resultGuard = 400;

function recordResult(entry) {
  settings.history.unshift({ at: Date.now(), ...entry });
  if (settings.history.length > historyLimit) settings.history.length = historyLimit;
  saveSettings();
  renderToday();
}

// The banner itself takes focus (not its buttons), so a stray space can't press "Try again".
function presentResults() {
  typingArea.hidden = true;
  resultBanner.hidden = false;
  resultShownAt = performance.now();
  resultBanner.focus({ preventScroll: true });
  noteFinish(!round.failed && round.mistakes === 0);
}

// Clean runs get a next step to stretch for, not a generic reminder.
function cleanRunTip() {
  return pick([
    "No typos at all. Try a longer length next time.",
    "A clean run. Turn key hints off for the next one and type from memory.",
    "Spotless. Nudge the pace up a little on the next one.",
    "Clean and steady. Keep your eyes on the text instead of the keyboard guide.",
    "No typos. Next time, read a few characters ahead as you type."
  ]);
}

// Finished attempts this session, counted separately for drills, practice rounds and passages.
const sessionCounts = { drill: 0, round: 0, passage: 0, sprint: 0 };

// What the result says after comparing a sprint with the run before it, in the voice of the holiday theme if one is on.
const fasterQuips = {
  plain: ["Look at you go.", "The keyboard barely saw you coming.", "Somebody's been practicing. Take a bow.", "That's a personal glow-up.", "Smooth. Very smooth."],
  thanksgiving: ["Look at you go.", "Your fingers clearly skipped second helpings.", "The keyboard barely saw you coming.", "Somebody's been practicing. Take a bow.", "Smooth as gravy.", "That's a personal glow-up."],
  pixel: ["Level up!", "Speedrun material.", "New high score!", "Critical hit on the keyboard.", "Achievement unlocked: fast fingers.", "The dragons are impressed."],
  christmas: ["Look at you go.", "Santa's sleigh has nothing on you.", "Fast enough to make the reindeer jealous.", "Jingle all the way, at speed.", "Somebody's getting extra cookies this year.", "Dashing, truly."]
};
const slowerQuips = {
  plain: ["Were your fingers on a coffee break?", "A leisurely stroll. The keys enjoyed your company.", "Did someone hide the letters on you?", "Warm-up lap, surely?", "The clock got bored and checked its phone."],
  thanksgiving: ["Did you stop for a slice of pie?", "Were you typing in oven mitts?", "Your fingers seem to be in a food coma.", "A leisurely stroll. The keys enjoyed your company.", "Did someone hide the letters on you?", "Even the pumpkins were tapping their stems.", "Too much stuffing, not enough typing."],
  pixel: ["Lag spike?", "Did a lava pool slow you down?", "Mining one key at a time, huh?", "The slime got there first.", "Respawn and try again.", "Low on stamina? Eat some bread.", "Even the chicken rider was faster."],
  christmas: ["Were you typing in mittens?", "Too much eggnog?", "Stuck in a snowdrift?", "The elves type faster, and they're very busy.", "Did the reindeer borrow your keyboard?", "Even the snowman finished first, and it was melting."]
};

// A finished sprint shows just the time; underneath, how it compares with the previous run.
function showSprintResult() {
  const { type } = round.sprint;
  const milliseconds = Math.round(activeTime());
  const best = settings.sprintBest[type.id];
  const last = settings.sprintLast[type.id];
  if (!round.cheated) {
    settings.sprintLast[type.id] = milliseconds;
    if (!best || milliseconds < best) settings.sprintBest[type.id] = milliseconds;
    saveSettings();
  }

  const notes = [];
  if (!last) {
    notes.push("First run on this one. Now beat it.");
  } else {
    const gap = Math.abs(milliseconds - last);
    if (gap < 50) notes.push(`Exactly as fast as last time (${formatSeconds(last)} s). Consistent, at least.`);
    else if (milliseconds < last) notes.push(`${formatSeconds(gap)} s faster than last time (${formatSeconds(last)} s). ${pick(fasterQuips[settings.festive ?? "plain"])}`);
    else notes.push(`${formatSeconds(gap)} s slower than last time (${formatSeconds(last)} s). ${pick(slowerQuips[settings.festive ?? "plain"])}`);
    if (best && milliseconds < best) notes.push("New personal best!");
    else if (best && milliseconds >= last) notes.push(`Best ${formatSeconds(best)} s`);
  }
  if (round.mistakes) notes.push(plural(round.mistakes, "typo"));
  const goal = round.cheated ? "" : goalNote(milliseconds);
  if (goal) notes.push(goal);
  if (round.cheated) notes.splice(0, notes.length, "Cheat win. Your real times are untouched.");
  const nextType = sprintAfter(type);
  const retry = { label: "Go again", verb: "go again", run: () => startRound() };
  const next = { label: nextType.title, verb: `try ${nextType.title.toLowerCase()}`, run: () => chooseSprint(nextType.id) };
  const seconds = formatSeconds(milliseconds);

  get("result-title").replaceChildren(seconds, element("span", "result-unit", "seconds"));
  get("result-line").textContent = notes.join(" · ");
  get("result-figures").replaceChildren();
  get("result-tip").replaceChildren();
  get("result-progress").replaceChildren();
  get("result-primary-label").textContent = retry.label;
  get("result-secondary").textContent = next.label;
  get("result-secondary").hidden = false;
  get("result-practice").hidden = true;
  resultActions = { primary: retry, secondary: next };

  resultBanner.classList.add("sprint");
  setStatus(`${seconds} seconds. Press return to go again, or esc to close.`, "complete");
  get("enter-hint").textContent = retry.verb;
  if (!round.cheated) recordResult({
    kind: "sprint", name: type.title, where: "Fun · Sprint", outcome: "done", title: `${seconds} seconds`, line: notes.join(" · "), tip: "",
    wpm: null, accuracy: attemptAccuracy(), ms: milliseconds, typos: round.mistakes, keys: round.position, total: round.characters.length
  });
  presentResults();
}

function showResults() {
  resultBanner.classList.remove("sprint");
  if (round.sprint && !round.failed) {
    showSprintResult();
    return;
  }
  const { drill } = round;
  const accuracy = attemptAccuracy();
  const wpm = attemptWpm();
  const duration = activeTime();
  const rhythm = rhythmOf(round.gaps);
  const step = warmupStepOf(round.practice ?? round.passage);
  if (step) countWarmupStep(step, duration);
  const choices = resultChoices(step);
  const result = { accuracy, wpm, bestNote: recordBest(accuracy, wpm), step, choices };
  const { title, success, primary, secondary, ...text } = round.failed ? stoppedResult(result)
    : drill?.checkpoint ? checkpointResult(result)
    : drill?.gate && accuracy < passMark && !isDone(drill) ? unlearnedKeyResult(result)
    : drill ? drillResult(result)
    : roundResult(result);
  const goal = round.cheated ? "" : goalNote(duration);
  const line = round.cheated ? "Cheat win. Nothing was saved to your progress." : `${text.line}${goal ? ` ${goal}` : ""}`;
  const tip = resultTip(accuracy, rhythm);
  const next = primary === choices.next ? primary : null;

  get("result-title").textContent = title;
  get("result-line").textContent = line;
  renderResultFigures(accuracy, wpm, rhythm, duration);
  get("result-tip").replaceChildren(element("strong", "", "Tip: "), tip);
  renderResultProgress(step, next);
  get("result-primary-label").textContent = primary.label;
  get("result-secondary").textContent = secondary?.label ?? "";
  get("result-secondary").hidden = !secondary;
  get("result-practice").hidden = !choices.practice;
  resultActions = { primary, secondary, practice: choices.practice };

  setStatus(`${title}. Press return to ${primary.verb}, or esc to close.`, success ? "complete" : "error");
  get("enter-hint").textContent = primary.verb;
  if (next && next.drill === neighbourDrill(drill, 1)) nextDrill.classList.add("primary");
  if (!round.cheated) recordResult({
    kind: attemptName(), ...attemptPlace(step),
    outcome: round.failed ? "stopped" : drill?.checkpoint ? (round.fluent ? "fluent" : round.passed ? "passed" : "short") : "done",
    title, line, tip, wpm, accuracy, rhythm, ms: Math.round(duration), typos: round.mistakes, keys: typedSoFar(), total: typeableTotal()
  });
  presentResults();
}

// A warm-up adds up the typing in its steps, and remembers when a finished lesson was last reviewed.
function countWarmupStep(step, duration) {
  warmup.ms += Math.round(duration);
  if (!round.failed && step.review && !step.review.current) settings.reviewed[step.review.lesson.list.at(-1).id] = Date.now();
}

// Personal bests are kept per course drill, per practice type, and per focus for text. Saves the attempt's and
// returns what to say about it, if it is one.
function recordBest(accuracy, wpm) {
  if (round.failed || wpm === null || round.cheated) return "";
  const key = bestKeyFor();
  const previous = settings.best[key];
  const best = { wpm: Math.max(wpm, previous?.wpm ?? 0), accuracy: Math.max(accuracy, previous?.accuracy ?? 0) };
  // The race-your-best marker keeps the pace of your best run at the pass mark or better.
  const pace = accuracy >= passMark ? Math.max(wpm, previous?.pace ?? 0) : previous?.pace;
  if (pace) best.pace = pace;
  settings.best[key] = best;
  saveSettings();
  if (previous && wpm > previous.wpm) return `New best: ${wpm - previous.wpm} wpm faster than before.`;
  if (previous && accuracy > previous.accuracy) return `Your most accurate run yet, up from ${previous.accuracy}%.`;
  return "";
}

// ---- What a result offers next. `label` goes on the button and `verb` in "Press return to ...".

const drillChoice = (label, verb, drill) => ({ label, verb, run: () => chooseDrill(drill.id), drill });

// What comes next. On the course it is the same drill the map suggests; after a finished basics course, the
// next course in the basics; in the library, the next drill in the unit.
function nextChoice(drill) {
  const neighbour = neighbourDrill(drill, 1);
  if (!drill.lesson) return neighbour && drillChoice("Next drill", "go to the next drill", neighbour);
  const target = recommendedDrill(drill.area);
  if (target) {
    return target !== neighbour ? drillChoice("Continue", "continue the course", target)
      : target.checkpoint ? drillChoice("Take the checkpoint", "take the checkpoint", target)
      : drillChoice("Next drill", "go to the next drill", target);
  }
  const area = nextBasics(drill.area);
  return area && { label: `Start ${area.name}`, verb: `start the ${area.name} course`, run: () => startCourse(area), area };
}

// Every choice this result could offer; null where one doesn't apply.
function resultChoices(step) {
  const { drill } = round;
  const choices = {
    retry: { label: "Try again", verb: "try again", run: () => startRound() },
    map: { label: "Course map", verb: "open the course map", run: () => setLibraryOpen(true) },
    newText: { label: "New passage", verb: "get a new passage", run: newPassage },
    another: { label: "New round", verb: "start a new round", run: newPractice },
    next: drill && nextChoice(drill), onward: null, back: null, practice: null, drillMissed: null
  };
  // In a warm-up, each step leads to the next, and the last one back to where you were.
  if (step) {
    const following = warmup.steps[step.number];
    choices.onward = following
      ? { label: `Next: ${following.name}`, verb: "go to the next warm-up step", run: advanceWarmup }
      : { label: warmupReturnLabel(), verb: warmupReturnLabel().toLowerCase(), run: finishWarmup };
  }
  // A practice round started from a course result leads back to the course; after a missed checkpoint, straight
  // back to the checkpoint.
  const from = round.practice?.from;
  if (from) {
    choices.back = from.checkpoint && !isDone(from)
      ? drillChoice("Retry the checkpoint", "retry the checkpoint", from)
      : { label: "Back to the course", verb: "go back to the course", run: () => startCourse(from.area) };
  }
  // After a course attempt with typos, a round built from the keys it missed. A missed checkpoint offers it first,
  // as a short drill which then leads back to it.
  const missed = [...round.misses].filter(([key]) => key.trim()).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([key]) => key);
  if (drill && missed.length && !round.cheated) {
    if (drill.checkpoint && !round.passed) {
      choices.drillMissed = {
        label: "Drill the missed keys", verb: "drill the missed keys", run: () => practiceMissedKeys(missed, drill, lessonLength * 2)
      };
    } else {
      choices.practice = { label: "Practice missed keys", run: () => practiceMissedKeys(missed, drill) };
    }
  }
  return choices;
}

// ---- What a result says, for each way an attempt can end, and which choices it leads with.

function stoppedResult({ step, choices }) {
  const { drill, passage, sprint } = round;
  const { retry, map, newText, another, onward, back, drillMissed } = choices;
  const reason = {
    pass: `A ${passMark}% pass was out of reach`,
    streak: `${streakLimit + 1} typos landed within ${streakWindow} keys`,
    perfect: "Perfect run ends at the first typo",
    custom: `That was typo ${round.typoPositions.size}, past your limit of ${settings.typoLimit}`,
    pileup: `More than ${maxPending} typos piled up in a row`
  }[round.tripReason];
  const line = `${reason}, ${Math.round(typedSoFar() / typeableTotal() * 100)}% of the way in.`;
  return {
    title: "Stopped early", success: false,
    line: drillMissed ? `${line} A short drill on the missed keys comes first.` : line,
    primary: drillMissed ?? retry,
    secondary: step ? { ...onward, label: step.number < warmup.steps.length ? "Skip to the next step" : "Finish warm-up" }
      : drillMissed ? retry : drill ? map : passage ? newText : sprint ? null : back ?? another
  };
}

function checkpointResult({ accuracy, wpm, bestNote, choices }) {
  const { lesson, area } = round.drill;
  const { retry, map, next, drillMissed } = choices;
  if (!round.passed) {
    const gap = passMark - accuracy;
    const line = gap <= 5 ? `${gap}% short of a pass. One more go should do it.` : `A pass needs ${passMark}%. Ease off the pace and it will come.`;
    return {
      title: "Not quite", success: false,
      line: drillMissed ? `${line} First, a short drill on the keys you missed.` : line,
      primary: drillMissed ?? retry, secondary: drillMissed ? retry : map
    };
  }
  const line = !round.newlyDone ? bestNote || "Passed again. Repeats like this keep it sharp."
    : progressOf(area.path).complete ? `That completes the ${area.name} course.`
    : `That completes lesson ${lesson.number}: ${lesson.name}.`;
  return {
    title: round.fluent ? "Checkpoint passed · Fluent" : "Checkpoint passed", success: true,
    line: round.newlyFluent ? `${line} Fluent too: ${wpm} wpm clears the ${area.fluentWpm} wpm mark.` : line,
    primary: next ?? map, secondary: retry
  };
}

// A new key's find and reach drills repeat until they are clean, so the key is learned before it is mixed in.
function unlearnedKeyResult({ accuracy, choices }) {
  const skip = neighbourDrill(round.drill, 1);
  return {
    title: "Once more", success: false,
    line: `${accuracy}% accuracy. A new key needs a clean run before it moves on: aim for ${passMark}%, slowly is fine.`,
    primary: choices.retry, secondary: skip ? drillChoice("Skip ahead", "skip to the next drill", skip) : choices.map
  };
}

// Lesson and library drills count as done once finished; the checkpoint is where accuracy is tested.
function drillResult({ accuracy, wpm, bestNote, choices }) {
  const { drill } = round;
  const { fluentWpm } = drill.area;
  let line;
  if (accuracy < passMark) {
    line = drill.lesson
      ? `${accuracy}% accuracy. That counts, but the checkpoint needs ${passMark}%, so take the next one a little slower.`
      : `${accuracy}% accuracy. Take the next one a little slower and aim for ${passMark}%.`;
  } else if (drill.speed && wpm !== null) {
    line = wpm >= fluentWpm ? `${wpm} wpm: at the ${fluentWpm} wpm target. Keep it this clean.`
      : `${wpm} wpm. The target is ${fluentWpm} wpm: ${fluentWpm - wpm} to go, so keep the rhythm even and push a little.`;
  } else {
    line = bestNote || (round.newlyDone ? drillsLeftNote(drill) : "Already done. Repeats like this keep it sharp.");
  }
  return { title: "Drill done", success: true, line, primary: choices.next ?? choices.map, secondary: choices.retry };
}

function drillsLeftNote(drill) {
  const group = drill.lesson ? "lesson" : "unit";
  const { done, total } = progressOf((drill.lesson ?? drill.unit).list);
  const checkpointLeft = drill.lesson && !isDone(drill.lesson.list.at(-1));
  const drillsLeft = total - done - (checkpointLeft ? 1 : 0);
  if (checkpointLeft) return drillsLeft === 0 ? "Only the checkpoint is left in this lesson." : `${plural(drillsLeft, "drill")} and the checkpoint to go in this lesson.`;
  return drillsLeft === 0 ? `That's every drill in this ${group}.` : `${plural(drillsLeft, "drill")} to go in this ${group}.`;
}

function roundResult({ bestNote, step, choices }) {
  const { retry, newText, another, onward, back } = choices;
  if (step) {
    const stepsLeft = warmup.steps.length - step.number;
    return {
      title: stepsLeft ? `Warm-up step ${step.number} done` : "Warm-up done", success: true,
      line: stepsLeft ? bestNote || `${plural(stepsLeft, "step")} to go.`
        : `${formatDuration(warmup.ms)} of typing across ${plural(warmup.steps.length, "step")}.`,
      primary: onward, secondary: retry
    };
  }
  const kind = attemptName();
  const count = sessionCounts[kind];
  return {
    title: round.passage ? "Passage complete" : "Round complete", success: true,
    line: bestNote || (count > 1 ? `That's ${count} ${kind}s this session. Keep the rhythm going.` : "Keep the rhythm going with another one."),
    primary: back ?? (round.passage ? newText : another), secondary: retry
  };
}

// Typos come first; a clean run gets a word on rhythm or the slowest pair, if either stood out.
function resultTip(accuracy, rhythm) {
  if (round.mistakes > 0) return typoAdvice(accuracy);
  if (rhythm !== null && rhythm < unevenRhythm) {
    return `Your rhythm was uneven: ${rhythm}% of keys came at a steady pace. Slow down to a pace you can keep for every key, the hard ones included.`;
  }
  const slowPair = slowestPairOf(round.gaps);
  if (slowPair) {
    return `${describePair(slowPair.pair)} took about ${slowPair.ratio.toFixed(1)} times your usual gap between keys. Weak keys practice drills slow pairs like this one.`;
  }
  return cleanRunTip();
}

function renderResultFigures(accuracy, wpm, rhythm, duration) {
  const { drill } = round;
  // Accuracy shows green at a pass and red below it on checkpoints; lesson drills only get the green.
  const accuracyTone = !drill ? "" : accuracy >= passMark ? "good" : drill.checkpoint ? "short" : "";
  // On a checkpoint, the speed shows green at Fluent pace.
  const wpmTone = drill?.checkpoint && round.passed && wpm >= drill.area.fluentWpm ? "good" : "";
  const figures = [[`${accuracy}%`, "accuracy", accuracyTone]];
  if (wpm !== null) figures.push([String(wpm), "wpm", wpmTone]);
  if (rhythm !== null) {
    figures.push([`${rhythm}%`, "rhythm", "", `Rhythm: ${rhythm}% of your keystrokes came at an even pace, close to your typical gap between keys.`]);
  }
  figures.push([formatTime(duration), "time", ""]);
  figures.push([String(round.mistakes), round.mistakes === 1 ? "typo" : "typos", ""]);
  if (settings.correction) figures.push([String(round.deleted), "deleted", ""]);
  get("result-figures").replaceChildren(...figures.map(([value, label, tone, title]) => {
    const item = element("div", tone);
    if (title) item.title = title;
    item.append(element("dt", "", label), element("dd", "", value));
    return item;
  }));
}

const practiceTypeName = () => currentArea().practiceTypes.find((option) => option.id === round.practice.type).name;

// Where the attempt sits: its lesson, unit or warm-up and how far along that is, and what `next` leads to when
// that is the main button.
function renderResultProgress(step, next) {
  const { drill, passage, practice, sprint } = round;
  const line = get("result-progress");
  line.replaceChildren();
  let upNext = "";
  if (step) {
    line.append(`Warm-up · Step ${step.number} of ${warmup.steps.length}`);
    upNext = warmup.steps[step.number]?.name;
  } else if (drill) {
    const { done, total } = progressOf((drill.lesson ?? drill.unit).list);
    line.append(`${drill.lesson ? `Lesson ${drill.lesson.number}` : drill.unit.name} · ${done} of ${total} done`);
    if (drill.checkpoint) line.append(isFluent(drill) ? " · Fluent" : ` · Fluent at ${drill.area.fluentWpm} wpm`);
    if (next) upNext = next.area ? `${next.area.name} course` : next.drill.title;
  } else if (sprint) {
    line.append(`Fun · ${sprint.type.title}`);
  } else {
    line.append(`${currentArea().name} · ${passage ? passage.title : practice.missed ? "Missed keys" : practice.review ? "Review" : practiceTypeName()}`);
  }
  if (upNext) line.append(" · Up next: ", element("strong", "", upNext));
}

// The attempt's name and where it belongs, as the history page lists it.
function attemptPlace(step) {
  const { drill, passage, practice, sprint } = round;
  const area = currentArea().name;
  if (drill) {
    const place = drill.checkpoint ? `Lesson ${drill.lesson.number} checkpoint`
      : drill.lesson ? `Lesson ${drill.lesson.number}, drill ${drill.step}` : `Library · ${drill.unit.name}, drill ${drill.index}`;
    return { name: drill.title, where: `${area} · ${place}` };
  }
  if (sprint) return { name: sprint.type.title, where: "Fun · Sprint" };
  return {
    name: passage ? passage.title : practice.review ? `Review: ${practice.review.lesson.name}` : practiceTypeName(),
    where: `${area} · ${step ? "Warm-up" : passage ? "Text" : "Practice"}`
  };
}

// From a course result: a practice round built from the keys that attempt missed. Its own result leads back
// to the course. The practice type you usually pick is left as it was.
function practiceMissedKeys(keys, from, length = settings.drillLength) {
  const pool = from.lesson ? from.area.lessons.slice(0, from.lesson.number).flatMap((lesson) => lesson.list.at(-1).pool) : from.unit.items;
  settings.view = "practice";
  saveSettings();
  currentPractice = { ...buildPractice(from.area, "weak", length, keys, pool), from };
  startRound();
}

function finishRound() {
  round.endedAt = performance.now();
  pauseClock();
  round.passed = attemptAccuracy() >= passMark;
  // A checkpoint passed at its focus's Fluent speed is marked Fluent as well.
  if (round.drill?.checkpoint && round.passed && !round.cheated && attemptWpm() >= round.drill.area.fluentWpm) {
    round.fluent = true;
    if (!isFluent(round.drill)) {
      settings.fluent.push(round.drill.id);
      round.newlyFluent = true;
    }
  }
  // A checkpoint counts at a pass, and so does a new key's find or reach drill (`gate`); other lesson and
  // library drills count once finished.
  const counts = round.drill && !round.cheated && (round.passed || !(round.drill.checkpoint || round.drill.gate));
  if (counts && !isDone(round.drill)) {
    settings.done.push(round.drill.id);
    round.newlyDone = true;
  }
  if (counts && round.drill.checkpoint) markLaddersDone(round.drill.lesson);
  sessionCounts[attemptName()]++;
  saveSettings();
  if (round.drill) renderProgressCard();
  renderStats();
  renderMisses();
  renderKeyboard();
  showResults();
}

// Auto-reset stops the attempt and shows a summary; the next attempt starts on return.
function failRound() {
  round.failed = true;
  round.endedAt = performance.now();
  pauseClock();
  saveSettings();
  renderStats();
  updateTypoHelp();
  renderMisses();
  renderKeyboard();
  showResults();
}
