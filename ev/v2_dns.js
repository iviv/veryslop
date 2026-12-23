(function (root, factory) {
  const dns = factory();
  if (typeof module === 'object' && module.exports) module.exports = dns;
  else root.EmailDns = dns;
}(typeof self !== 'undefined' ? self : this, function () {
  const endpoint = 'https://cloudflare-dns.com/dns-query';
  const types = { A: 1, PTR: 12, MX: 15, TXT: 16, AAAA: 28 };

  // Host names by default. With anyLabel, any name DNS can be asked about: _dmarc.example.com, or an SPF macro's
  // user+tag.example.com.
  function normalizeName(value, anyLabel = false) {
    if (typeof value !== 'string') return null;
    const name = value.replace(/\.$/, '').toLowerCase();
    const label = anyLabel ? /^[!-~]+$/ : /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;
    if (!name || name.length > 253 || name.split('.').some(part => part.length > 63 || !label.test(part))) return null;
    return name;
  }

  function mailboxDomain(value) {
    if (!value || /[\x00-\x20\x7f:/?#@\[\]\\%]/.test(value)) return null;
    try {
      // Use URL's IDNA conversion for internationalized names, after excluding URL syntax.
      const hostname = new URL('https://' + value).hostname;
      const name = normalizeName(hostname);
      return name?.includes('.') && !/^\d+(?:\.\d+){3}$/.test(name) ? name : null;
    } catch {
      return null;
    }
  }

  // Answers (and failures) are kept until clearCache(), which the page calls for each new check, so every
  // panel sees the same answer and a name asked for by several checks is looked up once.
  const cache = new Map();

  function answer(name, type) {
    const key = type + ' ' + normalizeName(name, true);
    if (!cache.has(key)) cache.set(key, query(name, type));
    return cache.get(key);
  }

  function lookup(name, type) {
    // A copy each time, so no caller can change what the others see.
    return answer(name, type).then(result => [...result.records]);
  }

  // False when DNS has no record of the name at all (NXDOMAIN), rather than the name existing without mail records.
  // It reuses the MX question, which the Sender Domain checks ask anyway.
  function exists(name) {
    return answer(name, 'MX').then(result => !result.missing);
  }

  function clearCache() {
    cache.clear();
  }

  async function query(name, type) {
    name = normalizeName(name, true);
    if (!name || !Object.hasOwn(types, type)) throw new Error('Invalid DNS question');
    const url = new URL(endpoint);
    url.search = new URLSearchParams({ name, type });
    const response = await fetch(url, {
      headers: { Accept: 'application/dns-json' },
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) throw new Error('DNS HTTP error ' + response.status);
    const data = await response.json();
    // An alias to a missing name still means the name itself exists.
    if (data.Status === 3) return { records: [], missing: !(data.Answer || []).length };
    if (data.Status !== 0 || data.TC) throw new Error('DNS lookup failed for ' + name);
    const answers = data.Answer || [];
    const seen = new Set();
    while (!seen.has(name)) {
      seen.add(name);
      const records = answers.filter(record => normalizeName(record.name, true) === name);
      const matches = records.filter(record => record.type === types[type]);
      if (matches.length) return { records: matches.map(record => record.data), missing: false };
      const alias = records.find(record => record.type === 5);
      if (!alias) return { records: [], missing: false };
      name = normalizeName(alias.data, true);
      if (!name) throw new Error('Invalid DNS alias');
    }
    throw new Error('DNS alias loop');
  }

  // Trims spaces, tabs and line breaks only: String.trim() would also take the last byte of a UTF-8 "à" in a byte
  // string. A loop, because /[ \t]+$/ takes quadratic time on a long run of spaces inside the value.
  function trimWhitespace(value) {
    let start = 0;
    let end = value.length;
    while (start < end && ' \t\r\n'.includes(value[start])) start++;
    while (end > start && ' \t\r\n'.includes(value[end - 1])) end--;
    return value.slice(start, end);
  }

  // A lookup as a command to copy into a terminal. The message or a DNS record can choose the name, so one with
  // anything but plain letters in it is quoted: "$(...)" must not run. -q keeps "@" or "+" from being read as an option.
  function digCommand(type, name, short = false) {
    const safe = /^[\w.-]+$/.test(name) ? name : "-q '" + String(name).replace(/'/g, "'\\''") + "'";
    return 'dig ' + (short ? '+short ' : '') + type + ' ' + safe;
  }

  function txt(raw) {
    if (!raw.startsWith('"')) return raw;
    const chunks = [...raw.matchAll(/"((?:\\.|[^"\\])*)"/g)];
    return chunks.map(chunk => chunk[1].replace(/\\(\d{3}|.)/g, (_, value) =>
      value.length === 3 ? String.fromCharCode(Number(value)) : value)).join('');
  }

  // The "tag=value; tag=value" lists of DKIM, ARC and DMARC. error is set when any part is malformed or repeated,
  // and tags still holds the rest: DKIM rejects such a list, DMARC reads past the mistake.
  function parseTags(value) {
    const tags = Object.create(null);
    let error = null;
    const parts = value.split(';');
    if (!parts.at(-1).trim()) parts.pop();
    for (const part of parts) {
      const match = part.match(/^[ \t\r\n]*([a-zA-Z][a-zA-Z0-9_]*)[ \t\r\n]*=([\s\S]*)$/);
      if (!match || Object.hasOwn(tags, match[1])) {
        error = 'Invalid or duplicate tag';
        continue;
      }
      tags[match[1]] = trimWhitespace(match[2]);
    }
    return { tags, error };
  }

  return { lookup, exists, clearCache, normalizeName, mailboxDomain, trimWhitespace, digCommand, txt, parseTags };
}));
