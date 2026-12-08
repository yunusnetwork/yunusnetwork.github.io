/* tifinagh.js - Latin (Prasse spelling) -> Tifinagh, by region (2026-11-28)
   window.TIF.convert(text, variety, {finals: false, spaces: true}) -> string
   The table below is the single source of the letter rules; scripts/dictionary_data/tifinagh.py reads it from this file
   (between the TABLES markers) so the Python copy (Anki) gives exactly the same output (check: node website/tifinagh_check.mjs).
   Rules (Kossmann 2011 p. 9 after Elghamis 2011; Prasse, Tahaggart course p. 15; Sudlow 2008 p. 32):
   - consonants only; doubled consonants written once; vowels inside a word not written;
   - a word-final a / ă / â is written with the dot •; option 'finals': final i / e also as y, final u / o as w (Prasse, Sudlow: 'sometimes');
   - a dotted (emphatic) consonant uses its own sign where the region has one, else the plain sign (Aïr writes ḍ like d, ṭ like t ...);
   - Prasse's ty / dy (Tayərt palatal t / d) use the region's č / ǧ sign if it has one, else plain t / d;
   - hyphens join (clitics are part of the word); option 'spaces': off = no spaces between words (the traditional way).
   Signs are chosen to LOOK like each region's printed sign (cells of data/tifinagh/compare.html); where Unicode Tifinagh has no such
   shape a look-alike symbol is used (listed in 'approx'). */
