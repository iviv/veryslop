import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import path from "node:path";
import { crlf, keyRecord, open, parser, rsa, sign, answerDns } from "./ev-mail.mjs";
import { loadScripts, root } from "./load-scripts.mjs";

const { EmailParser, MimeParser, RelayParser, ServerValidationParser, HeaderInsights, SendingServices, EmailAddress, IpAddress, DeliveryRecords, decodeMimeWords, parseMailDate } = parser;
const bytes = (text) => new EmailParser().parseBytes(Buffer.from(text));
const leaves = (text, email = bytes(crlf(text))) => new MimeParser().flatten(new MimeParser().parse(email));
const plain = (value) => JSON.parse(JSON.stringify(value));

test("the page's scripts work together in index.html's order", async () => {
  const page = readFileSync(path.join(root, "ev/index.html"), "utf8");
  const files = [...page.matchAll(/<script src="([^"?]+)/g)].map((match) => `ev/${match[1]}`);
  const logic = files.slice(0, files.indexOf("ev/v2_render.js"));
  const site = loadScripts(logic, { crypto: globalThis.crypto, TextDecoder, TextEncoder, URL, URLSearchParams, AbortSignal, atob, btoa,
    fetch: answerDns({ "TXT sel._domainkey.example.com": [keyRecord(rsa)], "TXT _dmarc.example.com": ["v=DMARC1; p=none"] }),
    message: sign("From: ann@example.com\r\nSubject: Hi\r\n\r\nHi\r\n") });
  const result = await site(`(async () => {
    const email = new EmailParser().parse(message);
    const dkim = new DkimParser().parse(email.headers["DKIM-Signature"], 0);
    const checked = [{ dkim, result: await new DkimValidator().verify(email, dkim) }];
    const spf = await new SpfValidator().verify(email);
    return [checked[0].result.valid, spf.result, (await new DmarcValidator().verify(email, spf, checked)).result, (await new ArcValidator().verify(email)).status];
  })()`);
  assert.deepEqual([...result], [true, "unavailable", "pass", "none"]);
});

test("headers are unfolded, matched in any case and kept in order when repeated", () => {
  const mail = bytes("From ann Tue Nov 10 16:55:11 2026\nX-A: one\n\ttwo\n three\nx-a : 2\nbroken line\n ignored\nTo: b@example.net\n\nBody\n\nmore");
  assert.deepEqual(plain(mail.headers), { "X-A": ["one two three", "2"], To: "b@example.net" });
  assert.deepEqual(mail.headerFields.map(({ key, instance, raw }) => [key, instance, raw]),
    [["x-a", 0, "X-A: one\r\n\ttwo\r\n three"], ["x-a", 1, "x-a : 2"], ["to", 0, "To: b@example.net"]]);
  assert.equal(mail.body, "Body\n\nmore");
  assert.equal(EmailAddress.getHeader(mail.headers, "TO"), "b@example.net");
});

test("a byte order mark, blank lines before the headers and mixed line ends don't hide headers", () => {
  for (const text of ["\ufeffSubject: Hi\r\n\r\nBody", "\n\n\nSubject: Hi\n\nBody", "Subject: Hi\n\r\nBody", "Subject: Hi\r\n\nBody"]) {
    const mail = bytes(text);
    assert.deepEqual([mail.headers.Subject, mail.body], ["Hi", "Body"], JSON.stringify(text));
  }
});

test("UTF-8 in headers is decoded, wherever the letters fall", () => {
  const mail = bytes("Subject: Voilà\nX-Fold: déjà\n vu\n\n");
  assert.deepEqual(plain(mail.headers), { Subject: "Voilà", "X-Fold": "déjà vu" });
  assert.equal(open("Subject: Caf\xe9\r\n\r\n").headers.Subject, "Caf\xe9");
});

test("encoded words follow RFC 2047's examples", () => {
  const expected = {
    "=?ISO-8859-1?Q?Andr=E9?= Pirard": "André Pirard", "=?ISO-8859-1?B?SWYgeW91IGNhbiByZWFkIHRoaXMgeW8=?=\n =?ISO-8859-2?B?dSB1bmRlcnN0YW5kIHRoZSBleGFtcGxlLg==?=": "If you can read this you understand the example.",
    "(=?ISO-8859-1?Q?a?=)": "(a)", "(=?ISO-8859-1?Q?a?= b)": "(a b)", "(=?ISO-8859-1?Q?a?=  =?ISO-8859-1?Q?b?=)": "(ab)", "(=?ISO-8859-1?Q?a_b?=)": "(a b)",
    '"=?utf-8?q?J=C3=B6rg?=" <j@example.com>': '"Jörg" <j@example.com>', "=?utf-8*de?q?=C3=BC?=": "ü",
    "=?utf-8?q?=FF?=": "=?utf-8?q?=FF?=", "=?no-such?q?a?=": "=?no-such?q?a?=", "a=?utf-8?q?b?=": "a=?utf-8?q?b?="
  };
  for (const [text, decoded] of Object.entries(expected)) assert.equal(decodeMimeWords(text), decoded, text);
});

