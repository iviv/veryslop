"use strict";

// ---- Rounds ------------------------------------------------------------------

// The attempt being typed; startRound makes a new one.
let round;
let timer = null;
// The clock only counts time spent typing: a gap between keystrokes counts for at most this long.
const idleLimit = 5000;

function activeTime(now = performance.now()) {
  if (round.lastKeyAt === null) return round.activeMs;
  return round.activeMs + Math.min(now - round.lastKeyAt, idleLimit);
}

function stopClock() {
  clearInterval(timer);
  timer = null;
}

function pauseClock() {
  round.activeMs = activeTime();
  round.lastKeyAt = null;
  round.lastCorrectAt = null;
  stopClock();
}

function pauseRound() {
  pauseClock();
  setStatus("Paused · type to continue.");
  renderStats();
}

function tick() {
  if (performance.now() - round.lastKeyAt >= idleLimit) pauseRound();
  else renderStats();
}

function startRound(moveFocus = true) {
  stopClock();
  if (libraryOpen) setLibraryOpen(false);
  if (historyOpen) setHistoryOpen(false);
  // A warm-up lasts while its steps are what's being typed; going anywhere else ends it.
  if (warmup && !warmupContinues()) endWarmup();
  const area = currentArea();
  get("focus-name").textContent = area.name;
  const material = chooseMaterial(area);
  const { drill, passage, practice, sprint } = material;
  const code = codeOf(material);
  const groups = code ? null : promptGroups(material);
  round = {
    drill, passage, practice, sprint, characters: code ? code.text : groups.join(""), cells: [], position: 0, activeMs: 0, lastKeyAt: null, endedAt: null,
    failed: false, passed: false, newlyDone: false, correct: 0, mistakes: 0, typoPositions: new Set(), tripReason: null,
    pending: [], deleted: 0, pileSizes: [],
    misses: new Map(), lastWrong: null,
    // Timing: the gaps between correct keys (timing.js), and the race-your-best marker.
    gaps: [], lastCorrectAt: null, lastTyped: null, ghost: null, typeable: null,
    // Code is typed line by line; `auto` holds the indentation positions the cursor skips.
    code: !!code, auto: code ? indentPositions(code.text) : new Set()
  };
  round.ghost = ghostSpeed();
  resultBanner.hidden = true;
  typingArea.hidden = false;
  renderPrompt(code, groups);
  renderSettingsPanels(area);
  const step = warmupStepOf(practice ?? passage);
  const { location, title, description } = roundHeading(area);
  get("lesson-location").textContent = step ? `Warm-up · Step ${step.number} of ${warmup.steps.length} · ${location}` : location;
  get("lesson-title").textContent = title;
  get("mode-description").textContent = description;
  renderRoundButtons(step);

  const attempt = attemptName();
  const spaceInstruction = round.code
    ? " Press Return at ↵ for each new line."
    : !passage && round.characters.includes(" ") ? " Type Space between words." : "";
  const deleteInstruction = settings.correction ? " Press Delete to remove typos before you continue." : "";
  get("typing-instructions").textContent = `Type each character in order.${spaceInstruction}${deleteInstruction} Escape resets this ${attempt}.`;
  progress.max = typeableTotal();
  wpmStat.hidden = !passage;
  get("progress-card").hidden = !drill;
  get("misses-scope").textContent = `This ${attempt}`;
  renderTypoHandling();
  setStatus(`Type to start.${spaceInstruction}`);
  updateProgress();
  renderStats();
  updateTypoHelp();
  renderMisses();
  // A new profile first chooses between the basics and a focus. Until then Return starts the basics, there is
  // nothing to reset, and the keyboard shows no next key.
  const welcoming = !!drill && !settings.welcomed;
  welcomePanel.hidden = !welcoming;
  renderGhost();
  newRound.hidden = welcoming;
  document.querySelector(".shortcuts").classList.toggle("welcoming", welcoming);
  renderKeyboard();
  if (drill) renderProgressCard();
  // Block world reminds you where your fingers go (themes/daniel.js).
  showFingerCheck(!welcoming);
  if (welcoming) {
    typingArea.hidden = true;
    get("enter-hint").textContent = "start the basics";
    setStatus("Choose where to start.");
    if (moveFocus) welcomePanel.focus({ preventScroll: true });
    return;
  }
  if (moveFocus) typingArea.focus({ preventScroll: true });
}

