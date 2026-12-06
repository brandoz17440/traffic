/* Officer Traffic Assist — app shell, router and views. */
(function () {
  'use strict';
  const APP_VERSION = '1.0.0';
  const { OFF, POW, PU } = window.LIB;
  const WF = window.WORKFLOWS;
  const S = window.SIGNS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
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

  /* ── theme ── */
  function applyTheme() {
    const t = store.get('theme', 'auto');
    if (t === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', t);
  }
  applyTheme();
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

  /* ── legislation data (lazy) ── */
  let LEG = null, LEGP = null;
  function loadLeg() {
    if (LEG) return Promise.resolve(LEG);
    if (!LEGP) {
      LEGP = fetch('data/legislation.json').then((r) => r.json()).then((d) => {
        const byId = {};
        d.acts.forEach((a) => {
          a.idx = {};
          a.sections.forEach((s, i) => { s.i = i; s.lc = (s.h + ' ' + s.t).toLowerCase(); if (!(s.n in a.idx)) a.idx[s.n] = s; });
          byId[a.id] = a;
        });
        LEG = { acts: d.acts, byId };
        return LEG;
      });
    }
    return LEGP;
  }
  const actMeta = {
    rta: 'Road Traffic Act 1974', rtva: 'Road Traffic (Vehicles) Act 2012', rtc: 'Road Traffic Code 2000', rtaa: 'Road Traffic (Administration) Act 2008',
    rtar: 'Road Traffic (Administration) Regulations 2014', adr: 'Road Traffic (Authorisation to Drive) Regulations 2014', rtadA: 'Road Traffic (Authorisation to Drive) Act 2008',
    rtvr: 'Road Traffic (Vehicles) Regulations 2014', cia: 'Criminal Investigation Act 2006', bail: 'Bail Act 1982', cc: 'The Criminal Code'
  };
  const secHref = (ref) => { const [a, n] = ref.split(':'); return `#/sec/${a}/${encodeURIComponent(n)}`; };

  /* ── header state ── */
  function setTop(back) { $('.top').classList.toggle('has-back', !!back); }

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
      <p class="lead">Answer the prompts. Get offences, sections, penalties and powers from the loaded WA legislation.</p>
      <div class="tiles">${tiles}</div>
      <h2>Tools</h2><div class="tools">${tools}</div>
      <h2>Favourites</h2><div class="list">${f.length ? f.map(item).join('') : '<div class="empty">Tap ☆ on a workflow, offence or section to pin it here.</div>'}</div>
      <h2>Recent</h2><div class="list">${r.length ? r.map(item).join('') : '<div class="empty">Nothing yet.</div>'}</div>
      <p class="foot-note">Unofficial reference tool built from WA legislation reprints. Not a WA Police Force product. Check currency on legislation.wa.gov.au. <a href="#/about">Sources and versions</a>.</p>`;
  }
  function favHref(x) { return x.type === 'wf' ? `#/wf/${x.id}` : x.type === 'sec' ? secHref(x.id) : `#/off/${x.id}`; }
  function favTag(x) { return x.type === 'wf' ? 'FLOW' : x.type === 'sec' ? x.id.split(':')[0].toUpperCase() + ' ' + x.id.split(':')[1] : (OFF[x.id] ? OFF[x.id].cite.split(' ').slice(0, 3).join(' ') : 'OFF'); }

  /* ════════ WORKFLOW ════════ */
  function vWorkflow(id) {
    const w = WF.find((x) => x.id === id);
    if (!w) return vNotFound();
    setTop(true);
    addRecent('wf', id, w.title);
    const a = answersMem[id] || (answersMem[id] = {});
    view.innerHTML = `
      <div class="wf-head">${S[w.sign]}<div><h1>${esc(w.title)}</h1><div class="lead" style="margin:0">${esc(w.sub)}</div></div>
      <button class="star" style="color:var(--ink);margin-left:auto" aria-pressed="${isFav('wf', id)}" title="Favourite" data-fav>${isFav('wf', id) ? '★' : '☆'}</button></div>
      <form id="wfForm" onsubmit="return false"></form>
      <div class="wf-actions"><button class="btn alt" type="button" id="reset">Reset answers</button><button class="btn alt" type="button" id="print">Print / save PDF</button></div>
      <div id="results"></div>
      <div class="dock"><button class="btn hv" id="toRes" type="button">View results</button></div>`;
    $('[data-fav]').addEventListener('click', (e) => { const on = toggleFav('wf', id, w.title); e.target.textContent = on ? '★' : '☆'; e.target.setAttribute('aria-pressed', on); });
    $('#reset').addEventListener('click', () => { answersMem[id] = {}; vWorkflow(id); window.scrollTo(0, 0); });
    $('#print').addEventListener('click', () => window.print());
    $('#toRes').addEventListener('click', () => $('#results').scrollIntoView({ behavior: 'smooth' }));
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((ents) => ents.forEach((en) => $('.dock') && $('.dock').classList.toggle('off', en.isIntersecting || en.boundingClientRect.top < 0)));
      io.observe($('#results'));
    }
    const form = $('#wfForm');
    const draw = () => {
      form.innerHTML = w.questions.filter((q) => !q.show || q.show(a)).map((q) => qHtml(q, a[q.id])).join('');
      drawResults();
    };
    const drawResults = () => {
      const r = w.assess(a);
      const n = r.off.length;
      $('#toRes').textContent = n ? `View results — ${n} offence${n > 1 ? 's' : ''}` : 'View results';
      $('#results').innerHTML = resultsHtml(r);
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
    form.addEventListener('input', (e) => {
      if (e.target.matches('.num')) { a[e.target.dataset.q] = e.target.value; drawResults(); }
    });
    draw();
  }
  function qHtml(q, val) {
    const help = q.help ? `<p class="help">${esc(q.help)}</p>` : '';
    if (q.type === 'num') {
      return `<div class="q"><label for="q_${q.id}">${esc(q.q)}</label>${help}<input class="num" id="q_${q.id}" data-q="${q.id}" type="number" inputmode="decimal" step="${q.step}" min="${q.min}" max="${q.max}" value="${esc(val || '')}" placeholder="e.g. 0.085"></div>`;
    }
    const sel = (v) => (q.type === 'many' ? (val || []).includes(v) : val === v);
    const opts = q.opts.map(([v, l, h]) => `<button type="button" class="opt" data-q="${q.id}" data-v="${v}" aria-pressed="${sel(v)}">${esc(l)}${h ? `<small>${esc(h)}</small>` : ''}</button>`).join('');
    return `<div class="q"><div class="ql">${esc(q.q)}${q.type === 'many' ? ' <small style="color:var(--muted);font-weight:400">(tick all that apply)</small>' : ''}</div>${help}<div class="opts ${q.type === 'many' ? 'many' : ''}">${opts}</div></div>`;
  }
  function resultsHtml(r) {
    let h = `<div class="res-h"><h2 style="margin:0">Offences</h2><div class="bar"></div></div>`;
    h += r.off.length ? r.off.map((o) => offCard(o)).join('') : `<div class="card inf"><div class="cb">${esc(r.none || 'Answer the prompts above.')}</div></div>`;
    if (r.pow && r.pow.length) h += `<div class="res-h"><h2 style="margin:0">Powers</h2><div class="bar"></div></div>` + r.pow.map((p) => powCard(p)).join('');
    if (r.info && r.info.length) h += `<div class="res-h"><h2 style="margin:0">Notes</h2><div class="bar"></div></div><div class="card inf"><div class="cb"><ul class="notes" style="color:inherit">${r.info.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></div></div>`;
    return h;
  }

  /* ── offence card ── */
  function fineTxt(min, max) {
    if (min == null && max == null) return '';
    if (min != null && max != null) return `${min}–${max} PU <span class="dollar">${money(min)}–${money(max)}</span>`;
    if (max != null) return `up to ${max} PU <span class="dollar">${money(max)}</span>`;
    return `min ${min} PU <span class="dollar">${money(min)}</span>`;
  }
  function penRows(d, hl) {
    if (!d.pen) return '';
    const rows = d.pen.map((p) => {
      const fine = fineTxt(p.min, p.max);
      const imp = p.imp ? (fine ? esc(p.imp) : 'Imprisonment ' + esc(p.imp)) : '';
      const parts = [fine, imp, p.note ? esc(p.note) : ''].filter(Boolean).join(' ');
      return `<tr class="${hl && hl === p.l ? 'hl' : ''}"><td><b>${esc(p.l)}</b></td><td>${parts || '—'}</td><td>${p.disq ? esc(p.disq) : '—'}</td></tr>`;
    }).join('');
    return `<div class="scroll-x"><table class="pen"><thead><tr><th>${d.penSrc ? esc('Penalty (' + d.penSrc + ')') : 'Penalty'}</th><th>Fine / jail</th><th>Disqualification</th></tr></thead><tbody>${rows}</tbody></table></div>${d.disqAll ? `<p class="when"><b>${esc(d.disqAll)}</b></p>` : ''}`;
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
  function dpHtml(d, o) {
    if (!d.dp) return '';
    const hol = o && o.hol;
    if (d.dp.bands) {
      const bac = o && o.bac;
      const band = bac != null ? (bac < 0.06 ? 0 : bac < 0.07 ? 1 : 2) : -1;
      return d.dp.bands.map((b, i) => `<span class="chip dp" style="${i === band ? 'outline:3px solid var(--hivis)' : ''}">Demerits ${esc(b.band)}: <b>${hol ? b.hol : b.n}</b>${hol ? ' (holiday)' : ` <small>(holiday ${b.hol})</small>`}</span>`).join('') + `<span class="chip">Source: ${esc(d.dp.src)}</span>`;
    }
    const n = hol && d.dp.hol ? d.dp.hol : d.dp.n;
    return `<span class="chip dp">Demerits <b>${n}</b>${d.dp.hol ? (hol ? ' (holiday)' : ` <small>(holiday ${d.dp.hol})</small>`) : ''} · ${esc(d.dp.src)}</span>`;
  }
  function offCard(o) {
    const d = OFF[o.id]; if (!d) return '';
    const mp = o.heavy && d.mpHeavy ? d.mpHeavy : d.mp;
    const mpChip = mp ? `<span class="chip mp">Infringement <b>${mp} PU · ${money(mp)}</b></span><span class="chip">${esc(d.mpSrc)}</span>`
      : d.mpSrc ? `<span class="chip">${esc(d.mpSrc)}</span>` : '';
    const notes = [].concat(o.mpNote ? [o.mpNote] : [], d.notes || []);
    return `<article class="card off">
      <div class="ch"><span class="cite">${esc(d.cite)}</span><h3>${esc(d.title)}</h3><button class="star" data-favoff="${o.id}" aria-pressed="${isFav('off', o.id)}" title="Favourite">${isFav('off', o.id) ? '★' : '☆'}</button></div>
      <div class="cb">
        ${o.why ? `<p class="why">${esc(o.why)}</p>` : ''}
        <p class="when">${esc(d.when)}</p>
        ${penRows(d, o.hl)}${tableHtml(d, o)}
        <div class="chips">${mpChip}${dpHtml(d, o)}
          ${d.arrest ? `<span class="chip ar">⚑ ${esc(d.arrest)}</span>` : ''}
          ${d.impound ? `<span class="chip im">⛍ ${esc(d.impound)}</span>` : ''}</div>
        ${notes.length ? `<ul class="notes">${notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
        <div class="foot"><a class="lnk" href="${secHref(d.ref)}">Read ${esc(d.ref.split(':')[0].toUpperCase())} ${esc(d.ref.split(':')[1])}</a></div>
      </div></article>`;
  }
  function powCard(id) {
    const p = POW[id]; if (!p) return '';
    return `<article class="card pow"><div class="ch"><span class="cite">${esc(p.cite)}</span><h3>${esc(p.title)}</h3></div>
      <div class="cb"><p style="margin:0">${esc(p.txt)}</p><div class="foot"><a class="lnk" href="${secHref(p.ref)}">Read the section</a></div></div></article>`;
  }
  function bindCards(root) {
    $$('[data-favoff]', root).forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.favoff; const on = toggleFav('off', id, OFF[id].title);
      b.textContent = on ? '★' : '☆'; b.setAttribute('aria-pressed', on);
    }));
  }

  /* ════════ SINGLE OFFENCE ════════ */
  function vOffence(id) {
    const d = OFF[id]; if (!d) return vNotFound();
    setTop(true);
    addRecent('off', id, d.title);
    view.innerHTML = offCard({ id }) ;
    bindCards(view);
  }

  /* ════════ SECTION VIEWER ════════ */
  function fmtText(t) {
    return t.split('\n').map((ln) => {
      let cls = '';
      if (/^\((\d+[A-Z]*|[a-z]{1,2})\)/.test(ln) && /^\(\d/.test(ln)) cls = '';
      else if (/^\([a-z]{1,2}\)/.test(ln) && !/^\((i|ii|iii|iv|v|vi|vii|viii|ix|x)\)/.test(ln)) cls = 'ind1';
      else if (/^\((i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii)\)/.test(ln)) cls = 'ind2';
      else if (/^\([A-Z]{1,2}\)/.test(ln)) cls = 'ind3';
      if (/^(Penalty|Modified penalty|Summary conviction penalty)/.test(ln)) cls = 'pen';
      if (/^\[/.test(ln)) cls = 'note';
      return `<p class="${cls}">${esc(ln)}</p>`;
    }).join('');
  }
  function vSection(actId, n) {
    setTop(true);
    view.innerHTML = '<div class="spinner"></div>';
    loadLeg().then((L) => {
      const a = L.byId[actId];
      const s = a && a.idx[n];
      if (!s) {
        view.innerHTML = `<div class="leg"><h1>${esc((actMeta[actId] || actId) + ' ' + n)}</h1><p>This provision is not in the loaded text${a && a.partial ? ' (this Act or Regulation is only partly loaded)' : ''}.</p><p><a href="https://www.legislation.wa.gov.au" target="_blank" rel="noopener">Open legislation.wa.gov.au</a></p></div>`;
        return;
      }
      const key = actId + ':' + n;
      addRecent('sec', key, `${a.short} ${a.unit} ${n} — ${s.h}`);
      const prev = a.sections[s.i - 1], next = a.sections[s.i + 1];
      view.innerHTML = `<article class="leg">
        <div class="meta">${esc(a.title)} · As at ${esc(a.asAt)} · PCO ${esc(a.pco)}${a.partial ? ' · selected provisions only' : ''}</div>
        <div style="display:flex;gap:10px;align-items:flex-start"><h1 style="flex:1">${esc(a.unit === 'r' && !/^Sch/.test(s.n) ? 'r ' : /^Sch/.test(s.n) ? '' : 's ')}${esc(s.n)} ${esc(s.h)}</h1>
        <button class="star" style="color:var(--ink)" data-favsec aria-pressed="${isFav('sec', key)}">${isFav('sec', key) ? '★' : '☆'}</button></div>
        ${s.c ? `<div class="ctx">${esc(s.c)}</div>` : ''}
        <div class="txt">${fmtText(s.t)}</div>
        <div class="nav">${prev ? `<a class="btn alt" href="#/sec/${actId}/${encodeURIComponent(prev.n)}">‹ ${esc(prev.n)}</a>` : '<span></span>'}${next ? `<a class="btn alt" href="#/sec/${actId}/${encodeURIComponent(next.n)}">${esc(next.n)} ›</a>` : '<span></span>'}</div>
        <p class="foot-note">© State of Western Australia. Licensed under CC BY 4.0. Text extracted from the official PDF reprint; layout simplified, tables flattened. Confirm the current version on <a href="https://www.legislation.wa.gov.au" target="_blank" rel="noopener">legislation.wa.gov.au</a>.</p>
      </article>`;
      $('[data-favsec]').addEventListener('click', (e) => { const on = toggleFav('sec', key, `${a.short} ${a.unit} ${n} — ${s.h}`); e.target.textContent = on ? '★' : '☆'; });
      window.scrollTo(0, 0);
    }).catch(() => { view.innerHTML = '<p>Could not load the legislation text. Connect once to cache it for offline use.</p>'; });
  }

  /* ════════ SEARCH ════════ */
  let searchAct = 'all';
  function vSearch(q0) {
    setTop(true);
    view.innerHTML = `<h1>Legislation search</h1>
      <div class="search-box"><input id="sq" type="search" placeholder="Words, or a section e.g. “s 64AA”, “r 120”" value="${esc(q0 || '')}" autocomplete="off" enterkeyhint="search"></div>
      <div class="filters" id="sf"></div><div id="sr"><div class="spinner"></div></div>`;
    loadLeg().then((L) => {
      const f = $('#sf');
      f.innerHTML = [['all', 'All']].concat(L.acts.map((a) => [a.id, a.short])).map(([id, l]) => `<button data-a="${id}" aria-pressed="${searchAct === id}">${esc(l)}</button>`).join('');
      f.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; searchAct = b.dataset.a; $$('button', f).forEach((x) => x.setAttribute('aria-pressed', x.dataset.a === searchAct)); run(); });
      const inp = $('#sq');
      let tm;
      inp.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(run, 180); });
      run();
      if (!q0) inp.focus();
      function run() {
        const q = inp.value.trim();
        history.replaceState(null, '', '#/search' + (q ? '?q=' + encodeURIComponent(q) : ''));
        $('#sr').innerHTML = q ? searchHtml(L, q) : `<p class="lead">${L.acts.reduce((n, a) => n + a.sections.length, 0).toLocaleString()} provisions across ${L.acts.length} Acts and Regulations, stored for offline use.</p>`;
      }
    });
  }
  function searchHtml(L, q) {
    const acts = L.acts.filter((a) => searchAct === 'all' || a.id === searchAct);
    const m = q.match(/^(?:([a-z()]+)\s+)?(s|r|reg|sec|section|sch)\.?\s*(\d+[a-z]{0,4})$/i);
    let hits = [];
    if (m) {
      const num = m[3].toUpperCase().replace(/^(\d+)([A-Z]*)$/, (x, d, l) => d + l);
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
      <div class="card inf"><div class="cb"><ul class="notes" style="color:inherit">
        <li>Each public check covers its own state’s plates only. No free national public lookup exists.</li>
        <li>These are public services that carry their own accuracy disclaimers. Confirm through official police channels before taking enforcement action.</li>
        <li>Needs reception: these pages load from each government site.</li>
        <li>Interstate vehicle with a WA-resident owner? See RT(V)A s 4(5) in the Vehicle licence workflow.</li></ul></div></div>`;
    const inp = $('#plate');
    inp.addEventListener('input', () => { inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9·\- ]/g, ''); store.set('lastPlate', inp.value); });
    $('.states').addEventListener('click', async (e) => {
      const b = e.target.closest('.state'); if (!b) return;
      const p = inp.value.replace(/[\s·-]/g, '');
      if (p) { try { await navigator.clipboard.writeText(p); toast(`${p} copied — paste into the ${b.dataset.s} check`); } catch (err) { toast('Copy failed — type the plate in'); } }
      window.open(b.dataset.u, '_blank', 'noopener');
    });
  }

  /* ════════ PENALTY CALCULATOR ════════ */
  function vCalc() {
    setTop(true);
    const cats = { licence: 'Driver licence', vehicle: 'Vehicle licence & defects', drink: 'Drink & drug driving', crash: 'Dangerous driving & crashes' };
    const opts = Object.entries(cats).map(([c, l]) => `<optgroup label="${l}">${Object.entries(OFF).filter(([, d]) => d.cat === c).map(([id, d]) => `<option value="${id}">${esc(d.cite)} — ${esc(d.title)}</option>`).join('')}</optgroup>`).join('');
    view.innerHTML = `<h1>Penalty calculator</h1>
      <p class="lead">1 penalty unit (PU) = $${PU} (RT(A)A s 7).</p>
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
  }

  /* ════════ LICENCE CLASSES ════════ */
  function vClasses() {
    setTop(true);
    view.innerHTML = `<h1>Licence classes & conditions</h1>
      <p class="lead">RT(AD)R Schedules 1, 2, 4, 6 and 7, with novice, learner and interstate rules.</p>
      ${window.CLASSES.map((c) => `<div class="cls"><div class="badge">${c.c}</div><div><p>${esc(c.d)}</p><p class="k"><b>Also drives:</b> ${esc(c.also)}</p><p class="k"><b>Prerequisite:</b> ${esc(c.pre)}</p></div></div>`).join('')}
      <p class="foot-note" style="margin-top:4px"><a href="#/sec/adr/Sch%201">Sch 1</a> · <a href="#/sec/adr/Sch%202">Sch 2</a> · <a href="#/sec/adr/Sch%206">Sch 6</a></p>
      <h2>Condition codes (Sch 7)</h2>
      <div class="card"><div class="cb">${window.CONDS.map(([k, v]) => `<div class="cond"><b>${k}</b><span>${esc(v)}</span></div>`).join('')}
      <p class="when" style="margin-top:8px">Breaching a Schedule 7 condition means the licence does not authorise the driving (r 35(1)): RTA s 49. Other conditions: r 35(2).</p></div></div>
      <h2>Towing (Sch 4)</h2>
      <div class="card"><div class="cb">${window.TOW.map(([k, v]) => `<div class="cond"><b style="font-size:13px">${k}</b><span>${esc(v)}</span></div>`).join('')}</div></div>
      <h2>Learners and P plates</h2>
      <div class="plates"><div class="pl L">L</div><div class="pl Pr">P</div><div class="pl Pg">P</div></div>
      <div class="card"><div class="cb"><ul class="notes" style="color:inherit">
        <li><b>Learner:</b> must be accompanied by the instructor and must not exceed 100 km/h (r 47). Instructor: licence held 4+ years, or 2+ years for a moped (r 43). Minimum age 16; 15½ for a moped-only permit (r 44).</li>
        <li><b>Provisional licence:</b> required for a novice driver or anyone under 19 (r 9). Novice driver = held a licence less than 2 years in total (RT(AD)A s 40(2)).</li>
        <li><b>Red P:</b> novice driver (type 1A) — held a licence less than 6 months (r 4). <b>Green P:</b> other provisional holders (r 36(3)).</li>
        <li><b>Red P night rule:</b> no driving midnight–5 am unless for employment, or the shortest route to or from employment or schooling (r 10).</li>
        <li><b>Red P passenger rule:</b> 1 passenger only unless an experienced driver (4+ years, non-provisional) is aboard, extra passengers are immediate family, or an employer document applies (r 11).</li>
        <li><b>Minimum licence age:</b> 17; 16 for a moped licence (r 15).</li></ul></div></div>
      <h2>Interstate and overseas licences</h2>
      <div class="card"><div class="cb"><ul class="notes" style="color:inherit">
        <li>Recognised, with their conditions, but never wider than at home, and not while suspended there or while disqualified here (r 59–61).</li>
        <li><b>Interstate:</b> stops authorising driving once the holder has usually lived in WA for more than 3 months, unless they hold a Defence Force member or family card (r 61(3), (3A)).</li>
        <li><b>Overseas:</b> stops once a permanent visa holder has usually lived in WA more than 3 months since the visa grant (r 61(4)). A licence for vehicles up to 3.5 t GVM covers up to 4.5 t (r 61(6)).</li>
        <li>Must carry and produce the interstate licence (and any required Defence card) on direction (r 63).</li></ul></div></div>`;
  }

  /* ════════ ABOUT ════════ */
  function vAbout() {
    setTop(true);
    view.innerHTML = `<h1>About & sources</h1><div class="spinner"></div>`;
    loadLeg().then((L) => {
      view.innerHTML = `<h1>About & sources</h1>
        <p class="lead">Officer Traffic Assist v${APP_VERSION}. An unofficial field reference built from WA legislation reprints. Not a WA Police Force product.</p>
        <h2>Legislation loaded</h2>
        <div class="list">${L.acts.map((a) => `<div class="row"><span class="cite">${esc(a.short)}</span><span class="t">${esc(a.title)}<small>As at ${esc(a.asAt)} · PCO ${esc(a.pco)} · ${a.sections.length} provisions${a.partial ? ' (selected provisions only)' : ''}</small></span></div>`).join('')}</div>
        <h2>How figures were sourced</h2>
        <div class="card"><div class="cb"><ul class="notes" style="color:inherit">
          <li>Penalties: the offence provision in the reprint above. PU converted at $50 (RT(A)A s 7).</li>
          <li>Infringement (modified) penalties: RT(A)R rr 21–23, or the modified penalty stated in the regulation itself.</li>
          <li>Demerit points: RT(AD)R rr 65–66. Road Traffic Code points are expressed in the Code itself.</li>
          <li>Rego Check Hub links: each jurisdiction’s official public check page.</li></ul></div></div>
        <h2>Licence</h2>
        <p>Legislation text © State of Western Australia, licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Text was extracted from the official PDFs and reformatted; tables are flattened. Check currency on <a href="https://www.legislation.wa.gov.au" target="_blank" rel="noopener">legislation.wa.gov.au</a>.</p>
        <h2>Device</h2>
        <p>Works offline once loaded. Favourites and recent items are stored on this device only. No answers are sent anywhere.</p>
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
      case 'rego': return vRego();
      case 'calc': return vCalc();
      case 'classes': return vClasses();
      case 'about': return vAbout();
      default: return vNotFound();
    }
  }
  window.addEventListener('hashchange', render);
  render();

  /* ── offline ── */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