test("mailboxes are read past comments, quotes and lists", () => {
  const addresses = (value) => EmailAddress.parseMailboxes(value).map((mailbox) => mailbox.address);
  assert.deepEqual(addresses('"Doe, Ann \\"A\\"" <ann@Example.COM>, bob@example.net (Bob (home))'), ["ann@example.com", "bob@example.net"]);
  assert.deepEqual(addresses('Pete(A nice \\) chap) <pete(his account)@silly.test(his host)>'), ["pete@silly.test"]);
  assert.deepEqual(addresses('"eve@example.com" <ann@example.org>'), ["ann@example.org"]);
  assert.deepEqual(addresses("ann@bücher.example"), ["ann@xn--bcher-kva.example"]);
  for (const bad of ["ann", "<ann@example.com", "a@b@example.com", "undisclosed-recipients:;", "ann@[192.0.2.1]", "a..b@example.com"]) assert.deepEqual(addresses(bad), [], bad);
});

test("dates in the forms mail servers write", () => {
  const time = Date.UTC(2026, 10, 10, 16, 55, 11);
  for (const text of ["Tue, 10 Nov 2026 16:55:11 +0000", "10 Nov 26 11:55:11 EST", "Tue, 10 Nov 2026 08:55:11 -0800 (PST)", "2026-11-10 16:55:11.0004 +0000 UTC", "2026-11-10T17:55:11+01:00"]) {
    assert.equal(parseMailDate(text), time, text);
  }
  for (const text of ["", "soon", "42 Nov 2026 16:55:11 +0000", "10 Nov 2026 25:00:00 +0000"]) assert.ok(Number.isNaN(parseMailDate(text)), text);
});

const relay = (header) => new RelayParser().parse(header).hops[0];

test("a Received header gives its servers, protocol, encryption and time", () => {
  const hops = new RelayParser().parse([
    "from out.example.com (out.example.com [192.0.2.1])\r\n (using TLSv1.3 with cipher TLS_AES_256_GCM_SHA384 (256/256 bits) from nowhere by nobody)\r\n by mx.example.net (Postfix) with ESMTPS id 1; Tue, 10 Nov 2026 16:55:41 +0000 (UTC)",
    "by geopod.example with SMTP id 2 2026-11-10 16:55:11.859 +0000 UTC"
  ]).hops;
  const { from, by, ip, tls, cipher } = hops[0];
  assert.deepEqual({ from, by, with: hops[0].with, ip, tls, cipher },
    { from: "out.example.com", by: "mx.example.net", with: "ESMTPS", ip: "192.0.2.1", tls: "TLS 1.3", cipher: "TLS_AES_256_GCM_SHA384" });
  assert.equal(hops[0].timestamp - hops[1].timestamp, 29141);
  assert.deepEqual([hops[1].from, hops[1].by, hops[1].ip], [null, "geopod.example", null]);
});

test("a hop's IP is the address its server saw", () => {
  const expected = {
    "from [10.0.0.5] (unknown [192.0.2.1]) by mx.example": "192.0.2.1", "from a.example ([IPv6:2001:db8::1]) by mx.example ([192.0.2.9])": "IPv6:2001:db8::1",
    "from a.example (192.0.2.1) by b.example (192.0.2.2) with Microsoft SMTP Server": "192.0.2.1", "from a.example (a.example [999.1.1.1]) by b.example": null,
    "from unknown (HELO a.example) (192.0.2.1) by b.example": "192.0.2.1", "from a.example by b.example": null
  };
  for (const [header, ip] of Object.entries(expected)) assert.equal(relay(header).ip, ip, header);
});

