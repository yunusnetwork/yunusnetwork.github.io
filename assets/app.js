/* Yunus Kounkourou, portfolio. Vanilla JS. The language tools are my open-source libraries tifinagh.js and pron.js. */
(() => {
  const $ = s => document.querySelector(s);
  const el = (t, a = {}, ...kids) => {
    const n = document.createElement(t);
    for (const [k, v] of Object.entries(a)) {
      if (k === 'text') n.textContent = v; else if (k === 'html') n.innerHTML = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v);
    }
    kids.flat().forEach(c => c != null && n.append(c));
    return n;
  };
  const S = window.SHOW;

  /* ---------- showcase 1: handwritten page beside its entries ---------- */
  const bands = $('#bands'), list = $('#entries');
  const link = (i, on) => {
    bands.children[i]?.classList.toggle('on', on);
    list.children[i]?.classList.toggle('on', on);
  };
  const cut = s => /[.)"”»;:!?]$/.test(s.trim()) || s.length < 60 ? s : s.trim() + '…';
  S.fou.forEach((e, i) => {
    const b = el('div', { class: 'band', style: `top:${e.b[0]}%;height:${e.b[1] - e.b[0]}%` });
    b.addEventListener('mouseenter', () => { link(i, true); const c = list.children[i]; if (c.offsetTop < list.scrollTop || c.offsetTop + c.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTo({ top: c.offsetTop - 8, behavior: 'smooth' }); });
    b.addEventListener('mouseleave', () => link(i, false));
    bands.append(b);
    const card = el('div', { class: 'ent' },
      el('div', { class: 'hw' },
        el('b', { text: e.h }),
        e.ho !== e.h ? el('span', { class: 'orig', text: `Foucauld wrote ${e.ho}` }) : null,
        e.tf ? el('span', { class: 'tif', lang: 'tmh-Tfng', text: e.tf }) : null,
        e.pc ? el('span', { class: 'pc', text: e.pc }) : null,
        e.lk ? el('span', { class: 'lk', text: `linked to ${e.lk} other dictionar${e.lk > 1 ? 'ies' : 'y'}` }) : null),
      el('ol', {}, e.s.map(s => el('li', {}, el('span', { text: cut(s.en) }), el('span', { class: 'fr', text: cut(s.fr) })))));
    card.addEventListener('mouseenter', () => link(i, true));
    card.addEventListener('mouseleave', () => link(i, false));
    list.append(card);
  });
  $('#raw').textContent = S.raw;
  document.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.seg button').forEach(x => x.classList.toggle('on', x === b));
    $('#entries').hidden = b.dataset.v !== 'entries';
    $('#raw').hidden = b.dataset.v !== 'raw';
  }));

  // magnifier
  const page = $('#page'), img = page.querySelector('img'), lens = $('#lens'), lb = $('#lensBtn');
  let lensOn = false;
  lb.addEventListener('click', () => {
    lensOn = !lensOn; lb.setAttribute('aria-pressed', lensOn); lb.textContent = lensOn ? 'magnifier on' : 'magnifier off';
    lens.hidden = true;
  });
  page.addEventListener('mousemove', ev => {
    if (!lensOn) return;
    const r = img.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, z = 2.4;
    lens.hidden = false;
    lens.style.left = `${Math.min(r.width - 260, Math.max(0, x - 130))}px`;
    lens.style.top = `${Math.max(0, y - 170)}px`;
    lens.style.backgroundImage = `url(${img.currentSrc || img.src})`;
    lens.style.backgroundSize = `${r.width * z}px ${r.height * z}px`;
    lens.style.backgroundPosition = `${-(x * z - 130)}px ${-(y * z - 75)}px`;
  });
  page.addEventListener('mouseleave', () => { lens.hidden = true; });

  /* ---------- showcase 2: OCR line vs re-read, character diff ---------- */
  function diff(a, b) {           // LCS over characters -> [[op, text]], op = '=', '-', '+'
    const A = [...a], B = [...b], n = A.length, m = B.length;
    const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
      L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const out = [], push = (op, c) => { const t = out[out.length - 1]; if (t && t[0] === op) t[1] += c; else out.push([op, c]); };
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (A[i] === B[j]) { push('=', A[i]); i++; j++; }
      else if (L[i + 1][j] >= L[i][j + 1]) push('-', A[i++]); else push('+', B[j++]);
    }
    while (i < n) push('-', A[i++]);
    while (j < m) push('+', B[j++]);
    return out;
  }
  let oi = 0;
  function showOcr() {
    const r = S.ocr[oi], d = diff(r.ocr, r.read);
    $('#ocrImg').src = r.img;
    $('#ocrN').textContent = `line ${oi + 1} of ${S.ocr.length}`;
    $('#ocrA').replaceChildren(...d.filter(x => x[0] !== '+').map(([op, t]) => op === '-' ? el('span', { class: 'd-del', text: t }) : t));
    $('#ocrB').replaceChildren(...d.filter(x => x[0] !== '-').map(([op, t]) => op === '+' ? el('span', { class: 'd-ins', text: t }) : t));
  }
  $('#ocrPrev').addEventListener('click', () => { oi = (oi + S.ocr.length - 1) % S.ocr.length; showOcr(); });
  $('#ocrNext').addEventListener('click', () => { oi = (oi + 1) % S.ocr.length; showOcr(); });
  showOcr();

  /* ---------- showcase 3: rejected first take vs accepted take ---------- */
  let playing = null;
  const player = src => {
    const b = el('button', { class: 'play', 'aria-label': 'Play', text: '▶' });
    const a = new Audio(src);
    a.addEventListener('ended', () => { b.classList.remove('on'); b.textContent = '▶'; });
    b.addEventListener('click', () => {
      if (playing && playing !== a) playing.pause(), playing.currentTime = 0, document.querySelectorAll('.play.on').forEach(x => { x.classList.remove('on'); x.textContent = '▶'; });
      if (a.paused) { a.play(); b.classList.add('on'); b.textContent = '■'; playing = a; }
      else { a.pause(); a.currentTime = 0; b.classList.remove('on'); b.textContent = '▶'; }
    });
    return b;
  };
  const sylls = (said, heard) => {        // mark the syllables of the heard respelling that differ from the word's
    const a = said.split('-'), b = heard.split('-');
    if (a.length !== b.length) return [el('span', { class: 'sy-x', text: heard })];
    return b.flatMap((s, i) => [i ? '-' : '', s.toLowerCase() === a[i].toLowerCase() ? s : el('span', { class: 'sy-x', text: s })]);
  };
  S.voice.forEach(v => {
    const dia = v.dia === 'Y' ? 'Tayərt' : 'Tawəlləmmət';
    $('#voices').append(el('div', { class: 'vc card' },
      el('div', { class: 'w' }, el('b', { text: v.word }), el('span', { text: `‘${v.meaning}’ · ${dia}` })),
      el('div', { class: 'say', text: `should sound like ${v.say}` }),
      el('div', { class: 'take' }, player(`showcase/voice/${v.id}_first.mp3`),
        el('div', {}, 'first take, heard as ', el('b', { text: v.first }), el('small', {}, ...sylls(v.say, v.firstSay))),
        el('span', { class: 'verdict no', text: 'rejected' })),
      el('div', { class: 'take' }, player(`showcase/voice/${v.id}_kept.mp3`),
        el('div', {}, 'new take, heard as ', el('b', { text: v.kept }), el('small', { text: v.keptSay })),
        el('span', { class: 'verdict ok', text: 'published' }))));
  });

  /* ---------- try the language tools ---------- */
  const tw = $('#tw'), tv = $('#tv');
  try { window.PRON.init && window.PRON.init(); } catch (e) {}
  const T = window.TIF?.TABLES || {};
  Object.keys(T).filter(k => !T[k].arabic && k !== 'arbt').forEach(k => tv.append(el('option', { value: k, text: T[k].name || k })));
  'ă ə ɣ š ž ḍ ṭ ṣ ẓ ṇ ṃ ḳ ŋ'.split(' ').forEach(c => $('#keys').append(el('button', { type: 'button', text: c, onclick: () => {
    const s = tw.selectionStart ?? tw.value.length, e2 = tw.selectionEnd ?? s;
    tw.value = tw.value.slice(0, s) + c + tw.value.slice(e2); tw.focus(); tw.selectionStart = tw.selectionEnd = s + c.length; run();
  } })));
  function run() {
    const t = tw.value.trim();
    let tif = '', y = '', w = '', i = '';
    try { tif = window.TIF.convert(t, tv.value, { finals: false, spaces: true }); } catch (e) {}
    try {
      const one = !/\s/.test(t);
      const py = one ? window.PRON.pron(t, 'Y', 'noun') : window.PRON.phrase(t, 'Y');
      const pw = one ? window.PRON.pron(t, 'W', 'noun') : window.PRON.phrase(t, 'W');
      y = py?.r || ''; w = pw?.r || ''; i = py?.i || '';
    } catch (e) {}
    $('#tTif').textContent = tif || ' ';
    $('#tY').textContent = y || ' ';
    $('#tW').textContent = w || ' ';
    $('#tI').textContent = i ? `/${i}/` : ' ';
  }
  tw.addEventListener('input', run); tv.addEventListener('change', run);
  run();
})();
