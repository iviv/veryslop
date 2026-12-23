// Block world (themes/daniel*.js): the secret words, and the pools of scenes, sprites and lines behind them.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fakePage, loadScripts, root, trainerScripts } from "./load-scripts.mjs";

const read = (file) => readFileSync(path.join(root, file), "utf8");
const themeScripts = [...read("index.html").matchAll(/<script src="(themes\/(?:daniel[^"?]*|clock)\.js)/g)]
  .map((match) => match[1]).filter((file) => file !== "themes/daniel-scene.js");

// A fake page whose elements also remember their parts well enough for the scenes to be put together.
function blockWorld() {
  const drawn = [...read("themes/daniel-scene.js").matchAll(/<g id="p-([^"]+)"/g)].map((match) => match[1]);
  const page = fakePage();
  const plain = page.document.createElement;
  const node = () => ({
    ...plain(), dataset: {}, children: [], attributes: {}, style: { setProperty() {} },
    setAttribute(name, value) { this.attributes[name] = value; },
    append(...nodes) { this.children.push(...nodes); },
    prepend(...nodes) { this.children.unshift(...nodes); },
    replaceChildren(...nodes) { this.children = nodes; },
    insertAdjacentHTML(where, html) { for (const [, id] of html.matchAll(/<g id="p-([^"]+)"/g)) drawn.push(id); },
    querySelector: () => node(), querySelectorAll: () => [], getAnimations: () => []
  });
  Object.assign(page.document, {
    createElement: node, createElementNS: node, getElementById: node, querySelector: node, documentElement: node(),
    getElementsByClassName: () => [], addEventListener() {}
  });
  const site = loadScripts([...trainerScripts("js/typing.js"), ...themeScripts], {
    ...page, innerWidth: 1440, innerHeight: 900, devicePixelRatio: 1, setTimeout() {}, clearTimeout() {}, requestAnimationFrame: () => 1,
    MutationObserver: class { observe() {} }, Image: class { decode() { return Promise.resolve(); } }, window: {}
  });
  return { site, drawn };
}

const { site, drawn } = blockWorld();
site(`
  settings.festive = "pixel";
  var restarts = 0, played = [];
  startRound = () => { restarts++; round.position = round.mistakes = 0; };
  setTimeout = (callback) => callback();
  pixelSurprise = (scene, banner) => played.push([scene, banner]);
  var typeInto = (text, letters) => {
    round = { characters: text, position: 0, mistakes: 0, endedAt: null, pending: [] };
    resultBanner.hidden = true;
    restarts = 0;
    played = [];
    let stopped = 0;
    for (const key of letters) {
      noteFunWord({ key, target: { closest: () => null }, preventDefault() { stopped++; } });
      if (round.characters[round.position] === key) round.position++;
      else round.mistakes++;
    }
    return { played, restarts, stopped };
  };
`);
const type = (text, letters) => JSON.parse(site(`JSON.stringify(typeInto(${JSON.stringify(text)}, ${JSON.stringify(letters)}))`));

test("typing any secret word plays one of its scenes and starts the exercise over", () => {
  const words = site("Object.entries(funWords)").filter(([, action]) => typeof action !== "function");
  assert.ok(words.length > 40);
  for (const [word, [scenes, banner]] of words) {
    const { played, restarts } = type("jkl jkl jkl jkl jkl", word);
    const [scene, shown] = played.at(-1) ?? [];
    assert.ok(scenes.includes(scene), `${word} played ${scene}`);
    assert.equal(shown, banner);
    assert.ok(restarts > 0, word);
  }
});

test("SLINGSHOT leaves no typos behind, though SLING already plays halfway through it", () => {
  assert.equal(type("jkl jkl jkl", "slingshot").restarts, 2);
});

test("a secret word the exercise asked for is just typing", () => {
  assert.deepEqual(type("the cow jumped", "the cow"), { played: [], restarts: 0, stopped: 0 });
  assert.equal(type("the cat jumped", "the cow").played.length, 1);
});

test("with the course map or the history open, a secret word leaves the exercise behind it alone", () => {
  for (const cover of ["libraryOpen", "historyOpen"]) {
    site(`${cover} = true`);
    site('round = { position: 3, mistakes: 1, endedAt: null }, restarts = 0');
    assert.equal(site("restartAfterSecret()"), false);
    assert.equal(site("restarts"), 0);
    site(`${cover} = false`);
    assert.equal(site("restartAfterSecret()"), true);
  }
});

test("every scene that can come up exists, can be put together, and uses sprites that were drawn", () => {
  const scenes = site("Object.keys(surpriseScenes)");
  const listed = site("[...everydayScenes, ...rareScenes, ...Object.keys(rareCheers), ...Object.values(funWords).flatMap((action) => action[0] ?? [])]");
  for (const name of listed) assert.ok(scenes.includes(name), name);
  for (const name of scenes) assert.ok(listed.includes(name), `nothing plays ${name}`);
  const used = (node) => [node.attributes?.href, ...(node.children ?? []).flatMap(used)].filter((href) => href?.startsWith("#p-"));
  const everyone = Object.keys(site("fingerCast")).map((who) => [who, site(`fingerCast.${who}()`)]);
  // A few rounds, because the scenes have extras that only show up now and then.
  for (let round = 0; round < 10; round++) everyone.push(...scenes.map((name) => [name, { children: [...site(`surpriseScenes.${name}()`)] }]));
  for (const [name, node] of everyone) for (const href of used(node)) assert.ok(drawn.includes(href.slice(3)), `${name} uses ${href}`);
});

test("everyone with a line can be drawn, and lines are never empty or listed twice", () => {
  const cast = site("Object.keys(fingerCast)");
  const lines = [
    ...site("typoVisitors").map(([who, line, reply]) => [who, line, reply]), ...site("finishCheers").map(([who, line, reply]) => [who, line, reply]),
    ...site("fingerWarnings").map(({ who, line }) => [who, line])
  ];
  for (const [who, line, reply] of lines) {
    assert.ok(cast.includes(who), who);
    assert.ok(typeof line === "string" && line.length > 1, `${who}: ${line}`);
    if (reply) assert.ok(cast.includes(reply[0]) && reply[1].length > 1, `${who}: ${line}`);
  }
  const said = lines.map(([who, line]) => `${who}: ${line}`);
  assert.deepEqual(said.filter((line, index) => said.indexOf(line) !== index), []);
});
