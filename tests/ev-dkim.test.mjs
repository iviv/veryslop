import assert from "node:assert/strict";
import crypto from "node:crypto";
import { test } from "node:test";
import { DkimParser, DkimValidator, addArcSet, ArcValidator, checkDkim, crlf, ed25519, keyRecord, open, rsa, sign, useDns } from "./ev-mail.mjs";

const message = crlf(`Received: from a.example by b.example; Tue, 10 Nov 2026 16:55:11 +0000
From: Ann <ann@example.com>
To: bob@example.net
Subject:  Hello \t there
 folded

First  line \t
second line\t

`);
const zone = {
  "TXT sel._domainkey.example.com": [keyRecord(rsa)], "TXT ed._domainkey.example.com": [keyRecord(ed25519)],
  "TXT arc._domainkey.forwarder.example": [keyRecord(rsa)]
};

async function verdict(text, records = zone) {
  useDns(records);
  return (await checkDkim(open(text)))[0].result;
}

test("RFC 8463's example verifies with both its Ed25519 and its RSA signature", async () => {
  const example = crlf(`DKIM-Signature: v=1; a=ed25519-sha256; c=relaxed/relaxed;
 d=football.example.com; i=@football.example.com;
 q=dns/txt; s=brisbane; t=1528637909; h=from : to :
 subject : date : message-id : from : subject : date;
 bh=2jUSOH9NhtVGCQWNr9BrIAPreKQjO6Sn7XIkfJVOzv8=;
 b=/gCrinpcQOoIfuHNQIbq4pgh9kyIK3AQUdt9OdqQehSwhEIug4D11Bus
 Fa3bT3FY5OsU7ZbnKELq+eXdp1Q1Dw==
DKIM-Signature: v=1; a=rsa-sha256; c=relaxed/relaxed;
 d=football.example.com; i=@football.example.com;
 q=dns/txt; s=test; t=1528637909; h=from : to : subject :
 date : message-id : from : subject : date;
 bh=2jUSOH9NhtVGCQWNr9BrIAPreKQjO6Sn7XIkfJVOzv8=;
 b=F45dVWDfMbQDGHJFlXUNB2HKfbCeLRyhDXgFpEL8GwpsRe0IeIixNTe3
 DhCVlUrSjV4BwcVcOF6+FF3Zo9Rpo1tFOeS9mPYQTnGdaSGsgeefOsk2Jz
 dA+L10TeYt9BgDfQNZtKdN1WO//KgIqXP7OdEFE4LjFYNcUxZQ4FADY+8=
From: Joe SixPack <joe@football.example.com>
To: Suzie Q <suzie@shopping.example.net>
Subject: Is dinner ready?
Date: Fri, 11 Jul 2003 21:00:37 -0700 (PDT)
Message-ID: <20030712040037.46341.5F8J@football.example.com>

Hi.

We lost the game.  Are you hungry yet?

Joe.
`);
  useDns({
    "TXT brisbane._domainkey.football.example.com": ["v=DKIM1; k=ed25519; p=11qYAYKxCrfVS/7TyWQHOg7hcvPapiMlrwIaaPcHURo="],
    "TXT test._domainkey.football.example.com": ["v=DKIM1; k=rsa; p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDkHlOQoBTzWRiGs5V6NpP3idY6Wk08a5qhdR6wy5bdOKb2jLQiY/J16JYi0Qvx/byYzCNb3W91y3FutACDfzwQ/BC/e/8uBsCR+yz1Lxj+PL6lHvqMKrM3rG4hstT5QjvHO9PzoxZyVYLzBfO2EeC3Ip3G+2kryOTIKT+l/K4w3QIDAQAB"]
  });
  assert.deepEqual((await checkDkim(open(example))).map(({ result }) => [result.valid, result.key.type]), [[true, "ed25519"], [true, "rsa"]]);
});

