import assert from "node:assert/strict";
import { test } from "node:test";
import { SpfValidator, crlf, dns, open, useDns } from "./ev-mail.mjs";

// RFC 7208 appendix A.
const appendix = {
  "A example.com": ["192.0.2.10", "192.0.2.11"], "A amy.example.com": ["192.0.2.65"], "A bob.example.com": ["192.0.2.66"],
  "A mail-a.example.com": ["192.0.2.129"], "A mail-b.example.com": ["192.0.2.130"], "A mail-c.example.org": ["192.0.2.140"],
  "MX example.com": ["10 mail-a.example.com.", "20 mail-b.example.com."], "MX example.org": ["10 mail-c.example.org."],
  "PTR 10.2.0.192.in-addr.arpa": ["example.com."], "PTR 65.2.0.192.in-addr.arpa": ["amy.example.com."],
  "PTR 140.2.0.192.in-addr.arpa": ["mail-c.example.org."], "PTR 4.0.0.10.in-addr.arpa": ["bob.example.com."]
};

async function check(record, ip, { zone = appendix, sender = "strong-bad@example.com" } = {}) {
  const domain = sender.split("@")[1];
  const asked = useDns({ ...zone, ...(record && { [`TXT ${domain}`]: [].concat(record) }) });
  const smtp = { ip, mailFrom: sender, helo: "mail.example.com" };
  const { trace, lookups, voidLookups } = await new SpfValidator().verify(open("From: a@example.com\r\n\r\n"), smtp);
  return { result: trace.result, reason: trace.reason, lookups, voidLookups, asked };
}
const result = async (...args) => (await check(...args)).result;

test("RFC 7208 appendix A.1's policies match the hosts it lists", async () => {
  const expected = [
    ["v=spf1 +all", "10.1.1.1", "Pass"],
    ["v=spf1 a -all", "192.0.2.10", "Pass"], ["v=spf1 a -all", "192.0.2.65", "Fail"],
    ["v=spf1 a:example.org -all", "192.0.2.140", "Fail"],
    ["v=spf1 mx -all", "192.0.2.130", "Pass"], ["v=spf1 mx -all", "192.0.2.10", "Fail"],
    ["v=spf1 mx:example.org -all", "192.0.2.140", "Pass"], ["v=spf1 mx mx:example.org -all", "192.0.2.129", "Pass"],
    ["v=spf1 mx/30 mx:example.org/30 -all", "192.0.2.131", "Pass"], ["v=spf1 mx/30 mx:example.org/30 -all", "192.0.2.143", "Pass"],
    ["v=spf1 mx/30 mx:example.org/30 -all", "192.0.2.132", "Fail"],
    ["v=spf1 ptr -all", "192.0.2.65", "Pass"], ["v=spf1 ptr -all", "192.0.2.140", "Fail"], ["v=spf1 ptr -all", "10.0.0.4", "Fail"],
    ["v=spf1 ip4:192.0.2.128/28 -all", "192.0.2.65", "Fail"], ["v=spf1 ip4:192.0.2.128/28 -all", "192.0.2.129", "Pass"]
  ];
  for (const [record, ip, verdict] of expected) assert.equal(await result(record, ip), verdict, `${record} for ${ip}`);
});

test("qualifiers, a missing policy and an empty one", async () => {
  assert.equal(await result("v=spf1 ~all", "10.1.1.1"), "SoftFail");
  assert.equal(await result("v=spf1 ?all", "10.1.1.1"), "Neutral");
  assert.equal(await result("v=spf1", "10.1.1.1"), "Neutral");
  assert.equal(await result(null, "10.1.1.1"), "None");
  assert.equal(await result(["v=spf1 -all", "v=spf1 +all"], "10.1.1.1"), "PermError");
  assert.equal(await result(["v=spf10 -all", "other text"], "10.1.1.1"), "None");
});

test("include and redirect pass on the other policy's result as RFC 7208 says", async () => {
  const zone = { ...appendix, "TXT yes.example": ["v=spf1 ip4:192.0.2.0/24 -all"], "TXT soft.example": ["v=spf1 ~all"], "TXT slow.example": "SERVFAIL" };
  assert.equal(await result("v=spf1 include:yes.example -all", "192.0.2.1", { zone }), "Pass");
  assert.equal(await result("v=spf1 include:yes.example ?all", "10.1.1.1", { zone }), "Neutral");
  assert.equal(await result("v=spf1 include:none.example -all", "10.1.1.1", { zone }), "PermError");
  assert.equal(await result("v=spf1 include:slow.example -all", "10.1.1.1", { zone }), "TempError");
  assert.equal(await result("v=spf1 redirect=soft.example", "10.1.1.1", { zone }), "SoftFail");
  assert.equal(await result("v=spf1 redirect=soft.example -all", "10.1.1.1", { zone }), "Fail");
  assert.equal(await result("v=spf1 redirect=none.example", "10.1.1.1", { zone }), "PermError");
});

