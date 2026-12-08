/* Yunus Kounkourou — portfolio interactions. Vanilla JS, no dependencies besides tifinagh.js (my own converter from Awalăn). */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TIF = window.TIF;
  const tif = (t, v = 'gof') => (TIF ? TIF.convert(t, v, {}) : t);

  /* ---------- theme ---------- */
  $('#themeBtn').addEventListener('click', () => {
    const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('yk-theme', t); } catch (e) {}
  });

  /* ---------- nav: shadow + current section ---------- */
  const nav = $('.nav');
  addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 10), { passive: true });
  const navLinks = $$('.nav nav a');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('cur', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => io.observe(s));

  /* ---------- name in three scripts ---------- */
  const NAME = 'Yunus Kounkourou';
  const forms = { lat: NAME, tif: tif('yunus kunkuru', 'gof'), arb: TIF ? TIF.convert('yunus kunkuru', 'arb', {}) : NAME };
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
  if (!reduce) {                                    // one gentle tour of the three scripts, then back to Latin
    const tour = ['tif', 'arb', 'lat'];
    tour.forEach((s, i) => setTimeout(() => { if (!userPicked) showName(s); }, 2600 + i * 2200));
  }

  /* ---------- typed roles ---------- */
  const roles = ['speech recognition for a low-resource language', 'translation models for Tamajaq', 'AI systems that save businesses real hours',
                 'vision-LLM pipelines that read old books', 'synthetic voices that pass their own listening test', 'products people actually use'];
  const typed = $('#typed');
  if (!reduce) {
    let ri = 0, ci = roles[0].length, del = true;
    (function tick() {
      const r = roles[ri];
      if (del) { ci--; if (ci <= 0) { del = false; ri = (ri + 1) % roles.length; } }
      else { ci++; if (ci >= roles[ri].length) { del = true; typed.textContent = roles[ri]; return setTimeout(tick, 2200); } }
      typed.textContent = roles[ri].slice(0, Math.max(ci, 0));
      setTimeout(tick, del ? 22 : 45);
    })();
    setTimeout(() => {}, 0);
  }

  /* ---------- reveal on scroll + counters ---------- */
  $$('.block-head, .card, .stat, .panels, .tabs, .timeline li, .contact').forEach(el => el.classList.add('reveal'));
  const fmt = n => n.toLocaleString('en-US');
  const ro = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    ro.unobserve(e.target);
    $$('[data-count]', e.target).concat(e.target.matches('[data-count]') ? [e.target] : []).forEach(countUp);
  }), { threshold: .12 });
  $$('.reveal').forEach(el => ro.observe(el));
  function countUp(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    const end = +el.dataset.count, pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = pre + fmt(end) + suf; return; }
    const t0 = performance.now(), dur = 1400;
    (function f(t) { const p = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = pre + fmt(v) + suf; if (p < 1) requestAnimationFrame(f); })(t0);
  }

  /* ---------- spotlight that follows the cursor on cards ---------- */
  document.addEventListener('pointermove', e => {
    const c = e.target.closest && e.target.closest('.card'); if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* ---------- Awalăn tabs ---------- */
  const tabs = $$('.tabs [role=tab]');
  function openTab(name) {
    tabs.forEach(t => t.setAttribute('aria-selected', String(t.dataset.tab === name)));
    $$('.panel').forEach(p => p.classList.toggle('on', p.dataset.panel === name));
    if (name === 'scripts') renderTif();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => openTab(t.dataset.tab));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; n.focus(); openTab(n.dataset.tab);
    });
  });

  /* waveform + rotating "heard" lines (real greetings, written the dictionary's way) */
  const wave = $('#wave');
  for (let i = 0; i < 48; i++) { const s = document.createElement('span'); s.style.setProperty('--h', (20 + Math.random() * 80) + '%');
    s.style.animationDelay = (-Math.random() * 1.2) + 's'; wave.appendChild(s); }
  const heard = ['ma dər tole ?', 'alxer ɣas', 'awal', 'tamajaq'];
  let hi = 0; setInterval(() => { if (!reduce) $('#asrText').textContent = heard[hi = (hi + 1) % heard.length]; }, 2600);

  /* the dictionary card's root in Tifinagh is computed, not typed */
  $$('[data-tif]').forEach(el => el.textContent = tif(el.dataset.tif));
  $$('.tifsay').forEach(el => { const t = tif(el.dataset.lat.replace(/\?/g, '')) + '?'; el.textContent = t; el.title = el.dataset.lat;
    el.parentElement.addEventListener('mouseenter', () => { el.textContent = el.dataset.lat; el.lang = 'en'; });
    el.parentElement.addEventListener('mouseleave', () => { el.textContent = t; el.lang = 'tmh-Tfng'; }); });

  /* ---------- Tifinagh playground: every region at once ---------- */
  const inp = $('#tifIn'), grid = $('#tifGrid');
  const KEYS = ['ă', 'ə', 'ɣ', 'š', 'ž', 'ḍ', 'ṭ', 'ẓ', 'ṣ', 'ŋ'];
  KEYS.forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.textContent = k;
    b.addEventListener('click', () => { const p = inp.selectionStart ?? inp.value.length; inp.value = inp.value.slice(0, p) + k + inp.value.slice(inp.selectionEnd ?? p);
      inp.focus(); inp.setSelectionRange(p + 1, p + 1); renderTif(); }); $('#tifKeys').appendChild(b); });
  function renderTif() {
    if (!TIF) { grid.textContent = 'Tifinagh converter not loaded.'; return; }
    const txt = inp.value.trim() || 'tamajaq';
    grid.innerHTML = '';
    Object.entries(TIF.TABLES).forEach(([v, t]) => {
      const d = document.createElement('div'); d.className = 'tif-cell' + (t.arabic ? ' ar' : '');
      const s = document.createElement('small'); s.textContent = t.name;
      const o = document.createElement('span'); o.textContent = TIF.convert(txt, v, {}); o.lang = t.arabic ? 'ar' : 'tmh-Tfng';
      d.append(s, o); grid.appendChild(d);
    });
  }
  inp.addEventListener('input', renderTif);

  /* ---------- STRATUM layers ---------- */
  const st = $$('#stratum li'), sd = $('#stratumD');
  st.forEach((li, i) => { li.tabIndex = 0; if (i === 0) li.classList.add('on');
    const go = () => { st.forEach(x => x.classList.toggle('on', x === li)); sd.textContent = li.dataset.d; };
    li.addEventListener('click', go); li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); });

  /* ---------- project filters ---------- */
  $$('.filters button').forEach(b => b.addEventListener('click', () => {
    $$('.filters button').forEach(x => x.classList.toggle('on', x === b));
    $$('.proj').forEach(p => p.classList.toggle('hide', b.dataset.f !== 'all' && !p.dataset.cat.split(' ').includes(b.dataset.f)));
  }));

  /* ---------- skills light up the work that used them ---------- */
  const SKILL_AREAS = { ml: ['#awalan', '.proj[data-skills~="ml"]'], tts: ['#awalan', '.proj[data-skills~="tts"]'], llm: ['#awalan', '#flow', '.proj[data-skills~="llm"]'],
    python: ['.proj[data-skills~="python"]', '#awalan'], ts: ['.proj[data-skills~="ts"]'], js: ['.proj[data-skills~="js"]'], next: ['.proj[data-skills~="next"]'],
    svelte: ['.proj[data-skills~="svelte"]'], java: ['.proj[data-skills~="java"]'], sql: ['.proj[data-skills~="sql"]'], postgres: ['.proj[data-skills~="postgres"]'],
    cloudflare: ['#awalan', '.proj[data-skills~="cloudflare"]'], auto: ['#flow', '.proj[data-cat~="auto"]'] };
  let lit = [];
  $$('.sk button').forEach(b => {
    const on = () => { off(); (SKILL_AREAS[b.dataset.k] || []).forEach(sel => $$(sel).forEach(el => {
      const t = el.matches('section') ? $('.block-head', el) : el; t.classList.add('lit'); lit.push(t); })); };
    const off = () => { lit.forEach(el => el.classList.remove('lit')); lit = []; };
    b.addEventListener('mouseenter', on); b.addEventListener('focus', on); b.addEventListener('mouseleave', off); b.addEventListener('blur', off);
  });

  /* ---------- copy email ---------- */
  const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 1800); };
  $('#copyMail').addEventListener('click', async e => {
    const m = e.currentTarget.dataset.mail;
    try { await navigator.clipboard.writeText(m); toast('Email copied ✓'); } catch (err) { location.href = 'mailto:' + m; }
  });

  /* ---------- command palette ---------- */
  const CMDS = [
    ['Awalăn · dictionary', '#awalan', () => openTab('dict')], ['Speech recognition', '#awalan', () => openTab('asr')],
    ['Translation model', '#awalan', () => openTab('mt')], ['Synthetic voices', '#awalan', () => openTab('tts')],
    ['Tifinagh playground', '#awalan', () => { openTab('scripts'); setTimeout(() => inp.focus(), 400); }], ['Language course', '#awalan', () => openTab('learn')],
    ['Flow Theory AI', '#flow'], ['Arvyx', '#flow'], ['APT Locator case study', '#flow'], ['Projects', '#projects'], ['Skills', '#skills'],
    ['Journey', '#journey'], ['Languages', '#languages'], ['Contact · copy email', '#contact', () => $('#copyMail').click()],
    ['Open awalan.tdina.org', 'https://awalan.tdina.org'], ['Open GitHub', 'https://github.com/yunusnetwork'],
    ['Open LinkedIn', 'https://www.linkedin.com/in/yunus-kounkourou-063030271/'], ['Toggle light / dark', null, () => $('#themeBtn').click()],
  ];
  const cmd = $('#cmd'), cin = $('#cmdIn'), clist = $('#cmdList');
  let sel = 0, shown = [];
  function openCmd() { cmd.hidden = false; cin.value = ''; drawCmd(); cin.focus(); }
  function closeCmd() { cmd.hidden = true; }
  function drawCmd() {
    const q = cin.value.toLowerCase().trim();
    shown = CMDS.filter(c => !q || c[0].toLowerCase().includes(q) || q.split(' ').every(w => c[0].toLowerCase().includes(w)));
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    clist.innerHTML = '';
    shown.forEach((c, i) => { const li = document.createElement('li'); li.className = i === sel ? 'on' : '';
      const a = document.createElement('span'); a.textContent = c[0]; const h = document.createElement('small'); h.className = 'mono';
      h.textContent = c[1] && c[1].startsWith('http') ? '↗' : '↵'; li.append(a, h);
      li.addEventListener('click', () => run(c)); clist.appendChild(li); });
  }
  function run(c) {
    closeCmd();
    if (c[1] && c[1].startsWith('http')) window.open(c[1], '_blank', 'noopener');
    else if (c[1]) document.querySelector(c[1]).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    if (c[2]) setTimeout(c[2], 300);
  }
  cin.addEventListener('input', () => { sel = 0; drawCmd(); });
  cin.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, shown.length - 1); drawCmd(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); drawCmd(); e.preventDefault(); }
    else if (e.key === 'Enter' && shown[sel]) run(shown[sel]);
  });
  cmd.addEventListener('click', e => { if (e.target === cmd) closeCmd(); });
  $('#cmdOpen').addEventListener('click', openCmd);
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); cmd.hidden ? openCmd() : closeCmd(); }
    else if (e.key === 'Escape' && !cmd.hidden) closeCmd();
    else if (e.key === '/' && cmd.hidden && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); openCmd(); }
  });

  /* ---------- background: Tifinagh letters drifting like stars ---------- */
  const cv = $('#glyphs'), cx = cv.getContext('2d');
  const GL = 'ⴰⴱⴷⴹⴼⴳⵂⴾⵍⵎⵏⵔⵙⵜⵓⵉⵣⵌⵛⵗⵈⵆ'.split('');
  let W, H, pts = [];
  function size() { const d = Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * d; H = cv.height = innerHeight * d;
    const n = Math.round(innerWidth * innerHeight / 26000);
    pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, g: GL[Math.random() * GL.length | 0],
      s: (12 + Math.random() * 16) * d, v: (.08 + Math.random() * .22) * d, a: .05 + Math.random() * .12 })); }
  function draw() {
    cx.clearRect(0, 0, W, H);
    const col = getComputedStyle(document.documentElement).getPropertyValue('--gold').trim() || '#e8b04a';
    cx.fillStyle = col;
    for (const p of pts) { cx.globalAlpha = p.a; cx.font = `${p.s}px "Noto Sans Tifinagh", sans-serif`; cx.fillText(p.g, p.x, p.y);
      if (!reduce) { p.y -= p.v; if (p.y < -30) { p.y = H + 20; p.x = Math.random() * W; } } }
    if (!reduce) requestAnimationFrame(draw);
  }
  size(); addEventListener('resize', size); document.fonts ? document.fonts.ready.then(draw) : draw();

  $('#yr').textContent = new Date().getFullYear();
  renderTif();
})();