test("canonicalization follows RFC 6376 section 3.4.5", () => {
  const validator = new DkimValidator();
  const body = " C \r\nD \t E\r\n\r\n\r\n";
  assert.equal(validator.canonicalizeHeader("A: X", "relaxed") + validator.canonicalizeHeader("B : Y\t\r\n\tZ  ", "relaxed"), "a:X\r\nb:Y Z\r\n");
  assert.equal(validator.canonicalizeHeader("B : Y\t\r\n\tZ  ", "simple"), "B : Y\t\r\n\tZ  \r\n");
  assert.equal(validator.canonicalizeBody(body, "relaxed"), " C\r\nD E\r\n");
  assert.equal(validator.canonicalizeBody(body, "simple"), " C \r\nD \t E\r\n");
  assert.equal(validator.canonicalizeBody("", "relaxed"), "");
  assert.equal(validator.canonicalizeBody("", "simple"), "\r\n");
});

test("every algorithm and canonicalization verifies, with CRLF or LF line ends", async () => {
  for (const c of ["simple", "relaxed", "simple/relaxed", "relaxed/simple", "relaxed/relaxed"]) {
    for (const [s, { privateKey }] of [["sel", rsa], ["ed", ed25519]]) {
      const signed = sign(message, { c, s, key: privateKey });
      assert.equal((await verdict(signed)).valid, true, `${s} ${c}`);
      assert.equal((await verdict(signed.replace(/\r\n/g, "\n"))).valid, true, `${s} ${c} with LF`);
    }
  }
});

test("a changed header, body or key is told apart", async () => {
  const signed = sign(message);
  const header = await verdict(signed.replace("Hello", "Hullo"));
  assert.deepEqual([header.valid, header.bodyHash.valid], [false, true]);
  const body = await verdict(signed.replace("second", "Second"));
  assert.deepEqual([body.valid, body.error, body.headersVerified], [false, "Body hash mismatch", true]);
  const otherKey = await verdict(signed, { "TXT sel._domainkey.example.com": [keyRecord(crypto.generateKeyPairSync("rsa", { modulusLength: 2048 }))] });
  assert.equal(otherKey.valid, false);
  // Relaxed ignores white space; simple doesn't.
  const respaced = (c) => sign(message, { c }).replace("First  line", "First line");
  assert.equal((await verdict(respaced("relaxed/relaxed"))).valid, true);
  assert.equal((await verdict(respaced("relaxed/simple"))).valid, false);
});

test("bytes that aren't UTF-8 are signed as they are", async () => {
  const latin1 = message.replace("Hello", "Caf\xe9").replace("second", "\xe9t\xe9\xa0");
  assert.equal((await verdict(sign(latin1))).valid, true);
});

test("repeated headers are signed from the bottom up, and a name with no header left counts as absent", async () => {
  const twice = message.replace("Subject:", "Subject: upper\r\nSubject:");
  assert.equal((await verdict(sign(twice, { h: "from:subject" }).replace("upper", "changed"))).valid, true);
  assert.equal((await verdict(sign(twice, { h: "from:subject:subject" }).replace("upper", "changed"))).valid, false);
  const guarded = sign(message, { h: "from:from:subject:reply-to" });
  assert.equal((await verdict(guarded)).valid, true);
  assert.equal((await verdict(guarded.replace("To: bob", "Reply-To: eve@evil.example\r\nTo: bob"))).valid, false);
});

test("l= covers only the start of the body", async () => {
  const signed = sign(message, { l: 13, c: "relaxed/simple" });
  const longer = await verdict(`${signed}added later\r\n`);
  assert.deepEqual([longer.valid, longer.bodyHash.signedBytes], [true, 13]);
  assert.equal((await verdict(signed.replace(/First[^]*/, "First\r\n"))).error, "Invalid signed body length");
});

test("times and identities are enforced", async () => {
  const now = Math.floor(Date.now() / 1000);
  assert.equal((await verdict(sign(message, { tags: `t=${now - 60}; x=${now + 600}; ` }))).valid, true);
  const expired = await verdict(sign(message, { tags: `t=${now - 60}; x=${now - 30}; ` }));
  assert.deepEqual([expired.valid, expired.status, expired.signatureValid], [false, "expired", true]);
  assert.match((await verdict(sign(message, { tags: `t=${now}; x=${now - 30}; ` }))).error, /after the signing time/);
  assert.equal((await verdict(sign(message, { tags: "i=ann@mail.example.com; " }))).valid, true);
  assert.match((await verdict(sign(message, { tags: "i=ann@example.org; " }))).error, /identity/);
  assert.match((await verdict(sign(message, { h: "to:subject" }))).error, /From header must be signed/);
});

