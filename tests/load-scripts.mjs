// Runs the site's classic scripts in a fresh global scope, the way a page would, so tests can reach what they
// define. The scripts share one scope and have no exports, so tests read names from it with `site("name")`.
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";

export const root = path.join(import.meta.dirname, "..");

// `files` are paths from the root of the repo, in loading order; `globals` stands in for whatever browser
// features they need. Returns a function that evaluates a name or an expression in the scripts' scope.
export function loadScripts(files, globals = {}) {
  const context = vm.createContext({ console, performance, ...globals });
  for (const file of files) vm.runInContext(readFileSync(path.join(root, file), "utf8"), context, { filename: file });
  return (expression) => vm.runInContext(expression, context);
}

// The typing trainer's own scripts in index.html's order, up to and including `last`.
export function trainerScripts(last) {
  const page = readFileSync(path.join(root, "index.html"), "utf8");
  const files = [...page.matchAll(/<script src="((?:data|js)\/[^"?]+)/g)].map((match) => match[1]);
  const end = files.indexOf(last);
  if (end === -1) throw new Error(`index.html doesn't load ${last}`);
  return files.slice(0, end + 1);
}

// Just enough of a page for scripts that look up or build elements while they load. Nothing is laid out, and
// every lookup by id finds an empty element.
export function fakePage(saved = {}) {
  const node = () => ({
    dataset: {}, style: {}, children: [], className: "", textContent: "",
    classList: { add() {}, remove() {}, toggle() {} },
    setAttribute() {}, addEventListener() {},
    append(...nodes) { this.children.push(...nodes); }
  });
  const storage = new Map(Object.entries(saved));
  return {
    ResizeObserver: class { observe() {} },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    document: {
      createElement: node, createElementNS: node, getElementById: node, querySelector: node, querySelectorAll: () => []
    },
    localStorage: { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) }
  };
}