// What this view types: exactly one of the four is set. A passage, practice round or sprint stays until something
// replaces it, so resetting an attempt keeps its text.
function chooseMaterial(area) {
  const { view } = settings;
  return {
    drill: view === "course" ? currentDrill() : null,
    passage: view === "text" ? (currentPassage ??= drawPassage()) : null,
    practice: view === "practice"
      ? (currentPractice ??= buildPractice(area, settings.practice[area.id] ?? "mixed", settings.drillLength))
      : null,
    sprint: view === "fun" ? (currentSprint ??= buildSprint()) : null
  };
}

// The code to type, with its syntax classes, or null for plain text. Course code drills are one sample; a code
// checkpoint draws a sample the lesson didn't use.
function codeOf({ drill, passage, practice }) {
  const item = passage ?? practice;
  if (item?.code) return item;
  const sample = drill?.samples ? checkpointSample(drill) : drill?.code;
  return sample ? { text: sample.code, syntax: sample.syntax } : null;
}

// Plain text as the chunks its lines may break between.
function promptGroups({ drill, passage, practice, sprint }) {
  if (drill && !drill.checkpoint) return repeatPattern(drill.prompt, lessonLengthFor(drill));
  const text = drill ? checkpointText(drill, settings.drillLength) : (passage ?? practice ?? sprint).text;
  return text.match(/\S+ ?/g);
}

function renderPrompt(code, groups) {
  const { drill, passage } = round;
  const prompt = get("prompt");
  prompt.classList.toggle("prose", !!passage && !code);
  prompt.classList.toggle("grouped", !!drill && !drill.checkpoint && !code && !drill.prompt.includes(" "));
  prompt.classList.toggle("long", !passage && !code && round.characters.length > 64);
  prompt.classList.toggle("code", !!code);
  prompt.replaceChildren();
  if (code) {
    // One row per line of code. Spaces are plain spaces (a dot appears only at the cursor), and each line
    // ends in a faint return mark, typed with Return.
    let line = element("div", "code-line");
    prompt.append(line);
    [...round.characters].forEach((character, index) => {
      const classes = ["character"];
      if (character === "\n") classes.push("newline");
      else if (character === " ") classes.push(round.auto.has(index) ? "indent" : "space");
      if (code.syntax[index]) classes.push(`tok-${code.syntax[index]}`);
      const cell = element("span", classes.join(" "), character === "\n" ? "↵" : character);
      round.cells.push(cell);
      line.append(cell);
      if (character === "\n") {
        line = element("div", "code-line");
        prompt.append(line);
      }
    });
    skipIndent();
  } else {
    for (const group of groups) {
      const chunk = element("span", "chunk");
      for (const character of group) {
        const cell = element("span", character === " " ? "character space" : "character", character);
        round.cells.push(cell);
        chunk.append(cell);
      }
      prompt.append(chunk);
    }
  }
  prompt.scrollTop = 0;
  prompt.scrollLeft = 0;
}

// The settings that apply to this kind of round, set to their current values.
function renderSettingsPanels(area) {
  const { drill, passage, practice, sprint } = round;
  setPressed(viewButtons, (button) => button.dataset.view === settings.view);
  setPressed(textSourceButtons, (button) => button.dataset.textSource === (settings.textSource[area.id] ?? "focus"));
  setPressed(passageLengthButtons, (button) => button.dataset.passageLength === settings.passageLength);
  get("focus-source-name").textContent = area.text.short;
  // Code text comes in whole samples, so its lengths count samples rather than words.
  const codeText = area.code && settings.textSource[area.id] !== "books";
  for (const button of passageLengthButtons) {
    const length = button.dataset.passageLength;
    const [small, label] = codeText
      ? [plural(codeTextSamples[length], "exercise"), `${button.firstChild.textContent}, ${plural(codeTextSamples[length], "code exercise")}`]
      : passageLengthLabels[length];
    button.querySelector("small").textContent = small;
    button.setAttribute("aria-label", label);
  }

  get("settings-title").textContent = drill ? "Drill settings" : passage ? "Text settings" : sprint ? "Sprint settings" : "Practice settings";
  // Lesson and library drills have a set length; checkpoints and practice follow the slider.
  get("length-settings").hidden = !!passage || !!sprint || (!!drill && !drill.checkpoint);
  get("sprint-settings").hidden = !sprint;
  if (sprint) renderSprintTypes();
  get("practice-settings").hidden = !practice;
  if (practice) renderPracticeTypes(area, practice.type);
  get("text-settings").hidden = !passage;
  passageSource.hidden = !passage?.url;
  if (passage?.url) passageSource.href = passage.url;
  renderTypoLimit();
  renderResetModes();
  drillLengthControl.value = settings.drillLength;
  updateLengthLabel();
}