test("key records can revoke or restrict a key", async () => {
  const signed = sign(message, { tags: "i=ann@mail.example.com; " });
  const withKey = async (record) => verdict(signed, { "TXT sel._domainkey.example.com": [].concat(record) });
  assert.equal((await withKey(keyRecord(rsa, "h=sha1 : sha256; s=email; t=y; "))).valid, true);
  for (const tags of ["h=sha1; ", "s=tlsrpt; ", "t=y:s; "]) assert.match((await withKey(keyRecord(rsa, tags))).error, /restrictions/, tags);
  assert.match((await withKey("v=DKIM1; p=")).error, /revoked/);
  assert.match((await withKey(keyRecord(ed25519))).error, /restrictions/);
  assert.match((await withKey([keyRecord(rsa), "other"])).error, /Multiple/);
  // A bare PKCS#1 key, without v= or k=, is still in use.
  assert.equal((await withKey(`p=${rsa.publicKey.export({ type: "pkcs1", format: "der" }).toString("base64")}`)).valid, true);
});

test("a failed key lookup isn't a failed signature", async () => {
  for (const answer of ["SERVFAIL", "TIMEOUT", "TRUNCATED"]) {
    assert.equal((await verdict(sign(message), { "TXT sel._domainkey.example.com": answer })).status, "temperror", answer);
  }
  const missing = await verdict(sign(message), {});
  assert.deepEqual([missing.valid, missing.status, missing.error], [false, undefined, "No DKIM key record"]);
});

test("a repeated tag makes the signature invalid", () => {
  assert.ok(new DkimValidator().validateSignature(new DkimParser().parse("v=1; a=rsa-sha256; d=example.com; s=a; s=b; h=from; bh=x; b=x")));
});

test("long runs of spaces and long header lists are checked quickly", async () => {
  const spaces = " ".repeat(100000);
  const hostile = sign(message).replace("h=from", `z=a${spaces}b; h=from`).replace("From:", `x${spaces}y: 1\r\nFrom:`);
  const listed = sign(message).replace("h=from", `h=from${":c".repeat(20000)}`).replace("From:", `${"a:b\r\n".repeat(20000)}From:`);
  const start = performance.now();
  await verdict(hostile);
  await verdict(listed);
  assert.ok(performance.now() - start < 2000);
});

async function arcVerdict(text, records = zone) {
  useDns(records);
  return new ArcValidator().verify(open(text));
}

test("an ARC chain passes, and fails when a set or the message changes", async () => {
  const one = addArcSet(message, { i: 1 });
  const two = addArcSet(`X-List: yes\r\n${one}`, { i: 2, results: "mx.second.example; arc=pass" });
  const chain = await arcVerdict(two);
  assert.deepEqual([chain.status, chain.sets.map((set) => [set.seal.valid, set.ams.valid, set.cv])], ["pass", [[true, true, "none"], [true, true, "pass"]]]);
  assert.equal((await arcVerdict(two.replace("arc=pass", "arc=none"))).status, "fail");
  assert.equal((await arcVerdict(two.replace("Hello", "Hullo"))).status, "fail");
  assert.equal((await arcVerdict(one.replace("ARC-Seal: i=1", "ARC-Seal: i=2"))).status, "fail");
  assert.equal((await arcVerdict(message)).status, "none");
  // A forwarder that changes the message breaks the older signature, not the chain.
  const changed = addArcSet(one.replace("Hello", "[list] Hello"), { i: 2 });
  assert.equal((await arcVerdict(changed)).status, "pass");
});

test("a set that reports a broken chain seals only itself", async () => {
  const broken = addArcSet(addArcSet(message, { i: 1 }).replace("spf=pass", "spf=fail"), { i: 2, cv: "fail" });
  const chain = await arcVerdict(broken);
  assert.deepEqual([chain.status, chain.sets.map((set) => set.seal.valid)], ["fail", [false, true]]);
});

test("a seal with an h= tag, or one whose key doesn't exist, fails", async () => {
  assert.equal((await arcVerdict(addArcSet(message, { i: 1, sealTags: "h=from; " }))).status, "fail");
  const sealed = addArcSet(message, { i: 1 });
  assert.equal((await arcVerdict(sealed, {})).status, "fail");
  assert.equal((await arcVerdict(sealed, { "TXT arc._domainkey.forwarder.example": "SERVFAIL" })).status, "unavailable");
});
