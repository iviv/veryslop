(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const parser = require('./v2_email_parser');
    module.exports = factory(require('./v2_dns'), parser.EmailAddress, parser.IpAddress, parser.DeliveryRecords, parser.ServerValidationParser);
  } else {
    Object.assign(root, factory(root.EmailDns, root.EmailAddress, root.IpAddress, root.DeliveryRecords, root.ServerValidationParser));
  }
}(typeof self !== 'undefined' ? self : this, function (dns, address, ipAddress, delivery, ResultsParser) {
  const verdicts = { '+': 'Pass', '-': 'Fail', '~': 'SoftFail', '?': 'Neutral' };

  class SpfError extends Error {
    constructor(result, message) {
      super(message);
      this.result = result;
    }
  }

  // The characters SPF macros may use in a rule's domain (RFC 7208 section 7.1); %{c}, %{r} and %{t} are for exp= only.
  const macroString = /^(?:[^%]|%[%_-]|%\{[slodiphv](?:0*[1-9]\d*)?r?[-.+,/_=]*\})+$/i;

  function parseIp(text) {
    const words = ipAddress.words(text);
    if (!words) return null;
    const hex = words.map(word => word.toString(16).padStart(4, '0')).join('');
    return { bits: words.length * 16, value: BigInt('0x' + hex), macro: words.length === 2 ? text : [...hex].join('.') };
  }

  // An IPv4 client of an IPv6 server can be recorded as ::ffff:192.0.2.1. SPF checks it as IPv4.
  function clientIp(text) {
    const embedded = ipAddress.embeddedIpv4(text);
    return parseIp(embedded?.kind === 'IPv4-mapped' ? embedded.ipv4 : text);
  }

  function reverseZone(ip) {
    return ip.macro.split('.').reverse().join('.') + (ip.bits === 32 ? '.in-addr.arpa' : '.ip6.arpa');
  }

  function matchesCidr(ip, network, prefix = ip.bits) {
    if (network?.bits !== ip.bits) return false;
    const shift = BigInt(ip.bits - prefix);
    return (ip.value >> shift) === (network.value >> shift);
  }

  function prefixLength(value, bits) {
    if (value === undefined) return bits;
    const number = Number(value);
    if (!/^(?:0|[1-9]\d{0,2})$/.test(value) || number > bits) throw new SpfError('PermError', 'Invalid SPF CIDR prefix');
    return number;
  }

  function parsePolicy(record) {
    const terms = [];
    const modifiers = new Map();
    // Checked for every rule up front: a syntax error anywhere makes the whole policy a PermError, even one
    // behind a rule that matches.
    const domainSpec = value => {
      if (value !== undefined && !macroString.test(value)) throw new SpfError('PermError', 'Invalid SPF macro');
      return value;
    };
    for (const token of record.split(/ +/).slice(1).filter(Boolean)) {
      const modifier = token.match(/^([a-z][a-z0-9_.-]*)=(.*)$/i);
      if (modifier) {
        const name = modifier[1].toLowerCase();
        if (name !== 'redirect' && name !== 'exp') continue;
        if (modifiers.has(name)) throw new SpfError('PermError', 'Duplicate SPF modifier');
        modifiers.set(name, domainSpec(modifier[2]));
        continue;
      }

      const qualifier = /^[+~?-]/.test(token) ? token[0] : '+';
      const mechanism = token.slice(/^[+~?-]/.test(token) ? 1 : 0);
      const ipRange = mechanism.match(/^(ip4|ip6):([^/]+)(?:\/(\d+))?$/i);
      if (ipRange) {
        const network = parseIp(ipRange[2]);
        const bits = ipRange[1].toLowerCase() === 'ip4' ? 32 : 128;
        if (network?.bits !== bits) throw new SpfError('PermError', 'Invalid SPF IP address');
        terms.push({ token, qualifier, type: 'ip', network, prefix: prefixLength(ipRange[3], bits) });
        continue;
      }
      const dnsAddress = mechanism.match(/^(a|mx)(?::((?:%\{[^}]+\}|%(?!\{)|[^/%])+))?(?:\/(\d+))?(?:\/\/(\d+))?$/i);
      if (dnsAddress) {
        terms.push({ token, qualifier, type: dnsAddress[1].toLowerCase(), target: domainSpec(dnsAddress[2]),
          ipv4Prefix: prefixLength(dnsAddress[3], 32), ipv6Prefix: prefixLength(dnsAddress[4], 128) });
        continue;
      }
      const domainMechanism = mechanism.match(/^(include|exists|ptr):(.+)$/i);
      if (domainMechanism) {
        terms.push({ token, qualifier, type: domainMechanism[1].toLowerCase(), target: domainSpec(domainMechanism[2]) });
        continue;
      }
      if (/^(all|ptr)$/i.test(mechanism)) {
        terms.push({ token, qualifier, type: mechanism.toLowerCase() });
        continue;
      }
      throw new SpfError('PermError', 'Invalid or unsupported SPF mechanism: ' + token);
    }
    return { terms, redirect: modifiers.get('redirect') };
  }

  function headerValues(headers, name) {
    const value = address.getHeader(headers, name);
    return Array.isArray(value) ? value : value ? [value] : [];
  }

  function envelopeFrom(value, allowDomain = false) {
    if (typeof value !== 'string') return null;
    if (value.trim() === '<>') return { empty: true };
    const mailboxes = address.parseMailboxes(value);
    if (mailboxes.length === 1) return mailboxes[0];
    const domain = allowDomain ? dns.mailboxDomain(value.trim()) : null;
    return domain ? { domain, address: null, localPart: null } : null;
  }

  function peerIp(value) {
    const ipText = value?.trim().replace(/^\[|\]$/g, '').replace(/^IPv6:/i, '');
    return ipText && parseIp(ipText) ? ipText : null;
  }

  // Only records the Received chain ties to a receiving server; ones the sender could have written are left out.
  function readSpfReports(email) {
    const records = delivery.assess(email);
    const trusted = name => records.trusted(name).map(record => record.value);
    const known = /^(pass|fail|softfail|neutral|none|temperror|permerror)$/;
    const received = trusted('received-spf').flatMap(header => {
      const clauses = ResultsParser.clauses(header);
      const result = clauses[0]?.text.match(/^[a-z]+/i)?.[0].toLowerCase();
      if (!known.test(result)) return [];
      const props = ResultsParser.properties(clauses.map(clause => clause.text).join(';'));
      const hintedIp = clauses[0].comment.match(/\bdesignates\s+(\S+)\s+as\b/i)?.[1];
      return [{
        result, source: 'Received-SPF',
        envelope: envelopeFrom(props['envelope-from'], true),
        ip: peerIp(props['client-ip']) || peerIp(hintedIp),
        helo: dns.mailboxDomain(props.helo),
        receiver: dns.mailboxDomain(props.receiver),
        heloOnly: props.identity?.toLowerCase() === 'helo'
      }];
    });
    const parser = new ResultsParser();
    const auth = trusted('authentication-results').flatMap(header => {
      const { service, results } = parser.parseOne(header);
      const receiver = dns.mailboxDomain(service?.split('/')[0]);
      return results.filter(entry => entry.method === 'spf' && known.test(entry.result)).map(({ result, props, comment }) => {
        const reason = ResultsParser.properties(props.reason || '');
        const hintedIp = comment?.match(/\b(?:sender IP is|designates)\s+(\[?(?:IPv6:)?[\da-f:.]+\]?)/i)?.[1];
        return {
          result, source: 'Authentication-Results', receiver,
          envelope: envelopeFrom(props['smtp.mailfrom'] ?? reason['smtp.mailfrom'], true),
          ip: peerIp(props['smtp.remote-ip'] ?? props['client-ip'] ?? reason['client-ip']) || peerIp(hintedIp),
          helo: dns.mailboxDomain(props['smtp.helo'] ?? reason['smtp.helo']),
          heloOnly: !('smtp.mailfrom' in props) && !('smtp.mailfrom' in reason) && 'smtp.helo' in props
        };
      });
    });
    const ignored = records.records.filter(record => !record.trusted &&
      (record.name === 'received-spf' || /(?:^|[\s;])spf\s*=/i.test(record.value))).length;
    return { received, auth, ignored };
  }

  function relayPeer(header) {
    const [, from, by] = header.replace(/\s+/g, ' ').match(/^ ?from (.+?) by ([^ ;(]+)/i) || [];
    const ip = from && peerIp(ipAddress.receivedPeer(header));
    if (!ip) return null;
    return {
      ip, source: 'Received', helo: dns.mailboxDomain(from.split(' ')[0]),
      receiver: dns.mailboxDomain(by)
    };
  }

  function inferSession(headers, reports) {
    const allReports = [...reports.received, ...reports.auth];
    const returnPath = envelopeFrom(address.getHeader(headers, 'Return-Path'));
    const reportedEnvelope = allReports.find(report => report.envelope && !report.heloOnly);
    const envelope = returnPath || reportedEnvelope?.envelope;
    const relevant = allReports.filter(report =>
      (!report.heloOnly || envelope?.empty) &&
      (!report.envelope || (report.envelope.domain === envelope?.domain && report.envelope.empty === envelope?.empty)));
    const explicitPeer = relevant.find(report => report.ip);
    const receiver = explicitPeer?.receiver || relevant.find(report => report.receiver)?.receiver;
    const hops = headerValues(headers, 'Received').map(relayPeer).filter(Boolean);
    const relay = hops.find(hop => hop.ip === explicitPeer?.ip) ||
      hops.find(hop => receiver && hop.receiver === receiver) || (!explicitPeer ? hops[0] : null);
    const peer = explicitPeer || relay;
    const helo = explicitPeer?.helo ||
      relevant.find(report => report.helo && (!explicitPeer || report.receiver === receiver))?.helo || relay?.helo;
    const mailbox = envelope?.empty ? envelopeFrom(helo ? 'postmaster@' + helo : null) : envelope;
    // Where the envelope sender came from, for the step-by-step explanation.
    const mailboxSource = envelope?.empty ? 'HELO' : returnPath ? 'Return-Path' : reportedEnvelope?.source || null;
    return { mailbox, helo, ipText: peer?.ip, ipSource: peer?.source, emptyEnvelope: envelope?.empty, mailboxSource };
  }

  class SpfDTO {
    constructor(domain = null) {
      this.domain = domain;
      this.result = 'unavailable';
      this.record = null;
      this.mechanisms = [];
      this.dnsCommand = null;
      this.rawDns = null;
      this.headerResult = null;
      this.senderIp = null;
      this.ipSource = null;
      this.source = null;
      this.error = null;
      this.trace = null;
      this.matchChain = null;
      this.mailbox = null;
      this.reportedBy = null;
      this.lookups = null;
      this.voidLookups = null;
      this.ignoredReports = 0;
      this.helo = null;
      this.mailboxSource = null;
      // Every DNS question the check asked, in order: { domain, token, depth, type, name, records, error }.
      this.operations = [];
    }
  }

  class SpfValidator {
    queryDns(name, type) {
      return dns.lookup(name, type);
    }

    // Records each question and its answer, tagged with the policy and rule that asked it, when the budget keeps a log.
    async lookup(name, type, budget, countVoid = true) {
      const entry = budget.log ? { ...budget.context, type, name, records: null, error: null } : null;
      if (entry) budget.log.push(entry);
      let records;
      try {
        records = await this.queryDns(name, type);
      } catch (error) {
        if (entry) entry.error = error.message;
        throw error;
      }
      if (entry) entry.records = records;
      // Only lookups made for rules count toward the void limit, not the first policy lookup (RFC 7208 section 4.6.4).
      // It counts rules, so an mx with several IPv4-only hosts, checked for an IPv6 sender, is one.
      if (countVoid && !records.length && budget.voidRule !== budget.context) {
        budget.voidRule = budget.context;
        if (++budget.voids > 2) throw new SpfError('PermError', 'SPF void lookup limit exceeded');
      }
      return records;
    }

    async fetchSPF(domain, budget, countVoid = true) {
      const dnsCommand = dns.digCommand('TXT', domain);
      const answers = await this.lookup(domain, 'TXT', budget, countVoid);
      const records = answers.map(rawDns => ({ rawDns, record: dns.txt(rawDns) }))
        .filter(({ record }) => /^v=spf1(?: |$)/i.test(record));
      if (records.length > 1) throw new SpfError('PermError', 'Multiple SPF records');
      return { ...records[0], dnsCommand };
    }

    countTerm(budget) {
      if (++budget.terms > 10) throw new SpfError('PermError', 'SPF DNS lookup limit exceeded');
    }

    // The names the client's IP maps to and back. A failed lookup drops only that name (RFC 7208 section 5.5):
    // reverse DNS is often broken, and that isn't an error in the policy.
    async validatedPtr(ip, budget) {
      const lookup = (name, type) => this.lookup(name, type, budget).catch(error => {
        if (error instanceof SpfError) throw error;
        return [];
      });
      if (!budget.ptr) {
        budget.ptr = (async () => {
          const names = await lookup(reverseZone(ip), 'PTR');
          const validated = [];
          for (const value of names.slice(0, 10)) {
            const name = dns.normalizeName(value);
            if (!name) continue;
            const records = await lookup(name, ip.bits === 32 ? 'A' : 'AAAA');
            if (records.some(text => matchesCidr(ip, parseIp(text)))) validated.push(name);
          }
          return validated;
        })();
      }
      return budget.ptr;
    }

    async expandDomain(spec, domain, session, budget) {
      if (!spec) return domain;
      const { ip, mailbox, helo } = session;
      let result = '';
      let end = 0;
      for (const match of spec.matchAll(/%(?:[%_-]|\{([a-z])(\d*)(r?)([-.+,/_=]*)\})/gi)) {
        result += spec.slice(end, match.index);
        end = match.index + match[0].length;
        if (!match[1]) {
          result += { '%%': '%', '%_': ' ', '%-': '%20' }[match[0]];
          continue;
        }
        const [, letter, digits, reverse, delimiters] = match;
        const values = { s: mailbox.address, l: mailbox.localPart, o: mailbox.domain, d: domain,
          i: ip.macro, v: ip.bits === 32 ? 'in-addr' : 'ip6', h: helo };
        const key = letter.toLowerCase();
        if (key === 'p') {
          const names = await this.validatedPtr(ip, budget);
          values.p = names.find(name => name === domain) || names.find(name => name.endsWith('.' + domain)) || names[0] || 'unknown';
        }
        if (!values[key]) {
          throw new SpfError('Unavailable', key === 'h' ? 'The SPF policy needs the SMTP HELO name' :
            'The SPF policy needs the complete envelope sender address');
        }
        const parts = values[key].split(delimiters ? new RegExp('[' + delimiters.replace(/-/g, '\\-') + ']') : '.');
        if (reverse) parts.reverse();
        const expanded = (digits ? parts.slice(-Number(digits)) : parts).join('.');
        result += letter === key ? expanded : encodeURIComponent(expanded).replace(/[!'()*]/g, char => '%' + char.charCodeAt(0).toString(16));
      }
      result += spec.slice(end);
      // A name too long for DNS loses labels from the left (RFC 7208 section 7.3).
      while (result.length > 253 && result.includes('.')) result = result.slice(result.indexOf('.') + 1);
      const name = dns.normalizeName(result, true);
      if (!name?.includes('.')) throw new SpfError('PermError', 'Invalid SPF lookup name');
      return name;
    }

    async evaluateRecursive(ipText, domain, depth = 0, sender = null, session = null, budget = null) {
      const node = { domain, record: null, rawDns: null, dnsCommand: null, children: [], terms: [],
        result: 'None', reason: 'No SPF record found', matchMechanism: null };
      let current = null;
      // What each rule looked at: its target after macros, the hosts an mx rule names, an include's result.
      let detail = {};
      try {
        const name = dns.normalizeName(domain, true);
        const ip = session?.ip || clientIp(ipText);
        if (!ip || !name) throw new SpfError('PermError', 'Invalid SPF address or domain');
        session ||= { ip, mailbox: address.parseMailboxes(sender || 'postmaster@' + name)[0], helo: null };
        if (!session.mailbox) throw new SpfError('PermError', 'Invalid SMTP MAIL FROM');
        budget ||= { terms: depth, voids: 0, ptr: null };
        // The log tags each DNS question with the policy and rule that asked it.
        budget.context = { domain: name, token: null, depth };
        Object.assign(node, await this.fetchSPF(name, budget, depth > 0));
        if (!node.record) return node;

        const { terms, redirect } = parsePolicy(node.record);
        const addressType = ip.bits === 32 ? 'A' : 'AAAA';
        for (const term of terms) {
          current = term.token;
          detail = {};
          budget.context = { domain: name, token: term.token, depth };
          let matched = term.type === 'all';
          if (term.type === 'ip') {
            matched = matchesCidr(ip, term.network, term.prefix);
          } else if (term.type !== 'all') {
            this.countTerm(budget);
            const target = await this.expandDomain(term.target, name, session, budget);
            detail.target = target;
            if (term.type === 'include') {
              const trace = await this.evaluateRecursive(ipText, target, depth + 1, sender, session, budget);
              node.children.push({ type: 'include', val: target, trace });
              detail.result = trace.result;
              if (trace.result === 'None') throw new SpfError('PermError', 'SPF include has no policy');
              if (['PermError', 'TempError', 'Unavailable'].includes(trace.result)) throw new SpfError(trace.result, trace.reason);
              matched = trace.result === 'Pass';
              if (matched) node.matchTarget = target;
            } else if (term.type === 'exists') {
              matched = (await this.lookup(target, 'A', budget)).length > 0;
            } else if (term.type === 'ptr') {
              detail.names = await this.validatedPtr(ip, budget);
              matched = detail.names.some(name => name === target || name.endsWith('.' + target));
            } else {
              let names = [target];
              if (term.type === 'mx') {
                const exchanges = await this.lookup(target, 'MX', budget);
                if (exchanges.length > 10) throw new SpfError('PermError', 'Too many SPF MX records');
                names = exchanges.map(value => dns.normalizeName(value.trim().split(/\s+/)[1], true)).filter(Boolean);
                detail.hosts = names;
              }
              const prefix = ip.bits === 32 ? term.ipv4Prefix : term.ipv6Prefix;
              detail.prefix = prefix;
              for (const host of names) {
                const addresses = await this.lookup(host, addressType, budget);
                if (addresses.some(text => matchesCidr(ip, parseIp(text), prefix))) {
                  matched = true;
                  break;
                }
              }
            }
          }
          node.terms.push({ token: term.token, outcome: matched ? 'matched' : 'no-match', detail });
          current = null;
          if (matched) return { ...node, result: verdicts[term.qualifier], reason: 'Matched ' + term.token, matchMechanism: term.token };
        }

        if (redirect) {
          current = 'redirect=' + redirect;
          detail = {};
          budget.context = { domain: name, token: current, depth };
          this.countTerm(budget);
          const target = await this.expandDomain(redirect, name, session, budget);
          detail.target = target;
          const trace = await this.evaluateRecursive(ipText, target, depth + 1, sender, session, budget);
          node.children.push({ type: 'redirect', val: target, trace });
          detail.result = trace.result;
          if (trace.result === 'None') throw new SpfError('PermError', 'SPF redirect has no policy');
          node.terms.push({ token: 'redirect=' + redirect, outcome: trace.result === 'Pass' ? 'matched' : 'no-match', detail });
          return { ...node, result: trace.result, reason: trace.reason, matchTarget: target, matchMechanism: 'redirect=' + redirect };
        }
        return { ...node, result: 'Neutral', reason: 'No mechanism matched' };
      } catch (error) {
        if (current) node.terms.push({ token: current, outcome: 'error', detail });
        return { ...node, result: error.result || 'TempError', reason: error.message };
      }
    }

    // The reverse DNS name of the sending IP, for display only.
    async reverseName(ipText) {
      const ip = clientIp(ipText);
      if (!ip) return null;
      const names = await this.queryDns(reverseZone(ip), 'PTR');
      return names.map(name => dns.normalizeName(name)).find(Boolean) || null;
    }

    getMatchChain(trace) {
      const chain = [];
      for (let node = trace; node; node = node.children.find(child => child.val === node.matchTarget)?.trace) {
        chain.push({ domain: node.domain, mechanism: node.matchMechanism, result: node.result });
      }
      return chain;
    }

    async verify(email, smtp = null) {
      const dto = new SpfDTO();
      const reports = readSpfReports(email);
      dto.ignoredReports = reports.ignored;
      dto.headerResult = reports.auth[0]?.result ?? reports.received[0]?.result ?? null;
      dto.reportedBy = (reports.auth[0] ? reports.auth[0].receiver : reports.received[0]?.receiver) ?? null;
      dto.source = smtp ? 'smtp' : 'headers';
      let session;
      if (smtp) {
        const helo = dns.mailboxDomain(smtp.helo?.trim());
        const envelope = envelopeFrom(smtp.mailFrom);
        const mailbox = envelope?.empty ? envelopeFrom(helo ? 'postmaster@' + helo : null) : envelope;
        session = { ipText: peerIp(smtp.ip), mailbox, helo, emptyEnvelope: envelope?.empty, mailboxSource: envelope?.empty ? 'HELO' : 'SMTP' };
      } else {
        session = inferSession(email.headers, reports);
      }
      const { ipText, ipSource, mailbox, helo, emptyEnvelope, mailboxSource } = session;
      dto.domain = mailbox?.domain ?? null;
      dto.mailbox = mailbox?.address ?? null;
      dto.senderIp = ipText ?? null;
      dto.ipSource = ipSource ?? null;
      dto.helo = helo ?? null;
      dto.mailboxSource = mailboxSource ?? null;
      if (mailbox && ipText) {
        const ip = clientIp(ipText);
        const budget = { terms: 0, voids: 0, ptr: null, log: dto.operations, context: null };
        dto.trace = await this.evaluateRecursive(ipText, dto.domain, 0, mailbox.address, { ip, mailbox, helo }, budget);
        dto.lookups = budget.terms;
        dto.voidLookups = budget.voids;
        const { record, rawDns, dnsCommand, result } = dto.trace;
        Object.assign(dto, { record, rawDns, dnsCommand, result: result.toLowerCase(), matchChain: this.getMatchChain(dto.trace) });
      } else {
        const missing = [];
        if (!mailbox) missing.push(emptyEnvelope ? 'the HELO name for the empty envelope sender' : 'the envelope sender domain');
        if (!ipText) missing.push('the sending IP');
        dto.error = 'Unable to check SPF without ' + missing.join(' and ') + '.';
        if (mailbox) {
          const budget = { terms: 0, voids: 0, ptr: null, log: dto.operations, context: { domain: dto.domain, token: null, depth: 0 } };
          try { Object.assign(dto, await this.fetchSPF(dto.domain, budget, false)); }
          catch (error) { dto.error += ' DNS lookup failed: ' + error.message; }
        }
      }
      if (dto.record) dto.mechanisms = dto.record.split(/ +/).slice(1).filter(Boolean);
      return dto;
    }
  }

  return { SpfValidator };
}));
