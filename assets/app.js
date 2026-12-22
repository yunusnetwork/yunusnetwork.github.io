/* Yunus Kounkourou, portfolio. Vanilla JS. Uses my own open-source libraries: tifinagh.js and pron.js (github.com/yunusnetwork). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== null && v !== undefined) e.setAttribute(k, v);
    }
    kids.flat().forEach(c => c != null && e.append(c));
    return e;
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TIF = window.TIF, PRON = window.PRON, VERBS = window.VERBS || {};
  const tif = (t, v = 'gof', o = {}) => (TIF ? TIF.convert(t, v, o) : t);
  const pron = (w, d = 'Y', k = null) => { try { return /\s/.test(w.trim()) ? PRON.phrase(w, d) : PRON.pron(w, d, k); } catch (e) { return null; } };
  const fmt = n => n.toLocaleString('en-US');
  const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 1900); };
  const copy = async (txt, msg = 'Copied') => { try { await navigator.clipboard.writeText(txt); toast(msg + ' ✓'); return true; } catch (e) { toast(txt); return false; } };
  const go = id => {
    const t = document.getElementById(id); if (!t) return;
    if (t.classList.contains('panel')) showPanel(id);
    if (t.classList.contains('tabp')) showTab(id);
    const tgt = t.classList.contains('panel') ? t.closest('.browser') : t.classList.contains('tabp') ? t.closest('section') : t;
    tgt.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    t.classList.add('lit'); setTimeout(() => t.classList.remove('lit'), 1600);
  };

  /* ---------- theme, nav, progress ---------- */
  $('#themeBtn').addEventListener('click', () => {
    const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('yk-theme', t); } catch (e) {}
  });
  const nav = $('.nav'), bar = $('#progress');
  addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', scrollY > 10);
    bar.style.width = (100 * scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)) + '%';
  }, { passive: true });
  const navLinks = $$('.nav nav a');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('cur', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => io.observe(s));

  /* ---------- name in three scripts (computed by tifinagh.js) ---------- */
  const NAME = 'Yunus Kounkourou';
  const forms = { lat: NAME, tif: tif('yunus kunkuru', 'gof'), arb: tif('yunus kunkuru', 'arb') };
  const nameLine = $('#nameLine');
  let cur = 'lat', userPicked = false;
  function showName(s) {
    if (s === cur) return;
    cur = s;
    $$('.scripts button').forEach(b => b.classList.toggle('on', b.dataset.s === s));
    nameLine.classList.add('swap');
    setTimeout(() => { nameLine.textContent = forms[s]; nameLine.dataset.script = s;
      nameLine.lang = s === 'tif' ? 'tmh-Tfng' : s === 'arb' ? 'ar' : 'en'; nameLine.classList.remove('swap'); }, reduce ? 0 : 260);
  }
  $$('.scripts button').forEach(b => b.addEventListener('click', () => { userPicked = true; showName(b.dataset.s); }));
  if (!reduce) ['tif', 'arb', 'lat'].forEach((s, i) => setTimeout(() => { if (!userPicked) showName(s); }, 2800 + i * 2200));

  /* ---------- typed roles ---------- */
  const roles = ['AI systems that save businesses real hours', 'speech recognition for a low-resource language', 'SaaS products from back end to front end', 'translation models for Tamajaq',
    'vision-LLM pipelines that read 130-year-old books', 'voices that pass their own listening test', 'open-source tools for the Tuareg scripts'];
  const typed = $('#typed');
  if (!reduce) {
    let ri = 0, ci = roles[0].length, del = true;
    (function tick() {
      if (del) { ci--; if (ci <= 0) { del = false; ri = (ri + 1) % roles.length; } }
      else { ci++; if (ci >= roles[ri].length) { del = true; typed.textContent = roles[ri]; return setTimeout(tick, 2300); } }
      typed.textContent = roles[ri].slice(0, Math.max(ci, 0));
      setTimeout(tick, del ? 20 : 42);
    })();
  }

  /* ---------- reveal + counters + spotlight ---------- */
  $$('.head, .card, .stat, .browser, .contact h2').forEach(e => e.classList.add('reveal'));
  const ro = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('shown'); ro.unobserve(e.target);
    $$('[data-count]', e.target).forEach(countUp);
    if (e.target._onShow) e.target._onShow();
  }), { threshold: .1 });
  $$('.reveal').forEach(x => ro.observe(x));
  function countUp(x) {
    if (x.dataset.done) return; x.dataset.done = 1;
    const end = +x.dataset.count, pre = x.dataset.prefix || '', suf = x.dataset.suffix || '';
    if (reduce) { x.textContent = pre + fmt(end) + suf; return; }
    const t0 = performance.now(), dur = 1500;
    (function f(t) { const p = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      x.textContent = pre + fmt(v) + suf; if (p < 1) requestAnimationFrame(f); })(t0);
  }
  document.addEventListener('pointermove', e => {
    const c = e.target.closest && e.target.closest('.card'); if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* ---------- stats explain themselves ---------- */
  $$('.stat').forEach(s => s.addEventListener('click', () => {
    const on = !s.classList.contains('on');
    $$('.stat').forEach(x => x.classList.remove('on'));
    s.classList.toggle('on', on);
    $('#statTip').textContent = on ? s.dataset.tip : 'Click a number to see where it comes from.';
  }));

  /* ---------- special-letter keys under inputs ---------- */
  const KEYS = ['ă', 'ə', 'ɣ', 'š', 'ž', 'ḍ', 'ṭ', 'ẓ', 'ṣ', 'ṇ', 'ŋ', 'â'];
  $$('.keys').forEach(k => {
    const inp = document.getElementById(k.dataset.for);
    KEYS.forEach(ch => k.append(el('button', { type: 'button', text: ch, onclick: () => {
      const p = inp.selectionStart ?? inp.value.length;
      inp.value = inp.value.slice(0, p) + ch + inp.value.slice(inp.selectionEnd ?? p);
      inp.focus(); inp.setSelectionRange(p + 1, p + 1); inp.dispatchEvent(new Event('input'));
    } })));
  });

  /* =====================================================================
     LAB: dictionary sources
     ===================================================================== */
  const SOURCES = [
    ['Masqueray', '1893', 4186, 'Taïtoq, French to Tuareg', 'Parsed straight from the Internet Archive OCR with targeted repair rules (I/l/Z misreads, separators read as digits). His printed Tifinagh, read by eye, became its own converter variety.'],
    ['Cid Kaoui', '1894', 14233, 'Ahaggar, French to Tamahaq', '882 pages read by a vision LLM through the batch API ($11.91). French-headed entries turned into Tuareg-headed ones, then respelled into Prasse\'s spelling by rules tuned against Prasse and Foucauld.'],
    ['Nehlil', '1909', 1702, 'Ghat, Libya', '94 half-pages read by a vision LLM. His Tifinagh examples defined the Ghat variety in the converter.'],
    ['Foucauld, abridged', '1918', 13688, 'Ahaggar, printed', 'Tesseract hOCR parsed by layout, then the first line of every entry cut from the page images, stacked 30 per image and re-read: unsure headwords fell from 5,547 to 20.'],
    ['Foucauld, manuscript', '1951', 15673, 'Ahaggar, handwritten', '2,027 handwritten manuscript pages read by a vision LLM, parsed into entries and sub-entries, linked to his printed dictionary and to Prasse by consonants and meaning.'],
    ['Prasse et al.', '2003', 28000, 'Niger, the backbone', '1,062 pages plus a 60-page conjugation appendix. Truncated pages re-transcribed, y and ɣ errors settled by aligning each word with its root, every verb conjugated by rule engines.'],
    ['Heath', '2006', 9892, 'Mali', 'Tesseract hOCR re-read in two zoomed halves per page. Person forms generated from his grammar\'s affix rules, checked on the forms the grammar prints.'],
    ['Soutéba / DiLAF', '2007', 1235, 'Niger, Tamajaq definitions', 'Clean XML. Definitions written in Tamajaq for schools; every entry\'s dialect checked against Prasse.'],
    ['Sudlow', '2008', 3799, 'Burkina Faso', 'Parsed by word position. 37 paradigm tables turned into slot templates that conjugate 1,144 verb and dialect pairs.'],
    ['Dictionnaire Imagé', '2009', 4116, 'Aïr, illustrated', 'Parsed by font flags; the old code page decoded glyph by glyph; 194 drawings matched to their entries.'],
    ['Tahaggart course', 'Prasse', 866, 'Ahaggar, course vocabulary', 'Re-read from the scans; 770 words linked to their Niger entries; 15 printed paradigms used as conjugation models.'],
  ];
  (function sources() {
    const box = $('#srcs'), info = $('#srcInfo'), max = Math.max(...SOURCES.map(s => s[2]));
    const show = (s, b) => { $$('#srcs button').forEach(x => x.classList.toggle('on', x === b));
      info.innerHTML = `<b>${esc(s[0])}</b> · ${esc(s[1])} · ${esc(s[3])} · <b>${fmt(s[2])}</b> entries<br>${esc(s[4])}`; };
    SOURCES.forEach((s, i) => {
      const b = el('button', { type: 'button', 'aria-label': s[0] }, el('em', { text: s[2] >= 1000 ? (s[2] / 1000).toFixed(1) + 'k' : String(s[2]) }), el('span', { text: s[0] + ' ' + s[1] }));
      b.style.height = Math.max(8, 100 * s[2] / max) + '%';
      b.addEventListener('mouseenter', () => show(s, b)); b.addEventListener('click', () => show(s, b)); b.addEventListener('focus', () => show(s, b));
      box.append(b);
      if (i === 5) show(s, b);
    });
  })();

  /* =====================================================================
     LAB: pipeline for one entry (awəl, Prasse 2003 p. 307)
     ===================================================================== */
  const awIpa = pron('awəl', 'Y', 'noun');
  const PIPE = [
    ['1 · scan', `<span class="cm"># Prasse 2003, p. 307 (the printed entry, transcribed)</span>
<span class="s">ᵂʸawəl/awalăn (a/a) m.</span> parole(s), propos;
  wər-əgrey awal-net je ne comprend pas ce qu'il dit ‖
  fait/manière de parler ‖ langue (idiome) ‖
  son(s) (& émis par les animaux/oiseaux) ‖ …`, 'Two columns, a running root head on every page, dialect marks as superscripts. The y/ɣ distinction is almost invisible in this typeface.'],
    ['2 · vision LLM', `{
  <span class="k">"headword"</span>: <span class="s">"awəl/awalăn"</span>,
  <span class="k">"dialect"</span>:  <span class="s">"$^{WY}$"</span>,      <span class="cm">// LaTeX marker, $ mandatory</span>
  <span class="k">"state"</span>:    <span class="s">"(a/a)"</span>,  <span class="k">"pos"</span>: <span class="s">"m."</span>,
  <span class="k">"senses"</span>: [
    { <span class="k">"fr"</span>: <span class="s">"parole(s), propos"</span>, <span class="k">"en"</span>: <span class="s">"word(s), speech"</span> },
    { <span class="k">"fr"</span>: <span class="s">"fait/manière de parler"</span>, <span class="k">"en"</span>: <span class="s">"fact/manner of speaking"</span> },
    { <span class="k">"fr"</span>: <span class="s">"langue (idiome)"</span>, <span class="k">"en"</span>: <span class="s">"language (idiom)"</span> } … ]
}`, 'Each page image goes to a vision model that transcribes French verbatim and translates to English. Strict JSON, fenced output stripped, retries on truncation.'],
    ['3 · validate', `<span class="k">check</span> page_num matches the scan
<span class="k">check</span> entry count >= 75% of the previous version
<span class="k">check</span> French-word coverage vs the PDF text layer >= 0.85
<span class="k">check</span> every dialect marker written as $^{…}$
<span class="k">check</span> y / ɣ against the word's root alignment
<span class="cm"># first pass: 347 of 955 pages failed coverage → re-transcribed</span>`, 'Free offline checks against the PDF’s own text layer decide which pages to redo; a re-read page replaces the old one only if its coverage rises.'],
    ['4 · root + links', `root      <span class="s">WL</span>     <span class="cm">// consonants w-l, between running heads</span>
links     DI <span class="s">awal/awalăn</span> · Tahaggart <span class="s">awal/awalăn</span>
tifinagh  <span class="s">${esc(tif('awal', 'gof'))}</span> (Aïr) · <span class="s">${esc(tif('awal', 'ahg'))}</span> (Ahaggar)
say it    <span class="s">${esc(awIpa ? awIpa.r : '')}</span>   IPA <span class="s">${esc(awIpa ? awIpa.i : '')}</span>`, 'Root assignment aligns the headword\'s consonants with the printed running heads; Prasse\'s alphabetical order resolves X / Ɣ / Y labels. Cross-links need same root plus a shared meaning word.'],
    ['5 · site', `{<span class="k">"i"</span>:<span class="s">"24119"</span>,<span class="k">"r"</span>:<span class="n">2685</span>,<span class="k">"h"</span>:<span class="s">"awəl/awalăn"</span>,<span class="k">"d"</span>:<span class="s">"WY"</span>,
 <span class="k">"p"</span>:<span class="s">"m."</span>,<span class="k">"n"</span>:<span class="s">"(a/a)"</span>,<span class="k">"pg"</span>:<span class="n">307</span>,
 <span class="k">"s"</span>:[{<span class="k">"en"</span>:<span class="s">"word(s), speech; …"</span>,<span class="k">"fr"</span>:<span class="s">"parole(s), propos; …"</span>}, …]}`, 'Compact keys, shipped as one hashed, immutable asset. The site\'s name, Awalăn, is this word\'s plural: "words".'],
  ];
  (function pipe() {
    const steps = $('#pipeSteps');
    const show = i => { $$('#pipeSteps button').forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i); });
      $('#pipeCode').innerHTML = PIPE[i][1]; $('#pipeNote').textContent = PIPE[i][2]; };
    PIPE.forEach((p, i) => steps.append(el('button', { type: 'button', role: 'tab', text: p[0], onclick: () => show(i) })));
    show(0);
  })();

  /* =====================================================================
     LAB: consonant skeletons (simplified)
     ===================================================================== */
  const VOWELS = /[aăâeêəiîoôuûáéíóúĕŏŭ]/;
  function skeleton(w) {
    const parts = [];
    let s = w.toLowerCase().normalize('NFC').replace(/[?.!,]/g, '');
    let m;
    if ((m = s.match(/^(ad|at|an)-/))) { parts.push(['x', m[0]]); s = s.slice(m[0].length); }
    let letters = [...s.replace(/-/g, '')].map(c => c === 'j' ? 'ž' : c);
    const out = [];
    letters.forEach((c, i) => {
      if (VOWELS.test(c)) { out.push(['v', c]); return; }
      out.push(['c', c]);
    });
    // person markers: 3sg y-, 1sg -ăɣ, 2sg t-…-ăɣ (simplified)
    const cons = out.filter(x => x[0] === 'c');
    if (cons.length > 3 && out[0][0] === 'c' && /[ytn]/.test(out[0][1])) out[0][0] = 'x';
    if (cons.length > 3 && out.length > 2 && out[out.length - 1][1] === 'ɣ' && out[out.length - 2][0] === 'v') out[out.length - 1][0] = 'x';
    // feminine frame t…t
    const cs = out.filter(x => x[0] === 'c');
    if (cs.length > 3 && cs[0][1] === 't' && cs[cs.length - 1][1] === 't') { cs[0][0] = 'x'; cs[cs.length - 1][0] = 'x'; }
    let root = '', prev = '';
    out.forEach(x => { if (x[0] === 'c') { const u = x[1].toUpperCase(); if (u !== prev) root += u; prev = u; } else if (x[0] === 'v') prev = prev; });
    return { root: root.replace(/(.)\1+/g, '$1'), segs: parts.concat(out) };
  }
  (function roots() {
    const inp = $('#rootIn'), out = $('#rootOut');
    const draw = () => {
      const groups = new Map();
      inp.value.split(/\s+/).filter(Boolean).forEach(w => {
        const k = skeleton(w); if (!groups.has(k.root)) groups.set(k.root, []); groups.get(k.root).push(k);
      });
      out.innerHTML = '';
      groups.forEach((ws, r) => out.append(el('div', { class: 'grp' }, el('b', { text: r || '·' }),
        ws.map(k => el('span', { class: 'w', html: k.segs.map(([t, c]) => t === 'c' ? `<u>${esc(c)}</u>` : t === 'x' ? `<i>${esc(c)}</i>` : esc(c)).join('') })))));
    };
    inp.addEventListener('input', draw); draw();
  })();

  /* =====================================================================
     LAB: verb tables
     ===================================================================== */
  const PERS = [['1.c.sg.', 'I'], ['2.c.sg.', 'you'], ['3.m.sg.', 'he'], ['3.f.sg.', 'she'], ['1.c.pl.', 'we'], ['2.m.pl.', 'you (m. pl.)'], ['2.f.pl.', 'you (f. pl.)'], ['3.m.pl.', 'they (m.)'], ['3.f.pl.', 'they (f.)']];
  const ASP = [['did', 'perfective'], ['did not', 'after wər'], ['will', 'ad- + aorist'], ['is doing', 'imperfective'], ['is not doing', 'after wər']];
  const conj = { v: 'write', d: 'Y', tif: false, col: -1 };
  function drawConj() {
    const V = VERBS[conj.v]; if (!V) return;
    const T = V[conj.d] || V[conj.d === 'Y' ? 'W' : 'Y'];
    const t = $('#conjTable');
    t.classList.toggle('tifmode', conj.tif);
    const head = el('tr', {}, el('th', { html: `${esc(V.en)}<small>${esc(V.cls)}</small>` }),
      ASP.map(([a, s], i) => el('th', { class: i === conj.col ? 'hl' : '', html: `${esc(a)}<small>${esc(s)}</small>`, onmouseenter: () => { conj.col = i; hl(); } })));
    const rows = PERS.map(([p, lab]) => el('tr', {}, el('td', { text: lab }),
      (T.rows[p] || []).map((f, i) => el('td', { class: (f && f !== '–' ? '' : 'na') + (i === conj.col ? ' hl' : ''), title: f || '', text: !f || f === '–' ? '·' : conj.tif ? tif(f, conj.d === 'W' ? 'tch' : 'gof') : f }))));
    t.replaceChildren(el('thead', {}, head), el('tbody', {}, rows));
    function hl() { $$('th, td', t).forEach(c => c.classList.toggle('hl', c.cellIndex === conj.col + 1)); }
  }
  (function conjInit() {
    const box = $('#conjVerbs');
    Object.keys(VERBS).forEach(k => box.append(el('button', { type: 'button', text: k, class: k === conj.v ? 'on' : '', onclick: e => {
      conj.v = k; $$('#conjVerbs button').forEach(b => b.classList.toggle('on', b === e.currentTarget)); drawConj(); } })));
    $$('#conjDia button').forEach(b => b.addEventListener('click', () => { conj.d = b.dataset.d; $$('#conjDia button').forEach(x => x.classList.toggle('on', x === b)); drawConj(); }));
    $('#conjTif').addEventListener('change', e => { conj.tif = e.target.checked; drawConj(); });
    $('#conjTable').addEventListener('mouseleave', () => { conj.col = -1; $$('#conjTable th, #conjTable td').forEach(c => c.classList.remove('hl')); });
    drawConj();
  })();

  /* =====================================================================
     LAB: pronunciation
     ===================================================================== */
  const WHY = {
    pal: 'Tayərt: t and d before i or y are said ch and j.',
    sandhi: 'Tayərt sandhi: a final t d s z (or the n of a short word) melts into the y- or i- of the next word, and the change spreads back (Kossmann 2.1.3).',
    vocW: 'Tawəlləmmət: final əy, əw are said i, u.', dipW: 'Tawəlləmmət: final e, o are said ăy, ăw.',
    nb: 'n before b is said m.', gem: 'A double consonant at the end of a word is said single.',
    ayt: 'Final -ayt, -awt are said with a short ă.', finA: 'An unstressed final a is said short.',
    emph: 'Emphatic word: a dotted consonant (or ɣ, x, q) darkens every vowel (pharyngealisation, ˤ).',
  };
  const pr = { d: 'Y' };
  function drawPron() {
    const w = $('#pronIn').value.trim(), o = $('#pronOut');
    if (!w) { o.innerHTML = ''; return; }
    const p = pron(w, pr.d, /\s/.test(w) ? null : (/^[aăeəiou]/.test(w) || /^t.*t$/.test(w) ? 'noun' : null));
    if (!p) { o.textContent = 'Could not read that.'; return; }
    const d = el('div', { class: 'rule-d', text: p.n.length ? 'Hover a rule to see what it does.' : 'Said as written: no rule changes this word.' });
    o.replaceChildren(
      el('div', { class: 'big', text: p.r }),
      el('div', { class: 'ipa', text: '[' + p.i + ']' }),
      el('div', { class: 'chips' }, p.n.map(n => el('span', { text: n, tabindex: 0, onmouseenter: () => d.textContent = WHY[n] || n, onfocus: () => d.textContent = WHY[n] || n }))),
      d,
      p.s && p.s.length ? el('div', { class: 'said', text: 'said together: ' + p.s.map(x => x[0] + ' → ' + x[1]).join(' · ') }) : '');
  }
  $('#pronIn').addEventListener('input', drawPron);
  $$('#pronDia button').forEach(b => b.addEventListener('click', () => { pr.d = b.dataset.d; $$('#pronDia button').forEach(x => x.classList.toggle('on', x === b)); drawPron(); }));
  drawPron();

  /* =====================================================================
     LAB: Tifinagh
     ===================================================================== */
  function drawTif() {
    const g = $('#tifGrid');
    if (!TIF) { g.textContent = 'Converter not loaded.'; return; }
    const txt = $('#tifIn').value.trim() || 'tamajaq', o = { finals: $('#tifFin').checked, spaces: $('#tifSp').checked };
    g.replaceChildren(...Object.entries(TIF.TABLES).map(([v, t]) => {
      const out = TIF.convert(txt, v, o);
      return el('div', { class: 'tif-cell' + (t.arabic ? ' ar' : ''), title: (t.src || '') + '  ·  click to copy', onclick: () => copy(out, t.name) },
        el('small', { text: t.name }), el('span', { text: out, lang: t.arabic ? 'ar' : 'tmh-Tfng' }));
    }));
  }
  ['tifIn', 'tifFin', 'tifSp'].forEach(id => $('#' + id).addEventListener('input', drawTif));
  ['tifFin', 'tifSp'].forEach(id => $('#' + id).addEventListener('change', drawTif));
  drawTif();

  /* =====================================================================
     LAB: speech recognition chart + CER calculator
     ===================================================================== */
  const ASR = {
    read: { note: 'Same readers as training, different chapters: this flatters the model. Radio is the honest test.', max: 26, rows: [
      ['Gemini, zero-shot · Aïr', 24.0, 'g'], ['Gemini, zero-shot · Tawəlləmmət', 24.0, 'g'],
      ['Ours, greedy · Aïr', 2.0, 't'], ['Ours, greedy · Tawəlləmmət', 1.8, 't'],
      ['Ours + KenLM · Aïr', 0.6, ''], ['Ours + KenLM · Tawəlləmmət', 1.6, ''] ], unit: '% letters wrong, 20 held-out clips, ignoring dots and breves' },
    radio: { note: 'Five bulletins never heard in training, scored against transcripts settled between two listeners. Each round adds pseudo-labelled radio; round 8 used 80 h of confident lines.', max: 26, rows: [
      ['Round 5', 24.75, 'i'], ['Round 6 (respelled text)', 24.42, 'i'], ['Round 8 (+80 h pseudo-labels)', 24.05, ''], ['Round 8b (+150 h, looser)', 24.19, 'r'] ], unit: '% letters wrong, radio news' },
  };
  function bars(box, rows, max, unit) {
    box.replaceChildren(...rows.map(([l, v, c]) => el('div', { class: 'bar' }, el('span', { class: 'lab-t', text: l }),
      el('span', { class: 'tr' }, el('span', { class: 'fl ' + (c || ''), 'data-w': (100 * v / max) + '%' })), el('span', { class: 'v', text: v.toFixed(1) }))),
      el('p', { class: 'muted small', text: unit }));
    requestAnimationFrame(() => requestAnimationFrame(() => $$('.fl', box).forEach(f => f.style.width = f.dataset.w)));
  }
  function drawAsr(k) { const A = ASR[k]; bars($('#asrChart'), A.rows, A.max, A.unit); $('#asrNote').textContent = A.note; }
  $$('#asrSet button').forEach(b => b.addEventListener('click', () => { $$('#asrSet button').forEach(x => x.classList.toggle('on', x === b)); drawAsr(b.dataset.k); }));
  $('#lab-asr')._onShow = () => drawAsr('read');

  const loose = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ə/g, 'e').normalize('NFC');
  function levAlign(a, b) {
    const n = a.length, m = b.length, D = Array.from({ length: n + 1 }, (_, i) => [i].concat(Array(m).fill(0)));
    for (let j = 1; j <= m; j++) D[0][j] = j;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++)
      D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    const ops = []; let i = n, j = m;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && D[i][j] === D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { ops.unshift([a[i - 1] === b[j - 1] ? '=' : 's', a[i - 1], b[j - 1]]); i--; j--; }
      else if (i > 0 && D[i][j] === D[i - 1][j] + 1) { ops.unshift(['d', a[i - 1], '']); i--; }
      else { ops.unshift(['i', '', b[j - 1]]); j--; }
    }
    return { dist: D[n][m], ops };
  }
  function drawCer() {
    let r = $('#cerRef').value, h = $('#cerHyp').value;
    if ($('#cerLoose').checked) { r = loose(r); h = loose(h); }
    const A = levAlign([...r.normalize('NFC')], [...h.normalize('NFC')]);
    const cnt = { s: 0, d: 0, i: 0 }; A.ops.forEach(o => { if (cnt[o[0]] !== undefined) cnt[o[0]]++; });
    $('#cerAlign').replaceChildren(...A.ops.map(([t, x, y]) => el('span', { class: t === '=' ? '' : t, title: t === 's' ? 'substitution' : t === 'd' ? 'deletion' : t === 'i' ? 'insertion' : '' },
      document.createTextNode(x === ' ' ? '␣' : x || '·'), el('small', { text: y === ' ' ? '␣' : y || '·' }))));
    const N = Math.max(1, [...r].length);
    $('#cerNum').innerHTML = `CER <b>${(100 * A.dist / N).toFixed(1)}%</b> · ${cnt.s} sub · ${cnt.d} del · ${cnt.i} ins over ${N} letters`;
  }
  ['cerRef', 'cerHyp', 'cerLoose'].forEach(id => { $('#' + id).addEventListener('input', drawCer); $('#' + id).addEventListener('change', drawCer); });
  drawCer();

  /* =====================================================================
     LAB: translation chart
     ===================================================================== */
  const MT = {
    sets: ['Radio news', 'Recogniser output', 'Prasse sentences', 'Kossmann sentences'],
    models: [['NLLB 1.3B, untrained', [24.2, 19.3, 10.0, 11.6], 'g'], ['Ours, 1.3B', [42.7, 40.2, 37.5, 35.9], 'i'], ['Ours, 3.3B', [42.7, 39.4, 43.9, 36.2], 't'], ['Ours, 3.3B round 5', [42.4, 39.5, 45.0, 39.2], '']],
  };
  const mtOn = new Set([0, 2, 3]);
  function drawMt() {
    const box = $('#mtChart');
    box.replaceChildren(
      ...MT.sets.map((s, si) => el('div', { class: 'grpbar' }, el('span', { text: s }),
        MT.models.map((m, mi) => mtOn.has(mi) ? el('div', { class: 'bar' }, el('span', { class: 'lab-t', text: m[0] }),
          el('span', { class: 'tr' }, el('span', { class: 'fl ' + m[2], 'data-w': (100 * m[1][si] / 50) + '%' })), el('span', { class: 'v', text: m[1][si].toFixed(1) })) : null))),
      el('p', { class: 'muted small', text: 'chrF++, Tamajaq to English, held-out sets. Round 5 added generated verb-with-object and possessive pairs and sentence-split pieces.' }));
    requestAnimationFrame(() => requestAnimationFrame(() => $$('.fl', box).forEach(f => f.style.width = f.dataset.w)));
  }
  MT.models.forEach((m, i) => $('#mtModels').append(el('button', { type: 'button', text: m[0], class: mtOn.has(i) ? 'on' : '', onclick: e => {
    mtOn.has(i) ? mtOn.delete(i) : mtOn.add(i); e.currentTarget.classList.toggle('on'); drawMt(); } })));
  $('#lab-mt')._onShow = drawMt;

  /* =====================================================================
     LAB: TTS judge (IPA distance, as in pron_match.py)
     ===================================================================== */
  const ipaToks = s => (s || '').replace(/[ˈˌ.\s]/g, '').match(/.[ˤːʲ]*/gu) || [];
  const A_SET = new Set(['a', 'ɐ', 'ɑ']);
  function ipaCost(x, y) {
    if (x === y) return 0;
    const bx = x.replace(/[ˤː]/g, ''), by = y.replace(/[ˤː]/g, '');
    if (bx === by) return 0.5;
    if (A_SET.has(bx) && A_SET.has(by)) return 0.5;
    return 1;
  }
  function ipaDist(a, b) {
    const n = a.length, m = b.length, D = Array.from({ length: n + 1 }, (_, i) => [i].concat(Array(m).fill(0)));
    for (let j = 1; j <= m; j++) D[0][j] = j;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + ipaCost(a[i - 1], b[j - 1]));
    const bad = new Set(); let i = n, j = m;
    while (i > 0 && j > 0) { const c = ipaCost(a[i - 1], b[j - 1]); if (D[i][j] === D[i - 1][j - 1] + c) { if (c) bad.add(j - 1); i--; j--; } else if (D[i][j] === D[i - 1][j] + 1) i--; else { bad.add(j - 1); j--; } }
    while (j > 0) { bad.add(j - 1); j--; }
    return { d: D[n][m], bad };
  }
  function drawTts() {
    const w = $('#ttsWord').value.trim(), h = $('#ttsHeard').value.trim(), o = $('#ttsOut');
    const pw = pron(w, 'Y', 'noun'), ph = pron(h, 'Y', 'noun');
    if (!pw || !ph || !w || !h) { o.textContent = ''; return; }
    const a = ipaToks(pw.i), b = ipaToks(ph.i), r = ipaDist(a, b);
    const allA = r.d > 0 && b.every((t, k) => !r.bad.has(k) || A_SET.has(t.replace(/[ˤː]/g, ''))) && a.length === b.length;
    const grade = r.d === 0 ? ['same pronunciation', true] : allA && r.d <= 1 ? ['same but ă / a', true] : r.d <= 1 ? ['one sound off', false] : ['different: check by ear', false];
    o.replaceChildren(
      el('div', { class: 'ip', html: `word&nbsp;&nbsp;&nbsp; [${esc(pw.i)}] · ${esc(pw.r)}` }),
      el('div', { class: 'ip', html: `heard&nbsp;&nbsp; [${b.map((t, k) => r.bad.has(k) ? `<mark>${esc(t)}</mark>` : esc(t)).join('')}] · ${esc(ph.r)}` }),
      el('div', { class: 'muted small', text: `IPA edit distance ${r.d} (a/ɐ and emphasis-only differences cost 0.5)` }),
      el('span', { class: 'verdict ' + (grade[1] ? 'pass' : 'fail'), text: (grade[1] ? '✓ publish: ' : '✗ redo: ') + grade[0] }));
  }
  ['ttsWord', 'ttsHeard'].forEach(id => $('#' + id).addEventListener('input', drawTts));
  const ttsEx = el('div', { class: 'pills', style: 'margin-top:10px' });
  [['təməẓẓuk', 'tamazzuk'], ['awalăn', 'awalan'], ['tidət', 'tidət'], ['əššin', 'əssin']].forEach(([w, h]) => ttsEx.append(el('button', { type: 'button', text: `${w} → ${h}`, onclick: () => { $('#ttsWord').value = w; $('#ttsHeard').value = h; drawTts(); } })));
  $('#lab-tts').append(ttsEx);
  drawTts();

  /* =====================================================================
     LAB: edge request paths
     ===================================================================== */
  const EDGE = [
    ['Search a word', ['browser', 'pages'], 'All 95k entries ship as hashed, immutable assets cached by the browser. Search (spelling, consonant skeleton, meaning in three languages, Tifinagh or Arabic script input) runs locally: zero server work per query.'],
    ['Voice search', ['browser', 'fn', 'd1', 'gpu'], 'POST /api/stt: same-origin check, size cap, D1 rate limits (60 per visitor per hour). The function forwards audio to a Runpod queue endpoint running the fine-tuned MMS-1B in fp16. Scales to zero; cold start 17 to 60 s, warm under 1 s.'],
    ['Play a synthetic word', ['browser', 'fn', 'r2'], '9,343 clips live in three 20 MB packs on R2. The browser asks for a byte range; a Pages Function serves it from R2 with immutable caching. Packs keep the site under the 20,000-file limit of Pages.'],
    ['Suggest a correction', ['browser', 'fn', 'd1'], 'Turnstile token verified server-side, salted-hash rate limits per visitor, stored in D1, pulled into a local review queue.'],
    ['Unlock the course', ['browser', 'fn', 'd1', 'pages'], 'One shared password. The cookie is an HMAC keyed by a secret plus the password, so changing the password signs everyone out and a stolen cookie can\'t be brute-forced offline. 8 failed tries per 15 minutes, then 429.'],
    ['Download an Anki deck', ['browser', 'fn', 'r2'], 'Decks are too big for Pages (88 MB), so they live in R2 behind the same login check, with Range support. An Anki add-on reads versions.json and updates decks in place, keeping review history.'],
  ];
  (function edge() {
    const nodes = $$('#edge .node'), note = $('#edgeNote');
    let timers = [];
    const run = (e, btn) => {
      $$('#edgeReq button').forEach(b => b.classList.toggle('on', b === btn));
      timers.forEach(clearTimeout); timers = [];
      nodes.forEach(n => { n.classList.remove('on'); n.querySelector('b').removeAttribute('data-i'); });
      note.textContent = e[2];
      e[1].forEach((k, i) => timers.push(setTimeout(() => { const n = nodes.find(x => x.dataset.n === k); n.classList.add('on'); n.querySelector('b').setAttribute('data-i', i + 1); }, reduce ? 0 : i * 380)));
    };
    EDGE.forEach((e, i) => { const b = el('button', { type: 'button', text: e[0], onclick: ev => run(e, ev.currentTarget) }); $('#edgeReq').append(b); if (i === 1) run(e, b); });
  })();

  /* =====================================================================
     LAB: course stages
     ===================================================================== */
  const STAGES = [
    ['Stage 1 · lessons 1 to 14', 'First conversations', 'A1', ['The sounds, Tifinagh and the pronunciation key', 'Greetings with their real replies', 'Pronouns, possessives, "to be" three ways', 'The three verb forms: did, will, is doing']],
    ['Stage 2 · lessons 15 to 32', 'Everyday conversation', 'A2', ['Object and indirect endings, q-q assimilation', 'Numbers, prices, the market', 'Questions, negation, prohibitions', 'Plurals, gender, the annexed state']],
    ['Stage 3 · lessons 33 to 52', 'Conversational fluency', 'B1', ['Verb classes taught with common verbs', 'Participles and relative clauses', 'Clitics that move before the verb', 'Listening gym of 3,000+ radio sentences']],
    ['Stage 4 · lessons 53 to 70', 'Fluency', 'B2', ['Conditionals, cause, coordination', 'Topic and focus', 'Long perfective vs perfective', 'Long passages read word by word']],
    ['Stage 5 · lessons 71 to 86', 'Advanced', 'C1', ['Derived verbs: causative, passive, reciprocal', 'Compounds, pluractionals', 'Reading definitions written in Tamajaq']],
    ['Stage 6 · lessons 87 to 102', 'Able to teach', 'C2', ['Phonology and stress theory', 'Verb class theory and apophony', 'Reading Prasse and Kossmann in the original', 'Other Tuareg varieties, final project']],
  ];
  function drawLearn() {
    const s = STAGES[+$('#learnR').value];
    $('#learnOut').replaceChildren(el('div', { class: 'lv', text: s[0] + ' · CEFR ' + s[2] }), el('b', { text: s[1] }), el('ul', {}, s[3].map(x => el('li', { text: x }))),
      el('p', { class: 'muted small', style: 'margin-top:10px', text: 'Every example comes from Prasse, Kossmann or real radio, linked word by word to the dictionary. Units end in graded reviews; stages in checkpoint tests. Anki decks in English and French update themselves through an add-on.' }));
  }
  $('#learnR').addEventListener('input', drawLearn); drawLearn();

  /* =====================================================================
     OPEN SOURCE minis + keyboard preview
     ===================================================================== */
  const ossT = () => { $('#ossTifOut').textContent = tif($('#ossTif').value || 'awalăn', 'gof'); };
  $('#ossTif').addEventListener('input', ossT); ossT();
  const ossP = () => { const p = pron($('#ossPron').value || 'tidət', 'Y'); $('#ossPronOut').textContent = p ? p.r + '  [' + p.i + ']' : ''; };
  $('#ossPron').addEventListener('input', ossP); ossP();
  const KB = { q: 'q', w: 'w', e: 'y', r: 'r', t: 't', y: 'y', u: 'w', i: 'y', o: 'w', p: '', a: 'a', s: 's', d: 'd', f: 'f', g: 'g', h: 'h', j: 'ž', k: 'k', l: 'l', z: 'z', x: 'x', c: 'š', v: 'ɣ', b: 'b', n: 'n', m: 'm' };
  const KBS = { d: 'ḍ', t: 'ṭ', s: 'ṣ', z: 'ẓ', g: 'ɣ', n: 'ŋ', j: 'ǧ', c: 'č', h: 'ḥ' };
  (function kb() {
    const box = $('#ossKb'); let shift = false, region = 'gof';
    const regions = TIF ? Object.keys(TIF.TABLES).filter(v => !TIF.TABLES[v].arabic) : [];
    const sel = el('select', { class: 'in', style: 'grid-column: span 6; font-size: 13px; padding: 5px 8px', 'aria-label': 'Region',
      onchange: e => { region = e.target.value; draw(); } }, regions.map(v => el('option', { value: v, text: TIF.TABLES[v].name })));
    const sh = el('button', { type: 'button', style: 'grid-column: span 4; aspect-ratio: auto; font-size: 12px', onclick: () => { shift = !shift; sh.classList.toggle('on', shift); draw(); } }, 'Shift');
    function sign(l) { if (!l) return ''; if (l === 'a') return tif('a', region); const m = TIF.TABLES[region].map; return m[l] || tif(l + 'a', region).slice(0, -1) || ''; }
    function draw() {
      box.replaceChildren(...'qwertyuiopasdfghjklzxcvbnm'.split('').map(k => {
        const l = shift ? (KBS[k] || '') : KB[k];
        return el('button', { type: 'button', title: l ? `${k.toUpperCase()}${shift ? ' + Shift' : ''} → ${l}` : '', onclick: () => { if (!l) return; const i = $('#ossTif'); i.value += l; ossT(); } },
          el('b', { text: sign(l) }), k);
      }), sel.closest('.fsel') || sel, sh);
    }
    if (TIF) draw();
  })();
  $$('.copy').forEach(b => b.addEventListener('click', () => copy(b.dataset.copy, 'Clone command copied')));

  /* =====================================================================
     FLOW THEORY: STRATUM + ROI
     ===================================================================== */
  const STRAT = [
    ['S', 'Scan', 'Multi-level discovery: interviews with leadership and with the people doing the work, distilled into pain points and process maps.'],
    ['T', 'Target', 'User-centred solution design, gated by confidence and by how reversible each change is.'],
    ['R', 'Resolve', 'IT is a co-designer of every solution, with an AI governance milestone before anything ships.'],
    ['A', 'Activate', 'Phased rollout inside the tools teams already use, quick wins first.'],
    ['T', 'Transfer', 'Role-specific AI fluency so the team owns and extends what was built.'],
    ['U', 'Uplift', 'ROI measured against baselines set at the start, not estimated after the fact.'],
    ['M', 'Multiply', 'Long-horizon bets built on a proven foundation.'],
  ];
  (function strat() {
    const box = $('#strat'), W = 500;
    box.className = 'strat wheel';
    box.innerHTML = `<svg viewBox="0 0 ${W} ${W}" aria-hidden="true"><defs><linearGradient id="wg"><stop offset="0" stop-color="var(--teal)"/><stop offset="1" stop-color="var(--gold)"/></linearGradient></defs>
      <circle cx="250" cy="250" r="205" class="wr"/><circle cx="250" cy="250" r="205" class="wa" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>`;
    const c = el('div', { class: 'strat-c' }); box.append(c);
    const setR = () => box.style.setProperty('--R', (box.clientWidth * 205 / W) + 'px');
    const show = i => {
      $$('#strat button').forEach((b, j) => b.classList.toggle('on', j === i));
      $('.wa', box).setAttribute('stroke-dashoffset', 100 - (i + 1) * 100 / STRAT.length);
      c.classList.remove('sw'); void c.offsetWidth; c.classList.add('sw');
      c.replaceChildren(el('b', { text: STRAT[i][0] }), el('i', { text: STRAT[i][1] }), el('p', { text: STRAT[i][2] }));
    };
    STRAT.forEach((s, i) => box.append(el('button', { type: 'button', style: `--a:${i * 360 / STRAT.length}deg`, onclick: () => { stop = true; show(i); }, onmouseenter: () => { stop = true; show(i); } }, el('b', { text: s[0] }), el('small', { text: s[1] }))));
    const d = $('#stratD'); if (d) d.hidden = true;
    let k = 0, stop = false; show(0); setR(); addEventListener('resize', setR);
    $('#ft-method')._onShow = setR;
    if (!reduce) setInterval(() => { if (!stop && $('#ft-method').classList.contains('act')) show(k = (k + 1) % STRAT.length); }, 3000);
  })();
  function roi() {
    const h = +$('#roiH').value, w = +$('#roiW').value;
    let c1 = +$('#roiC1').value, c2 = +$('#roiC2').value; if (c1 > c2) [c1, c2] = [c2, c1];
    $('#roiHo').textContent = h; $('#roiWo').textContent = w; $('#roiCo').textContent = `$${c1} to $${c2}`;
    $('#roiOut').textContent = `$${fmt(h * c1 * w)} to $${fmt(h * c2 * w)}`;
  }
  ['roiH', 'roiC1', 'roiC2', 'roiW'].forEach(id => $('#' + id).addEventListener('input', roi)); roi();

  /* =====================================================================
     PROJECTS
     ===================================================================== */
  const PROJ = [
    { n: 'Afəssər', c: 'ai web', d: 'A Quran tafsir in Tamajaq: read from a scanned Arabic-script book, converted to Latin and Tifinagh, voiced verse by verse. Installable, works offline.',
      s: ['Vision LLM', 'F5-TTS', 'PWA', 'Cloudflare Pages'], m: ['Arabic-script to Latin rules learned from 167k word pairs: 53% of words reproduced vs 32% for the Sahel rules', 'Each verse chunk re-synthesised up to 6 times when the recogniser heard more than 20% wrong; weak verses 429 → 223', 'Service worker offline cache, three scripts, three interface languages'], l: 'https://afesser.pages.dev' },
    { n: 'Awalăn Anki updater', c: 'auto', d: 'An Anki add-on that keeps 4 published decks current without losing anyone\'s review history.',
      s: ['Python', 'Anki API', 'Cloudflare R2'], m: ['Logs in once, reads versions.json, offers updates for installed decks', 'Merges note types, updates notes in place, removes retired card types and duplicate ids', 'Renames root decks when titles change; tested against the anki library on real collections'] },
    { n: 'Handy Pantry', c: 'web ai', d: 'Smart pantry manager: barcode scanning, expiration alerts, AI receipt scanning, recipes from what you have, shopping recommendations.',
      s: ['Next.js', 'TypeScript', 'Postgres', 'LLM'], m: ['Receipt photos parsed into pantry items', 'Recipe generation constrained to items in stock', 'Deployed on Vercel'], l: 'https://handypantry.vercel.app' },
    { n: 'EventOps', c: 'web', d: 'Event operations platform with the business logic in the database.',
      s: ['TypeScript', 'Postgres', 'PL/pgSQL'], m: ['Stored functions for the core workflows', 'Typed client over the SQL layer'], l: 'https://github.com/yunusnetwork/eventops' },
    { n: 'The Appraisers', c: 'ai data', d: 'Regression model for property valuation.',
      s: ['Python', 'scikit-learn', 'Pandas'], m: ['Feature engineering on property attributes', 'Model comparison and error analysis'] },
    { n: 'Employee Management System', c: 'data', d: 'Team project run in Scrum: a terminal Java application over MySQL.',
      s: ['Java', 'MySQL', 'JDBC'], m: ['CRUD, search and reports over employee records', 'Sprint planning, reviews and retrospectives'] },
    { n: 'Patient data automation', c: 'auto data', d: 'At True Care Physicians: scripts that pull appointment records, flag patients due for annual visits and generate reports.',
      s: ['Python', 'SQL', 'HIPAA'], m: ['Date logic down to leap years', 'Validation before anything reaches the database'] },
  ];
  const ART = {
    'Afəssər': ['book', 'var(--gold)', 'var(--teal)'], 'Awalăn Anki updater': ['cards', 'var(--teal)', 'var(--indigo)'], 'Handy Pantry': ['jar', 'var(--green)', 'var(--gold)'],
    'EventOps': ['cal', 'var(--indigo)', 'var(--teal)'], 'The Appraisers': ['chart', 'var(--gold)', 'var(--rose)'], 'Employee Management System': ['db', 'var(--teal)', 'var(--gold)'],
    'Patient data automation': ['pulse', 'var(--rose)', 'var(--teal)'] };
  const ICON = {
    book: '<path d="M8 12h20a6 6 0 0 1 6 6v36a4 4 0 0 0-4-4H8z"/><path d="M58 12H38a6 6 0 0 0-6 6v36a4 4 0 0 1 4-4h22z"/><path d="M15 22h12M15 29h12M39 22h12M39 29h8"/>',
    cards: '<rect x="14" y="10" width="30" height="40" rx="4" transform="rotate(-10 29 30)"/><rect x="22" y="14" width="30" height="40" rx="4"/><path d="M30 28l5 5 9-10"/>',
    jar: '<path d="M22 10h20v8H22z"/><path d="M20 18h24a4 4 0 0 1 4 4v28a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6V22a4 4 0 0 1 4-4z"/><path d="M16 34h32M24 42h4M32 42h4"/>',
    cal: '<rect x="10" y="14" width="44" height="40" rx="6"/><path d="M10 26h44M22 8v10M42 8v10"/><circle cx="23" cy="36" r="2"/><circle cx="32" cy="36" r="2"/><circle cx="41" cy="44" r="3"/>',
    chart: '<path d="M10 54h46M10 54V10"/><path d="M16 44l10-12 9 7 14-19"/><circle cx="49" cy="20" r="3"/><path d="M41 20h8v8"/>',
    db: '<ellipse cx="32" cy="14" rx="18" ry="6"/><path d="M14 14v36c0 3.3 8 6 18 6s18-2.7 18-6V14"/><path d="M14 26c0 3.3 8 6 18 6s18-2.7 18-6M14 38c0 3.3 8 6 18 6s18-2.7 18-6"/>',
    pulse: '<path d="M6 34h12l5-12 8 24 6-18 4 6h17"/><path d="M32 56s-20-11-20-26a10 10 0 0 1 20-4 10 10 0 0 1 20 4c0 3-1 6-2 8" opacity=".5"/>' };
  const CATN = { ai: 'AI and ML', web: 'Web and apps', auto: 'Automation', data: 'Data' };
  const projArt = p => { const a = ART[p.n] || ['chart', 'var(--gold)', 'var(--teal)'];
    return el('div', { class: 'pa', style: `--c1:${a[1]};--c2:${a[2]}`, html: `<span class="pcat">${esc(CATN[p.c.split(' ')[0]] || '')}</span><svg viewBox="0 0 64 64">${ICON[a[0]]}</svg>` }); };
  (function projects() {
    const g = $('#projGrid');
    PROJ.forEach(p => {
      const card = el('article', { class: 'proj card reveal', 'data-cat': p.c, tabindex: 0, role: 'button', 'aria-expanded': 'false' },
        projArt(p), el('h3', { text: p.n }), el('p', { text: p.d }), el('div', { class: 'chips' }, p.s.map(s => el('span', { text: s }))),
        el('div', { class: 'more' }, el('ul', {}, p.m.map(x => el('li', { text: x })))),
        p.l ? el('a', { class: 'lk', href: p.l, target: '_blank', rel: 'noopener', text: p.l.replace(/^https:\/\//, '') + ' ↗', onclick: e => e.stopPropagation() }) : null);
      const tog = () => { const o = card.classList.toggle('open'); card.setAttribute('aria-expanded', o); };
      card.addEventListener('click', tog); card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog(); } });
      g.append(card); ro.observe(card);
    });
    $$('.filters button').forEach(b => b.addEventListener('click', () => {
      $$('.filters button').forEach(x => x.classList.toggle('on', x === b));
      $$('.proj').forEach(p => p.classList.toggle('hide', b.dataset.f !== 'all' && !p.dataset.cat.split(' ').includes(b.dataset.f)));
    }));
  })();

  /* =====================================================================
     SKILLS GRAPH (SVG, bipartite)
     ===================================================================== */
  const SK = [
    ['ML', ['PyTorch', 'Hugging Face Transformers', 'wav2vec2 / CTC', 'NLLB seq2seq', 'F5-TTS', 'KenLM decoding', 'scikit-learn', 'Evaluation: CER, chrF++']],
    ['LLM', ['Claude, Gemini, OpenAI APIs', 'Vision OCR pipelines', 'Batch APIs', 'RAG + embeddings', 'Tool-using agents']],
    ['SOFTWARE', ['Python', 'TypeScript / JavaScript', 'Next.js', 'Java', 'SQL / Postgres']],
    ['INFRA', ['Cloudflare Pages, Workers, D1, R2', 'Runpod GPUs + serverless', 'GitHub Actions']],
    ['BUSINESS', ['Process discovery', 'ROI modelling', 'CRM + workflow automation']],
  ];
  const WORK = {
    'Awalăn': ['PyTorch', 'Hugging Face Transformers', 'wav2vec2 / CTC', 'NLLB seq2seq', 'F5-TTS', 'KenLM decoding', 'Evaluation: CER, chrF++', 'Claude, Gemini, OpenAI APIs', 'Vision OCR pipelines', 'Batch APIs', 'RAG + embeddings', 'Tool-using agents', 'Python', 'TypeScript / JavaScript', 'SQL / Postgres', 'Cloudflare Pages, Workers, D1, R2', 'Runpod GPUs + serverless'],
    'Flow Theory AI': ['Claude, Gemini, OpenAI APIs', 'Tool-using agents', 'RAG + embeddings', 'Python', 'TypeScript / JavaScript', 'Process discovery', 'ROI modelling', 'CRM + workflow automation'],
    'Arvyx': ['Claude, Gemini, OpenAI APIs', 'ROI modelling'],
    'Afəssər': ['Vision OCR pipelines', 'F5-TTS', 'PyTorch', 'Claude, Gemini, OpenAI APIs', 'Python', 'TypeScript / JavaScript', 'Cloudflare Pages, Workers, D1, R2', 'Runpod GPUs + serverless'],
    'Open-source libraries': ['Python', 'TypeScript / JavaScript', 'GitHub Actions'],
    'Anki updater': ['Python', 'Cloudflare Pages, Workers, D1, R2'],
    'Handy Pantry': ['Next.js', 'TypeScript / JavaScript', 'SQL / Postgres', 'Claude, Gemini, OpenAI APIs'],
    'EventOps': ['TypeScript / JavaScript', 'SQL / Postgres'],
    'The Appraisers': ['scikit-learn', 'Python'],
    'Bots': ['Python', 'TypeScript / JavaScript'],
    'Employee Management': ['Java', 'SQL / Postgres'],
    'Patient automation': ['Python', 'SQL / Postgres', 'CRM + workflow automation'],
  };
  (function graph() {
    const box = $('#graph'), NS = 'http://www.w3.org/2000/svg';
    const skills = SK.flatMap(([g, l]) => l.map(n => [g, n])), works = Object.keys(WORK);
    const W = 1400, rowH = 30, H = Math.max(skills.length * rowH + SK.length * 30, works.length * 46) + 40;
    const sv = (t, a = {}) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
    const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Graph linking skills to projects' });
    const pos = {}; let y = 30, lastG = '';
    const lx = 30, lw = 300, rx = W - 330, rw = 300;
    const gE = sv('g'), gN = sv('g'); svg.append(gE, gN);
    skills.forEach(([g, n]) => {
      if (g !== lastG) { if (lastG) y += 12; const t = sv('text', { x: lx, y: y + 6, class: 'gh' }); t.textContent = g; gN.append(t); y += 16; lastG = g; }
      pos['s:' + n] = [lx + lw, y + 11]; node('s:' + n, n, lx, y, lw, 'sk'); y += rowH;
    });
    const step = (H - 60) / works.length;
    works.forEach((w, i) => { const yy = 30 + i * step + (step - 30) / 2; pos['w:' + w] = [rx, yy + 15]; node('w:' + w, w, rx, yy, rw, 'wk', 30); });
    const edges = [];
    works.forEach(w => WORK[w].forEach(s => {
      if (!pos['s:' + s]) return;
      const [x1, y1] = pos['s:' + s], [x2, y2] = pos['w:' + w], mx = (x1 + x2) / 2;
      const p = sv('path', { d: `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`, class: 'e' }); p._a = 's:' + s; p._b = 'w:' + w; gE.append(p); edges.push(p);
    }));
    function node(id, label, x, yy, w, cls, h = 24) {
      const g = sv('g', { class: 'n ' + cls, tabindex: 0 }); g._id = id;
      g.append(sv('rect', { x, y: yy, width: w, height: h }));
      const t = sv('text', { x: x + 12, y: yy + h / 2 }); t.textContent = label; g.append(t);
      const on = () => light(id), off = () => light(null);
      g.addEventListener('mouseenter', on); g.addEventListener('focus', on); g.addEventListener('mouseleave', off); g.addEventListener('blur', off);
      gN.append(g);
    }
    function light(id) {
      box.classList.toggle('dim', !!id);
      const lit = new Set(id ? [id] : []);
      edges.forEach(e => { const on = !!id && (e._a === id || e._b === id); e.classList.toggle('on', on); if (on) { lit.add(e._a); lit.add(e._b); } });
      $$('.n', svg).forEach(n => n.classList.toggle('on', lit.has(n._id)));
    }
    box.append(svg);
  })();

  /* =====================================================================
     JOURNEY
     ===================================================================== */
  const TL = [
    ['2019', 'Founder and CEO, Charge PCs', 'Custom-built computers for local and online customers: sourcing, assembly, supplier relationships.', '⚙'],
    ['High school', 'Georgia Connections Academy, Gwinnett Technical College', 'Class rank 6, 4.32 GPA, and a 4.0 in dual-enrollment college courses.', '✎'],
    ['College', 'Data and automation, True Care Physicians', 'Patient-data entry and validation, database upkeep, Python automation of annual-visit reports. HIPAA certified.', '✚'],
    ['March 2025', 'Founder, Awalăn', 'Language technology for Tamajaq: 11 dictionaries, verb and pronunciation engines, speech recognition, translation, synthetic voices, a 102-lesson course. Live at awalan.tdina.org.', 'ⵣ'],
    ['2025', 'Managing Partner, Flow Theory AI', 'Operations and delivery for AI transformation engagements with the STRATUM method; products such as Arvyx.', '◆'],
    ['2026', 'B.S. Computer Science, Georgia State University', 'Honors College. Team software engineering in Scrum; graduated in the class of 2026.', '★'],
  ];
  (function journey() {
    const box = $('#tl'), card = $('#tlCard');
    const show = i => { $$('#tl button').forEach((b, j) => b.classList.toggle('on', j === i));
      card.replaceChildren(el('time', { text: TL[i][0] }), el('h3', { text: TL[i][1] }), el('p', { text: TL[i][2] })); };
    TL.forEach((t, i) => box.append(el('button', { type: 'button', onclick: () => show(i), onmouseenter: () => show(i) }, el('i', { text: t[3] }), el('time', { text: t[0] }), t[1].split(',')[0])));
    show(3);
  })();

  /* ---------- Tamajaq greeting in three scripts ---------- */
  (function tmq() {
    const say = $('#tmqSay'); let k = 0;
    const F = [['Ma dər tole?', ''], [tif('ma dər tole', 'gof') + '?', 'tf'], [tif('ma dər tole', 'arb') + '؟', 'ar'], ['"How are you?" in Aïr', '']];
    $('#tmqCard').addEventListener('click', () => { k = (k + 1) % F.length; say.className = 'say ' + F[k][1]; say.textContent = F[k][0]; });
  })();

  /* ---------- email ---------- */
  $('#copyMail').addEventListener('click', e => copy(e.currentTarget.dataset.mail, 'Email copied'));

  /* =====================================================================
     TERMINAL
     ===================================================================== */
  const out = $('#termOut'), tin = $('#termIn');
  const hist = []; let hi = -1;
  const print = (html, cls = '') => { out.append(el('div', { class: cls, html })); out.scrollTop = out.scrollHeight; };
  const LINKS = { awalan: 'https://awalan.tdina.org', github: 'https://github.com/yunusnetwork', linkedin: 'https://www.linkedin.com/in/yunuskounkourou/',
    arvyx: 'https://arvyx.ai', flow: 'https://www.flowtheoryai.com', afesser: 'https://afesser.pages.dev', tifinagh: 'https://github.com/yunusnetwork/tifinagh',
    pronounce: 'https://github.com/yunusnetwork/tamajaq-pronounce', keyboards: 'https://github.com/yunusnetwork/tifinagh-keyboards' };
  const CMDS = {
    help: () => print(`<span class="c">commands</span>
  whoami                     who is this
  tifinagh &lt;text&gt; [region]   write Tamajaq in Tifinagh (regions: <span class="lnk" data-run="regions">regions</span>)
  pron &lt;text&gt; [Y|W]          respelling + IPA, per dialect
  conj &lt;verb&gt; [Y|W]          a verb table  (${Object.keys(VERBS).map(v => `<span class="lnk" data-run="conj ${v}">${v}</span>`).join(' ')})
  cer &lt;ref&gt; | &lt;hyp&gt;          character error rate
  root &lt;word&gt;                consonant skeleton
  ls                         sections and projects
  open &lt;name&gt;                ${Object.keys(LINKS).join(' · ')}
  goto &lt;section&gt;             scroll to a section
  email · theme · clear · history`),
    whoami: () => print(`<span class="c">Yunus Kounkourou</span>
AI and ML engineer · Managing Partner, Flow Theory AI · GSU Honors CS
Builds speech, translation and voice models for Tamajaq (Tuareg), and AI systems for businesses.
Native speaker of Tamajaq; English, French, Arabic, Hausa.`),
    ls: () => print(`<span class="c">sections</span>  ${['awalan', 'labs', 'oss', 'flow', 'projects', 'skills', 'journey', 'languages', 'contact'].map(s => `<span class="lnk" data-run="goto ${s}">${s}/</span>`).join('  ')}
<span class="c">projects</span>  ${PROJ.map(p => p.n).join(' · ')}`),
    regions: () => print(TIF ? Object.entries(TIF.TABLES).map(([v, t]) => `${v.padEnd(6)} ${esc(t.name)}`).join('\n') : 'converter not loaded'),
    tifinagh: a => {
      if (!a.length) return print('usage: tifinagh &lt;text&gt; [region]', 'er');
      let reg = 'gof'; if (TIF && TIF.TABLES[a[a.length - 1]] && a.length > 1) reg = a.pop();
      const t = a.join(' ');
      print(`<span class="tf" ${TIF.TABLES[reg].arabic ? 'lang="ar" dir="rtl"' : 'lang="tmh-Tfng"'}>${esc(tif(t, reg))}</span>  <span class="dm">${esc(TIF.TABLES[reg].name)}</span>`);
    },
    pron: a => {
      let d = 'Y'; if (/^[YW]$/i.test(a[a.length - 1] || '') && a.length > 1) d = a.pop().toUpperCase();
      const t = a.join(' '); if (!t) return print('usage: pron &lt;text&gt; [Y|W]', 'er');
      const p = pron(t, d); if (!p) return print('could not read that', 'er');
      print(`<span class="ok">${esc(p.r)}</span>  [${esc(p.i)}]${p.n.length ? `  <span class="dm">rules: ${esc(p.n.join(', '))}</span>` : ''}`);
    },
    conj: a => {
      let d = 'Y'; if (/^[YW]$/i.test(a[a.length - 1] || '') && a.length > 1) d = a.pop().toUpperCase();
      const V = VERBS[(a[0] || '').toLowerCase()];
      if (!V) return print(`verbs: ${Object.keys(VERBS).join(', ')}`, 'er');
      const T = V[d] || V.Y || V.W;
      print(`<span class="c">${esc(V.en)}</span> <span class="dm">${esc(V.cls)} · ${d === 'Y' ? 'Tayərt' : 'Tawəlləmmət'}</span>\n` +
        `${'person'.padEnd(13)}${'did'.padEnd(14)}${'will'.padEnd(16)}is doing\n` +
        PERS.map(([p, l]) => { const r = T.rows[p] || []; return `${l.padEnd(13)}${(r[0] || '·').padEnd(14)}${(r[2] || '·').padEnd(16)}${r[3] || '·'}`; }).join('\n'));
    },
    cer: (a, raw) => {
      const m = raw.match(/^cer\s+(.+?)\s*\|\s*(.+)$/);
      if (!m) return print('usage: cer ma dər tole ? | ma dar tola ?', 'er');
      const A = levAlign([...m[1]], [...m[2]]);
      print(`CER <span class="ok">${(100 * A.dist / Math.max(1, [...m[1]].length)).toFixed(1)}%</span>  (${A.dist} edits over ${[...m[1]].length} letters)`);
    },
    root: a => { if (!a.length) return print('usage: root &lt;word&gt;', 'er'); a.forEach(w => print(`${esc(w)} → <span class="ok">${esc(skeleton(w).root)}</span>`)); },
    open: a => { const u = LINKS[(a[0] || '').toLowerCase()]; if (!u) return print('open: ' + Object.keys(LINKS).join(' · '), 'er'); window.open(u, '_blank', 'noopener'); print(`opening <a href="${u}" target="_blank" rel="noopener">${u}</a>`); },
    goto: a => { const id = (a[0] || '').toLowerCase(); if (!document.getElementById(id)) return print('no such section', 'er'); go(id); },
    email: () => { copy('yunuskoun@gmail.com', 'Email copied'); print('yunuskoun@gmail.com <span class="dm">(copied)</span>'); },
    theme: () => { $('#themeBtn').click(); print('theme: ' + document.documentElement.dataset.theme); },
    clear: () => { out.innerHTML = ''; },
    history: () => print(hist.map((h, i) => `${String(i + 1).padStart(3)}  ${esc(h)}`).join('\n') || '(empty)'),
    sudo: (a, raw) => { if (/hire/.test(raw)) { copy('yunuskoun@gmail.com', 'Email copied'); print('<span class="ok">permission granted.</span> yunuskoun@gmail.com is on your clipboard.'); } else print('nice try.', 'er'); },
  };
  CMDS.projects = CMDS.ls; CMDS.contact = CMDS.email; CMDS.cd = CMDS.goto; CMDS['?'] = CMDS.help;
  function run(raw, echo = true) {
    raw = raw.trim(); if (!raw) return;
    if (echo) print(`<span class="c">❯</span> ${esc(raw)}`);
    hist.push(raw); hi = hist.length;
    const [c, ...a] = raw.split(/\s+/);
    const f = CMDS[c.toLowerCase()];
    if (f) f(a, raw); else print(`command not found: ${esc(c)} · try <span class="lnk" data-run="help">help</span>`, 'er');
  }
  $('#termForm').addEventListener('submit', e => { e.preventDefault(); run(tin.value); tin.value = ''; });
  tin.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp') { if (hi > 0) tin.value = hist[--hi]; e.preventDefault(); }
    else if (e.key === 'ArrowDown') { if (hi < hist.length - 1) tin.value = hist[++hi]; else { hi = hist.length; tin.value = ''; } e.preventDefault(); }
    else if (e.key === 'Tab') { e.preventDefault(); const p = tin.value; const m = Object.keys(CMDS).filter(k => k.startsWith(p)); if (m.length === 1) tin.value = m[0] + ' '; else if (m.length) print(m.join('  '), 'dm'); }
  });
  out.addEventListener('click', e => { const l = e.target.closest('.lnk'); if (l) run(l.dataset.run); else tin.focus({ preventScroll: true }); });
  $('#termHelp').addEventListener('click', () => run('help'));
  print('<span class="dm">Live shell. Every command runs real code from my projects. Type </span><span class="lnk" data-run="help">help</span><span class="dm">, or try:</span>');
  const boot = ['whoami', 'tifinagh tamajaq ahg', 'pron ad yəktəb'];
  if (reduce) boot.forEach(b => run(b));
  else (async () => {
    for (const b of boot) {
      await new Promise(r => setTimeout(r, 700));
      for (let i = 1; i <= b.length; i++) { tin.value = b.slice(0, i); await new Promise(r => setTimeout(r, 34)); }
      await new Promise(r => setTimeout(r, 220)); tin.value = ''; run(b);
    }
  })();

  /* =====================================================================
     COMMAND PALETTE
     ===================================================================== */
  const PAL = [
    ['Awalăn overview', () => go('awalan')], ['Lab · dictionary sources', () => go('lab-sources')], ['Lab · entry pipeline', () => go('lab-pipe')],
    ['Lab · consonant skeletons', () => go('lab-root')], ['Lab · verb tables', () => go('lab-conj')], ['Lab · pronunciation', () => go('lab-pron')],
    ['Lab · Tifinagh', () => { go('lab-tif'); setTimeout(() => $('#tifIn').focus({ preventScroll: true }), 500); }], ['Lab · speech recognition and CER', () => go('lab-asr')],
    ['Lab · translation', () => go('lab-mt')], ['Lab · voice judge', () => go('lab-tts')], ['Showcase · handwritten dictionary', () => go('sc-fou')], ['Showcase · OCR repair', () => go('sc-ocr')], ['Showcase · synthetic voice', () => go('sc-voice')], ['Lab · edge architecture', () => go('lab-edge')], ['Lab · course', () => go('lab-learn')],
    ['Open source libraries', () => go('oss')], ['Flow Theory AI', () => go('flow')], ['Stratum platform', () => go('ft-stratum')], ['Stratum workflow', () => go('ft-flow')], ['Automations', () => go('ft-auto')], ['Client systems', () => go('ft-clients')], ['STRATUM method', () => go('ft-method')], ['ROI calculator', () => go('ft-roi')], ['pagewise and playbooks', () => go('oss')], ['Projects', () => go('projects')],
    ['Skills graph', () => go('t-skills')], ['Journey', () => go('t-journey')], ['Languages', () => go('t-langs')], ['Terminal', () => { scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => tin.focus(), 400); }],
    ['Copy email', () => copy('yunuskoun@gmail.com', 'Email copied')], ['Open awalan.tdina.org ↗', () => window.open(LINKS.awalan, '_blank', 'noopener')],
    ['Open GitHub ↗', () => window.open(LINKS.github, '_blank', 'noopener')], ['Open LinkedIn ↗', () => window.open(LINKS.linkedin, '_blank', 'noopener')],
    ['Open arvyx.ai ↗', () => window.open(LINKS.arvyx, '_blank', 'noopener')], ['Toggle light or dark', () => $('#themeBtn').click()],
  ];
  const cmd = $('#cmd'), cin = $('#cmdIn'), clist = $('#cmdList');
  let sel = 0, shown = [];
  const openCmd = () => { cmd.hidden = false; cin.value = ''; sel = 0; drawCmd(); cin.focus(); };
  const closeCmd = () => { cmd.hidden = true; };
  function drawCmd() {
    const q = cin.value.toLowerCase().trim();
    shown = PAL.filter(c => !q || q.split(/\s+/).every(w => c[0].toLowerCase().includes(w)));
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    clist.replaceChildren(...shown.map((c, i) => el('li', { class: i === sel ? 'on' : '', onclick: () => pick(c) }, el('span', { text: c[0] }), el('small', { text: '↵' }))));
  }
  const pick = c => { closeCmd(); setTimeout(c[1], 60); };
  cin.addEventListener('input', () => { sel = 0; drawCmd(); });
  cin.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, shown.length - 1); drawCmd(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); drawCmd(); e.preventDefault(); }
    else if (e.key === 'Enter' && shown[sel]) pick(shown[sel]);
  });
  cmd.addEventListener('click', e => { if (e.target === cmd) closeCmd(); });
  $('#cmdOpen').addEventListener('click', openCmd);
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); cmd.hidden ? openCmd() : closeCmd(); }
    else if (e.key === 'Escape' && !cmd.hidden) closeCmd();
  });

  /* =====================================================================
     BACKGROUND: Tifinagh letters drifting
     ===================================================================== */
  const cv = $('#glyphs'), cx = cv.getContext('2d');
  const GL = 'ⴰⴱⴷⴹⴼⴳⵂⴾⵍⵎⵏⵔⵙⵜⵓⵉⵣⵌⵛⵗⵈⵆ'.split('');
  let W, H, pts = [];
  function size() { const d = Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * d; H = cv.height = innerHeight * d;
    pts = Array.from({ length: Math.round(innerWidth * innerHeight / 24000) }, () => ({ x: Math.random() * W, y: Math.random() * H, g: GL[Math.random() * GL.length | 0],
      s: (12 + Math.random() * 16) * d, v: (.08 + Math.random() * .22) * d, a: .05 + Math.random() * .12 })); }
  let gold = '#e8b04a', lastT = 0;
  const readGold = () => { gold = getComputedStyle(document.documentElement).getPropertyValue('--gold').trim() || '#e8b04a'; };
  readGold(); new MutationObserver(readGold).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  function draw(t = 0) {
    if (!reduce) requestAnimationFrame(draw);
    if (document.hidden || (t && t - lastT < 33)) return;          // about 30 frames a second is plenty for slow drift
    const k = lastT ? Math.min(3, (t - lastT) / 16.7) : 1; lastT = t || performance.now();
    cx.clearRect(0, 0, W, H); cx.fillStyle = gold;
    for (const p of pts) { cx.globalAlpha = p.a; cx.font = `${p.s}px "Noto Sans Tifinagh", sans-serif`; cx.fillText(p.g, p.x, p.y);
      if (!reduce) { p.y -= p.v * k; if (p.y < -30) { p.y = H + 20; p.x = Math.random() * W; } } }
  }
  size(); addEventListener('resize', size); document.fonts ? document.fonts.ready.then(() => draw()) : draw();


  /* =====================================================================
     SHOWCASE BROWSERS (tabs on the left, one demo at a time)
     ===================================================================== */
  function showPanel(id, focus) {
    const p = document.getElementById(id); if (!p) return;
    const b = p.closest('.browser');
    $$('.b-tab', b).forEach(t => { const on = t.dataset.p === id; t.classList.toggle('on', on); t.setAttribute('aria-selected', on);
      if (on && focus !== false) { const n = t.closest('.b-nav'); if (n && n.scrollWidth > n.clientWidth) n.scrollTo({ left: t.offsetLeft - (n.clientWidth - t.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' }); } });
    $$('.panel', b).forEach(x => { if (x !== p) x.classList.remove('act', 'enter'); });
    p.classList.add('act'); p.classList.remove('enter'); void p.offsetWidth; p.classList.add('enter');
    if (p._onShow && !p._shown) { p._shown = true; p._onShow(); }
    b._cur = id;
  }
  function showTab(id) {
    $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === id));
    $$('.tabp').forEach(p => p.classList.toggle('on', p.id === id));
  }
  $$('.tabs button').forEach(b => b.addEventListener('click', () => showTab(b.dataset.t)));

  /* =====================================================================
     SHOWCASE: handwritten page beside its parsed entries
     ===================================================================== */
  const S = window.SHOW || { fou: [], ocr: [], voice: [], raw: '' };
  (function fou() {
    const bands = $('#bands'), list = $('#entries');
    const cut = s => /[.)"”»;:!?]$/.test(s.trim()) || s.length < 60 ? s : s.trim() + '…';
    const link = (i, on) => { bands.children[i]?.classList.toggle('on', on); list.children[i]?.classList.toggle('on', on); };
    S.fou.forEach((e, i) => {
      const b = el('div', { class: 'band', style: `top:${e.b[0]}%;height:${e.b[1] - e.b[0]}%` });
      b.addEventListener('mouseenter', () => {
        link(i, true);
        const c = list.children[i];
        if (c.offsetTop < list.scrollTop || c.offsetTop + c.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTo({ top: c.offsetTop - 8, behavior: reduce ? 'auto' : 'smooth' });
      });
      b.addEventListener('mouseleave', () => link(i, false));
      bands.append(b);
      const card = el('div', { class: 'ent' },
        el('div', { class: 'hw' }, el('b', { text: e.h }),
          e.ho !== e.h ? el('span', { class: 'orig', text: `Foucauld wrote ${e.ho}` }) : null,
          e.tf ? el('span', { class: 'tfg', lang: 'tmh-Tfng', text: e.tf }) : null,
          e.pc ? el('span', { class: 'pc', text: e.pc }) : null,
          e.lk ? el('span', { class: 'lk', text: `linked to ${e.lk} other dictionar${e.lk > 1 ? 'ies' : 'y'}` }) : null),
        el('ol', {}, e.s.map(s => el('li', {}, el('span', { text: cut(s.en) }), el('span', { class: 'fr', text: cut(s.fr) })))));
      card.addEventListener('mouseenter', () => link(i, true));
      card.addEventListener('mouseleave', () => link(i, false));
      list.append(card);
    });
    $('#raw').textContent = S.raw;
    $$('#fouView button').forEach(b => b.addEventListener('click', () => {
      $$('#fouView button').forEach(x => x.classList.toggle('on', x === b));
      list.hidden = b.dataset.v !== 'entries'; $('#raw').hidden = b.dataset.v !== 'raw';
    }));
    const page = $('#page'), img = $('img', page), lens = $('#lens'), lb = $('#lensBtn');
    let lensOn = false;
    lb.addEventListener('click', () => { lensOn = !lensOn; lb.setAttribute('aria-pressed', lensOn); lb.textContent = lensOn ? 'magnifier on' : 'magnifier off'; lens.hidden = true; });
    page.addEventListener('mousemove', ev => {
      if (!lensOn) return;
      const r = img.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, z = 2.4;
      lens.hidden = false;
      lens.style.left = `${Math.min(r.width - 280, Math.max(0, x - 140))}px`;
      lens.style.top = `${Math.max(0, y - 180)}px`;
      lens.style.backgroundImage = `url(${img.currentSrc || img.src})`;
      lens.style.backgroundSize = `${r.width * z}px ${r.height * z}px`;
      lens.style.backgroundPosition = `${-(x * z - 140)}px ${-(y * z - 80)}px`;
    });
    page.addEventListener('mouseleave', () => { lens.hidden = true; });
  })();

  /* =====================================================================
     SHOWCASE: OCR line vs re-read, character diff
     ===================================================================== */
  function cdiff(a, b) {
    const A = [...a], B = [...b], n = A.length, m = B.length;
    const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const out = [], push = (op, c) => { const t = out[out.length - 1]; if (t && t[0] === op) t[1] += c; else out.push([op, c]); };
    let i = 0, j = 0;
    while (i < n && j < m) { if (A[i] === B[j]) { push('=', A[i]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) push('-', A[i++]); else push('+', B[j++]); }
    while (i < n) push('-', A[i++]); while (j < m) push('+', B[j++]);
    return out;
  }
  (function ocr() {
    if (!S.ocr.length) return;
    let oi = 0;
    const dots = $('#ocrDots');
    S.ocr.forEach((_, i) => dots.append(el('button', { type: 'button', 'aria-label': 'line ' + (i + 1), onclick: () => { oi = i; show(); } })));
    function show() {
      const r = S.ocr[oi], d = cdiff(r.ocr, r.read), box = $('.ocr-img');
      box.classList.remove('flip'); void box.offsetWidth; box.classList.add('flip');
      $('#ocrImg').src = r.img;
      $('#ocrN').textContent = `line ${oi + 1} of ${S.ocr.length}`;
      $$('button', dots).forEach((b, i) => b.classList.toggle('on', i === oi));
      $('#ocrA').replaceChildren(...d.filter(x => x[0] !== '+').map(([op, t]) => op === '-' ? el('span', { class: 'd-del', text: t }) : t));
      $('#ocrB').replaceChildren(...d.filter(x => x[0] !== '-').map(([op, t]) => op === '+' ? el('span', { class: 'd-ins', text: t }) : t));
    }
    $('#ocrPrev').addEventListener('click', () => { oi = (oi + S.ocr.length - 1) % S.ocr.length; show(); });
    $('#ocrNext').addEventListener('click', () => { oi = (oi + 1) % S.ocr.length; show(); });
    show();
  })();

  /* =====================================================================
     SHOWCASE: rejected first take vs published take
     ===================================================================== */
  (function voices() {
    let playing = null, playBtn = null;
    const stop = () => { if (playing) { playing.pause(); playing.currentTime = 0; } if (playBtn) { playBtn.classList.remove('on'); playBtn.textContent = '▶'; } playing = playBtn = null; };
    const player = src => {
      const b = el('button', { class: 'play', type: 'button', 'aria-label': 'Play', text: '▶' }), a = new Audio(); a.preload = 'none'; a.src = src;
      a.addEventListener('ended', stop);
      b.addEventListener('click', () => { const was = playing === a; stop(); if (!was) { a.play(); b.classList.add('on'); b.textContent = '■'; playing = a; playBtn = b; } });
      return b;
    };
    const sylls = (said, heard) => {
      const a = said.split('-'), b = heard.split('-');
      if (a.length !== b.length) return [el('span', { class: 'sy-x', text: heard })];
      return b.flatMap((s, i) => [i ? '-' : '', s.toLowerCase() === a[i].toLowerCase() ? s : el('span', { class: 'sy-x', text: s })]);
    };
    S.voice.forEach(v => {
      $('#voices').append(el('div', { class: 'vc' },
        el('div', { class: 'w' }, el('b', { text: v.word }), el('span', { text: `‘${v.meaning}’ · ${v.dia === 'Y' ? 'Tayərt' : 'Tawəlləmmət'}` })),
        el('div', { class: 'say', text: `should sound like ${v.say}` }),
        el('div', { class: 'take' }, player(`showcase/voice/${v.id}_first.mp3`),
          el('div', {}, 'first take, heard as ', el('b', { text: v.first }), el('small', {}, ...sylls(v.say, v.firstSay))), el('span', { class: 'vd no', text: 'rejected' })),
        el('div', { class: 'take' }, player(`showcase/voice/${v.id}_kept.mp3`),
          el('div', {}, 'new take, heard as ', el('b', { text: v.kept }), el('small', { text: v.keptSay })), el('span', { class: 'vd ok', text: 'published' }))));
    });
  })();

  /* =====================================================================
     FLOW THEORY: Stratum platform
     ===================================================================== */
  const TOOLS = [
    ['ClickUp', 22, 'The CRM, contact list, audit pipeline and project tasks: search, create, update, comment, attach files, move tasks between stages.'],
    ['GitHub', 11, 'Repositories, issues and code for client builds and for Stratum itself.'],
    ['PandaDoc', 7, 'Proposals and contracts, created as drafts from templates. A person always sends them.'],
    ['Cal.com', 6, 'Booking calls, per-client interview event types, guests, availability.'],
    ['Brain', 5, 'Its own memory: corrections, rules learned from them, admin-edited workflows, the audit log.'],
    ['Fireflies', 4, 'Meeting transcripts and summaries, matched to the right company record.'],
    ['Mercury', 3, 'Bank balances and transactions, read-only, for the cash and runway views.'],
    ['Google Forms', 3, 'Impact surveys per interviewee and acceptance surveys after delivery.'],
    ['Documents', 1, 'Branded PDF and PowerPoint: audit reports, statements of work, cost models.'],
    ['Client generator', 1, 'Builds a separate Stratum instance, with its own configuration, for a client.'],
    ['Telegram', 1, 'Alerts, briefs and commands from a phone.'],
    ['Web fetch', 1, 'Reads public pages for company research.'],
  ];
  const FLOW = [
    ['Lead', ['new-lead'], 'Company and contact records created and linked in the CRM; a Telegram ping.'],
    ['First call', ['book-meeting', 'client-summary'], 'The call is booked and synced to the CRM; reminders go out 2 h, 1 h, 30 and 15 minutes before; a context brief pulls everything known about the company.'],
    ['Proposal', ['draft-proposal'], 'Research from the CRM, then a proposal drafted from the audit template. Never sent automatically: a founder reviews and sends it.'],
    ['Audit set-up', ['new-audit'], 'Interview tasks per stakeholder, a client-specific booking page, and draft outreach emails.'],
    ['Interviews', ['ingest-transcript'], 'Pass 1, right after each call: the transcript is distilled into pain points and process steps, and both are filed on the client.'],
    ['Impact numbers', ['audit-impact-survey', 'survey-response-digest'], 'A short survey per interviewee puts hours, frequencies and costs behind each pain point, so the ROI rests on their numbers.'],
    ['Report', ['audit-synthesis', 'generate-doc', 'publish-to-dashboard'], 'Pass 2: all distillations synthesised with the operator confirming estimates, then the report PDF and deck, then an anonymised, versioned snapshot on the client dashboard.'],
    ['Co-design', ['new-discovery-project', 'discovery-interview', 'discovery-synthesis'], 'Before scoping a build, each finding is re-checked with the people affected (still valid, changed or superseded), and the statement of work comes from that.'],
    ['Delivery', ['solution-feedback-survey'], 'An acceptance survey to the same people, read out against the definition of done.'],
    ['Every day', ['daily-brief', 'weekly-report', 'pipeline-review', 'cash-position', 'audit-log'], 'The morning brief (calls, tasks, cash), pipeline health with next actions, weekly performance, and the full history of what the agent did.'],
  ];
  const AUTOS = [
    ['Scheduled', [['Daily brief', 'every morning', 'Calls, tasks and cash, sent to Telegram.'], ['CRM enrichment', 'daily', 'Fills empty company size, revenue estimate and audit price.'],
      ['Booking reminders', 'every 3 min', 'Telegram at 2 h, 1 h, 30 and 15 min before each call.'], ['Audit pipeline watcher', 'every 5 min', 'Creates a client interview booking page when an audit starts.'],
      ['Interview tracker', 'every 5 min', 'On an audit booking: creates the contact and advances the pipeline.'], ['Transcript reconciliation', 'hourly', 'Picks up any audit transcript the webhook missed; alerts on failure.']]],
    ['Event-driven', [['Booking webhook', 'on booking', 'CRM and contact sync, intake fields, notifications; hiring calls go to a separate list.'],
      ['Transcript webhook', 'on transcript', 'Audit calls are distilled; other calls are attached to their company record.'], ['Job replay', 'on restart', 'Unfinished transcript jobs are re-run from a durable queue.']]],
  ];
  /* ---------- Stratum as a hub: every connected system around the agent ---------- */
  (function tools() {
    const box = $('#stTools'), info = $('#stToolInfo');
    const N = TOOLS.length, W = 600, C = W / 2, R = 205;
    const pos = TOOLS.map((t, i) => { const a = (-90 + i * 360 / N) * Math.PI / 180; return { x: C + R * Math.cos(a), y: C + R * Math.sin(a), c: Math.cos(a), s: Math.sin(a) }; });
    let s = `<svg viewBox="-80 -10 ${W + 160} ${W + 20}" class="hubsvg" role="img" aria-label="Stratum connected to ${N} systems">
      <defs><radialGradient id="coreG"><stop offset="0" stop-color="var(--gold)" stop-opacity=".95"/><stop offset="1" stop-color="var(--gold)" stop-opacity=".55"/></radialGradient></defs>
      <circle cx="${C}" cy="${C}" r="${R}" class="orbit"/><circle cx="${C}" cy="${C}" r="${R - 70}" class="orbit o2"/>`;
    pos.forEach((p, i) => {
      const inbound = i % 2;
      s += `<line x1="${C}" y1="${C}" x2="${p.x}" y2="${p.y}" class="spoke" data-i="${i}"/>
        <circle r="3.2" class="pk ${inbound ? 'in' : ''}"><animateMotion dur="${2.2 + (i % 4) * .55}s" begin="-${(i * .37 + .1).toFixed(2)}s" repeatCount="indefinite" path="M${C},${C} L${p.x.toFixed(1)},${p.y.toFixed(1)}" ${inbound ? 'keyPoints="1;0" keyTimes="0;1" calcMode="linear"' : ''}/></circle>`;
    });
    pos.forEach((p, i) => {
      const k = TOOLS[i][1], r = 13 + Math.sqrt(k) * 4.2, lr = r + 12;
      const anchor = p.c > .3 ? 'start' : p.c < -.3 ? 'end' : 'middle';
      const lx = p.c * lr, ly = p.s * lr + (Math.abs(p.c) <= .3 ? (p.s > 0 ? 12 : -4) : 4);
      s += `<g class="node" data-i="${i}" tabindex="0" style="--d:${i * 60}ms" transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)})">
        <circle r="${r.toFixed(1)}" class="nb"/><text class="nk" dy="4">${k}</text><text class="nl" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}">${esc(TOOLS[i][0])}</text></g>`;
    });
    s += `<circle cx="${C}" cy="${C}" r="70" class="halo"/><circle cx="${C}" cy="${C}" r="62" fill="url(#coreG)" class="core"/>
      <text x="${C}" y="${C - 2}" class="ct">Stratum</text><text x="${C}" y="${C + 20}" class="cs">65 tools</text></svg>`;
    box.className = 'hubviz'; box.innerHTML = s;
    const show = i => {
      $$('.node', box).forEach(n => n.classList.toggle('on', +n.dataset.i === i));
      $$('.spoke', box).forEach(n => n.classList.toggle('on', +n.dataset.i === i));
      info.innerHTML = `<b>${esc(TOOLS[i][0])} · ${TOOLS[i][1]} tool${TOOLS[i][1] > 1 ? 's' : ''}</b><span>${esc(TOOLS[i][2])}</span>`;
    };
    $$('.node', box).forEach(n => { const i = +n.dataset.i; n.addEventListener('mouseenter', () => show(i)); n.addEventListener('click', () => show(i)); n.addEventListener('focus', () => show(i)); });
    $('#ft-stratum')._onShow = () => requestAnimationFrame(() => box.classList.add('go'));
    show(0);
  })();

  /* ---------- the consulting journey as a winding road ---------- */
  (function flowline() {
    const box = $('#stFlow'), info = $('#stFlowInfo');
    let cur = 0, stopF = false, lens = [], path = null, dot = null, len = 0, mode = '';
    const curve = pts => pts.slice(1).map((p2, i) => {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p3 = pts[i + 2] || p2;
      return `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0]},${p2[1]}`;
    });
    function build() {
      const wide = box.clientWidth >= 640; mode = wide ? 'w' : 'n';
      const N = FLOW.length, W = wide ? 1000 : 360, H = wide ? 330 : N * 74 + 30;
      const pts = wide ? FLOW.map((f, i) => { const r = i < 5 ? 0 : 1, c = r ? 9 - i : i; return [110 + c * 195, r ? 245 : 80]; })
        : FLOW.map((f, i) => [i % 2 ? 150 : 60, 45 + i * 74]);
      const segs = curve(pts), d = `M${pts[0][0]},${pts[0][1]} ${segs.join(' ')}`;
      let s = `<svg viewBox="0 0 ${W} ${H}" class="road ${mode}"><path d="${d}" class="rd-base"/><path d="${d}" class="rd-prog"/><path d="${d}" class="rd-dash"/>`;
      pts.forEach(([x, y], i) => {
        const ly = wide ? (i < 5 ? y - 34 : y + 46) : y + 5, lx = wide ? x : 200, an = wide ? 'middle' : 'start';
        s += `<g class="stop" data-i="${i}" tabindex="0" transform="translate(${x},${y})"><circle r="21" class="sb"/><text dy="5" class="sn">${i + 1}</text></g>
          <text x="${lx}" y="${ly}" text-anchor="${an}" class="sl" data-i="${i}">${esc(FLOW[i][0])}</text>`;
      });
      s += `<circle r="9" class="car"/></svg>`;
      box.className = 'roadbox'; box.innerHTML = s;
      path = $('.rd-prog', box); dot = $('.car', box); len = path.getTotalLength();
      const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'path'); $('svg', box).append(tmp);
      lens = pts.map((p, i) => { if (!i) return 0; tmp.setAttribute('d', `M${pts[0][0]},${pts[0][1]} ${segs.slice(0, i).join(' ')}`); return tmp.getTotalLength(); });
      tmp.remove();
      path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
      $$('.stop, .sl', box).forEach(g => g.addEventListener('click', () => { stopF = true; show(+g.dataset.i); }));
      $$('.stop', box).forEach(g => g.addEventListener('keydown', e => { if (e.key === 'Enter') { stopF = true; show(+g.dataset.i); } }));
      place(lens[cur]); paint(cur);
    }
    let at = 0, raf = 0;
    const place = l => { at = l; const p = path.getPointAtLength(l); dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y); path.style.strokeDashoffset = len - l; };
    const paint = i => {
      $$('.stop', box).forEach(g => { const j = +g.dataset.i; g.classList.toggle('on', j === i); g.classList.toggle('past', j < i); });
      $$('.sl', box).forEach(g => g.classList.toggle('on', +g.dataset.i === i));
      info.replaceChildren(el('div', { class: 'sk' }, FLOW[i][1].map(s => el('code', { text: '/' + s }))), el('p', { text: FLOW[i][2] }));
    };
    function show(i) {
      cur = i; paint(i); cancelAnimationFrame(raf);
      const from = at, to = lens[i], t0 = performance.now(), dur = reduce ? 0 : Math.min(1400, 300 + Math.abs(to - from) * 1.1);
      const step = t => { const k = dur ? Math.min(1, (t - t0) / dur) : 1, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; place(from + (to - from) * e); if (k < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }
    $('#ft-flow')._onShow = () => { build(); show(0); };
    addEventListener('resize', () => { if (path && (box.clientWidth >= 640 ? 'w' : 'n') !== mode) build(); });
    if (!reduce) setInterval(() => { if (!stopF && path && $('#ft-flow').classList.contains('act')) show((cur + 1) % FLOW.length); }, 3000);
  })();

  /* ---------- automations: scheduled jobs as orbits, events as live wires ---------- */
  (function autos() {
    const box = $('#stAutos');
    const per = { 'every 3 min': 3.5, 'every 5 min': 5.5, 'hourly': 9, 'daily': 16, 'every morning': 20 };
    const cols = ['var(--gold)', 'var(--teal)', 'var(--indigo)', 'var(--rose)', 'var(--green)', 'var(--gold2)'];
    const sched = AUTOS[0][1].slice().sort((a, b) => (per[a[1]] || 9) - (per[b[1]] || 9)), ev = AUTOS[1][1];
    const W = 340, C = W / 2;
    let s = `<svg viewBox="0 0 ${W} ${W}" class="orbits" role="img" aria-label="Scheduled automations">`;
    sched.forEach((a, i) => {
      const r = 46 + i * 21;
      s += `<circle cx="${C}" cy="${C}" r="${r}" class="oring" data-i="${i}"/>
        <g class="sat" data-i="${i}" style="animation-duration:${per[a[1]] || 9}s;animation-delay:-${(i * 1.7).toFixed(1)}s"><circle cx="${C + r}" cy="${C}" r="6.5" fill="${cols[i]}"/><circle cx="${C + r}" cy="${C}" r="11" fill="${cols[i]}" class="glow"/></g>`;
    });
    s += `<circle cx="${C}" cy="${C}" r="30" class="osun"/><text x="${C}" y="${C + 4}" class="st">clock</text></svg>`;
    const legend = el('div', { class: 'olegend' }, sched.map((a, i) => el('button', { type: 'button', 'data-i': i },
      el('i', { style: `background:${cols[i]}` }), el('b', { text: a[0] }), el('code', { text: a[1] }))));
    const events = el('div', { class: 'wires' }, ev.map((a, i) => el('button', { type: 'button', class: 'wire', 'data-e': i },
      el('span', { class: 'trg', text: a[1] }), el('span', { class: 'wtrack' }, el('i', { style: `animation-delay:${i * .7}s` }), el('i', { style: `animation-delay:${i * .7 + 1.1}s` })),
      el('span', { class: 'act', text: a[0] }))));
    const desc = el('p', { class: 'odesc' });
    const left = el('div', { class: 'ocol' }, el('h4', { text: 'Scheduled' }), el('div', { class: 'owrap', html: s }), legend);
    const right = el('div', { class: 'ocol' }, el('h4', { text: 'Event-driven' }), events, desc);
    box.className = 'autos2'; box.replaceChildren(left, right);
    const pick = (kind, i) => {
      $$('.olegend button, .oring, .sat', box).forEach(x => x.classList.toggle('on', kind === 's' && +x.dataset.i === i));
      $$('.wire', box).forEach(x => x.classList.toggle('on', kind === 'e' && +x.dataset.e === i));
      const a = kind === 's' ? sched[i] : ev[i]; desc.innerHTML = `<b>${esc(a[0])}</b> <code>${esc(a[1])}</code><br>${esc(a[2])}`;
    };
    $$('.olegend button', box).forEach(b => { b.addEventListener('mouseenter', () => pick('s', +b.dataset.i)); b.addEventListener('click', () => pick('s', +b.dataset.i)); });
    $$('.wire', box).forEach(b => { b.addEventListener('mouseenter', () => pick('e', +b.dataset.e)); b.addEventListener('click', () => pick('e', +b.dataset.e)); });
    pick('s', 0);
  })();

  /* ---------- Stratum deployed for clients ---------- */
  const CLIENTS = [
    { n: 'APT Locator', t: 'Apartment locating, U.S.', k: [['~55 h', 'reclaimed weekly'], ['$72K–120K', 'saved per year']], w: [
      { t: 'Lead qualification', s: [['◎', 'New lead', 'web form, call or text'], ['✦', 'AI scoring', 'budget, move date, fit'], ['▤', 'CRM', 'record + best-fit locator'], ['➜', 'Follow-up', 'text and email in minutes']], o: 'Hot leads reach a locator before they call a competitor',
        log: ['lead #{n} scored {p}/100 → routed to a locator', 'follow-up text sent {s}s after the form', 'lead #{n} marked cold: move date > 6 months'] },
      { t: 'Unit research bot', s: [['◎', 'Criteria', 'beds, budget, area, pets'], ['⌕', 'Search', 'inventory and listings'], ['✦', 'Rank', 'fit, specials, commission'], ['➜', 'Shortlist', 'to the locator']], o: 'Hours of unit research become seconds',
        log: ['shortlist of {k} units built in {s}s', '{k} units filtered out: no pets allowed', 'specials refreshed for {k} properties'] },
      { t: 'Invoicing', s: [['◎', 'Lease signed', 'stage change in the CRM'], ['▤', 'Invoice', 'commission + PDF'], ['✉', 'Send and track', 'opened, due date'], ['✓', 'Reconcile', 'payment matched, reminders if late']], o: 'No commission falls through the cracks',
        log: ['invoice #{n} generated and sent', 'payment matched to invoice #{n}', 'reminder sent: invoice #{n} is 7 days late'] }] },
    { n: 'Elite Auto Plus', t: 'Car rental, Niger', k: [['+23%', 'fleet utilization in 90 days'], ['18 days', 'faster payment collection']], w: [
      { t: 'Fleet status brief', s: [['◎', 'Bookings', 'rentals and returns'], ['✦', 'Status per car', 'out, due, idle, in service'], ['⚠', 'Exceptions', 'late returns, service due'], ['➜', '7:00 brief', 'to the manager\'s phone']], o: 'The whole fleet on one phone screen, every morning',
        log: ['brief sent: {k} cars out, 2 due back today', 'car #{k} flagged: service due in 300 km', 'late return detected: car #{k}, 3 h'] },
      { t: 'Payment follow-ups', s: [['◎', 'Rental closed', 'balance still open'], ['✉', 'Reminder 1', 'same day, polite'], ['✉', 'Reminder 2', 'after 3 days, with amount'], ['⚑', 'Escalate', 'to the manager, with history']], o: 'Late payments chased without anyone having to remember',
        log: ['reminder 1 sent for rental #{n}', 'rental #{n} paid after reminder 2', 'escalated: rental #{n}, 9 days open'] },
      { t: 'Booking intake', s: [['◎', 'Customer message', 'dates and car type'], ['⌕', 'Availability', 'checked against the fleet'], ['✦', 'Quote', 'price and deposit'], ['✓', 'Hold', 'car reserved, staff notified']], o: 'Requests answered in minutes, day or night',
        log: ['quote sent in {s}s for a {k}-day rental', 'car #{k} held until deposit', 'request outside hours answered at 23:{k}'] }] },
    { n: 'Empower Estates', t: 'Real-estate wholesaling', k: [['3 to 5x', 'faster buyer outreach'], ['near zero', 'duplicate seller calls']], w: [
      { t: 'CRM integration', s: [['◎', 'Lead sources', 'forms, ads, referrals'], ['✦', 'Clean', 'dedupe, enrich, tag'], ['▤', 'Pipeline', 'right stage, right agent'], ['✓', 'Tasks', 'follow-ups scheduled']], o: 'Every lead in one clean pipeline',
        log: ['duplicate merged: lead #{n}', 'lead #{n} enriched and tagged "buyer"', 'follow-up task created for an agent'] },
      { t: 'Weekly pipeline review', s: [['◷', 'Monday 8:00', 'scheduled'], ['⌕', 'Health check', 'stalled deals, no next step'], ['✦', 'Next actions', 'drafted per agent'], ['➜', 'Report', 'to the team lead']], o: 'Nothing stalls unnoticed',
        log: ['{k} stalled deals found', 'next actions drafted for {k} agents', 'weekly report delivered'] }] },
    { n: 'Arvyx', t: 'Property intelligence SaaS', k: [['< 1 min', 'address to memo'], ['300+', 'markets']], w: [
      { t: 'Address to memo', s: [['◎', 'Address', 'one line in'], ['⌕', 'Owner + records', 'identity and history'], ['✦', 'Comps + ARV', 'ranked comps, defensible value'], ['▤', 'Score + memo', 'AI-written offering memorandum']], o: 'An investor-ready memo in under a minute',
        log: ['memo generated in {s}s', '{k} comps ranked within 0.5 mi', 'deal score {p}/100 for a duplex'] }] },
  ];
  (function clients() {
    const box = $('#clientViz'); if (!box) return;
    let ci = 0, wi = 0, tick = 0, logT = 0;
    const cbar = el('div', { class: 'cl-pick' }), wbar = el('div', { class: 'cl-wf' }), pipe = el('div', { class: 'cl-pipe' }),
      out = el('div', { class: 'cl-out' }), kp = el('div', { class: 'cl-kpi' }), log = el('div', { class: 'cl-log', 'aria-live': 'off' });
    CLIENTS.forEach((c, i) => cbar.append(el('button', { type: 'button', onclick: () => open(i, 0) }, el('b', { text: c.n.split(' ').map(w => w[0]).join('').slice(0, 2) }), el('span', {}, el('strong', { text: c.n }), el('small', { text: c.t })))));
    box.append(el('div', { class: 'cl-gen' }, el('span', { class: 'cl-core', text: 'Stratum' }), el('span', { class: 'cl-arrow' }), el('span', { class: 'muted small', text: 'client generator → one instance per client' })), cbar, wbar,
      el('div', { class: 'cl-stage' }, pipe, out), el('div', { class: 'cl-foot' }, kp, log));
    const rnd = (a, b) => a + Math.floor(Math.random() * (b - a));
    const fill = t => t.replace('{n}', rnd(1200, 9800)).replace('{p}', rnd(62, 97)).replace('{s}', rnd(4, 58)).replace('{k}', rnd(3, 14));
    const now = () => { const d = new Date(); return d.toTimeString().slice(0, 8); };
    function open(i, j) {
      ci = i; wi = j; const c = CLIENTS[i], w = c.w[j];
      $$('button', cbar).forEach((b, k) => b.classList.toggle('on', k === i));
      wbar.replaceChildren(...c.w.map((x, k) => el('button', { type: 'button', class: k === j ? 'on' : '', text: x.t, onclick: () => open(i, k) })));
      pipe.replaceChildren(...w.s.flatMap((st, k) => [
        k ? el('span', { class: 'cl-wire' }, el('i'), el('i')) : null,
        el('div', { class: 'cl-step', style: `--d:${k * 90}ms` }, el('span', { class: 'cl-ic', text: st[0] }), el('b', { text: st[1] }), el('small', { text: st[2] }))]).filter(Boolean));
      out.replaceChildren(el('span', { text: 'Outcome' }), el('b', { text: w.o }));
      kp.replaceChildren(...c.k.map(k => el('div', {}, el('b', { text: k[0] }), el('span', { text: k[1] }))));
      log.replaceChildren(); tick = 0; for (let k = 0; k < 3; k++) push();
      pipe.classList.remove('in'); void pipe.offsetWidth; pipe.classList.add('in');
    }
    function push() {
      const w = CLIENTS[ci].w[wi];
      log.prepend(el('div', { class: 'ln' }, el('code', { text: now() }), el('span', { text: fill(w.log[tick++ % w.log.length]) })));
      while (log.children.length > 4) log.lastChild.remove();
    }
    function run() {
      const steps = $$('.cl-step', pipe); if (!steps.length) return;
      const k = Math.floor(Date.now() / 900) % (steps.length + 2);
      steps.forEach((s, j) => s.classList.toggle('hot', j === k));
      out.classList.toggle('hot', k === steps.length);
    }
    window.__openClient = i => { open(i, 0); go('ft-clients'); };
    $('#ft-clients')._onShow = () => { open(0, 0); if (!reduce) { setInterval(() => { if ($('#ft-clients').classList.contains('act')) run(); }, 300); logT = setInterval(() => { if ($('#ft-clients').classList.contains('act')) push(); }, 2600); } };
  })();


  /* =====================================================================
     OPEN SOURCE: pagewise estimator, playbooks picker
     ===================================================================== */
  (function est() {
    const per = 14.76 / 2027;                      // batch cost per page, Foucauld's manuscript
    const f = () => { const n = +$('#estP').value; $('#estPo').textContent = fmt(n); $('#estB').textContent = '$' + (n * per).toFixed(2); $('#estL').textContent = '$' + (2 * n * per).toFixed(2); };
    $('#estP').value = 2000; $('#estP').addEventListener('input', f); f();
  })();
  const PB = [
    ['digitize-scanned-book', 'Triage the OCR, pick halves, stacked lines or whole pages by what fails, pilot, batch, gate, parse separately.'],
    ['pilot-then-batch', 'Spread sample, real token counts, a forecast the user approves, then a resumable half-price batch.'],
    ['rented-gpu-run', 'Dead-man switch first, wait on worker PIDs only, never share the GPU, checkpoint and score before keeping a model.'],
    ['automatic-judges', 'A new output replaces the old one only if an independent check says it is better.'],
    ['verified-synthetic-data', 'Build extra data from tables, rules and real sentences, never from a model writing a language it barely knows.'],
    ['automation-drift-audit', 'Compare what the registry says with what is live: servers, webhooks, iPaaS, SaaS rules.'],
    ['webhook-hardening', 'Signature on the raw body, fail closed without a secret, replay window, idempotency.'],
    ['idempotent-pollers', 'Write only if different, cursors, natural keys, caps, heartbeats, supervision.'],
    ['interview-to-report', 'Distil each interview at once, synthesise with an operator in the loop, drafts only.'],
    ['ops-daily-brief', 'Decisions first, live numbers only, one phone screen, sources and time at the bottom.'],
  ];
  (function pb() {
    const box = $('#pbList'), d = $('#pbD');
    const show = i => { $$('button', box).forEach((b, j) => b.classList.toggle('on', j === i)); d.textContent = PB[i][1]; };
    PB.forEach((p, i) => box.append(el('button', { type: 'button', text: p[0], onclick: () => show(i), onmouseenter: () => show(i) })));
    show(0);
  })();

  /* =====================================================================
     V2 VISUALS: client panel links, ROI picture, section ornaments, controls
     ===================================================================== */
  [['ft-apt', 0], ['ft-elite', 1], ['ft-empower', 2], ['ft-arvyx', 3]].forEach(([id, i]) => {
    const p = document.getElementById(id); if (!p) return;
    p.append(el('button', { type: 'button', class: 'btn small see-auto', onclick: () => window.__openClient && window.__openClient(i) }, 'See its automations running ▸'));
  });

  /* ROI as a picture: people-equivalents and a value band */
  (function roiViz() {
    const host = $('.roi-out'); if (!host) return;
    const viz = el('div', { class: 'roi-viz' }), ppl = el('div', { class: 'ppl' }), cap = el('small', { class: 'ppl-c' }),
      band = el('div', { class: 'vband' }, el('span', { class: 'vb' }), el('small', { class: 'v0', text: '$0' }), el('small', { class: 'v1', text: '$300K' }));
    viz.append(el('div', {}, ppl, cap), band); host.after(viz);
    const person = f => `<svg viewBox="0 0 24 32" class="pp"><defs><clipPath id="c${f}"><rect width="${24 * f}" height="32"/></clipPath></defs><g class="pg"><circle cx="12" cy="7" r="5"/><path d="M3 31v-8a9 9 0 0 1 18 0v8z"/></g><g class="pf" clip-path="url(#c${f})"><circle cx="12" cy="7" r="5"/><path d="M3 31v-8a9 9 0 0 1 18 0v8z"/></g></svg>`;
    const upd = () => {
      const h = +$('#roiH').value, w = +$('#roiW').value; let c1 = +$('#roiC1').value, c2 = +$('#roiC2').value; if (c1 > c2) [c1, c2] = [c2, c1];
      const fte = h / 40, n = Math.max(1, Math.ceil(fte)); let html = '';
      for (let i = 0; i < Math.min(n, 4); i++) html += person(Math.max(0, Math.min(1, fte - i)).toFixed(2));
      ppl.innerHTML = html; cap.textContent = `≈ ${fte.toFixed(1)} full-time ${fte >= 1.05 ? 'people' : 'person'} of work, every week`;
      const max = 300000, lo = Math.min(1, h * c1 * w / max), hi = Math.min(1, h * c2 * w / max);
      $('.vb', band).style.cssText = `left:${lo * 100}%;width:${Math.max(1, (hi - lo) * 100)}%`;
    };
    ['roiH', 'roiC1', 'roiC2', 'roiW'].forEach(id => $('#' + id).addEventListener('input', upd)); upd();
  })();

  /* section numbers and Tifinagh ribbons between sections */
  (function ornaments() {
    const words = ['awalăn', 'tamajaq', 'tifinagh', 'ăɣrəm', 'tədist', 'aman', 'təməẓẓuk', 'əlmədă', 'tələqqe', 'ăɣăbar'];
    const line = words.map(w => tif(w, 'gof')).join('  ·  ');
    let k = 0;
    $$('main > section.block').forEach((sec, i) => {
      const h = $('.head h2', sec); if (h) { k++; h.prepend(el('span', { class: 'sec-no', 'aria-hidden': 'true', text: String(k).padStart(2, '0') })); }
      if (i === 0) return;
      const rib = el('div', { class: 'ribbon', 'aria-hidden': 'true' }, el('div', { class: 'rib-t' + (i % 2 ? ' rev' : ''), lang: 'tmh-Tfng', text: (line + '  ·  ').repeat(4) }));
      sec.before(rib);
    });
  })();

  /* sleeker controls: slider fill, custom dropdowns */
  const rangeFill = r => r.style.setProperty('--fill', ((r.value - r.min) / (r.max - r.min) * 100) + '%');
  $$('input[type=range]').forEach(r => { rangeFill(r); r.addEventListener('input', () => rangeFill(r)); });
  function fancySelect(sel) {
    if (sel._fancy) return; sel._fancy = true;
    const wrap = el('div', { class: 'fsel' }), btn = el('button', { type: 'button', class: 'fsel-b', 'aria-haspopup': 'listbox', 'aria-expanded': 'false' }, el('span'), el('i', { text: '⌄' }));
    const list = el('div', { class: 'fsel-l', role: 'listbox' });
    if (sel.getAttribute('style')) wrap.setAttribute('style', sel.getAttribute('style').replace(/font-size[^;]*;?|padding[^;]*;?/g, ''));
    sel.replaceWith(wrap); wrap.append(sel, btn, list); sel.classList.add('fsel-n'); sel.tabIndex = -1;
    const label = () => { const o = sel.options[sel.selectedIndex]; $('span', btn).textContent = o ? o.text : ''; };
    const build = () => {
      list.replaceChildren(...[...sel.children].map(ch => ch.tagName === 'OPTGROUP'
        ? el('div', { class: 'fsel-g' }, el('small', { text: ch.label }), [...ch.children].map(o => opt(o))) : opt(ch)));
    };
    const opt = o => el('button', { type: 'button', role: 'option', class: o.selected ? 'on' : '', 'data-v': o.value, text: o.text,
      onclick: () => { sel.value = o.value; sel.dispatchEvent(new Event('change', { bubbles: true })); sel.dispatchEvent(new Event('input', { bubbles: true })); label(); close(); btn.focus(); } });
    const open = () => { build(); wrap.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); const on = $('.on', list) || $('button', list); on && on.focus(); };
    const close = () => { wrap.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', () => wrap.classList.contains('open') ? close() : open());
    list.addEventListener('keydown', e => {
      const bs = $$('button', list), i = bs.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); bs[Math.min(bs.length - 1, i + 1)].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); bs[Math.max(0, i - 1)].focus(); }
      else if (e.key === 'Escape') { close(); btn.focus(); }
    });
    document.addEventListener('click', e => { if (!wrap.contains(e.target)) close(); });
    sel.addEventListener('change', label); label();
  }
  $$('select').forEach(fancySelect);
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType !== 1) return; if (n.tagName === 'SELECT') fancySelect(n); else $$('select', n).forEach(fancySelect); }))).observe(document.body, { childList: true, subtree: true });


  /* ---------- smooth wheel scrolling ---------- */
  (function smoothWheel() {
    if (reduce || matchMedia('(pointer: coarse)').matches) return;
    let target = scrollY, cur = scrollY, running = false, own = false;
    const root = document.documentElement;
    const max = () => root.scrollHeight - innerHeight;
    const canScroll = (el, dy) => {
      for (; el && el !== document.body && el !== root; el = el.parentElement) {
        const s = getComputedStyle(el);
        if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1) {
          if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
        }
      }
      return false;
    };
    const loop = () => {
      cur += (target - cur) * 0.14;
      if (Math.abs(target - cur) < 0.5) cur = target;
      own = true; root.style.scrollBehavior = 'auto'; scrollTo(0, cur);
      if (cur !== target) requestAnimationFrame(loop); else { running = false; root.style.scrollBehavior = ''; }
    };
    addEventListener('wheel', e => {
      if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (document.querySelector('.cmd:not([hidden])') && e.target.closest('.cmd')) return;
      let dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
      // small fractional steps come from trackpads, which already scroll smoothly
      if (e.deltaMode === 0 && Math.abs(e.deltaY) < 40 && !Number.isInteger(e.deltaY)) return;
      if (canScroll(e.target, dy)) return;
      e.preventDefault();
      if (!running) { cur = scrollY; target = scrollY; }
      target = Math.max(0, Math.min(max(), target + dy));
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: false });
    // keyboard, scrollbar, links: follow whatever moved the page
    addEventListener('scroll', () => { if (own) { own = false; return; } if (!running) { cur = target = scrollY; } }, { passive: true });
  })();

  /* ---------- browsers start on their first demo (after every demo has registered its hooks) ---------- */
  $$('.browser').forEach(b => {
    $$('.b-tab', b).forEach(t => t.addEventListener('click', () => { showPanel(t.dataset.p); history.replaceState(null, '', '#' + t.dataset.p); }));
    b.addEventListener('keydown', e => {
      if (!e.target.classList.contains('b-tab') || !['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const ts = $$('.b-tab', b), i = ts.indexOf(e.target), n = ts[(i + (/Down|Right/.test(e.key) ? 1 : ts.length - 1)) % ts.length];
      n.focus(); n.click();
    });
    showPanel($('.b-tab', b).dataset.p, false);
  });
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t && t.classList.contains('panel')) setTimeout(() => go(t.id), 60); }
  /* =====================================================================
     HUB MAP: one live tile per demo, click to jump there
     ===================================================================== */
  (function hub() {
    const grid = $('#hubGrid'); if (!grid) return;
    const loops = [];
    const every = (ms, f) => { loops.push({ ms, f, h: null }); };
    const cyc = (arr, ms, render) => { let i = 0; render(arr[0], 0); every(ms, () => { i = (i + 1) % arr.length; render(arr[i], i); }); };
    const swap = (node, html) => { node.classList.remove('hvin'); void node.offsetWidth; node.innerHTML = html; node.classList.add('hvin'); };
    const P = {
      page() { const d = el('div', { class: 'hv-page' }); for (let i = 0; i < 9; i++) d.append(el('i', { style: `width:${55 + (i * 37) % 40}%` })); d.append(el('b', { class: 'beam' })); return d; },
      ocr() { const d = el('div', { class: 'hv-ocr' }), o = el('div', { class: 'hv-sw' }); d.append(o);
        const pairs = (S.ocr || []).map(x => [String(x.ocr).split(/\s+/).slice(0, 3).join(' '), String(x.read).split(/\s+/).slice(0, 3).join(' ')]);
        cyc(pairs.length ? pairs : [['Ar\'bts', 'Arɣis']], 2600, p => swap(o, `<s>${esc(p[0])}</s><span>${esc(p[1])}</span>`)); return d; },
      timeline() { const d = el('div', { class: 'hv-tl' }); [1893, 1918, 1951, 1997, 2003, 2006, 2007, 2008, 2009].forEach((y, i) => d.append(el('i', { style: `left:${(y - 1890) / 1.22}%;animation-delay:${i * .25}s`, title: y }))); d.append(el('small', { text: '1893' }), el('small', { class: 'r', text: '2009' })); return d; },
      root() { const d = el('div', { class: 'hv-big' }), o = el('div', { class: 'hv-sw' }); d.append(o);
        cyc(['təməẓẓuk', 'aɣrəm', 'tamajaq', 'əktəb'], 2200, w => swap(o, [...w].map(c => /[aăâeəiou]/.test(c) ? `<em>${c}</em>` : `<b>${c}</b>`).join(''))); return d; },
      conj() { const d = el('div', { class: 'hv-conj' }), o = el('div', { class: 'hv-sw' }); d.append(o);
        const V = VERBS.learn || Object.values(VERBS)[0]; const rows = V ? Object.entries(V.Y.rows) : [];
        const lab = { '1.c.sg.': 'I', '2.c.sg.': 'you', '3.m.sg.': 'he', '3.f.sg.': 'she', '1.c.pl.': 'we', '2.m.pl.': 'you all', '3.m.pl.': 'they' };
        const asp = ['did', 'did not', 'will', 'is doing'];
        const items = []; rows.forEach(([p, f]) => asp.forEach((a, k) => lab[p] && items.push([lab[p], a, f[k]])));
        if (items.length) cyc(items.filter((_, i) => i % 3 === 0), 1500, x => swap(o, `<small>${x[0]} · ${x[1]}</small><b>${esc(x[2])}</b>`)); return d; },
      pron() { const d = el('div', { class: 'hv-conj' }), o = el('div', { class: 'hv-sw' }); d.append(o);
        cyc(['təməẓẓuk', 'akli', 'tedist', 'ehăn', 'aɣrəm'], 2200, w => { const r = pron(w); swap(o, `<small>${esc(w)}</small><b>${esc(r ? r.r : w)}</b>`); }); return d; },
      tif() { const d = el('div', { class: 'hv-tif' }), o = el('div', { class: 'hv-sw' }); d.append(o);
        const regs = TIF ? Object.keys(TIF.TABLES).filter(k => !TIF.TABLES[k].arabic) : [];
        cyc(regs.length ? regs : ['gof'], 1700, r => swap(o, `<span lang="tmh-Tfng">${esc(tif('tamajaq', r))}</span><small>${esc(TIF ? TIF.TABLES[r].name : '')}</small>`)); return d; },
      wave() { const d = el('div', { class: 'hv-wave' }); for (let i = 0; i < 28; i++) d.append(el('i', { style: `animation-delay:${(i * 97 % 900) / 1000}s` })); return d; },
      mt() { const d = el('div', { class: 'hv-mt' }), o = el('div', { class: 'hv-sw' }); d.append(o);
        cyc([['Ma dər tole?', 'How are you?'], ['Alxer ɣas.', 'Only peace.'], ['əlmădă.', 'I learned.']], 2800, p => swap(o, `<span>${esc(p[0])}</span><i>→</i><b>${esc(p[1])}</b>`)); return d; },
      voice() { const d = el('div', { class: 'hv-voice' }); d.append(el('b', { class: 'vring' }), el('span', { text: '▶' })); return d; },
      edge() { const d = el('div', { class: 'hv-edge' }); ['browser', 'edge', 'GPU'].forEach(t => d.append(el('span', { text: t }))); d.append(el('i'), el('i')); return d; },
      learn() { const d = el('div', { class: 'hv-learn' }); ['A1', 'A2', 'B1', 'B2', 'C1', 'teach'].forEach((t, i) => d.append(el('span', { text: t, style: `animation-delay:${i * .35}s` }))); return d; },
      bars() { const d = el('div', { class: 'hv-bars' }); [70, 45, 88, 30, 60, 52].forEach((w, i) => d.append(el('i', { style: `--w:${w}%;animation-delay:${i * .15}s` }))); return d; },
      auto() { const d = el('div', { class: 'hv-auto' }); ['daily brief', 'pipeline review', 'transcript sync'].forEach((t, i) => d.append(el('span', {}, el('i', { style: `animation-delay:${i * .6}s` }), t))); return d; },
      num(v, sub) { return () => el('div', { class: 'hv-num' }, el('b', { text: v }), el('small', { text: sub })); },
      stack() { const d = el('div', { class: 'hv-stack' }); ['digitize', 'pilot', 'judge', 'webhooks'].forEach((t, i) => d.append(el('span', { text: t, style: `--k:${i}` }))); return d; },
      pipe() { const d = el('div', { class: 'hv-pipe' }); for (let i = 0; i < 4; i++) d.append(el('span', { style: `animation-delay:${i * .45}s` })); return d; },
      projects() { const d = el('div', { class: 'hv-chips' }); ['AI and ML', 'web', 'automation', 'data'].forEach(t => d.append(el('span', { text: t }))); return d; },
    };
    const T = [
      ['aw', '1 · Read the sources', [
        ['sc-fou', 'Handwritten dictionary', 'A vision LLM reads Foucauld\'s 2,027 manuscript pages', 'page', 2],
        ['sc-ocr', 'OCR repair', 'Only the lines that failed go back to the model', 'ocr', 1],
        ['lab-sources', 'Eleven dictionaries', '1893 to 2009, linked by root', 'timeline', 1]]],
      ['aw', '2 · Model the language', [
        ['lab-root', 'Consonant skeletons', 'Words aligned to their roots', 'root', 1],
        ['lab-conj', 'Verb engine', 'Every person, every aspect', 'conj', 1],
        ['lab-pron', 'Pronunciation', 'Say it like it\'s written', 'pron', 1],
        ['lab-tif', 'Tifinagh', 'One spelling, every regional alphabet', 'tif', 1]]],
      ['aw', '3 · Listen and speak', [
        ['lab-asr', 'Speech recognition', 'MMS-1B fine-tuned on 51 h of radio', 'wave', 2],
        ['lab-mt', 'Translation', 'NLLB-200 3.3B and a Qwen3-14B LoRA', 'mt', 1],
        ['sc-voice', 'Synthetic voices', '9,343 clips that passed a judge', 'voice', 1]]],
      ['aw', '4 · Ship it', [
        ['lab-edge', 'Serving at the edge', 'Cloudflare + serverless GPU', 'edge', 2],
        ['lab-learn', '102-lesson course', 'From A1 to able to teach', 'learn', 2]]],
      ['ft', 'Flow Theory AI', [
        ['ft-stratum', 'Stratum', 'Our operations agent, 65 tools', 'bars', 1],
        ['ft-clients', 'Client systems', 'Stratum deployed per client', 'pipe', 1],
        ['ft-auto', 'Automations', 'Scheduled and event-driven', 'auto', 1],
        ['ft-apt', 'Client results', 'Reclaimed weekly for APT Locator', P.num('~55 h', 'per week'), 1]]],
      ['os', 'Open source', [
        ['est', 'pagewise', 'Price a book before you digitize it', P.num('$14.76', '2,027 pages, batch'), 1],
        ['pbList', 'Playbooks', 'Ten Claude Code skills from real runs', 'stack', 1],
        ['projects', 'All projects', 'Filter by kind, open for the stack', 'projects', 2]]],
    ];
    T.forEach(([area, name, tiles]) => {
      const g = el('div', { class: 'hub-row ' + area }, el('h3', {}, el('span', { text: name })));
      const row = el('div', { class: 'hub-tiles' });
      tiles.forEach(([id, title, line, kind, span]) => {
        const prev = typeof kind === 'function' ? kind() : P[kind]();
        const b = el('button', { class: 'tile', style: span > 1 ? 'grid-column: span 2' : '', 'aria-label': `${title}: ${line}` },
          el('div', { class: 'tile-v' }, prev), el('b', { text: title }), el('small', { text: line }), el('span', { class: 'go', text: '↗' }));
        b.addEventListener('click', () => go(id));
        b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%'); b.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%'); });
        row.append(b);
      });
      g.append(row); grid.append(g);
    });
    // run the cycling previews only while the map is on screen
    let on = false;
    const start = () => { if (on || reduce) return; on = true; loops.forEach(l => l.h = setInterval(l.f, l.ms)); };
    const stop = () => { on = false; loops.forEach(l => clearInterval(l.h)); };
    new IntersectionObserver(es => es.forEach(e => { grid.classList.toggle('live', e.isIntersecting); e.isIntersecting ? start() : stop(); }), { threshold: 0.05 }).observe(grid);
    $$('.tile', grid).forEach((t, i) => t.style.setProperty('--d', (i % 4) * 70 + 'ms'));
  })();

  $('#yr').textContent = new Date().getFullYear();
})();