test("more than ten rules that need DNS are a PermError, and so is a policy that includes itself", async () => {
  const zone = { "A here.example": ["10.9.9.9"] };
  assert.deepEqual(await check(`v=spf1${" a:here.example".repeat(10)} -all`, "10.1.1.1", { zone }).then(({ result, lookups }) => [result, lookups]), ["Fail", 10]);
  assert.equal(await result(`v=spf1${" a:here.example".repeat(11)} -all`, "10.1.1.1", { zone }), "PermError");
  assert.equal(await result("v=spf1 include:example.com -all", "10.1.1.1"), "PermError");
});

test("the third rule with an empty DNS answer is a PermError", async () => {
  assert.equal(await result("v=spf1 a:x1.example a:x2.example -all", "10.1.1.1"), "Fail");
  assert.equal(await result("v=spf1 a:x1.example a:x2.example a:x3.example -all", "10.1.1.1"), "PermError");
});

test("an mx rule whose hosts have no IPv6 address is one empty answer, however many hosts", async () => {
  const zone = { "MX example.com": ["1 a.mx.example.", "2 b.mx.example.", "3 c.mx.example."],
    "A a.mx.example": ["192.0.2.1"], "A b.mx.example": ["192.0.2.2"], "A c.mx.example": ["192.0.2.3"] };
  const { result, voidLookups } = await check("v=spf1 mx ip6:2001:db8::/32 -all", "2001:db8::1", { zone });
  assert.deepEqual([result, voidLookups], ["Pass", 1]);
});

test("a failed reverse DNS lookup means ptr doesn't match, not that SPF fails to answer", async () => {
  const zone = { "PTR 1.1.1.10.in-addr.arpa": "SERVFAIL" };
  assert.equal(await result("v=spf1 ptr ip4:10.1.1.0/24 -all", "10.1.1.1", { zone }), "Pass");
  assert.equal(await result("v=spf1 a:slow.example -all", "10.1.1.1", { zone: { "A slow.example": "SERVFAIL" } }), "TempError");
});

test("prefix lengths apply to the sender's own address family", async () => {
  const zone = { "A dual.example": ["192.0.2.1"], "AAAA dual.example": ["2001:db8::1"] };
  assert.equal(await result("v=spf1 a:dual.example/24//64 -all", "192.0.2.200", { zone }), "Pass");
  assert.equal(await result("v=spf1 a:dual.example/24//64 -all", "2001:db8::ffff", { zone }), "Pass");
  assert.equal(await result("v=spf1 a:dual.example/24//64 -all", "2001:db8:0:1::1", { zone }), "Fail");
  assert.equal(await result("v=spf1 a:dual.example//64 -all", "192.0.2.200", { zone }), "Fail");
  assert.equal(await result("v=spf1 ip6:2001:db8::192.0.2.1 -all", "2001:db8::c000:201", { zone }), "Pass");
});

test("an IPv4 sender recorded in IPv6 form is checked as IPv4", async () => {
  assert.equal(await result("v=spf1 ip4:192.0.2.1 -all", "::ffff:192.0.2.1"), "Pass");
  assert.equal(await result("v=spf1 a -all", "::ffff:c000:20a"), "Pass");
});

test("a syntax error anywhere is a PermError, even behind a rule that matches", async () => {
  for (const bad of ["ip4:192.0.2.300", "ip4:192.0.2.1/33", "a:", "all:x", "exists:%{x}.example.com", "exists:%{d0}", "exists:%(d)", "redirect=", "redirect=a.example redirect=b.example", "nonsense"]) {
    assert.equal(await result(`v=spf1 +ip4:192.0.2.1 ${bad} -all`, "192.0.2.1"), "PermError", bad);
  }
  assert.equal(await result("v=spf1 later= other=x -all", "192.0.2.1"), "Fail");
});

test("macros expand as in RFC 7208 section 7.4", async () => {
  const expand = async (spec, ip = "192.0.2.3", sender = "strong-bad@email.example.com") =>
    (await check(`v=spf1 exists:${spec} -all`, ip, { zone: {}, sender })).asked.at(-1).replace(/^A /, "");
  const expected = {
    "%{d4}.x.y": "email.example.com.x.y", "%{o}": "email.example.com", "%{d2}": "example.com", "%{d1}.x": "com.x", "%{dr}": "com.example.email",
    "%{d2r}": "example.email", "%{l}.x": "strong-bad.x", "%{l-}.x": "strong.bad.x", "%{lr}.x": "strong-bad.x", "%{lr-}.x": "bad.strong.x", "%{l1r-}.x": "strong.x",
    "%{ir}.%{v}._spf.%{d2}": "3.2.0.192.in-addr._spf.example.com", "%{lr-}.lp._spf.%{d2}": "bad.strong.lp._spf.example.com",
    "%{lr-}.lp.%{ir}.%{v}._spf.%{d2}": "bad.strong.lp.3.2.0.192.in-addr._spf.example.com", "%{h}": "mail.example.com", "%{p}.x": "unknown.x"
  };
  for (const [spec, name] of Object.entries(expected)) assert.equal(await expand(spec), name, spec);
  assert.equal(await expand("%{ir}.%{v}._spf.%{d2}", "2001:db8::cb01"),
    "1.0.b.c.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.8.b.d.0.1.0.0.2.ip6._spf.example.com");
});

