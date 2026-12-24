import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import path from "node:path";
import { SpfValidator, open, useDns } from "./ev-mail.mjs";
import { loadScripts, root } from "./load-scripts.mjs";

// The presentation script, for the parts of it that turn a message into words. It sets up the page while it loads,
// so it gets a stand-in for one: whatever is asked of `anything`, the answer is `anything` again.
const anything = new Proxy(function () {}, {
  get: (_, name) => (name === Symbol.iterator ? function* () {} : name === Symbol.toPrimitive ? () => "" : anything),
  set: () => true, apply: () => anything, construct: () => anything
});
const html = readFileSync(path.join(root, "ev/index.html"), "utf8");
const files = [...html.matchAll(/<script src="([^"?]+)/g)].map((match) => `ev/${match[1]}`);
const site = loadScripts(files.slice(0, files.indexOf("ev/v2_render.js") + 1), {
  document: anything, window: anything, navigator: anything, localStorage: { getItem: () => null }, IntersectionObserver: anything, MutationObserver: anything,
  ResizeObserver: anything, matchMedia: anything, addEventListener: anything, setTimeout, clearTimeout,
  URL, URLSearchParams, TextDecoder, TextEncoder, crypto: globalThis.crypto, atob, btoa
});

const text = (markup) => markup.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

async function walkthrough(record, zone = {}) {
  useDns({ "TXT example.com": [record], ...zone });
  const checked = await new SpfValidator().verify(open("From: a@example.com\r\n\r\n"), { ip: "192.0.2.1", mailFrom: "a@example.com", helo: "mail.example.com" });
  return { trace: checked.trace, words: text(site("explainPolicy")(checked.trace, checked)) };
}

test("words from a message that are also names of built-in object members are shown as they are", () => {
  for (const word of ["constructor", "toString", "__proto__"]) {
    assert.equal(typeof site("verdictLabel")(word), "string", word);
    assert.doesNotMatch(site("verdictLabel")(word), /native code|\[object/);
  }
});

test("a link's host is judged quickly, however long or repetitive", () => {
  const [isFreeHosting, withoutEndPunctuation, linkGroups] = ["isFreeHosting", "withoutEndPunctuation", "linkGroups"].map(site);
  for (const host of ["bucket.s3.amazonaws.com", "s3.eu-west-1.amazonaws.com", "s3-eu-west-1.amazonaws.com", "b.s3-website-us-east-1.amazonaws.com", "x.web.app"]) {
    assert.equal(isFreeHosting(host), true, host);
  }
  for (const host of ["ec2-1-2-3-4.compute.amazonaws.com", "news3.amazonaws.com", "s3.amazonaws.com.example.org"]) assert.equal(isFreeHosting(host), false, host);
  assert.equal(withoutEndPunctuation("https://example.com/a?b=1.!?"), "https://example.com/a?b=1");
  assert.equal(withoutEndPunctuation("..."), "");

  const started = performance.now();
  isFreeHosting("s3" + "-a".repeat(60) + ".example.org");
  isFreeHosting("s3." + "a.".repeat(60) + "example.org");
  withoutEndPunctuation("https://example.com/" + ".".repeat(200_000) + "a");
  linkGroups([{ href: "https://" + "a.".repeat(60_000) + "com/", text: "" }], "example.com");
  assert.ok(performance.now() - started < 2000);
});

test("only an https address counts as a brand logo", () => {
  const httpsUrl = site("httpsUrl");
  assert.equal(httpsUrl("https://example.com/logo.svg"), "https://example.com/logo.svg");
  for (const value of ["https://%", "javascript:alert(1)", "data:image/svg+xml,x", "http://example.com/logo.svg", "", undefined]) assert.equal(httpsUrl(value), null, String(value));
});

test("one address is recognized in each of its spellings", () => {
  const [sameIp, ipScope] = ["sameIp", "ipScope"].map(site);
  for (const [a, b] of [["192.0.2.1", "::ffff:192.0.2.1"], ["::ffff:c000:201", "192.0.2.1"], ["2001:db8::7", "2001:DB8:0:0::0007"]]) assert.equal(sameIp(a, b), true, `${a} ${b}`);
  for (const [a, b] of [["192.0.2.1", "192.0.2.2"], ["2002:c000:201::1", "192.0.2.1"], [null, null], ["", ""], ["x", "x"]]) assert.equal(sameIp(a, b), false, `${a} ${b}`);
  assert.deepEqual(["::ffff:10.0.0.7", "::ffff:192.0.2.1", "::1", "fe80::1", null].map((ip) => ipScope(ip)), ["private", "public", "loopback", "private", null]);
});

test("an SPF record with a mistake is explained as a mistake", async () => {
  const { trace, words } = await walkthrough("v=spf1 ip4:203.0.113.0/24 a:%x.example include -all");
  assert.equal(trace.result, "PermError");
  assert.match(words, /has a mistake \(.+\), so none of its rules were checked/);
  assert.match(words, /the mistake makes the whole record invalid/);
  assert.doesNotMatch(words, /already decided|isn't in that range|has none/);
  assert.equal(site("spfTermLabel")({ type: "include", target: null }), "include");
});

test("a redirect decides the result, whatever that is and however it is written", async () => {
  for (const name of ["redirect", "REDIRECT"]) {
    const { trace, words } = await walkthrough(`v=spf1 ip4:203.0.113.0/24 ${name}=other.example`, { "TXT other.example": ["v=spf1 -all"] });
    assert.equal(trace.result, "Fail");
    assert.match(words, /Used/, name);
    assert.doesNotMatch(words, /Not checked/, name);
  }
});
