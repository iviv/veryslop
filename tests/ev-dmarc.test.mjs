import assert from "node:assert/strict";
import { test } from "node:test";
import { DmarcValidator, checkAll, crlf, dns, keyRecord, open, rsa, sign, useDns } from "./ev-mail.mjs";

const message = (from = "ann@example.com") => crlf(`Return-Path: <bounce@example.com>
Received: from out.example.com (out.example.com [192.0.2.1]) by mx.receiver.example with ESMTPS id 1; Tue, 10 Nov 2026 16:55:11 +0000
From: ${from}
To: bob@example.net
Subject: Hello

Hi
`);
const zone = {
  "TXT _dmarc.example.com": ["v=DMARC1; p=reject"], "TXT example.com": ["v=spf1 ip4:192.0.2.1 -all"],
  "TXT sel._domainkey.example.com": [keyRecord(rsa)], "TXT sel._domainkey.mail.example.com": [keyRecord(rsa)], "TXT sel._domainkey.other.example": [keyRecord(rsa)]
};

async function dmarc(text, changes = {}) {
  useDns({ ...zone, ...changes });
  return (await checkAll(text)).dmarc;
}

test("DKIM passes DMARC when its domain matches From's", async () => {
  const own = await dmarc(sign(message()));
  assert.deepEqual([own.result, own.passedBy, own.tags.p], ["pass", ["DKIM"], "reject"]);
  assert.equal((await dmarc(sign(message(), { d: "mail.example.com" }))).result, "pass");
  assert.equal((await dmarc(sign(message(), { d: "mail.example.com" }), { "TXT _dmarc.example.com": ["v=DMARC1; p=reject; adkim=s"] })).result, "unavailable");
  assert.equal((await dmarc(sign(message(), { d: "other.example" }).replace("bounce@example.com", "bounce@other.example"))).result, "fail");
});

test("SPF read from headers can't pass DMARC, but one confirmed by the SMTP session can", async () => {
  const { spfAlignment, result } = await dmarc(message());
  assert.deepEqual([spfAlignment, result], ["pass", "unavailable"]);
  const spf = { result: "pass", source: "smtp", domain: "example.com" };
  assert.deepEqual((await new DmarcValidator().verify(open(message()), spf, [])).passedBy, ["SPF"]);
});

test("a subdomain uses its organization's policy, found by walking up the names", async () => {
  const found = await dmarc(sign(message("ann@a.b.example.com"), { d: "a.b.example.com" }), { "TXT sel._domainkey.a.b.example.com": [keyRecord(rsa)] });
  assert.deepEqual([found.fetchedDomain, found.result], ["example.com", "pass"]);
  assert.deepEqual(found.operations.filter((entry) => entry.purpose === "policy").map((entry) => entry.name),
    ["_dmarc.a.b.example.com", "_dmarc.b.example.com", "_dmarc.example.com", "_dmarc.com"]);
});

test("names of more than eight labels skip to seven", async () => {
  const asked = useDns({});
  await new DmarcValidator().fetchDMARC("a.b.c.d.e.f.g.h.example.com");
  assert.deepEqual(asked.slice(0, 3), ["TXT _dmarc.a.b.c.d.e.f.g.h.example.com", "TXT _dmarc.d.e.f.g.h.example.com", "TXT _dmarc.e.f.g.h.example.com"]);
});

test("psd=y makes each name below it an organization of its own, and psd=n marks one", async () => {
  const validator = new DmarcValidator();
  useDns({ "TXT _dmarc.bank.example": ["v=DMARC1; p=reject; psd=y"] });
  assert.equal(await validator.checkAlignment("mail.one.bank.example", "one.bank.example"), true);
  assert.equal(await validator.checkAlignment("one.bank.example", "two.bank.example"), false);
  dns.clearCache();
  useDns({ "TXT _dmarc.unit.example.com": ["v=DMARC1; p=none; psd=n"], "TXT _dmarc.example.com": ["v=DMARC1; p=none"] });
  assert.equal(await validator.checkAlignment("mail.unit.example.com", "unit.example.com"), true);
  assert.equal(await validator.checkAlignment("example.com", "unit.example.com"), false);
});

test("a mistake in the record doesn't hide the policy", async () => {
  for (const record of ["v=DMARC1; p=reject;; rua=mailto:a@example.com", "v=DMARC1; p=reject; note; adkim=r", "v=DMARC1; p=reject; p=none"]) {
    assert.equal((await dmarc(sign(message()), { "TXT _dmarc.example.com": [record] })).tags.p, "reject", record);
  }
});

test("no record, several records and a record without a policy mean no DMARC", async () => {
  for (const records of [[], ["v=DMARC1; p=none", "v=DMARC1; p=reject"], ["v=spf1 -all"], ["v=DMARC1; p=maybe"]]) {
    assert.equal((await dmarc(sign(message()), { "TXT _dmarc.example.com": records })).result, "none", records.join());
  }
  // With somewhere to send reports, a broken policy counts as p=none.
  assert.equal((await dmarc(sign(message()), { "TXT _dmarc.example.com": ["v=DMARC1; p=maybe; rua=mailto:a@example.com"] })).result, "pass");
  assert.equal((await dmarc(sign(message()), { "TXT _dmarc.example.com": "SERVFAIL" })).result, "temperror");
});

test("a signature that couldn't be checked leaves DMARC open only if its domain could match", async () => {
  const unaligned = (text) => text.replace("bounce@example.com", "bounce@other.example");
  const lost = { "TXT sel._domainkey.other.example": "SERVFAIL", "TXT sel._domainkey.example.com": "SERVFAIL" };
  assert.equal((await dmarc(unaligned(sign(message(), { d: "other.example" })), lost)).result, "fail");
  assert.equal((await dmarc(unaligned(sign(message())), lost)).result, "temperror");
});

test("headers pasted without their body aren't reported as a changed body", async () => {
  const signed = sign(message());
  const { result, checks } = await dmarc(signed.slice(0, signed.indexOf("\r\n\r\n") + 2));
  assert.deepEqual([result, checks[0].auth.state], ["unavailable", "unavailable"]);
  assert.equal((await dmarc(signed.replace("\r\nHi\r\n", "\r\nHo\r\n"))).checks[0].auth.state, "body-changed");
});

test("a From header needs exactly one author domain", async () => {
  for (const from of ["ann@example.com, bob@example.org", "nobody", "ann@example.com\r\nFrom: eve@evil.example"]) {
    assert.equal((await dmarc(message(from))).result, "unavailable", from);
  }
  assert.equal((await dmarc(message("ann@example.com, bob@example.com"))).domain, "example.com");
});