test("a macro can put any character of the sender's address in the name", async () => {
  const zone = { "A bounce+7=bob.example._spf.example.com": ["127.0.0.2"], "A bounce%2b7%3dbob.example._spf.example.com": ["127.0.0.2"] };
  const sender = "bounce+7=bob.example@example.com";
  assert.equal(await result("v=spf1 exists:%{l}._spf.%{d} -all", "10.1.1.1", { zone, sender }), "Pass");
  assert.equal(await result("v=spf1 exists:%{L}._spf.%{d} -all", "10.1.1.1", { zone, sender }), "Pass");
});

test("a name too long for DNS loses labels from the left", async () => {
  const labels = `${"a".repeat(60)}.`.repeat(3);
  const { asked } = await check(`v=spf1 exists:one.${labels}%{l}.example.com -all`, "10.1.1.1", { zone: {}, sender: `${"b".repeat(55)}@example.com` });
  assert.equal(asked.at(-1), `A ${labels}${"b".repeat(55)}.example.com`);
});

const headers = (...lines) => open(crlf(`${lines.join("\n")}\nFrom: ann@example.com\n\nHi\n`));
async function session(...lines) {
  useDns({ "TXT example.com": ["v=spf1 ip4:192.0.2.1 -all"] });
  const { domain, senderIp, ipSource, result, headerResult, reportedBy, ignoredReports } = await new SpfValidator().verify(headers(...lines));
  return { domain, senderIp, ipSource, result, headerResult, reportedBy, ignoredReports };
}
const hop = "Received: from out.example.com (out.example.com [192.0.2.1]) by mx.receiver.example with ESMTPS id 1; Tue, 10 Nov 2026 16:55:11 +0000";

test("the SMTP session is read from what the receiving server recorded", async () => {
  const known = { domain: "example.com", senderIp: "192.0.2.1", result: "pass", headerResult: "pass", reportedBy: "mx.receiver.example", ignoredReports: 0 };
  assert.deepEqual(await session("Return-Path: <ann@example.com>", hop,
    "Authentication-Results: mx.receiver.example; spf=pass (sender IP is 192.0.2.1) smtp.mailfrom=ann@example.com; dkim=none (a; b)"), { ...known, ipSource: "Authentication-Results" });
  assert.deepEqual(await session("Return-Path: <ann@example.com>",
    'Received-SPF: Pass (mx.receiver.example: domain of ann@example.com designates 192.0.2.1 as permitted sender) receiver=mx.receiver.example; client-ip=192.0.2.1; envelope-from="ann@example.com"; helo=out.example.com;', hop),
  { ...known, ipSource: "Received-SPF" });
  // A record below another organization's hop came with the message.
  assert.deepEqual(await session("Return-Path: <ann@example.com>", hop, "Received: from a by relay.other.example; x",
    "Authentication-Results: mx.receiver.example; spf=pass smtp.mailfrom=ann@example.com"), { ...known, ipSource: "Received", headerResult: null, reportedBy: null, ignoredReports: 1 });
});

test("the sending IP is the one the receiver saw, not one the sender names in its greeting", async () => {
  const from = async (clause) => (await session("Return-Path: <ann@example.com>", `Received: from ${clause} by mx.receiver.example with ESMTP id 1; x`)).senderIp;
  assert.equal(await from("[10.0.0.5] (unknown [192.0.2.1])"), "192.0.2.1");
  assert.equal(await from("127.0.0.1 (EHLO out.example.com) (192.0.2.1)"), "192.0.2.1");
  assert.equal(await from("[192.0.2.1] (port=53120 helo=[10.0.0.5])"), "192.0.2.1");
  assert.equal(await from("out.example.com ([IPv6:2001:db8::1])"), "2001:db8::1");
});

test("an empty envelope sender is checked by the HELO name", async () => {
  useDns({ "TXT out.example.com": ["v=spf1 ip4:192.0.2.1 -all"] });
  const spf = await new SpfValidator().verify(headers("Return-Path: <>", hop));
  assert.deepEqual([spf.domain, spf.mailboxSource, spf.result], ["out.example.com", "HELO", "pass"]);
});

test("commands offered for copying quote names a hostile policy could choose", () => {
  const { digCommand } = dns;
  assert.equal(digCommand("TXT", "_spf.example.com"), "dig TXT _spf.example.com");
  assert.equal(digCommand("TXT", "$(id).example.com", true), "dig +short TXT -q '$(id).example.com'");
  assert.equal(digCommand("A", "a';id;'.example.com"), "dig A -q 'a'\\'';id;'\\''.example.com'");
});