const returnHint = "Press Return at the end of each line; indentation fills in for you.";

// Where the round is, its title, and what it asks for, shown above the prompt.
function roundHeading(area) {
  const { drill, passage, practice, sprint } = round;
  if (drill?.checkpoint) {
    const task = drill.samples
      ? `A short program this lesson didn't use. Pass with ${passMark}% accuracy to finish the lesson. ${returnHint}`
      : `A fresh mix of this lesson's drills, new every attempt. Pass with ${passMark}% accuracy to finish the lesson.`;
    const fluent = isFluent(drill)
      ? `You've passed it at Fluent speed, ${area.fluentWpm} wpm or more.`
      : `A pass at ${area.fluentWpm} wpm or more also counts as Fluent.`;
    return {
      location: `Lesson ${drill.lesson.number} · ${drill.lesson.name} · Checkpoint`,
      title: "Checkpoint",
      description: `${task} ${fluent}`
    };
  }
  if (drill) {
    return {
      location: drill.lesson
        ? `Lesson ${drill.lesson.number} · ${drill.lesson.name} · Drill ${drill.step} of ${drill.lesson.list.length - 1}`
        : `Library · ${drill.unit.name} · Drill ${drill.index} of ${drill.unit.list.length}`,
      title: drill.title,
      description: drill.unit.instruction
    };
  }
  if (passage) {
    return {
      location: `${passage.author} · ${passage.code ? plural(passage.lines, "line") : `${passage.words} words`}`,
      title: passage.title,
      description: passage.code
        ? `Type the code as it appears. ${returnHint}`
        : passage.generated
          ? "Generated for this focus. Type it exactly as shown."
          : "Type the passage, including capitalization and punctuation."
    };
  }
  if (sprint) {
    const best = settings.sprintBest[sprint.type.id];
    return {
      location: "Fun · Sprint",
      title: sprint.type.title,
      description: `${sprint.type.description} The clock starts on your first key.${best ? ` Your best is ${formatSeconds(best)} seconds.` : ""}`
    };
  }
  const { title, description } = practiceHeadingText(area, practice);
  return { location: `${area.name} · Practice`, title, description: practice.code ? `${description} ${returnHint}` : description };
}

function practiceHeadingText(area, practice) {
  if (practice.review) {
    const { lesson, current } = practice.review;
    return current
      ? {
        title: `Lesson ${lesson.number} mix: ${lesson.name}`,
        description: `A mix of lesson ${lesson.number}, the one you're working on. Once you pass a lesson's checkpoint, warm-ups review that lesson instead.`
      }
      : {
        title: `Review: ${lesson.name}`,
        description: `A fresh mix of lesson ${lesson.number}, whose checkpoint you passed earlier, to keep it sharp.`
      };
  }
  const type = area.practiceTypes.find((option) => option.id === practice.type);
  const targets = [...practice.keys.map(describeKey), ...practice.pairs.map(pairLabel)];
  return {
    title: practice.mode === "weak" ? `${practice.missed ? "Missed keys" : "Weak keys"}: ${targets.join("  ")}` : type.name,
    description: practice.from
      ? `Built from the keys you missed in ${practice.from.title}. When you're done, go back to the course from the result.`
      : practice.type === "weak" && practice.mode !== "weak"
        ? "There isn't enough typing history for this focus yet, so this round mixes the whole course. Weak keys appear after a few rounds."
        : type.description
  };
}

