// Helpers for Email Inspector's tests: signs messages the way a mail server would, and answers its DNS questions
// from a table. Canonicalization is written out again here, so the tests don't check the page against itself.
import crypto from "node:crypto";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
export const dns = require("../ev/v2_dns.js");
export const parser = require("../ev/v2_email_parser.js");
export const { DkimParser, DkimValidator, ArcValidator } = require("../ev/v2_dkim_validator.js");
export const { SpfValidator } = require("../ev/v2_spf_validator.js");
export const { DmarcValidator } = require("../ev/v2_dmarc_validator.js");

// RSA keys take a moment to make, so all tests share these.
export const rsa = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
export const ed25519 = crypto.generateKeyPairSync("ed25519");

export function keyRecord({ publicKey }, tags = "") {
  const isRsa = publicKey.asymmetricKeyType === "rsa";
  const der = publicKey.export({ type: "spki", format: "der" });
  // An Ed25519 key is published bare: the last 32 bytes.
  return `v=DKIM1; k=${isRsa ? "rsa" : "ed25519"}; ${tags}p=${(isRsa ? der : der.subarray(-32)).toString("base64")}`;
}

// A stand-in for fetch that answers DNS-over-HTTPS questions. The zone maps "TXT example.com" to its records, an
// alias as "CNAME www.example.com" to one name, or a question to "SERVFAIL", "TRUNCATED" or "TIMEOUT".
export function answerDns(zone, asked = []) {
  const codes = { A: 1, CNAME: 5, PTR: 12, MX: 15, TXT: 16, AAAA: 28 };
  const table = new Map(Object.entries(zone).map(([question, answer]) => [question.toLowerCase(), answer]));
  return async (url) => {
    const question = new URL(url).searchParams;
    const type = question.get("type");
    let name = question.get("name").toLowerCase();
    asked.push(`${type} ${name}`);
    const answers = [];
    for (let alias; (alias = table.get(`cname ${name}`)); name = alias) answers.push({ name, type: 5, data: `${alias}.` });
    const found = table.get(`${type} ${name}`.toLowerCase());
    if (found === "TIMEOUT") throw new DOMException("The operation timed out", "TimeoutError");
    const reply = (body) => ({ ok: true, status: 200, json: async () => body });
    if (found === "SERVFAIL") return reply({ Status: 2 });
    if (found === "TRUNCATED") return reply({ Status: 0, TC: true, Answer: [] });
    // TXT data arrives quoted, in strings of at most 255 characters.
    const data = (record) => type === "TXT" ? record.match(/.{1,255}/gs).map((part) => `"${part.replace(/["\\]/g, "\\$&")}"`).join(" ") : record;
    for (const record of found || []) answers.push({ name, type: codes[type], data: data(record) });
    const exists = found || [...table.keys()].some((key) => key.endsWith(` ${name}`));
    return reply({ Status: exists ? 0 : 3, Answer: answers });
  };
}

export function useDns(zone) {
  const asked = [];
  dns.clearCache();
  globalThis.fetch = answerDns(zone, asked);
  return asked;
}

const relaxedHeader = (field) => {
  const [, name, value] = field.match(/^([^:]*):([\s\S]*)$/);
  return `${name.trim().toLowerCase()}:${value.replace(/\r\n/g, "").replace(/[ \t]+/g, " ").replace(/^ | $/g, "")}`;
};
const canonicalHeader = (field, method) => method === "relaxed" ? relaxedHeader(field) : field;
function canonicalBody(body, method) {
  if (method === "relaxed") body = body.split("\r\n").map((line) => line.replace(/[ \t]+/g, " ").replace(/ $/, "")).join("\r\n");
  body = body.replace(/(\r\n)+$/, "");
  return body || method === "simple" ? `${body}\r\n` : "";
}
const fieldsOf = (head) => head.split(/\r\n(?![ \t])/);
const nameOf = (field) => field.slice(0, field.indexOf(":")).trim().toLowerCase();

function signature(data, key) {
  const bytes = Buffer.from(data, "latin1");
  return key.asymmetricKeyType === "rsa" ? crypto.sign("sha256", bytes, key).toString("base64")
    : crypto.sign(null, crypto.createHash("sha256").update(bytes).digest(), key).toString("base64");
}
const algorithmOf = (key) => key.asymmetricKeyType === "rsa" ? "rsa-sha256" : "ed25519-sha256";
const fold = (text) => text.match(/.{1,64}/g).join("\r\n ");