(function () {
  /*TABLES_START*/
  const TABLES = {
    "gof": {"name": "Gofăt (Aïr)", "src": "Kossmann 2011 p. 9 (after Elghamis 2011); Elghamis 2011 pp. 64-65",
      "map": {"a": "ⴰ", "b": "ⵀ", "č": "⊥", "d": "ⴹ", "ḍ": "ⴹ", "f": "ⴼ", "g": "ⴶ", "ɣ": "ⵘ", "h": "ⵂ", "ž": "ⵌ", "k": "ⴾ", "l": "ⵍ", "m": "ⵎ",
              "n": "ⵏ", "ŋ": "‡", "q": "ⵗ", "r": "ⵔ", "s": "ⵙ", "ṣ": "ⵙ", "š": "ⵛ", "t": "ⵜ", "ṭ": "ⵜ", "w": "ⵓ", "x": "ⵆ", "y": "ⵉ", "z": "ⵣ", "ẓ": "ⵣ"},
      "approx": ["⊥", "‡"]},
    "tch": {"name": "Tchin-tabaraden (Azawagh)", "src": "Elghamis 2011 pp. 64-65 (fieldwork)",
      "map": {"a": "ⴰ", "b": "ⴱ", "d": "ⴹ", "ḍ": "ⴹ", "f": "ⴼ", "g": "ⴶ", "ɣ": "ⵗ", "h": "ⵂ", "ž": "ⵌ", "k": "ⴾ", "l": "ⵍ", "m": "ⵎ", "n": "ⵏ",
              "ŋ": "ⵑ", "q": "ⵆ", "r": "ⵔ", "s": "ⵙ", "ṣ": "ⵙ", "š": "ⵛ", "t": "ⵜ", "ṭ": "ⵜ", "w": "ⵓ", "x": "ⵈ", "y": "ⵉ", "z": "ⵣ", "ẓ": "ⵥ"},
      "approx": []},
    "ahg": {"name": "Ahaggar", "src": "Elghamis 2011 pp. 64-65 (after Foucauld 1920 and Cortade 1969)",
      "map": {"a": "ⴰ", "b": "ⵀ", "d": "ⴷ", "ḍ": "ⴹ", "f": "ⴼ", "g": "ⴳ", "ǧ": "ⴶ", "ɣ": "ⵗ", "h": "ⵂ", "ž": "ⵋ", "k": "ⴾ", "l": "ⵍ", "m": "ⵎ",
              "n": "ⵏ", "q": "ⵈ", "r": "ⵔ", "s": "ⵙ", "ṣ": "ⵙ", "š": "ⵛ", "t": "ⵜ", "ṭ": "ⵟ", "w": "ⵓ", "x": "ⵆ", "y": "ⵉ", "z": "ⵣ", "ẓ": "ⵌ"},
      "approx": []},
    "tai": {"name": "Taïtoq (Masqueray 1893)", "src": "Masqueray 1893 (Dictionnaire français-touareg, dialecte des Taïtoq): signs read from his printed words (pp. 22, 26, 39-40); written left to right, so f and g are turned on their side; d is the squared ⊓; ǧ (his dj) is a T with a dot, which his preface calls 'very soft (dj)'; ž (his j) takes the z sign; word-final ligatures with t (nt, rt, lt, st, ḍt) and nk = ‡; a second n beside a vertical stroke is slanted; a dot for every word-final vowel (Imi ⵎⴰ, Touhi ⵜⵂⴰ)",
      "map": {"a": "ⴰ", "b": "ⵀ", "d": "⊓", "ḍ": "ⴹ", "f": "ⵊ", "g": "⋈", "ǧ": "Ṫ", "ɣ": "ⵗ", "h": "ⵂ", "ž": "ⵣ", "k": "ⴾ", "l": "ⵍ", "m": "ⵎ",
              "n": "ⵏ", "ŋ": "‡", "q": "ⵈ", "r": "ⵔ", "s": "ⵙ", "ṣ": "ⵙ", "š": "ⵛ", "t": "ⵜ", "w": "ⵓ", "x": "ⵆ", "y": "ⵉ", "z": "ⵣ", "ẓ": "ⵌ"},
      "vdot": true,
      "lig": {"nt": "T", "rt": "⊕", "lt": "Ⱨ", "st": "⊖", "ḍt": "Ɇ", "nk": "‡"},
      "slant": {"after": ["n", "l"], "sign": "⟋"},
      "approx": ["⊓", "ⵊ", "⋈", "Ṫ", "T", "⊕", "Ⱨ", "⊖", "Ɇ", "‡", "⟋"]},
    "ght": {"name": "Ghat (Libya)", "src": "Nehlil 1909 pp. 5-7 (probably adapted from Ahaggar: his informant could not write Tifinagh, Elghamis 2011 pp. 65-66): signs read from his printed examples (d, ḍ = ṭ, g, ǧ = dj, č = tch); the other letters as Ahaggar, which he calls the closest dialect",
      "map": {"a": "ⴰ", "b": "ⵀ", "č": "Ɜ", "d": "⊓", "ḍ": "ⴹ", "f": "ⴼ", "g": "ⴶ", "ǧ": "ⵊ", "ɣ": "ⵗ", "h": "ⵂ", "ž": "ⵋ", "k": "ⴾ", "l": "ⵍ", "m": "ⵎ",
              "n": "ⵏ", "q": "ⵈ", "r": "ⵔ", "s": "ⵙ", "ṣ": "ⵙ", "š": "ⵛ", "t": "ⵜ", "ṭ": "ⴹ", "w": "ⵓ", "x": "ⵆ", "y": "ⵉ", "z": "ⵣ", "ẓ": "ⵌ"},
      "approx": ["Ɜ", "⊓"]},
    "kid": {"name": "Kidal", "src": "Elghamis 2011 pp. 64-65 (fieldwork)",
      "map": {"a": "ⴰ", "b": "ⴱ", "d": "ⴷ", "ḍ": "ⴹ", "f": "ⴼ", "g": "ⴶ", "ǧ": "⁘", "ɣ": "ⵗ", "h": "ⵂ", "ž": "ⵋ", "k": "ⴾ", "l": "ⵍ", "m": "ⵎ",
              "n": "ⵏ", "ŋ": "ⵑ", "q": "ⵈ", "r": "ⵔ", "s": "ⵙ", "ṣ": "ⵌ", "š": "ⵛ", "t": "ⵜ", "ṭ": "ⵟ", "w": "ⵓ", "x": "ⵆ", "y": "ⵉ", "z": "ⵅ", "ẓ": "ⵌ"},
      "approx": ["⁘"]},
    "imi": {"name": "Imi-n-Tăboraq", "src": "Elghamis 2011 pp. 64-65 (fieldwork)",
      "map": {"a": "ⴰ", "b": "ⵀ", "d": "ⴷ", "ḍ": "ⴹ", "f": "ⴼ", "g": "ⴶ", "ǧ": "ⴶ", "ɣ": "ⵈ", "h": "ⵂ", "k": "ⴾ", "l": "ⵍ", "m": "ⵎ", "n": "ⵏ",
              "q": "ⵆ", "r": "ⵔ", "s": "ⵙ", "š": "ⵛ", "t": "ⵜ", "ṭ": "ⵟ", "w": "ⵓ", "x": "ⵗ", "y": "ⵉ", "z": "⅄", "ẓ": "ⵌ"},
      "approx": ["⅄"]},
    "agf": {"name": "Kăl-Ăgef", "src": "Elghamis 2011 pp. 64-65 (fieldwork)",
      "map": {"a": "ⴰ", "b": "ⵀ", "d": "ⴷ", "ḍ": "ⴹ", "f": "ⴼ", "ǧ": "ⴶ", "ɣ": "ⵗ", "h": "ⵂ", "k": "ⴾ", "l": "ⵍ", "m": "ⵎ", "n": "ⵏ", "q": "ⵆ",
              "r": "ⵔ", "s": "ⵙ", "š": "Ͽ", "t": "ⵜ", "ṭ": "ⵟ", "w": "ⵓ", "x": "ⵈ", "y": "Ɛ"},
      "approx": ["Ͽ", "Ɛ"]},
    "ans": {"name": "Kăl-Ansar", "src": "Elghamis 2011 pp. 64-65 (fieldwork)",
      "map": {"a": "ⴰ", "b": "⊟", "d": "ⵡ", "ḍ": "ⴹ", "f": "ⵊ", "g": "◇", "ǧ": "Ï", "ɣ": "ⵘ", "h": "ⵂ", "ž": "ⵤ", "k": "ⴾ", "l": "ⵍ", "m": "ⵎ",
              "n": "ⵏ", "ɲ": "ⵏ", "q": "ⵆ", "r": "□", "s": "⊡", "ṣ": "⊡", "š": "ⵛ", "t": "ⵜ", "ṭ": "ⵌ", "w": "ⵓ", "x": "ⵗ", "y": "∽", "ẓ": "ⵥ"},
      "approx": ["⊟", "◇", "Ï", "□", "⊡", "∽"]},
    "ayo": {"name": "Kəl-Ayorou", "src": "Elghamis 2011 pp. 64-65 (fieldwork)",
      "map": {"a": "ⴰ", "b": "ⵀ", "d": "ⵡ", "ḍ": "ⴹ", "f": "ⴼ", "g": "⊥", "ǧ": "ⵐ", "ɣ": "ⵗ", "h": "ⵂ", "ž": "ⵥ", "k": "ⴾ", "l": "ⵍ", "m": "ⵎ",
              "n": "ⵏ", "q": "ⵆ", "r": "ⵔ", "s": "ⵙ", "ṣ": "ⵙ", "š": "ⵛ", "t": "ⵜ", "ṭ": "ⵜ", "w": "ⵓ", "x": "ⵈ", "y": "Ɛ", "z": "ⵌ", "ẓ": "⅂"},
      "approx": ["⊥", "Ɛ", "⅂"]},
    "bf_sa": {"name": "Burkina, Tamaghit (Ša)", "src": "Sudlow 2008 pp. 32-33",
      "map": {"a": "ⴰ", "b": "ⵀ", "d": "∩", "ḍ": "ⴹ", "f": "ⵊ", "g": "Ï", "ǧ": "Ï", "ɣ": "ⵗ", "h": "ⵂ", "ž": "ⵋ", "k": "ⴾ", "l": "ⵍ", "m": "ⵎ",
              "n": "ⵏ", "q": "ⵆ", "r": "ⵔ", "s": "ⵙ", "ṣ": "ⵙ", "š": "ⵛ", "t": "ⵜ", "ṭ": "ⵜ", "w": "ⵓ", "x": "ⵈ", "y": "ⵉ", "z": "ⵣ", "ẓ": "ⵌ"},
      "approx": ["∩", "Ï"]},
    "bf_za": {"name": "Burkina, Tudalt (Za)", "src": "Sudlow 2008 pp. 32-33 (Tudalt forms of z, ẓ, ž)",
      "map": {"a": "ⴰ", "b": "ⵀ", "d": "∩", "ḍ": "ⴹ", "f": "ⵊ", "g": "Ï", "ǧ": "Ï", "ɣ": "ⵗ", "h": "ⵂ", "ž": "ⵣ", "k": "ⴾ", "l": "ⵍ", "m": "ⵎ",
              "n": "ⵏ", "q": "ⵆ", "r": "ⵔ", "s": "ⵙ", "ṣ": "ⵙ", "š": "ⵛ", "t": "ⵜ", "ṭ": "ⵜ", "w": "ⵓ", "x": "ⵈ", "y": "ⵉ", "z": "ⵖ", "ẓ": "ⵤ"},
      "approx": ["∩", "Ï"]}
  };
  /*TABLES_END*/
  const PLAIN = {"ṃ": "m", "ṛ": "r", "ḳ": "k", "ḥ": "h", "ṇ": "n", "ḷ": "l", "ḅ": "b", "ẉ": "w", "ḵ": "k", "j": "ž", "c": "č", "ğ": "ǧ", "ǵ": "ǧ"};
  const VOW = "aăâeêəiîoôuûĕŏŭĭáéíóú";
  const FIN_A = "aăâá", FIN_I = "ieêîĭéí", FIN_U = "uoôûŏŭóú";

  function letters(w) {           // NFC, lower case, f̣ -> f, one item per letter
    w = w.normalize("NFD").toLowerCase().replace(/f̣/g, "f")
      .replace(/[̀́̋̏]/g, "")                     // stress accents (Heath's á à ȁ) off
      .replace(/æ/g, "ə").replace(/ɑ/g, "a").replace(/ɛ/g, "e").replace(/ɔ/g, "o").replace(/[ʸˀʔ`´]/g, "")
      .normalize("NFC");
    return Array.from(w);
  }

  const FALL = {"ṭ": ["t"], "č": ["t"], "ḍ": ["d"], "ǧ": ["g", "d"], "ẓ": ["z"], "ž": ["z", "ẓ"], "z": ["ẓ", "ž"], "ṣ": ["s"],
                "ŋ": ["n"], "ɲ": ["n"], "g": ["ǧ"]};
  function sign(m, ch) {          // own sign; else the plain letter's sign; else a related letter; else the Gofăt sign (table gap)
    if (m[ch]) return m[ch];
    const p = PLAIN[ch];
    if (p) return sign(m, p);
    for (const f of (FALL[ch] || [])) if (m[f]) return m[f];
    return TABLES.gof.map[ch] || null;
  }

  function word(w, v, o) {
    const m = TABLES[v].map;
    const L = letters(w.replace(/[-_'’ʼ]/g, ""));
    const out = [], lat = [];                          // lat: the Latin letter behind each sign (for ligatures / slanted n)
    const T = TABLES[v];
    let prev = null;
    for (let i = 0; i < L.length; i++) {
      let ch = L[i];
      if (VOW.includes(ch)) {
        const last = !L.slice(i + 1).some(c => /\p{L}/u.test(c));
        if (last) {
          if (FIN_A.includes(ch) || (T.vdot && !o.finals && (FIN_I.includes(ch) || FIN_U.includes(ch)))) { out.push(m["a"]); lat.push(""); }   // vdot: any final vowel = dot (Masqueray: Imi ⵎⴰ)
          else if (o.finals && FIN_I.includes(ch)) { out.push(m["y"]); lat.push(""); }
          else if (o.finals && FIN_U.includes(ch)) { out.push(m["w"]); lat.push(""); }
        }
        prev = null;                                   // a vowel separates: t-ăt -> two t
        continue;
      }
      if (!/\p{L}/u.test(ch)) { out.push(ch); lat.push(""); prev = null; continue; }
      // Prasse's ty / tty / dy / ḍy = palatal t / d (Tayərt): the region's č / ǧ, else plain t / d; the y only marks the palatal
      if ("tdḍ".includes(ch) && L[i + 1] === ch && L[i + 2] === "y") continue;          // tty: the geminate is written once
      if ("tdḍ".includes(ch) && L[i + 1] === "y" && VOW.includes(L[i + 2] || "")) {
        const pal = ch === "t" ? "č" : "ǧ";
        if (m[pal]) ch = pal;
        i++;
      }
      let s = sign(m, ch) || ch;
      if (s === prev) continue;                         // doubled consonant written once
      prev = s;
      if (T.slant && ch === "n" && lat.length && T.slant.after.includes(lat[lat.length - 1])) s = T.slant.sign;   // Masqueray: n beside | or ǁ slanted
      out.push(s);
      lat.push(PLAIN[ch] || ch);
    }
    const n = out.length;                              // word-final ligature (Masqueray: nt rt lt st ḍt nk)
    if (T.lig && n >= 2 && lat[n - 1] && lat[n - 2] && T.lig[lat[n - 2] + lat[n - 1]]) out.splice(n - 2, 2, T.lig[lat[n - 2] + lat[n - 1]]);
    return out.join("");
  }

  /* 2026-12-01: Tamajaq in ARABIC SCRIPT, as written by hand in the Sahel (Sudlow 2008 pp. 32-33: consonants b ب d د ḍ ض f ف g ڭ ǧ چ
     ɣ غ h ه k ك l ل m م n ن q ق r ر s س ṣ ص š ش t ت ṭ ط w و x خ y ي z ز ẓ ظ ž ج; vowels with the standard marks, ə as a fatha,
     o/u and e/i not told apart). Long a / e,i / o,u are written with the vowel letter, short ă / ə with the mark only; a doubled
     consonant takes a shadda; a word-initial vowel sits on an alif; hyphenated word parts are joined. Not in TABLES (the Python copy
     reads only the Tifinagh tables). */
  const ARB = {"b": "ب", "d": "د", "ḍ": "ض", "f": "ف", "g": "ڭ", "ǧ": "چ", "ɣ": "غ", "h": "ه", "ḥ": "ح", "k": "ك", "l": "ل", "m": "م", "n": "ن",
               "q": "ق", "r": "ر", "s": "س", "ṣ": "ص", "š": "ش", "t": "ت", "ṭ": "ط", "w": "و", "x": "خ", "y": "ي", "z": "ز", "ẓ": "ظ", "ž": "ج",
               "ŋ": "ڠ", "ɲ": "ڽ", "č": "چ"};
  const FATHA = "َ", KASRA = "ِ", DAMMA = "ُ", SUKUN = "ْ", SHADDA = "ّ";
  const SHORT = "ăəĕ", LONG_A = "aâá", LONG_I = "eêiîéíĭ", LONG_U = "oôuûóúŏŭ";
  function arbCons(ch) { return ARB[ch] || ARB[PLAIN[ch]] || ""; }
  function arabicWord(w) {
    const L = letters(w.replace(/[-_'’ʼ]/g, ""));
    let out = "";
    for (let i = 0; i < L.length; i++) {
      const ch = L[i];
      if (VOW.includes(ch)) {
        if (!out) out += SHORT.includes(ch) || LONG_A.includes(ch) ? "أ" + FATHA : LONG_I.includes(ch) ? "إ" + KASRA : "أ" + DAMMA;
        else if (SHORT.includes(ch)) out += FATHA;
        else if (LONG_A.includes(ch)) out += FATHA + "ا";
        else if (LONG_I.includes(ch)) out += KASRA + "ي";
        else out += DAMMA + "و";
        continue;
      }
      if (!/\p{L}/u.test(ch)) { out += ch; continue; }
      const c = arbCons(ch);
      if (!c) continue;
      out += c;
      if (L[i + 1] === ch) { out += SHADDA; i++; }
      const nx = L[i + 1];
      if (nx && !VOW.includes(nx) && /\p{L}/u.test(nx)) out += SUKUN;      // a consonant before another consonant
    }
    return out;
  }
  TABLES.arb = {"name": "Arabic script (Sahel, after Sudlow)", "src": "Sudlow 2008 pp. 32-33", "map": ARB, "approx": [], "arabic": true};

  /* Arabic script as the Tamajaq tafsir writes it (Muḥammad al-Ḥanafī, ed. 2022; in Tawəlləmmət; 2026-12-02): a word the book contains is written as the
     book writes it (window.ARBTAF, data/arb-tafsir.js, loaded on demand: 3,715 dictionary words); any other word by the book's own rules,
     learned from 167k word pairs (book letters reproduced for 53% of words vs 32% with the Sahel/Sudlow rules): ݣ for g; a first vowel
     on a bare alif; ə not written; long vowels with ا ي و, also at the end; final consonant with sukun. Emphatics stay Prasse's (the book's
     ص ط ض are word by word, not a rule). */
  const ARBT = Object.assign({}, ARB, {"g": "ݣ"});
  function arabicWordTafsir(w) {
    const key = w.replace(/[_'’ʼ]/g, "");
    if (/^a[ḷl][ḷl]ah?$/i.test(key)) return "اللَّه";
    if (typeof window !== "undefined" && window.ARBTAF && window.ARBTAF[key]) return window.ARBTAF[key];
    const L = letters(key.replace(/-/g, ""));
    let out = "";
    for (let i = 0; i < L.length; i++) {
      const ch = L[i];
      if (VOW.includes(ch)) {
        const mark = SHORT.includes(ch) || LONG_A.includes(ch) ? FATHA : LONG_I.includes(ch) ? KASRA : DAMMA;
        if (!out) { out += "ا" + mark; if (!SHORT.includes(ch) && !LONG_A.includes(ch)) out += mark === KASRA ? "ي" : "و"; continue; }
        if (ch === "ə") { if (!/[ً-ْ]$/.test(out)) out += SUKUN; continue; }
        out += mark;
        if (!SHORT.includes(ch)) out += LONG_A.includes(ch) ? "ا" : LONG_I.includes(ch) ? "ي" : "و";
        continue;
      }
      if (!/\p{L}/u.test(ch)) { out += ch; continue; }
      const c = ARBT[ch] || ARBT[PLAIN[ch]] || "";
      if (!c) continue;
      out += c;
      if (L[i + 1] === ch) { out += SHADDA; i++; }
      const nx = L[i + 1];
      if (!nx || (!VOW.includes(nx) && /\p{L}/u.test(nx))) out += SUKUN;
    }
    return out;
  }
  TABLES.arbt = {"name": "Arabic script (Azawagh)", "src": "Tarjamat al-Qurʾān bi-lughat Tamājaq (2022)", "map": ARBT, "approx": [], "arabic": true};

  function convert(text, v, o) {
    o = Object.assign({finals: false, spaces: true}, o || {});
    if (v === "arb" || v === "arbt") { const fw = v === "arb" ? arabicWord : arabicWordTafsir; return String(text || "").split(/(\s+)/).map(p => /^\s+$/.test(p) ? " " : p ? p.split("/").map(fw).join("/") : "").join(""); }
    if (!TABLES[v]) v = "gof";
    const parts = String(text || "").split(/(\s+)/);
    const res = [];
    for (const p of parts) {
      if (!p) continue;
      if (/^\s+$/.test(p)) { if (o.spaces) res.push(" "); continue; }
      res.push(p.split("/").map(q => word(q, v, o)).join("/"));    // 2026-12-06: 'sg/pl' = two words (the singular's final vowel was lost)
    }
    return res.join("");
  }

  const api = {convert, TABLES, varieties: Object.keys(TABLES)};
  if (typeof window !== "undefined") window.TIF = api;
  if (typeof module !== "undefined") module.exports = api;
})();
