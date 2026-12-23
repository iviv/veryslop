// The courses, word lists, code samples and passages: data mistakes here only show up as odd drills.
import assert from "node:assert/strict";
import { test } from "node:test";
import { fakePage, loadScripts, trainerScripts } from "./load-scripts.mjs";

const site = loadScripts(trainerScripts("js/rounds.js"), fakePage());
const drills = site("drills");
const areas = site("focusAreas");
const keyMap = site("keyMap");
const offKeyboard = (text) => [...text].filter((character) => !keyMap.has(character)).join("");

test("the course data loads without a page", () => {
  assert.doesNotThrow(() => loadScripts(trainerScripts("js/courses.js").filter((file) => file !== "js/dom.js")));
});

test("everything to type is on the keyboard", () => {
  const texts = [
    ...drills.map((drill) => [drill.id, drill.prompt]),
    ...site("codeSamples").map((sample) => [sample.title, sample.code]),
    ...site("books").map((book) => [book.title, book.text]),
    ...areas.filter((area) => !area.code).flatMap((area) => area.text.list.map((text) => [area.text.name, text]))
  ];
  assert.deepEqual(texts.filter(([, text]) => offKeyboard(text)).map(([name, text]) => `${name}: ${offKeyboard(text)}`), []);
});

test("drill ids are unique and prompts have no stray spaces", () => {
  assert.equal(new Set(drills.map((drill) => drill.id)).size, drills.length);
  assert.deepEqual([...drills.filter(({ prompt }) => !prompt || /^ | $| {2}/.test(prompt))].map((drill) => drill.id), []);
});

test("the letter rows only ask for keys already taught, and introduce each one with a Find drill", () => {
  // Checked over the three rows in course order. The apostrophe is the one key met inside an ordinary drill.
  const known = new Set(" '");
  for (const id of ["home", "top", "bottom"]) {
    for (const drill of site("areaById").get(id).path) {
      const texts = drill.checkpoint ? [...drill.pool, ...drill.words ?? [], ...drill.review ?? []] : [drill.prompt];
      const fresh = new Set([...texts.join("")].filter((character) => !known.has(character)));
      if (drill.title.startsWith("Find ")) {
        assert.equal(fresh.size, 1, `${drill.id} teaches one key`);
        known.add([...fresh][0]);
      } else {
        assert.deepEqual([...fresh], [], drill.id);
      }
    }
  }
});

test("seeded drills keep their text, since saved progress refers to them by number", () => {
  const prompt = (id) => site("drillById").get(id).prompt;
  assert.equal(prompt("home/words-1"), "galas gala asks fads lad");
  assert.equal(prompt("top/phrases-1"), "should our type say first");
  assert.equal(prompt("bottom/punctuation-1"), "value, beyond, cube. men/number.");
  assert.equal(prompt("number/checkpoints-1"), "5tg vfr4 ;=; 5tgb ;-; 6yhn bgt5 sw2");
  assert.equal(prompt("code/combined-1"), "-> cat [[b]] ((a)) fn() /");
});

test("each code sample has a known language and one syntax class per character", () => {
  for (const { title, lang, code, syntax } of site("codeSamples")) {
    assert.ok(site("codeLanguages")[lang], title);
    assert.equal(syntax.length, code.length, title);
  }
  assert.equal(site("areaById").get("code").units.find((unit) => unit.id === "programs").list.length, 6);
});

test("highlighting tells comments, strings, numbers, keywords and calls apart", () => {
  const code = 'if x: f("a#b", 12)  # if';
  const classes = site(`highlightCode(${JSON.stringify(code)}, "py")`);
  const classOf = (text, from = 0) => classes[code.indexOf(text, from)];
  assert.equal(classOf("if"), "keyword");
  assert.equal(classOf("x"), "");
  assert.equal(classOf("f("), "fn");
  assert.equal(classOf("#b"), "string");
  assert.equal(classOf("12"), "number");
  assert.equal(classOf("if", 5), "comment");
});

test("joined samples keep code and syntax in step, and indentation is not typed", () => {
  const { text, syntax } = site("joinCode(codeSamples.slice(0, 3))");
  assert.equal(syntax.length, text.length);
  const second = site("codeSamples[1]");
  const at = text.indexOf(second.code);
  assert.equal(text.slice(at - 2, at), "\n\n");
  assert.deepEqual([...syntax.slice(at, at + second.code.length)], [...second.syntax]);
  assert.deepEqual([...site(String.raw`indentPositions("a b\n  c d\n\n e")`)], [4, 5, 11]);
});

test("every book passage fits a length, so none is left out", () => {
  const { short, medium, long } = site(`(() => {
    const between = (from, to) => books.filter(({ words }) => words > from && words <= to).length;
    return { short: between(0, 100), medium: between(100, 200), long: between(200, 300) };
  })()`);
  assert.equal(short + medium + long, site("books").length);
  assert.ok(Math.min(short, medium, long) > 1);
});