test("Authentication-Results are split at the right places", () => {
  const { service, results } = new ServerValidationParser().parseOne(
    'mx.example.net 1; spf=pass(sender; IP is 192.0.2.1)smtp.mailfrom=a@example.com; dkim=fail reason="bad; \\"b\\" value" header.d=example.com; none');
  assert.equal(service, "mx.example.net");
  assert.deepEqual(results.map(({ method, result, props, comment }) => [method, result, { ...props }, comment]), [
    ["spf", "pass", { "smtp.mailfrom": "a@example.com" }, "sender; IP is 192.0.2.1"],
    ["dkim", "fail", { reason: 'bad; "b" value', "header.d": "example.com" }, null]
  ]);
});

test("only results from a server that handled the message count", () => {
  const mail = bytes(crlf(`Authentication-Results: mx.receiver.example; spf=pass
Received: from out.sender.example (out.sender.example [192.0.2.1]) by mx.receiver.example; x
Received: from pc by out.sender.example; x
Authentication-Results: mx.receiver.example; dmarc=pass
Authentication-Results: elsewhere.example; dmarc=pass

`));
  assert.deepEqual(DeliveryRecords.assess(mail).records.map(({ trusted, reason, suspicious }) => [trusted, reason, suspicious]),
    [[true, null, false], [false, "below-other", true], [false, "unknown-server", false]]);
});

test("addresses that carry an IPv4 address", () => {
  const embedded = (text) => { const found = IpAddress.embeddedIpv4(text); return found && [found.kind, found.ipv4]; };
  assert.deepEqual(embedded("::ffff:192.0.2.1"), ["IPv4-mapped", "192.0.2.1"]);
  assert.deepEqual(embedded("[IPv6:2002:c000:201::1]"), ["6to4", "192.0.2.1"]);
  assert.deepEqual(embedded("64:ff9b::c000:201"), ["NAT64", "192.0.2.1"]);
  assert.deepEqual(embedded("2001:0:1:2:3:4:3fff:fdfe"), ["Teredo", "192.0.2.1"]);
  for (const text of ["192.0.2.1", "2001:db8::1", "1::2::3", "::ffff:192.0.2.300", "x"]) assert.equal(embedded(text), null, text);
});

test("an IP's network comes from routing data, with its registry's record as an extra", async () => {
  const records = { "1.2.0.192.origin.asn.cymru.com": ['"64500 64501 | 192.0.2.0/24 | US | arin | 2001-01-01"'], "AS64500.asn.cymru.com": ['"64500 | US | arin | 2001-01-01 | EX-NET - Example Hosting Inc., US"'] };
  const lookup = async (name) => records[name] || [];
  const getJson = async () => ({ name: "EX", entities: [{ roles: ["registrant"], vcardArray: ["vcard", [["fn", {}, "text", "Example Inc."]]] }], cidr0_cidrs: [{ v4prefix: "192.0.2.0", length: 24 }] });
  const { asn, asName, registry, organization, range } = await IpAddress.networkOwner("[192.0.2.1]", { lookup, getJson });
  assert.deepEqual([asn, asName, registry, organization, range], ["64500", "Example Hosting Inc.", "ARIN", "Example Inc.", "192.0.2.0/24"]);
  const withoutRegistry = await IpAddress.networkOwner("192.0.2.1", { lookup, getJson: async () => { throw new Error("offline"); } });
  assert.deepEqual([withoutRegistry.asName, withoutRegistry.organization], ["Example Hosting Inc.", null]);
  assert.equal(await IpAddress.networkOwner("2001:db8::1", { lookup, getJson }), null);
});

test("nested parts are decoded by their own encoding and charset", () => {
  const parts = leaves(`Content-Type: multipart/mixed; boundary="a;b"

preamble
--a;b
Content-Type: multipart/alternative; boundary=in

--in
Content-Type: text/plain; charset=us-ascii (Plain text)

Hi
--in
Content-Type: text/html; charset=iso-8859-1
Content-Transfer-Encoding: Quoted-Printable (comment)

<p>caf=E9 =  
latte=3D=zz</p>
--in--
--a;b
Content-Type: application/pdf; name="x.pdf"
Content-Disposition: attachment; filename*0*=utf-8''r%C3%A9sum%C3%A9%20; filename*1="100%25.pdf"
Content-Transfer-Encoding: base64

SGVs
bG8=
--a;b

No headers here
--a;b--
epilogue`);
  assert.deepEqual(parts.map(({ contentType, charset, text, filename, size, attachment }) => ({ contentType, charset, text, filename, size, attachment })), [
    { contentType: "text/plain", charset: "us-ascii", text: "Hi", filename: null, size: 2, attachment: false },
    { contentType: "text/html", charset: "iso-8859-1", text: "<p>café latte==zz</p>", filename: null, size: 21, attachment: false },
    { contentType: "application/pdf", charset: null, text: null, filename: "résumé 100%25.pdf", size: 5, attachment: true },
    { contentType: "text/plain", charset: null, text: "No headers here", filename: null, size: 15, attachment: false }
  ]);
});

