/* Reference engine: turns citations in app text into tappable links, extracts the exact
   subsection wording from the loaded reprints, and pulls defined terms verbatim. */
(function () {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ACT = { 'RT(AD)R': 'adr', 'RT(AD)A': 'rtadA', 'RT(A)A': 'rtaa', 'RT(A)R': 'rtar', 'RT(V)A': 'rtva', 'RT(V)R': 'rtvr', 'RTA': 'rta', 'RTC': 'rtc', 'CIA': 'cia', 'FPINEA': null };
  const SUB = '(?:\\([0-9A-Za-z]{1,4}\\))';
  const NUM = '\\d+[A-Z]{0,4}';
  const STOP = '(?![.]\\d)(?!\\s?(?:PU|km|months?|years?|days?|hours?|t\\b|%|g\\b))';
  const RE = new RegExp(
    '(?:\\b(RT\\(AD\\)R|RT\\(AD\\)A|RT\\(A\\)A|RT\\(A\\)R|RT\\(V\\)A|RT\\(V\\)R|RTA|RTC|CIA|FPINEA)\\s+)?' +
    '\\b(ss?|rr?)\\s(' + NUM + ')' + STOP +
    '(' + SUB + '*(?:(?:,\\s|\\sor\\s|\\sand\\s|–)' + SUB + ')*)' +
    '((?:(?:\\/|,\\s|\\sor\\s|\\sand\\s|–)' + NUM + STOP + SUB + '*)*)', 'g');

  /* ctx: { s: actId for bare "s", r: actId for bare "r" } */
  function linkify(text, ctx) {
    const t = String(text == null ? '' : text);
    let out = '', last = 0, m;
    RE.lastIndex = 0;
    while ((m = RE.exec(t))) {
      const [all, pfx, unit, num, subs, more] = m;
      const before = t.slice(Math.max(0, m.index - 12), m.index);
      out += esc(t.slice(last, m.index));
      last = m.index + all.length;
      if (/Act \d{4}\s$|Code\s$/.test(before) && !pfx) { out += esc(all); continue; }
      const act = pfx ? ACT[pfx] : (unit[0] === 's' ? ctx.s : ctx.r);
      if (!act) { out += `<span class="ref-x" title="Not loaded in this app">${esc(all)}</span>`; continue; }
      const pfxTxt = pfx ? pfx + ' ' : '';
      out += btn(act, num, subs, pfxTxt + unit + ' ' + num + subs);
      if (more) {
        const re2 = new RegExp('(\\/|,\\s|\\sor\\s|\\sand\\s|–)(' + NUM + ')(' + SUB + '*)', 'g');
        let k;
        while ((k = re2.exec(more))) { out += esc(k[1]) + btn(act, k[2], k[3], k[2] + k[3]); }
      }
    }
    return out + esc(t.slice(last));
  }
  function btn(act, n, sub, label) {
    return `<span role="button" tabindex="0" class="ref" data-act="${act}" data-n="${esc(n)}" data-sub="${esc(sub || '')}">${esc(label)}</span>`;
  }

  /* Legislation text: link "section N(x)" / "regulation N(x)", resolving a named Act if one precedes it. */
  /* Regulations cite their parent Act's sections as bare "section N" or "the Act section N". */
  const PARENT = { adr: 'rtadA', rtvr: 'rtva', rtar: 'rtaa', rtc: 'rta' };
  const IS_REG = { adr: 1, rtvr: 1, rtar: 1, rtc: 1 };
  function findTitle(name, titles) {
    if (titles[name]) return titles[name];
    const hit = Object.keys(titles).filter((k) => name.endsWith(k)).sort((x, y) => y.length - x.length)[0];
    return hit ? titles[hit] : null;
  }
  function linkifyLeg(text, actId, titles, has) {
    const t = String(text);
    const re = /(?:((?:The )?[A-Z][A-Za-z()’' ]+? (?:Act|Regulations|Code) \d{4}|The Criminal Code|the Act|RTA) )?\b(sections?|regulations?) (\d+[A-Z]{0,4})((?:\([0-9A-Za-z]{1,4}\))*)/g;
    const more = /^(,\s|\sor\s|\sand\s|\sto\s)(\d+[A-Z]{0,4})((?:\([0-9A-Za-z]{1,4}\))*)(?![.\d]|\s?(?:PU|km|months?|years?|days?|hours?|%))/;
    const after = /^ (?:of|in) (the |that |this )?((?:[A-Z][A-Za-z()’']*(?: |$))*?(?:Act|Regulations|Code)(?: \d{4})?(?: \(Commonwealth\))?|Act|Code|regulations)\b/;
    let out = '', last = 0, m;
    while ((m = re.exec(t))) {
      const start = m.index;
      out += esc(t.slice(last, start));
      let pos = start + m[0].length;
      const isReg = /^r/.test(m[2]);
      /* gather list continuations, e.g. "section 63, 67 or 67AD(6)" */
      const items = [];
      let k;
      while ((k = more.exec(t.slice(pos)))) { items.push({ sep: k[1], n: k[2], sub: k[3], at: pos, len: k[0].length }); pos += k[0].length; }
      let act;
      if (m[1]) {
        act = m[1] === 'the Act' ? PARENT[actId] || null : m[1] === 'RTA' ? 'rta' : findTitle(m[1], titles);
      } else {
        const tr = t.slice(pos).match(after);
        const before = t.slice(Math.max(0, start - 60), start);
        if (tr) {
          const det = tr[1] || '', name = tr[2];
          if (/^(Act|Code|regulations)$/.test(name)) act = det === 'this ' || (det === 'these ' && name === 'regulations') ? actId : det === 'the ' && name === 'Act' ? PARENT[actId] || null : null;
          else act = /Commonwealth/.test(name) ? null : findTitle(name, titles);
        } else if (/(?:Act|Regulations|Code)(?: \d{4})?(?: \(Commonwealth\))? $/.test(before)) {
          act = null;
        } else if (IS_REG[actId]) {
          act = isReg ? actId : PARENT[actId];
        } else {
          act = isReg ? null : actId;
        }
      }
      if (!act) { out += esc(t.slice(start, pos)); last = pos; re.lastIndex = pos; continue; }
      if (m[1]) out += esc(m[1]) + ' ';
      out += btn(act, m[3], m[4], m[2] + ' ' + m[3] + m[4]);
      last = start + m[0].length;
      for (const it of items) {
        if (has && !has(act, it.n)) break;
        out += esc(it.sep) + btn(act, it.n, it.sub, it.n + it.sub);
        last = it.at + it.len;
      }
      re.lastIndex = last;
    }
    return out + esc(t.slice(last));
  }

  /* Subsection extraction. spec examples: "(3)(c)", "(1A)", "(2)–(9)", "(3)(a), (b)". */
  const ROMAN = /^(i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii)$/;
  const L1 = /^\((\d+[A-Za-z]*)\)\s+(?![a-z,])/;
  const L2 = /^\(([a-z]{1,2})\)\s/;
  const L3 = /^\((i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii)\)\s/;
  function parseSpec(spec) {
    spec = (spec || '').trim();
    if (!spec) return null;
    const range = spec.match(/^\(([0-9A-Za-z]+)\)–\(([0-9A-Za-z]+)\)$/);
    if (range) return { range: [range[1], range[2]] };
    const parts = [];
    const head = spec.match(/^((?:\([0-9A-Za-z]+\))+)/);
    if (!head) return null;
    head[1].replace(/\(([0-9A-Za-z]+)\)/g, (x, p) => parts.push(p));
    const alts = [];
    const tail = spec.slice(head[1].length);
    tail.replace(/\(([0-9A-Za-z]+)\)/g, (x, p) => alts.push(p));
    return { parts, alts, prange: /^–\(/.test(tail) };
  }
  function findIdx(lines, from, to, label, re) {
    for (let i = from; i < to; i++) { const m = lines[i].match(re); if (m && m[1] === label) return i; }
    return -1;
  }
  function blockEnd(lines, i, to, kind) {
    for (let j = i + 1; j < to; j++) {
      const l = lines[j];
      if (L1.test(l)) return j;
      if (kind >= 2) { const a = l.match(L2); if (a && !ROMAN.test(a[1])) return j; }
      if (kind === 3 && L3.test(l)) return j;
      if (/^\[(Section|Regulation|Heading)/.test(l)) return j;
    }
    return to;
  }
  /* Returns { lines, hi: Set(indexes), whole: bool, found: bool } */
  function extract(text, spec) {
    const lines = text.split('\n');
    const all = { lines, hi: new Set(), whole: true, found: true };
    const p = parseSpec(spec);
    if (!p) return all;
    if (p.range) {
      const a = findIdx(lines, 0, lines.length, p.range[0], L1);
      const b = findIdx(lines, a + 1, lines.length, p.range[1], L1);
      if (a < 0 || b < 0) return Object.assign(all, { found: false });
      const e = blockEnd(lines, b, lines.length, 1);
      return withPenalty(lines, a, e, new Set(), p.range[0]);
    }
    const [p1, ...rest] = p.parts;
    if (!rest.length && p.alts.length && p.alts.every((x) => /^\d/.test(x))) {
      let out = [], hiU = new Set();
      [p1].concat(p.alts).forEach((lab, k) => {
        const r = extract(text, '(' + lab + ')');
        if (!r.found || r.whole) return;
        if (out.length) out.push('…');
        out = out.concat(r.lines);
      });
      return out.length ? { lines: out, hi: hiU, whole: false, found: true } : Object.assign(all, { found: false });
    }
    if (!/^\d/.test(p1)) {
      const i = findIdx(lines, 0, lines.length, p1, L2);
      if (i < 0) return Object.assign(all, { found: false });
      return { lines, hi: new Set(range(i, blockEnd(lines, i, lines.length, 2))), whole: true, found: true };
    }
    const s = findIdx(lines, 0, lines.length, p1, L1);
    if (s < 0) return Object.assign(all, { found: false });
    const e = blockEnd(lines, s, lines.length, 1);
    const hi = new Set();
    if (rest.length) {
      if (p.prange && p.alts.length === 1 && rest.length === 1) {
        const a = findIdx(lines, s + 1, e, rest[0], L2), b = findIdx(lines, s + 1, e, p.alts[0], L2);
        if (a >= 0 && b >= a) range(a, blockEnd(lines, b, e, 2)).forEach((x) => hi.add(x));
        return withPenalty(lines, s, e, hi, p1);
      }
      const targets = [rest[0]].concat(p.alts);
      targets.forEach((lab) => {
        const re = ROMAN.test(lab) && rest.length > 1 ? L3 : L2;
        let i = findIdx(lines, s + 1, e, lab, re);
        if (i < 0) return;
        let end = blockEnd(lines, i, e, re === L3 ? 3 : 2);
        if (rest[1] && lab === rest[0]) {
          const k = findIdx(lines, i + 1, end, rest[1], L3);
          if (k >= 0) { i = k; end = blockEnd(lines, k, end, 3); }
        }
        range(i, end).forEach((x) => hi.add(x));
      });
    }
    return withPenalty(lines, s, e, hi, p1);
  }
  function withPenalty(lines, s, e, hi, label) {
    let out = lines.slice(s, e);
    const hiOut = new Set([...hi].map((x) => x - s));
    if (!out.some((l) => /^Penalty/.test(l))) {
      const after = lines.slice(e), pen = [];
      for (let i = 0; i < after.length; i++) {
        if (!/^(Penalty (applicable|for an offence)|Modified penalty for an offence)/.test(after[i])) continue;
        let blk = [after[i]], j = i + 1;
        while (j < after.length && !L1.test(after[j]) && !/^(\[|Penalty|Modified)/.test(after[j])) blk.push(after[j++]);
        const joined = blk.join(' ');
        if (joined.includes('(' + label + ')')) pen.push(joined);
      }
      if (pen.length) out = out.concat(['…'], pen);
    }
    return { lines: out, hi: hiOut, whole: false, found: true };
  }
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);

  /* Defined term: from "<term> means|has the meaning|includes" to the start of the next definition. */
  function defExtract(text, term) {
    const t = text;
    const e = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, '[’\']');
    const start = new RegExp('(?:^|;\\s|—\\s|\\n)(?:The term )?(' + e + ')(,\\s[^;]{0,80}?,)?\\s(means|has the meaning|includes|—)', 'i');
    const m = t.match(start);
    if (!m) return null;
    const from = m.index + m[0].indexOf(m[1]);
    const rest = t.slice(from + m[1].length);
    const nxt = rest.search(/;\s(?=(?:The term )?[a-zA-Z][\w’'()\-, ]{0,70}?\s(?:means|has the meaning|includes|—\n))/);
    let body = nxt >= 0 ? rest.slice(0, nxt + 1) : rest.split(/\n\[/)[0];
    body = body.split(/\n\(\d+[A-Za-z]*\)\s/)[0];
    return (m[1] + body).replace(/;$/, '.').trim();
  }

  window.REFS = { linkify, linkifyLeg, extract, defExtract, esc };
})();