// The buttons that reset the round or move on from it, and their key hints. `step` is the warm-up step it is, if any.
function renderRoundButtons(step) {
  const { drill, passage, sprint } = round;
  const attempt = attemptName();
  courseMapButton.hidden = !drill;
  previousDrill.hidden = !drill;
  previousDrill.disabled = !!drill && !neighbourDrill(drill, -1);
  nextDrill.disabled = !!drill && !neighbourDrill(drill, 1);
  nextDrill.classList.remove("primary");
  nextDrill.classList.toggle("is-passage", !drill);
  nextDrillLabel.textContent = step ? (step.number < warmup.steps.length ? "Skip step" : "Finish warm-up")
    : drill ? "Next drill" : passage ? "New passage" : sprint ? "Next sprint" : "New round";
  newRound.classList.remove("primary");
  newRoundLabel.textContent = `Reset ${attempt}`;
  newRound.title = `Reset this ${attempt} (esc)`;
  get("escape-hint").textContent = "reset";
  get("enter-hint").textContent = drill ? "results when done" : passage ? "new passage when done" : sprint ? "go again when done" : "new round when done";
}

function describeKey(character) {
  return character === " " ? "Space" : character === "\n" ? "Return" : character;
}

function formatTime(milliseconds) {
  const seconds = Math.floor(milliseconds / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function setStatus(message, state = "") {
  status.className = state ? `status ${state}` : "status";
  status.textContent = message;
}

// Indentation in code is passed over, not typed, so counts of keys leave it out.
const typeableTotal = () => round.characters.length - round.auto.size;
const typedSoFar = () => round.position - [...round.auto].filter((index) => index < round.position).length;

// Moves the cursor past indentation, as an editor would after Return.
function skipIndent() {
  while (round.auto.has(round.position)) {
    round.cells[round.position].classList.add("done");
    round.position++;
  }
}

function updateProgress() {
  const previous = typingArea.querySelector(".current");
  if (previous) previous.classList.remove("current", "wrong");
  const active = round.cells[round.position];
  if (active) {
    active.classList.add("current");
    active.classList.toggle("wrong", round.lastWrong !== null);
    if (previous && previous !== active) active.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  progress.value = typedSoFar();
  get("counter").textContent = `${typedSoFar()} / ${typeableTotal()}`;
  const remaining = round.characters.slice(round.position);
  let promptDescription = "Round complete.";
  if (active) {
    promptDescription = round.passage
      ? `Next key: ${describeKey(remaining[0])}. ${remaining}`
      : `Remaining keys: ${[...remaining].map(describeKey).join(", ")}`;
  }
  get("remaining-prompt").textContent = promptDescription;
}

function renderStats() {
  const duration = activeTime();
  const attempts = round.correct + round.mistakes;
  const keysPerMinute = duration >= 1000 ? round.correct * 60000 / duration : null;
  statFields.accuracy.textContent = attempts ? `${Math.round(round.correct / attempts * 100)}%` : "—";
  statFields.mistakes.textContent = round.mistakes;
  statFields.elapsed.textContent = round.sprint ? `${formatSeconds(duration, 1)}s` : formatTime(duration);
  statFields.speed.textContent = keysPerMinute === null ? "—" : Math.round(keysPerMinute);
  if (round.passage) wpmValue.textContent = keysPerMinute === null ? "—" : Math.round(keysPerMinute / 5);
  renderBudget();
  renderGhost();
}

function renderMisses() {
  const entries = [...round.misses.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  emptyMisses.hidden = entries.length > 0;
  emptyMisses.textContent = round.endedAt === null
    ? "Missed keys will show up here during the round."
    : "No keys missed this round.";
  missList.hidden = entries.length === 0;
  const most = entries[0]?.[1] ?? 1;
  missList.replaceChildren(...entries.map(([key, count]) => {
    const bar = element("span", "miss-bar");
    bar.setAttribute("aria-hidden", "true");
    const fill = element("span", "miss-bar-fill");
    fill.style.width = `${count / most * 100}%`;
    bar.append(fill);
    const item = element("li");
    item.append(element("kbd", "", describeKey(key)), bar, element("span", "miss-count", `${count} ${count === 1 ? "miss" : "misses"}`));
    return item;
  }));
  const inlineMisses = get("missed-inline");
  inlineMisses.hidden = entries.length === 0;
  inlineMisses.replaceChildren("Most missed", ...entries.slice(0, 3).map(([key, count]) => {
    const chip = element("kbd", "", describeKey(key));
    chip.append(element("span", "", `×${count}`));
    return chip;
  }));
}
