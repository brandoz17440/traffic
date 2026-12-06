/* Officer Traffic Assist: app shell, router and views. */
(function () {
  'use strict';
  const APP_VERSION = '1.2.0';
  const { OFF, POW, POL, PU } = window.LIB;
  const PROC = window.PROC || [];
  const WF = window.WORKFLOWS;
  const S = window.SIGNS;
  const R = window.REFS;
  const G = window.GLOSS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = R.esc;
  const money = (pu) => '$' + (pu * PU).toLocaleString('en-AU');
  const view = $('#view');

  /* ── storage (best effort) ── */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('ota.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('ota.' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  const favs = () => store.get('favs', []);
  const isFav = (type, id) => favs().some((f) => f.type === type && f.id === id);
  function toggleFav(type, id, label) {
    let f = favs();
    if (isFav(type, id)) f = f.filter((x) => !(x.type === type && x.id === id));
    else f.unshift({ type, id, label });
    store.set('favs', f.slice(0, 60));
    return isFav(type, id);
  }
  function addRecent(type, id, label) {
    let r = store.get('recent', []).filter((x) => !(x.type === type && x.id === id));
    r.unshift({ type, id, label, t: Date.now() });
    store.set('recent', r.slice(0, 12));
  }
  const answersMem = {};

  /* ── zoom lock (pinch and double-tap) ── */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((ev) => document.addEventListener(ev, (e) => e.preventDefault(), { passive: false }));
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 || (e.scale && e.scale !== 1)) e.preventDefault(); }, { passive: false });
  let lastTouch = 0;
  document.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - lastTouch < 300 && !e.target.closest('button, a, input, select, textarea, [role="button"], label')) e.preventDefault();
    lastTouch = now;
  }, { passive: false });

  /* ── theme and text size ── */
  function applyTheme() {
    const t = store.get('theme', 'auto');
    if (t === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', t);
  }
  const SIZES = [0.9, 1, 1.15, 1.3, 1.5];
  function applySize() { document.documentElement.style.setProperty('--tfs', SIZES[store.get('tfs', 1)] || 1); }
  function bumpSize(d) { const i = Math.max(0, Math.min(SIZES.length - 1, store.get('tfs', 1) + d)); store.set('tfs', i); applySize(); }
  applyTheme(); applySize();
  $('#themeBtn').innerHTML = S.moon;
  $('#themeBtn').addEventListener('click', () => {
    const cur = store.get('theme', 'auto');
    const dark = cur === 'dark' || (cur === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    store.set('theme', dark ? 'light' : 'dark');
    applyTheme();
  });
  $('#aboutBtn').innerHTML = S.info;
  $('#aboutBtn').addEventListener('click', () => go('#/about'));
  $('.brand').insertAdjacentHTML('afterbegin', S.brand);
  $('.back').innerHTML = S.back;
  $('.back').addEventListener('click', () => (history.length > 1 ? history.back() : go('#/')));

  function go(h) { if (location.hash === h) render(); else location.hash = h; }
  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
    setTimeout(() => t.remove(), 2200);
  }

  /* ── legislation data ── */
  let LEG = null, LEGP = null;
  const TITLES = {};
  function loadLeg() {
    if (LEG) return Promise.resolve(LEG);
    if (!LEGP) {
      LEGP = fetch('data/legislation.json').then((r) => r.json()).then((d) => {
        const byId = {};
        d.acts.forEach((a) => {
          a.idx = {};
          a.sections.forEach((s, i) => { s.i = i; s.lc = (s.h + ' ' + s.t).toLowerCase(); if (!(s.n in a.idx)) a.idx[s.n] = s; });
          byId[a.id] = a;
          TITLES[a.title] = a.id;
        });
        TITLES['The Criminal Code'] = 'cc'; TITLES['Criminal Code'] = 'cc';
        LEG = { acts: d.acts, byId };
        return LEG;
      });
    }
    return LEGP;
  }
  const secHref = (ref) => { const [a, n] = ref.split(':'); return `#/sec/${a}/${encodeURIComponent(n)}`; };
  const getSec = (act, n) => LEG && LEG.byId[act] && LEG.byId[act].idx[n];
  const hasSec = (act, n) => !!getSec(act, n);
  function citeOf(act, n, sub) {
    const a = LEG && LEG.byId[act];
    if (!a) return n + (sub || '');
    return `${a.short} ${/^Sch/.test(n) ? '' : a.unit + ' '}${n}${sub || ''}`;
  }

  /* reference context: which Act a bare "s 12" or "r 12" means */
  const UNIT = { rta: 's', rtaa: 's', rtadA: 's', rtva: 's', cia: 's', bail: 's', cc: 's', adr: 'r', rtvr: 'r', rtar: 'r', rtc: 'r' };
  const CAT = { licence: { s: 'rta', r: 'adr' }, vehicle: { s: 'rtva', r: 'rtvr' }, drink: { s: 'rta', r: 'adr' }, crash: { s: 'rta', r: 'adr' }, code: { s: 'rta', r: 'rtc' } };
  function ctxFor(ref, cat) { const a = ref.split(':')[0]; const c = Object.assign({}, CAT[cat] || CAT.drink); c[UNIT[a]] = a; return c; }
  const L = (t, ctx) => R.linkify(t, ctx || CAT.drink);

  /* formatted legislation lines, with highlight and in-text links */
  function fmtLines(lines, hi, act) {
    const merged = [], hiM = new Set();
    lines.forEach((ln, i) => {
      const prev = merged[merged.length - 1];
      if (merged.length && (/^\([0-9A-Za-z]{1,4}\)(,|\s(or|and)\s)/.test(ln) || (/^(Table|Column|Item) (to|in|of)\b/.test(ln) && !/[.;:—]$/.test(prev)))) { merged[merged.length - 1] += ' ' + ln; if (hi && hi.has(i)) hiM.add(merged.length - 1); return; }
      merged.push(ln); if (hi && hi.has(i)) hiM.add(merged.length - 1);
    });
    return merged.map((ln, i) => {
      let cls = '';
      if (/^\(\d+[A-Za-z]*\)/.test(ln)) cls = '';
      else if (/^\((i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii)\)/.test(ln)) cls = 'ind2';
      else if (/^\([a-z]{1,2}\)/.test(ln)) cls = 'ind1';
      else if (/^\([A-Z]{1,2}\)/.test(ln)) cls = 'ind3';
      if (/^(Penalty|Modified penalty|Summary conviction penalty)/.test(ln)) cls = 'pen';
      if (/^\[/.test(ln)) cls = 'note';
      if (ln === '…') cls = 'gap';
      if (hiM.has(i)) cls += ' hl-line';
      return `<p class="${cls}">${R.linkifyLeg(ln, act, TITLES, hasSec)}</p>`;
    }).join('');
  }
  function sliceOf(ref, sub) {
    const [act, n] = ref.split(':');
    const s = getSec(act, n);
    if (!s) return null;
    const ex = R.extract(s.t, sub);
    return { act, n, s, ex };
  }
  function wordingHtml(w) {
    if (!w || !w.length || !LEG) return '';
    return w.map(([ref, sub], i) => {
      const x = sliceOf(ref, sub);
      const [act, n] = ref.split(':');
      const label = citeOf(act, n, sub);
      if (!x) return `<div class="wording"><div class="wh">Wording · ${esc(label)}</div><p class="when">Not loaded in this app. Check legislation.wa.gov.au.</p></div>`;
      const body = `<div class="wt txt">${fmtLines(x.ex.lines, x.ex.hi, act)}</div>`;
      const open = `<span role="button" tabindex="0" class="ref" data-act="${act}" data-n="${esc(n)}" data-sub="${esc(sub || '')}">Open</span>`;
      if (i === 0) return `<div class="wording"><div class="wh"><span>Wording · ${esc(label)}${sub ? '' : ' (whole provision)'}</span>${open}</div><div class="clampbox">${body}</div><button type="button" class="more" hidden>Show all</button></div>`;
      return `<details class="wording"><summary>Wording · ${esc(label)}</summary>${body}<div class="wh" style="justify-content:flex-end">${open}</div></details>`;
    }).join('');
  }
  function defsHtml(keys) {
    if (!keys || !keys.length) return '';
    return `<div class="defs"><span class="dl">Defined terms</span>${keys.filter((k) => G[k]).map((k) => `<span role="button" tabindex="0" class="gl" data-g="${k}">${esc(G[k].term)}</span>`).join('')}</div>`;
  }

  /* ── bottom sheet ── */
  const sheet = document.createElement('div');
  sheet.className = 'sheet-bg'; sheet.hidden = true;
  sheet.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shT">
    <div class="sheet-h"><button type="button" class="sh-back" aria-label="Back">${S.back}</button><div class="sh-t" id="shT"></div><button type="button" class="sh-x" aria-label="Close">✕</button></div>
    <div class="sheet-b"></div>
    <div class="sheet-f"><button type="button" class="btn alt sh-whole">Whole section</button><a class="btn alt sh-open">Open page</a>
      <span class="sizer"><button type="button" class="btn alt sh-sm" aria-label="Smaller text">A−</button><button type="button" class="btn alt sh-lg" aria-label="Larger text">A+</button></span></div></div>`;
  document.body.appendChild(sheet);
  let stack = [];
  function openSheet(entry, push) {
    if (!LEG) { loadLeg().then(() => openSheet(entry, push)); return; }
    stack = push ? stack.concat([entry]) : [entry];
    drawSheet();
    sheet.hidden = false;
    document.documentElement.classList.add('noscroll');
  }
  function closeSheet() { sheet.hidden = true; stack = []; document.documentElement.classList.remove('noscroll'); }
  function drawSheet() {
    const e = stack[stack.length - 1];
    const t = $('.sh-t', sheet), b = $('.sheet-b', sheet);
    $('.sh-back', sheet).style.visibility = stack.length > 1 ? 'visible' : 'hidden';
    let act, n, sub, s, lines, hi, meta = '', canWhole = false;
    if (e.type === 'gl') {
      const g = G[e.key];
      [act, n] = g.ref.split(':');
      s = getSec(act, n);
      t.innerHTML = `<span class="cite">${esc(citeOf(act, n, g.sub || ''))}</span><b>${esc(g.term)}</b>`;
      if (!s) { b.innerHTML = '<p>Not loaded in this app.</p>'; return; }
      if (g.def) {
        const d = R.defExtract(s.t, g.def);
        lines = d ? d.split('\n') : s.t.split('\n');
        hi = new Set();
      } else {
        const ex = R.extract(s.t, g.sub); lines = ex.lines; hi = ex.hi;
      }
      canWhole = !e.whole;
      if (e.whole) { lines = s.t.split('\n'); hi = new Set(); }
      meta = `${LEG.byId[act].title} · ${/^Sch/.test(n) ? n : LEG.byId[act].unit + ' ' + n} ${s.h}`;
    } else {
      act = e.act; n = e.n; sub = e.sub || '';
      s = getSec(act, n);
      const a = LEG.byId[act];
      t.innerHTML = `<span class="cite">${esc(citeOf(act, n, sub))}</span><b>${esc(s ? s.h : 'Not in the loaded text')}</b>`;
      if (!s) {
        b.innerHTML = a && a.partial
          ? `<p>This app holds selected provisions of the ${esc(a.title)} only, and ${esc(citeOf(act, n))} is not one of them.</p><p><a href="https://www.legislation.wa.gov.au" target="_blank" rel="noopener">Open legislation.wa.gov.au</a></p>`
          : `<p>${esc(citeOf(act, n))} does not appear in the loaded reprint${a ? ` of the ${esc(a.title)} (as at ${esc(a.asAt)})` : ''}. Check legislation.wa.gov.au for historical versions.</p><p><a href="https://www.legislation.wa.gov.au" target="_blank" rel="noopener">Open legislation.wa.gov.au</a></p>`;
        $('.sh-whole', sheet).hidden = true; $('.sh-open', sheet).hidden = true; return;
      }
      let ex = R.extract(s.t, sub);
      if (e.whole) {
        const want = new Set(ex.hi.size ? [...ex.hi].map((k) => ex.lines[k]) : (sub ? ex.lines.filter((l) => l !== '…') : []));
        const all = s.t.split('\n');
        ex = { lines: all, hi: new Set(all.map((l, k) => (want.has(l) ? k : -1)).filter((k) => k >= 0)), whole: true };
      }
      lines = ex.lines; hi = ex.hi; canWhole = !ex.whole;
      meta = `${a.title} · As at ${a.asAt}${s.c ? ' · ' + s.c : ''}${!ex.whole && sub ? ` · showing ${/^\(\d/.test(sub) ? (a.unit === 'r' ? 'subregulation ' : 'subsection ') : ''}${sub}` : ''}`;
    }
    b.innerHTML = `<p class="meta">${esc(meta)}</p><div class="txt">${fmtLines(lines, hi, act)}</div>`;
    $('.sh-whole', sheet).hidden = !canWhole;
    $('.sh-open', sheet).hidden = false;
    $('.sh-open', sheet).href = `#/sec/${act}/${encodeURIComponent(n)}`;
    b.scrollTop = 0;
    const h = $('.hl-line', b); if (h && e.whole) h.scrollIntoView({ block: 'center' });
  }
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet || e.target.closest('.sh-x')) return closeSheet();
    if (e.target.closest('.sh-back')) { stack.pop(); drawSheet(); return; }
    if (e.target.closest('.sh-whole')) { stack[stack.length - 1] = Object.assign({}, stack[stack.length - 1], { whole: true }); drawSheet(); return; }
    if (e.target.closest('.sh-open')) { closeSheet(); return; }
    if (e.target.closest('.sh-sm')) return bumpSize(-1);
    if (e.target.closest('.sh-lg')) return bumpSize(1);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !sheet.hidden) closeSheet();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.ref, .gl')) { e.preventDefault(); e.target.click(); }
  });
  /* refs and defined terms anywhere: capture phase so they never toggle a parent option */
  document.addEventListener('click', (e) => {
    const r = e.target.closest('.ref');
    const g = !r && e.target.closest('.gl');
    if (!r && !g) return;
    e.preventDefault(); e.stopPropagation();
    const inSheet = !!e.target.closest('.sheet');
    if (r) openSheet({ type: 'ref', act: r.dataset.act, n: r.dataset.n, sub: r.dataset.sub }, inSheet);
    else openSheet({ type: 'gl', key: g.dataset.g }, inSheet);
  }, true);
  window.addEventListener('hashchange', () => { if (!sheet.hidden) closeSheet(); });

  /* ── header state ── */
  function setTop(back) { $('.top').classList.toggle('has-back', !!back); }
  function spinner() { view.innerHTML = '<div class="spinner"></div>'; }

  /* ════════ HOME ════════ */
  function vHome() {
    setTop(false);
    const f = favs(), r = store.get('recent', []);
    const tiles = WF.map((w) => `<a class="tile" href="#/wf/${w.id}">${S[w.sign]}<b>${esc(w.title)}</b><span>${esc(w.sub)}</span></a>`).join('');
    const tools = [
      ['#/rego', S.rego, 'Rego Check Hub'], ['#/search', S.search, 'Legislation search'],
      ['#/calc', S.calc, 'Penalty calculator'], ['#/classes', S.classes, 'Licence classes']
    ].map(([h, svg, t]) => `<a class="tool" href="${h}">${svg}<b>${t}</b></a>`).join('');
    const item = (x) => `<a href="${favHref(x)}"><span class="cite">${esc(favTag(x))}</span><span class="t">${esc(x.label)}</span></a>`;
    view.innerHTML = `
      <h1>Roadside workflows</h1>
      <p class="lead">Answer the prompts. Get offences, sections, penalties and powers from the loaded WA legislation. Tap any section number or defined term to read its exact wording.</p>
      <div class="tiles">${tiles}</div>
      <h2>Roadside procedures</h2><div class="tools">${PROC.map((p) => `<a class="tool" href="#/proc/${p.id}">${S[p.sign] || ''}<b>${esc(p.title)}</b></a>`).join('')}</div>
      <h2>Tools</h2><div class="tools">${tools}</div>
      <h2>Favourites</h2><div class="list">${f.length ? f.map(item).join('') : '<div class="empty">Tap ☆ on a workflow, offence or section to pin it here.</div>'}</div>
      <h2>Recent</h2><div class="list">${r.length ? r.map(item).join('') : '<div class="empty">Nothing yet.</div>'}</div>
      <p class="foot-note">Unofficial reference tool built from WA legislation reprints. Not a WA Police Force product. Check currency on legislation.wa.gov.au. <a href="#/about">Sources and versions</a>.</p>`;
  }
  function favHref(x) { return x.type === 'wf' ? `#/wf/${x.id}` : x.type === 'proc' ? `#/proc/${x.id}` : x.type === 'sec' ? secHref(x.id) : `#/off/${x.id}`; }
  function favTag(x) { return x.type === 'wf' ? 'FLOW' : x.type === 'proc' ? 'PROC' : x.type === 'sec' ? x.id.split(':')[0].toUpperCase() + ' ' + x.id.split(':')[1] : (OFF[x.id] ? OFF[x.id].cite.split(' ').slice(0, 3).join(' ') : 'OFF'); }

  /* ════════ WORKFLOW ════════ */
  function vWorkflow(id) {
    const w = WF.find((x) => x.id === id);
    if (!w) return vNotFound();
    setTop(true);
    spinner();
    loadLeg().then(() => drawWorkflow(w)).catch(() => drawWorkflow(w));
  }
  function drawWorkflow(w) {
    const id = w.id;
    addRecent('wf', id, w.title);
    const a = answersMem[id] || (answersMem[id] = {});
    const ctx = CAT[id];
    view.innerHTML = `
      <div class="wf-head">${S[w.sign]}<div><h1>${esc(w.title)}</h1><div class="lead" style="margin:0">${esc(w.sub)}</div></div>
      <button class="star ink" aria-pressed="${isFav('wf', id)}" title="Favourite" data-fav>${isFav('wf', id) ? '★' : '☆'}</button></div>
      <form id="wfForm" onsubmit="return false"></form>
      <div class="wf-actions"><button class="btn alt" type="button" id="reset">Reset answers</button><button class="btn alt" type="button" id="print">Print / save PDF</button></div>
      <div id="results"></div>
      <div class="dock"><button class="btn hv" id="toRes" type="button">View results</button></div>`;
    $('[data-fav]').addEventListener('click', (e) => { const on = toggleFav('wf', id, w.title); e.target.textContent = on ? '★' : '☆'; e.target.setAttribute('aria-pressed', on); });
    $('#reset').addEventListener('click', () => { answersMem[id] = {}; drawWorkflow(w); window.scrollTo(0, 0); });
    $('#print').addEventListener('click', () => window.print());
    $('#toRes').addEventListener('click', () => $('#results').scrollIntoView({ behavior: 'smooth' }));
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((ents) => ents.forEach((en) => $('.dock') && $('.dock').classList.toggle('off', en.isIntersecting || en.boundingClientRect.top < 0)));
      io.observe($('#results'));
    }
    const form = $('#wfForm');
    const draw = () => {
      form.innerHTML = w.questions.filter((q) => !q.show || q.show(a)).map((q) => qHtml(q, a[q.id], ctx)).join('');
      drawResults();
    };
    const drawResults = () => {
      const r = w.assess(a);
      const n = r.off.length;
      $('#toRes').textContent = n ? `View results · ${n} offence${n > 1 ? 's' : ''}` : 'View results';
      $('#results').innerHTML = resultsHtml(r, id);
      bindCards($('#results'));
    };
    form.addEventListener('click', (e) => {
      const b = e.target.closest('.opt'); if (!b) return;
      const q = w.questions.find((x) => x.id === b.dataset.q);
      if (q.type === 'many') {
        const cur = new Set(a[q.id] || []);
        cur.has(b.dataset.v) ? cur.delete(b.dataset.v) : cur.add(b.dataset.v);
        a[q.id] = [...cur];
      } else {
        a[q.id] = a[q.id] === b.dataset.v ? undefined : b.dataset.v;
      }
      w.questions.forEach((x) => { if (x.show && !x.show(a)) delete a[x.id]; });
      draw();
    });
    const visible = () => w.questions.filter((q) => !q.show || q.show(a)).map((q) => q.id).join(',');
    form.addEventListener('input', (e) => {
      if (!e.target.matches('.num')) return;
      const before = visible();
      a[e.target.dataset.q] = e.target.value;
      if (visible() === before) { drawResults(); return; }
      w.questions.forEach((x) => { if (x.show && !x.show(a)) delete a[x.id]; });
      const qid = e.target.dataset.q;
      draw();
      const el = form.querySelector(`.num[data-q="${qid}"]`);
      if (el) { el.focus(); try { const n = String(el.value).length; el.setSelectionRange(n, n); } catch (err) { /* number inputs refuse selection ranges */ } }
    });
    draw();
  }
  function qHtml(q, val, ctx) {
    const help = q.help ? `<p class="help">${L(q.help, ctx)}</p>` : '';
    const defs = defsHtml(q.defs);
    if (q.type === 'num') {
      return `<div class="q"><label for="q_${q.id}">${L(q.q, ctx)}</label>${help}<input class="num" id="q_${q.id}" data-q="${q.id}" type="number" inputmode="decimal" step="${q.step}" min="${q.min}" max="${q.max}" value="${esc(val || '')}" placeholder="e.g. 0.085">${defs}</div>`;
    }
    const sel = (v) => (q.type === 'many' ? (val || []).includes(v) : val === v);
    const opts = q.opts.map(([v, l, h]) => `<button type="button" class="opt" data-q="${q.id}" data-v="${v}" aria-pressed="${sel(v)}">${L(l, ctx)}${h ? `<small>${L(h, ctx)}</small>` : ''}</button>`).join('');
    return `<div class="q"><div class="ql">${L(q.q, ctx)}${q.type === 'many' ? ' <small class="muted">(tick all that apply)</small>' : ''}</div>${help}<div class="opts ${q.type === 'many' ? 'many' : ''}">${opts}</div>${defs}</div>`;
  }
  function resultsHtml(r, wfId) {
    const ctx = CAT[wfId];
    let h = `<div class="res-h"><h2 style="margin:0">Offences</h2><div class="bar"></div></div>`;
    h += r.off.length ? r.off.map((o) => offCard(o, ctx)).join('') : `<div class="card inf"><div class="cb">${esc(r.none || 'Answer the prompts above.')}</div></div>`;
    if (r.pow && r.pow.length) h += `<div class="res-h"><h2 style="margin:0">Powers</h2><div class="bar"></div></div>` + r.pow.map((p) => powCard(p)).join('');
    if (r.info && r.info.length) h += `<div class="res-h"><h2 style="margin:0">Notes</h2><div class="bar"></div></div><div class="card inf"><div class="cb"><ul class="notes ink">${r.info.map((i) => `<li>${L(i, ctx)}</li>`).join('')}</ul></div></div>`;
    if (r.pol && r.pol.length) h += `<div class="res-h"><h2 style="margin:0">Policy and practice</h2><div class="bar"></div></div>` + r.pol.map((k) => polCard(POL[k], ctx)).join('');
    return h;
  }

  /* ── offence card ── */
  function fineTxt(min, max) {
    if (min == null && max == null) return '';
    if (min != null && max != null) return `${min}–${max} PU <span class="dollar">${money(min)}–${money(max)}</span>`;
    if (max != null) return `up to ${max} PU <span class="dollar">${money(max)}</span>`;
    return `min ${min} PU <span class="dollar">${money(min)}</span>`;
  }
  function penRows(d, hl, ctx) {
    if (!d.pen) return '';
    const rows = d.pen.map((p) => {
      const fine = fineTxt(p.min, p.max);
      const imp = p.imp ? (fine ? L(p.imp, ctx) : 'Imprisonment ' + L(p.imp, ctx)) : '';
      const parts = [fine, imp, p.note ? L(p.note, ctx) : ''].filter(Boolean).join(' ');
      return `<tr class="${hl && hl === p.l ? 'hl' : ''}"><td><b>${L(p.l, ctx)}</b></td><td>${parts || '-'}</td><td>${p.disq ? L(p.disq, ctx) : '-'}</td></tr>`;
    }).join('');
    return `<div class="scroll-x"><table class="pen"><thead><tr><th>${d.penSrc ? 'Penalty (' + L(d.penSrc, ctx) + ')' : 'Penalty'}</th><th>Fine / jail</th><th>Disqualification</th></tr></thead><tbody>${rows}</tbody></table></div>${d.disqAll ? `<p class="when"><b>${L(d.disqAll, ctx)}</b></p>` : ''}`;
  }
  function tableHtml(d, o) {
    const t = d.table; if (!t) return '';
    let col = o && o.col != null ? o.col : -1;
    if (t.cols[0] === 'Second') col = col - 1;
    const bac = o && o.bac != null && !isNaN(o.bac) ? o.bac : null;
    const head = `<tr><th>BAC</th>${t.cols.map((c) => `<th>${c}</th>`).join('')}</tr>`;
    const body = t.rows.map((r) => {
      const rowHit = bac != null && bac >= r.lo && bac < r.hi;
      return `<tr><td><b>${esc(r.band)}</b></td>${r.c.map((c, i) => `<td class="${rowHit && i === col ? 'hl' : ''}">${c[0] == null ? 'up to ' : c[0] + '–'}${c[1]} PU<br><span class="dollar">${c[0] == null ? '' : money(c[0]) + '–'}${money(c[1])}</span><br>Disq ≥ ${esc(c[2])}</td>`).join('')}</tr>`;
    }).join('');
    return `<div class="scroll-x"><table class="pen">${head}${body}</table></div>`;
  }
  function dpHtml(d, o, ctx) {
    if (!d.dp) return '';
    const hol = o && o.hol;
    if (d.dp.bands) {
      const bac = o && o.bac;
      const band = bac != null ? (bac < 0.06 ? 0 : bac < 0.07 ? 1 : 2) : -1;
      return d.dp.bands.map((b, i) => `<span class="chip dp${i === band ? ' on' : ''}">Demerits ${esc(b.band)}: <b>${hol ? b.hol : b.n}</b>${hol ? ' (holiday)' : ` <small>(holiday ${b.hol})</small>`}</span>`).join('') + `<span class="chip">Source: ${L(d.dp.src, ctx)}</span>`;
    }
    const n = hol && d.dp.hol ? d.dp.hol : d.dp.n;
    return `<span class="chip dp">Demerits <b>${n}</b>${d.dp.hol ? (hol ? ' (holiday)' : ` <small>(holiday ${d.dp.hol})</small>`) : ''} · ${L(d.dp.src, ctx)}</span>`;
  }
  function citeChip(ref, cite) {
    const [act, n] = ref.split(':');
    const m = cite.match(/\d+[A-Z]*((?:\([0-9A-Za-z]+\))*)/);
    const sub = m ? (m[1].match(/^\([0-9A-Za-z]+\)/) || [''])[0] : '';
    return `<span role="button" tabindex="0" class="cite ref" data-act="${act}" data-n="${esc(n)}" data-sub="${esc(sub)}">${esc(cite)}</span>`;
  }
  function offCard(o, wctx) {
    const d = OFF[o.id]; if (!d) return '';
    const ctx = ctxFor(d.ref, d.cat);
    const mp = o.mp != null ? o.mp : (o.heavy && d.mpHeavy ? d.mpHeavy : d.mp);
    const mpChip = mp ? `<span class="chip mp">Infringement <b>${mp} PU · ${money(mp)}</b></span><span class="chip">${L(d.mpSrc, ctx)}</span>`
      : d.mpSrc ? `<span class="chip">${L(d.mpSrc, ctx)}</span>` : '';
    const notes = [].concat(o.mpNote ? [o.mpNote] : [], d.notes || []);
    return `<article class="card off">
      <div class="ch">${citeChip(d.ref, d.cite)}<h3>${esc(d.title)}</h3><button class="star" data-favoff="${o.id}" aria-pressed="${isFav('off', o.id)}" title="Favourite">${isFav('off', o.id) ? '★' : '☆'}</button></div>
      <div class="cb">
        ${o.why ? `<p class="why">${L(o.why, wctx || ctx)}</p>` : ''}
        <p class="when"><b class="lbl">In short</b> ${L(d.when, ctx)}</p>
        ${wordingHtml(d.w)}
        ${defsHtml(d.defs)}
        ${penRows(d, o.hl, ctx)}${tableHtml(d, o)}
        <div class="chips">${mpChip}${dpHtml(d, o, ctx)}
          ${d.arrest ? `<span class="chip ar">⚑ ${L(d.arrest, ctx)}</span>` : ''}
          ${d.impound ? `<span class="chip im">⛍ ${L(d.impound, ctx)}</span>` : ''}</div>
        ${notes.length ? `<ul class="notes">${notes.map((n) => `<li>${L(n, ctx)}</li>`).join('')}</ul>` : ''}
        <div class="foot"><a class="lnk" href="${secHref(d.ref)}">Open full ${esc(citeOf(...d.ref.split(':')))}</a></div>
      </div></article>`;
  }
  function powCard(id) {
    const p = POW[id]; if (!p) return '';
    const ctx = ctxFor(p.ref, 'drink');
    return `<article class="card pow"><div class="ch">${citeChip(p.ref, p.cite)}<h3>${esc(p.title)}</h3></div>
      <div class="cb"><p class="when"><b class="lbl">In short</b> ${L(p.txt, ctx)}</p>${wordingHtml(p.w)}${defsHtml(p.defs)}
      <div class="foot"><a class="lnk" href="${secHref(p.ref)}">Open full ${esc(citeOf(...p.ref.split(':')))}</a></div></div></article>`;
  }

  /* ── policy, procedure and unverified content (28 Weeks) ── */
  const TAG = {
    pol: 'WAPOL policy or procedure, copied from 28 Weeks of Legislation. Not legislation.',
    unv: 'From 28 Weeks of Legislation. Not verified against the legislation loaded in this app.'
  };
  const plain = (t) => esc(t);
  function chkHtml(t, ctx) { return t ? `<div class="chk"><b>Loaded legislation</b> ${L(t, ctx)}</div>` : ''; }
  function blocksHtml(blocks) {
    return (blocks || []).map((b) => `${b.h ? `<h4>${esc(b.h)}</h4>` : ''}${b.p ? `<p>${plain(b.p)}</p>` : ''}${b.items ? `<ul class="notes ink">${b.items.map((i) => `<li>${plain(i)}</li>`).join('')}</ul>` : ''}`).join('');
  }
  function polCard(e, ctx) {
    if (!e) return '';
    const kind = e.kind === 'unv' ? 'unv' : 'pol';
    return `<article class="card ${kind}"><div class="ch"><span class="cite src">${esc(e.src)}</span><h3>${esc(e.title)}</h3></div>
      <div class="cb"><p class="poltag">${TAG[kind]}</p>${blocksHtml(e.blocks)}${chkHtml(e.chk, ctx)}</div></article>`;
  }
  function scriptCard(sec, ctx) {
    return `<article class="card pol"><div class="ch"><span class="cite src">${esc(sec.src)}</span><h3>${esc(sec.title)}</h3></div><div class="cb"><p class="poltag">${TAG.pol}</p>
      ${sec.items.map((it) => `<div class="script"><div class="sh"><b>${esc(it.h)}</b>${it.refs ? `<span>${L(it.refs, ctx)}</span>` : ''}</div><blockquote>${esc(it.text)}</blockquote>${chkHtml(it.chk, ctx)}</div>`).join('')}</div></article>`;
  }
  function guideCard(sec, ctx) {
    return `<article class="card pol"><div class="ch"><span class="cite src">${esc(sec.src)}</span><h3>Field guide</h3></div><div class="cb"><p class="poltag">${TAG.pol}</p>${sec.note ? `<p class="when">${esc(sec.note)}</p>` : ''}
      ${sec.groups.map((g) => `<h4 class="gh">${esc(g.h)}</h4>${g.rows.map((r) => `<details class="fg${r.chk ? ' flag' : ''}"><summary><span class="fgn">${esc(r.n)}${r.chk ? ' <span class="flagdot" title="Differs from loaded legislation">!</span>' : ''}</span><span class="fgm"><span class="chip">${L(r.leg, ctx)}</span><span class="chip">${esc(r.act)}</span><span class="chip sz ${r.sz === 'Yes' ? 'yes' : 'no'}">Seize: ${esc(r.sz)}</span></span></summary><p>${esc(r.d)}</p>${chkHtml(r.chk, ctx)}</details>`).join('')}`).join('')}</div></article>`;
  }
  function factsCard(sec, ctx) {
    return `<article class="card inf"><div class="ch"><h3>${esc(sec.title)}</h3></div><div class="cb"><ul class="notes ink">${sec.items.map((i) => `<li>${L(i, ctx)}</li>`).join('')}</ul></div></article>`;
  }

  function bindCards(root) {
    $$('[data-favoff]', root).forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.favoff; const on = toggleFav('off', id, OFF[id].title);
      b.textContent = on ? '★' : '☆'; b.setAttribute('aria-pressed', on);
    }));
    requestAnimationFrame(() => $$('.clampbox', root).forEach((c) => {
      const more = c.nextElementSibling;
      if (c.scrollHeight > c.clientHeight + 4) { more.hidden = false; more.onclick = () => { const op = c.classList.toggle('open'); more.textContent = op ? 'Show less' : 'Show all'; }; }
      else c.classList.add('open');
    }));
  }

  /* ════════ SINGLE OFFENCE ════════ */
  function vOffence(id) {
    const d = OFF[id]; if (!d) return vNotFound();
    setTop(true); spinner();
    loadLeg().then(() => {
      addRecent('off', id, d.title);
      view.innerHTML = offCard({ id });
      bindCards(view);
    });
  }

  /* ════════ SECTION VIEWER ════════ */
  function vSection(actId, n) {
    setTop(true); spinner();
    loadLeg().then((LG) => {
      const a = LG.byId[actId];
      const s = a && a.idx[n];
      if (!s) {
        view.innerHTML = `<div class="leg"><h1>${esc(citeOf(actId, n))}</h1><p>This provision is not in the loaded text${a && a.partial ? ' (only selected provisions of this instrument are loaded)' : ''}.</p><p><a href="https://www.legislation.wa.gov.au" target="_blank" rel="noopener">Open legislation.wa.gov.au</a></p></div>`;
        return;
      }
      const key = actId + ':' + n;
      addRecent('sec', key, `${a.short} ${a.unit} ${n}: ${s.h}`);
      const prev = a.sections[s.i - 1], next = a.sections[s.i + 1];
      const pre = /^Sch/.test(s.n) ? '' : a.unit + ' ';
      view.innerHTML = `<article class="leg">
        <div class="meta">${esc(a.title)} · As at ${esc(a.asAt)} · PCO ${esc(a.pco)}${a.partial ? ' · selected provisions only' : ''}</div>
        <div style="display:flex;gap:10px;align-items:flex-start"><h1 style="flex:1">${esc(pre + s.n)} ${esc(s.h)}</h1>
        <button class="star ink" data-favsec aria-pressed="${isFav('sec', key)}">${isFav('sec', key) ? '★' : '☆'}</button></div>
        ${s.c ? `<div class="ctx">${esc(s.c)}</div>` : ''}
        <div class="sizer" style="margin-bottom:8px"><button type="button" class="btn alt" data-sz="-1" aria-label="Smaller text">A−</button><button type="button" class="btn alt" data-sz="1" aria-label="Larger text">A+</button></div>
        <div class="txt">${fmtLines(s.t.split('\n'), null, actId)}</div>
        <div class="nav">${prev ? `<a class="btn alt" href="#/sec/${actId}/${encodeURIComponent(prev.n)}">‹ ${esc(prev.n)}</a>` : '<span></span>'}${next ? `<a class="btn alt" href="#/sec/${actId}/${encodeURIComponent(next.n)}">${esc(next.n)} ›</a>` : '<span></span>'}</div>
        <p class="foot-note">© State of Western Australia. Licensed under CC BY 4.0. Text extracted from the official PDF reprint; layout simplified, tables flattened. Confirm the current version on <a href="https://www.legislation.wa.gov.au" target="_blank" rel="noopener">legislation.wa.gov.au</a>.</p>
      </article>`;
      $('[data-favsec]').addEventListener('click', (e) => { const on = toggleFav('sec', key, `${a.short} ${a.unit} ${n}: ${s.h}`); e.target.textContent = on ? '★' : '☆'; });
      $$('[data-sz]').forEach((b) => b.addEventListener('click', () => bumpSize(Number(b.dataset.sz))));
      window.scrollTo(0, 0);
    }).catch(() => { view.innerHTML = '<p>Could not load the legislation text. Connect once to cache it for offline use.</p>'; });
  }


  /* ════════ PROCEDURES ════════ */
  function vProc(id) {
    setTop(true); spinner();
    loadLeg().then(() => {
      if (!id) {
        view.innerHTML = `<h1>Roadside procedures</h1><p class="lead">Legislation, with WAPOL policy and practice from 28 Weeks of Legislation V17.0 shown separately and labelled.</p>
          <div class="list">${PROC.map((p) => `<a href="#/proc/${p.id}">${S[p.sign] ? `<span class="li-sign">${S[p.sign]}</span>` : ''}<span class="t"><b>${esc(p.title)}</b><small>${esc(p.sub)}</small></span></a>`).join('')}</div>`;
        return;
      }
      const p = PROC.find((x) => x.id === id);
      if (!p) return vNotFound();
      addRecent('proc', id, p.title);
      const ctx = p.ctx || CAT.drink;
      const secs = p.sections.map((sec) => {
        const head = sec.title && sec.t !== 'facts' && sec.t !== 'off' ? `<div class="res-h"><h2 style="margin:0">${esc(sec.title)}</h2><div class="bar"></div></div>` : '';
        if (sec.t === 'facts') return factsCard(sec, ctx);
        if (sec.t === 'pow') return head + sec.ids.map((k) => powCard(k)).join('');
        if (sec.t === 'off') return `<div class="res-h"><h2 style="margin:0">${esc(sec.title)}</h2><div class="bar"></div></div>${sec.lead ? `<p class="lead">${L(sec.lead, ctx)}</p>` : ''}` + sec.ids.map((k) => offCard({ id: k }, ctx)).join('');
        if (sec.t === 'pol') return polCard(sec, ctx);
        if (sec.t === 'script') return scriptCard(sec, ctx);
        if (sec.t === 'guide') return guideCard(sec, ctx);
        return '';
      }).join('');
      view.innerHTML = `<div class="wf-head">${S[p.sign] || ''}<div><h1>${esc(p.title)}</h1><div class="lead" style="margin:0">${esc(p.sub)}</div></div>
        <button class="star ink" aria-pressed="${isFav('proc', id)}" title="Favourite" data-fav>${isFav('proc', id) ? '★' : '☆'}</button></div>
        <div class="legend"><span class="lg leg">Red, green, blue cards: legislation</span><span class="lg pol">Brown: WAPOL policy (28 Weeks)</span><span class="lg unv">Grey: not verified</span></div>${secs}`;
      $('[data-fav]').addEventListener('click', (e) => { const on = toggleFav('proc', id, p.title); e.target.textContent = on ? '★' : '☆'; e.target.setAttribute('aria-pressed', on); });
      bindCards(view);
    });
  }

  /* ════════ SEARCH ════════ */
  let searchAct = 'all';
  function vSearch(q0) {
    setTop(true);
    view.innerHTML = `<h1>Legislation search</h1>
      <div class="search-box"><input id="sq" type="search" placeholder="Words, or a section e.g. “s 64AA”, “r 120”" value="${esc(q0 || '')}" autocomplete="off" enterkeyhint="search"></div>
      <div class="filters" id="sf"></div><div id="sr"><div class="spinner"></div></div>`;
    loadLeg().then((LG) => {
      const f = $('#sf');
      f.innerHTML = [['all', 'All']].concat(LG.acts.map((a) => [a.id, a.short])).map(([id, l]) => `<button data-a="${id}" aria-pressed="${searchAct === id}">${esc(l)}</button>`).join('');
      f.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; searchAct = b.dataset.a; $$('button', f).forEach((x) => x.setAttribute('aria-pressed', x.dataset.a === searchAct)); run(); });
      const inp = $('#sq');
      let tm;
      inp.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(run, 180); });
      run();
      if (!q0) inp.focus();
      function run() {
        const q = inp.value.trim();
        history.replaceState(null, '', '#/search' + (q ? '?q=' + encodeURIComponent(q) : ''));
        $('#sr').innerHTML = q ? searchHtml(LG, q) : `<p class="lead">${LG.acts.reduce((n, a) => n + a.sections.length, 0).toLocaleString()} provisions across ${LG.acts.length} Acts and Regulations, stored for offline use.</p>`;
      }
    });
  }
  function searchHtml(LG, q) {
    const acts = LG.acts.filter((a) => searchAct === 'all' || a.id === searchAct);
    const m = q.match(/^(?:([a-z()]+)\s+)?(s|r|reg|sec|section|sch)\.?\s*(\d+[a-z]{0,4})$/i);
    let hits = [];
    if (m) {
      const num = m[3].toUpperCase();
      const unit = m[2].toLowerCase().startsWith('r') ? 'r' : m[2].toLowerCase() === 'sch' ? 'sch' : 's';
      const norm = (x) => x.toLowerCase().replace(/[^a-z]/g, '');
      let pool = acts;
      if (m[1]) {
        const k = norm(m[1]);
        const exact = acts.filter((a) => norm(a.short) === k);
        pool = exact.length ? exact : acts.filter((a) => norm(a.short).startsWith(k));
      }
      pool.forEach((a) => {
        if (unit === 'sch') { const s = a.idx['Sch ' + num]; if (s) hits.push({ a, s, sc: 100 }); return; }
        if (a.unit !== unit && !m[1]) return;
        const s = a.idx[num]; if (s) hits.push({ a, s, sc: 100 });
      });
    }
    const toks = q.toLowerCase().split(/\s+/).filter((t) => t.length > 1);
    if (!m && toks.length) {
      acts.forEach((a) => a.sections.forEach((s) => {
        if (!toks.every((t) => s.lc.includes(t))) return;
        const hl = s.h.toLowerCase();
        let sc = 0;
        toks.forEach((t) => { if (hl.includes(t)) sc += 20; let i = -1, c = 0; while ((i = s.lc.indexOf(t, i + 1)) !== -1 && c < 20) c++; sc += c; });
        if (/^\[|deleted/i.test(s.h)) sc -= 30;
        hits.push({ a, s, sc });
      }));
      hits.sort((x, y) => y.sc - x.sc);
    }
    const total = hits.length;
    hits = hits.slice(0, 60);
    if (!hits.length) return '<p class="lead">No matches.</p>';
    const re = toks.length ? new RegExp('(' + toks.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi') : null;
    return `<p class="lead">${total} match${total === 1 ? '' : 'es'}${total > 60 ? ' (top 60 shown)' : ''}</p>` + hits.map(({ a, s }) => {
      let snip = s.t.slice(0, 220);
      if (re && !m) { const i = s.lc.indexOf(toks[0]) - s.h.length - 1; const st = Math.max(0, i - 80); snip = (st ? '… ' : '') + s.t.slice(st, st + 240); }
      const hs = re && !m ? esc(snip).replace(re, '<mark>$1</mark>') : esc(snip);
      const hh = re && !m ? esc(s.h).replace(re, '<mark>$1</mark>') : esc(s.h);
      return `<a class="hit" href="#/sec/${a.id}/${encodeURIComponent(s.n)}"><div class="hh"><span class="cite">${esc(a.short)} ${esc(/^Sch/.test(s.n) ? '' : a.unit)} ${esc(s.n)}</span><b>${hh}</b></div><p>${hs}…</p></a>`;
    }).join('');
  }

  /* ════════ REGO HUB ════════ */
  function vRego() {
    setTop(true);
    const plate = store.get('lastPlate', '');
    view.innerHTML = `<h1>Rego Check Hub</h1>
      <p class="lead">Enter the plate, then tap the state shown on it. The plate is copied and that state’s official free check opens. Paste it in.</p>
      <div class="plate-in"><label class="sr" for="plate">Plate</label><input id="plate" maxlength="10" value="${esc(plate)}" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="1ABC234"></div>
      <div class="states">${window.REGO.map((r) => `<button class="state" data-u="${esc(r.url)}" data-s="${r.s}"><div class="sp"><i>${esc(r.name.toUpperCase())}</i>${r.s}</div><small>${esc(r.shows)}</small></button>`).join('')}</div>
      <h2>Other checks</h2>
      <div class="list">${window.REGO_EXTRA.map((r) => `<a href="${esc(r.url)}" target="_blank" rel="noopener"><span class="t"><b>${esc(r.name)}</b><small>${esc(r.shows)}</small></span></a>`).join('')}</div>
      <h2>Limits</h2>
      <div class="card inf"><div class="cb"><ul class="notes ink">
        <li>Each public check covers its own state’s plates only. No free national public lookup exists.</li>
        <li>These are public services that carry their own accuracy disclaimers. Confirm through official police channels before taking enforcement action.</li>
        <li>Needs reception: these pages load from each government site.</li>
        <li>Interstate vehicle with a WA-resident owner? See ${L('RT(V)A s 4(5)')} in the Vehicle licence workflow.</li></ul></div></div>`;
    const inp = $('#plate');
    inp.addEventListener('input', () => { inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9·\- ]/g, ''); store.set('lastPlate', inp.value); });
    $('.states').addEventListener('click', async (e) => {
      const b = e.target.closest('.state'); if (!b) return;
      const p = inp.value.replace(/[\s·-]/g, '');
      if (p) { try { await navigator.clipboard.writeText(p); toast(`${p} copied. Paste it into the ${b.dataset.s} check.`); } catch (err) { toast('Copy failed. Type the plate in.'); } }
      window.open(b.dataset.u, '_blank', 'noopener');
    });
  }

  /* ════════ PENALTY CALCULATOR ════════ */
  function vCalc() {
    setTop(true); spinner();
    loadLeg().then(() => {
      const cats = { licence: 'Driver licence', vehicle: 'Vehicle licence & defects', drink: 'Drink & drug driving', crash: 'Dangerous driving & crashes', code: 'Road Traffic Code' };
      const opts = Object.entries(cats).map(([c, l]) => `<optgroup label="${l}">${Object.entries(OFF).filter(([, d]) => d.cat === c).map(([id, d]) => `<option value="${id}">${esc(d.cite)}: ${esc(d.title)}</option>`).join('')}</optgroup>`).join('');
      view.innerHTML = `<h1>Penalty calculator</h1>
        <p class="lead">1 penalty unit (PU) = $${PU} (${L('RT(A)A s 7')}).</p>
        <div class="calc"><label for="pu"><b>Penalty units</b></label>
          <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><input id="pu" class="num" type="number" inputmode="decimal" min="0" step="1" value="10"><div class="big" id="puOut"></div></div></div>
        <h2>Offence lookup</h2>
        <div class="calc"><select id="offSel"><option value="">Choose an offence…</option>${opts}</select>
          <div style="margin-top:10px" class="seg" role="group" aria-label="Holiday period"><button data-h="0" aria-pressed="true">Normal</button><button data-h="1" aria-pressed="false">Holiday period</button></div>
          <div id="offOut" style="margin-top:8px"></div></div>`;
      const pu = $('#pu'), out = $('#puOut');
      const upd = () => { const v = Number(pu.value) || 0; out.textContent = '$' + (v * PU).toLocaleString('en-AU'); };
      pu.addEventListener('input', upd); upd();
      let hol = false;
      const drawOff = () => { const id = $('#offSel').value; $('#offOut').innerHTML = id ? offCard({ id, hol }) : ''; bindCards($('#offOut')); };
      $('#offSel').addEventListener('change', drawOff);
      $('.seg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; hol = b.dataset.h === '1'; $$('.seg button').forEach((x) => x.setAttribute('aria-pressed', x === b)); drawOff(); });
    });
  }

  /* ════════ LICENCE CLASSES ════════ */
  function vClasses() {
    setTop(true);
    const c = { s: 'rtadA', r: 'adr' };
    view.innerHTML = `<h1>Licence classes & conditions</h1>
      <p class="lead">RT(AD)R Schedules 1, 2, 4, 6 and 7, with novice, learner and interstate rules. Tap a reference to read it.</p>
      ${window.CLASSES.map((k) => `<div class="cls"><div class="badge">${k.c}</div><div><p>${esc(k.d)}</p><p class="k"><b>Also drives:</b> ${esc(k.also)}</p><p class="k"><b>Prerequisite:</b> ${L(k.pre, c)}</p></div></div>`).join('')}
      ${defsHtml(['classes', 'sch7'])}<p class="lead">Class authority and prerequisites: ${L('RT(AD)R r 8', c)}, ${L('r 21(4)', c)}.</p>
      <h2>Condition codes (Sch 7)</h2>
      <div class="card"><div class="cb">${window.CONDS.map(([k, v]) => `<div class="cond"><b>${k}</b><span>${esc(v)}</span></div>`).join('')}
      <p class="when" style="margin-top:8px">Breaching a Schedule 7 condition means the licence does not authorise the driving (${L('r 35(1)', c)}): ${L('RTA s 49', c)}. Other conditions: ${L('r 35(2)', c)}.</p></div></div>
      <h2>Towing (Sch 4)</h2>
      <div class="card"><div class="cb">${window.TOW.map(([k, v]) => `<div class="cond"><b class="sm">${k}</b><span>${esc(v)}</span></div>`).join('')}</div></div>
      <h2>Learners and P plates</h2>
      <div class="plates"><div class="pl L">L</div><div class="pl Pr">P</div><div class="pl Pg">P</div></div>
      <div class="card"><div class="cb"><ul class="notes ink">
        <li><b>Learner:</b> must be accompanied by the instructor and must not exceed 100 km/h (${L('r 47', c)}). Instructor: licence held 4+ years, or 2+ years for a moped (${L('r 43', c)}). Minimum age 16; 15½ for a moped-only permit (${L('r 44', c)}).</li>
        <li><b>Provisional licence:</b> required for a novice driver or anyone under 19 (${L('r 9', c)}). Novice driver = held a licence less than 2 years in total (${L('RT(AD)A s 40(2)', c)}).</li>
        <li><b>Red P:</b> novice driver (type 1A), held a licence less than 6 months (${L('r 4', c)}). <b>Green P:</b> other provisional holders (${L('r 36(3)', c)}).</li>
        <li><b>Red P night rule:</b> no driving midnight–5 am unless for employment, or the shortest route to or from employment or schooling (${L('r 10', c)}).</li>
        <li><b>Red P passenger rule:</b> 1 passenger only unless an experienced driver (4+ years, non-provisional) is aboard, extra passengers are immediate family, or an employer document applies (${L('r 11', c)}).</li>
        <li><b>Minimum licence age:</b> 17; 16 for a moped licence (${L('r 15', c)}).</li></ul></div></div>
      <h2>Interstate and overseas licences</h2>
      <div class="card"><div class="cb"><ul class="notes ink">
        <li>Recognised, with their conditions, but never wider than at home, and not while suspended there or while disqualified here (${L('r 59', c)}, ${L('r 60', c)}, ${L('r 61(2)', c)}).</li>
        <li><b>Interstate:</b> stops authorising driving once the holder has usually lived in WA for more than 3 months, unless they hold a Defence Force member or family card (${L('r 61(3)', c)}, ${L('r 61(3A)', c)}).</li>
        <li><b>Overseas:</b> stops once a permanent visa holder has usually lived in WA more than 3 months since the visa grant (${L('r 61(4)', c)}). A licence for vehicles up to 3.5 t GVM covers up to 4.5 t (${L('r 61(6)', c)}).</li>
        <li>Must carry and produce the interstate licence (and any required Defence card) on direction (${L('r 63', c)}).</li></ul></div></div>`;
  }

  /* ════════ ABOUT ════════ */
  function vAbout() {
    setTop(true); spinner();
    loadLeg().then((LG) => {
      view.innerHTML = `<h1>About & sources</h1>
        <p class="lead">Officer Traffic Assist v${APP_VERSION}. An unofficial field reference built from WA legislation reprints. Not a WA Police Force product.</p>
        <h2>Legislation loaded</h2>
        <div class="list">${LG.acts.map((a) => `<div class="row"><span class="cite">${esc(a.short)}</span><span class="t">${esc(a.title)}<small>As at ${esc(a.asAt)} · PCO ${esc(a.pco)} · ${a.sections.length} provisions${a.partial ? ' (selected provisions only)' : ''}</small></span></div>`).join('')}</div>
        <h2>How figures were sourced</h2>
        <div class="card"><div class="cb"><ul class="notes ink">
          <li>Wording and definitions: shown exactly as extracted from the reprint. The “In short” line on each card is a summary; the wording beneath it is the law.</li>
          <li>Penalties: the offence provision in the reprint above. PU converted at $50 (RT(A)A s 7).</li>
          <li>Infringement (modified) penalties: RT(A)R rr 21 to 23, or the modified penalty stated in the regulation itself.</li>
          <li>Demerit points: RT(AD)R rr 65 and 66. Road Traffic Code points are expressed in the Code itself.</li>
          <li>Rego Check Hub links: each jurisdiction’s official public check page.</li>
          <li>Policy and practice: copied from 28 Weeks of Legislation V17.0 (04/11/2026) with its page, in brown cards marked as policy. These are not legislation. Content that relies on instruments not loaded here sits in grey cards marked “Not verified”. Where the loaded legislation differs, the card shows a “Loaded legislation” note.</li></ul></div></div>
        <h2>Licence</h2>
        <p>Legislation text © State of Western Australia, licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Text was extracted from the official PDFs and reformatted; tables are flattened. Check currency on <a href="https://www.legislation.wa.gov.au" target="_blank" rel="noopener">legislation.wa.gov.au</a>.</p>
        <h2>Device</h2>
        <p>Works offline once loaded. Favourites, recent items and display settings are stored on this device only. No answers are sent anywhere.</p>
        <div class="wf-actions"><button class="btn alt" id="clr">Clear favourites and recents</button><button class="btn alt" id="upd">Check for update</button></div>`;
      $('#clr').addEventListener('click', () => { store.set('favs', []); store.set('recent', []); toast('Cleared'); });
      $('#upd').addEventListener('click', () => { if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then((r) => { if (r) r.update(); toast('Checking…'); setTimeout(() => location.reload(), 1200); }); else location.reload(); });
    });
  }

  function vNotFound() { setTop(true); view.innerHTML = '<h1>Not found</h1><p><a href="#/">Home</a></p>'; }

  /* ── router ── */
  function render() {
    const h = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = h.split('?');
    const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
    window.scrollTo(0, 0);
    if (!parts.length) return vHome();
    switch (parts[0]) {
      case 'wf': return vWorkflow(parts[1]);
      case 'off': return vOffence(parts[1]);
      case 'sec': return vSection(parts[1], parts.slice(2).join('/'));
      case 'search': return vSearch(qs ? new URLSearchParams(qs).get('q') : '');
      case 'proc': return vProc(parts[1]);
      case 'rego': return vRego();
      case 'calc': return vCalc();
      case 'classes': return vClasses();
      case 'about': return vAbout();
      default: return vNotFound();
    }
  }
  window.addEventListener('hashchange', render);
  render();
  loadLeg();

  /* ── offline ── */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