test("file names are read however senders write them", () => {
  const name = (disposition) => leaves(`Content-Type: application/pdf\nContent-Disposition: attachment; ${disposition}\n\nx`)[0].filename;
  const expected = {
    'filename="résumé.pdf"': "résumé.pdf", "filename=my report (1).pdf": "my report (1).pdf", 'filename="a; b.pdf"; size=3': "a; b.pdf",
    "filename*=UTF-8''na%C3%AFve.pdf; filename=\"naive.pdf\"": "naïve.pdf", 'filename="=?utf-8?q?=C3=BC.pdf?="': "ü.pdf"
  };
  for (const [disposition, decoded] of Object.entries(expected)) assert.equal(name(disposition), decoded, disposition);
});

test("a part with headers and no body is empty", () => {
  const [first, second] = leaves("Content-Type: multipart/mixed; boundary=b\n\n--b\nContent-Type: text/html; charset=utf-8\n\n--b\nContent-Type: text/plain\n\nHi\n--b--");
  assert.deepEqual([first.contentType, first.text, second.text], ["text/html", "", "Hi"]);
});

test("emoji pasted in a quoted-printable part survive", () => {
  const email = new EmailParser().parse("Content-Type: text/plain; charset=utf-8\nContent-Transfer-Encoding: quoted-printable\n\n👋 caf=C3=A9");
  assert.equal(leaves(null, email)[0].text, "👋 café");
});

test("a header or parameter named like an object's own property is ordinary", () => {
  assert.equal(HeaderInsights.describe("constructor"), null);
  assert.equal(leaves("Content-Type: text/plain; constructor*0=x\n\nHi")[0].text, "Hi");
});

test("a sending service is confirmed by its signature, not by what the sender writes", () => {
  const mail = bytes("Return-Path: <b@em.sendgrid.net>\nFrom: ann@example.com\nX-SG-EID: 1\n\nHi");
  const [claimed] = SendingServices.detect(mail);
  assert.deepEqual([claimed.name, claimed.confirmed], ["SendGrid", false]);
  const [signed] = SendingServices.detect(mail, { dkim: [{ domain: "sendgrid.net", status: "pass" }] });
  assert.deepEqual([signed.best.kind, signed.confirmed], ["signed", true]);
});

test("registrable domains follow the Public Suffix List", () => {
  const { registrableDomain, publicSuffix } = loadScripts(["ev/v2_public_suffix.js"])("PublicSuffix");
  // From the list's own test data, publicsuffix.org/list/test_psl.txt.
  const expected = { "example.com": "example.com", "a.b.example.com": "example.com", "uk.com": null, "b.c.kobe.jp": "b.c.kobe.jp", "c.kobe.jp": null, "www.city.kobe.jp": "city.kobe.jp",
    "a.b.example.uk.com": "example.uk.com", "www.ck": "www.ck", "test.ck": null, "b.test.ck": "b.test.ck", "食狮.公司.cn": null, "www.xn--85x722f.xn--55qx5d.cn": "xn--85x722f.xn--55qx5d.cn" };
  for (const [host, domain] of Object.entries(expected)) assert.equal(registrableDomain(host), domain, host);
  assert.equal(registrableDomain("ann.github.io"), "ann.github.io");
  assert.equal(registrableDomain("ann.github.io", { icannOnly: true }), "github.io");
  assert.equal(publicSuffix("mail.example.co.uk"), "co.uk");
});

test("hostile headers are read quickly", () => {
  const n = 60000;
  const mail = bytes(`Received: from a [${":".repeat(n)} by b.example
Received: from ${"a".repeat(n)} by b.example
Received: from a ${"(".repeat(n / 2)}${")".repeat(n / 2)} by b.example;${" ".repeat(n)}x;
Authentication-Results: b.example; spf=pass ${"a".repeat(n)}
Content-Type: text/plain; name=${'"\\'.repeat(n / 2)}

x`);
  const start = performance.now();
  new RelayParser().parse(mail.headers.Received);
  new ServerValidationParser().parseOne(mail.headers["Authentication-Results"]);
  SendingServices.detect(mail);
  leaves(null, mail);
  assert.ok(performance.now() - start < 1500);
});