// Adds a DKIM-Signature (or, with `field`, an ARC-Message-Signature) on top of a message, a string with one
// character per byte and CRLF line ends. `tags` is put in as written, before h=.
export function sign(message, { key = rsa.privateKey, d = "example.com", s = "sel", c = "relaxed/relaxed", h = "from:to:subject",
  l = null, tags = "", field = "DKIM-Signature", version = "v=1; " } = {}) {
  const split = message.indexOf("\r\n\r\n");
  const [headerMethod, bodyMethod = "simple"] = c.split("/");
  let body = Buffer.from(canonicalBody(message.slice(split + 4), bodyMethod), "latin1");
  if (l !== null) body = body.subarray(0, l);
  const bh = crypto.createHash("sha256").update(body).digest("base64");
  const own = `${field}: ${version}a=${algorithmOf(key)}; c=${c}; d=${d}; s=${s};\r\n\t${tags}${l !== null ? `l=${l}; ` : ""}h=${h};\r\n\tbh=${bh};\r\n\tb=`;
  const remaining = fieldsOf(message.slice(0, split));
  const signed = h.split(":").flatMap((name) => {
    const at = remaining.findLastIndex((header) => nameOf(header) === name.trim().toLowerCase());
    return at < 0 ? [] : remaining.splice(at, 1);
  });
  const data = [...signed, own].map((header) => canonicalHeader(header, headerMethod)).join("\r\n");
  return `${own}${fold(signature(data, key))}\r\n${message}`;
}

// Adds a whole ARC set. `sealTags` is put in the seal as written; a set with cv=fail seals only itself.
export function addArcSet(message, { i, cv = i === 1 ? "none" : "pass", key = rsa.privateKey, d = "forwarder.example", s = "arc", results = "mx.forwarder.example; spf=pass", sealTags = "" }) {
  const aar = `ARC-Authentication-Results: i=${i}; ${results}`;
  const withSignature = sign(message, { key, d, s, field: "ARC-Message-Signature", version: `i=${i}; ` });
  const ams = fieldsOf(withSignature.slice(0, withSignature.length - message.length - 2))[0];
  const earlier = fieldsOf(message.slice(0, message.indexOf("\r\n\r\n"))).filter((header) => /^arc-/i.test(header));
  const own = `ARC-Seal: i=${i}; a=${algorithmOf(key)}; d=${d}; s=${s}; ${sealTags}cv=${cv};\r\n\tb=`;
  const covered = [];
  for (let set = cv === "fail" ? i : 1; set < i; set++) {
    for (const name of ["arc-authentication-results", "arc-message-signature", "arc-seal"]) {
      covered.push(earlier.find((header) => nameOf(header) === name && new RegExp(`[:;]\\s*i=${set};`).test(header)));
    }
  }
  const data = [...covered, aar, ams, own].map(relaxedHeader).join("\r\n");
  return `${own}${fold(signature(data, key))}\r\n${ams}\r\n${aar}\r\n${message}`;
}

// Parses a message as the page does with a file: its bytes, then a DKIM entry for each signature.
export function open(message) {
  const mail = new parser.EmailParser().parseBytes(Buffer.from(message, "latin1"));
  const header = Object.keys(mail.headers).find((name) => name.toLowerCase() === "dkim-signature");
  mail.dkim = [mail.headers[header] ?? []].flat().map((value, index) => new DkimParser().parse(value, index));
  return mail;
}

export async function checkDkim(mail) {
  return Promise.all(mail.dkim.map(async (dkim) => ({ dkim, result: await new DkimValidator().verify(mail, dkim) })));
}

export async function checkAll(message) {
  const mail = open(message);
  const dkim = await checkDkim(mail);
  const spf = await new SpfValidator().verify(mail);
  return { mail, dkim, spf, dmarc: await new DmarcValidator().verify(mail, spf, dkim), arc: await new ArcValidator().verify(mail) };
}

export const crlf = (text) => text.replace(/\r?\n/g, "\r\n");
