/* ΓΛΩΣΣΕΣ 360° — όλη η πρόοδος μένει στη συσκευή (localStorage) */
'use strict';
const $ = s => document.querySelector(s), main = $('#main');
const KEY = 'glosses360';
const DEF = () => ({ lang: '', path: 'general', pace: 4, rate: .9, ro: true, mic: false, cmp: ['sv', 'no', 'da'], P: {}, days: {}, pd: {} });
let S = load(), ses = null;
function load() { try { return Object.assign(DEF(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return DEF(); } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Η πρόοδος δεν αποθηκεύτηκε: ο browser δεν επιτρέπει αποθήκευση.'); } }
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const L = () => LANGS[S.lang];
/* ---------- στάδια: ο αριθμός ενότητας είναι στάδιο × 100 + σειρά ---------- */
const STAGES = [{ t: 'Θεμέλια', lv: 'A1 και A2', U: UNITS, G: EL, s: 'Από το μηδέν: ήχοι, βασικές λέξεις, φράσεις επιβίωσης.' }, { t: 'Γέφυρα', lv: 'B1', U: UNITS_MID, G: EL_MID, s: 'Φράσεις-καλούπια με τα πιο συχνά ρήματα. Αλλάζετε μία λέξη και έχετε νέα πρόταση.' }, { t: 'Πάνω από Lower', lv: 'B2 και πάνω', U: UNITS2, G: EL2, s: 'Επιχειρήματα, επίσημα κείμενα, υποθέσεις, ιδιωματισμοί.' }, { t: 'Proficiency', lv: 'C2', U: UNITS_EN, G: EL_EN, s: 'Ακριβές λεξιλόγιο, συνδυασμοί λέξεων, ιδιωματισμοί.' }];
const stg = u => Math.floor(u / 100), Un = u => STAGES[stg(u)] && STAGES[stg(u)].U[u % 100], Gr = u => STAGES[stg(u)].G[u % 100];
const rawRow = (u, id) => [() => LANGS[id].units, () => MID[id], () => ADV[id].units, () => RAW_EN][stg(u)]()[u % 100];
const stagesOf = id => id === 'en' ? [0, 1, 2, 3] : [0, 1, 2];
const unitsIn = s => (s === 0 ? PATHS[S.path][1] : STAGES[s].U.map((_, i) => i)).map(i => s * 100 + i);
const order = () => stagesOf(S.lang).flatMap(unitsIn);
const totalParts = id => stagesOf(id).reduce((n, s) => n + STAGES[s].U.length * 3, 0);
const inLang = l => (l || L()).el.toLowerCase();
const P = id => S.P[id || S.lang] || (S.P[id || S.lang] = { parts: {}, tests: {}, srs: {} });
/* τα Αγγλικά ήταν παλιά μόνο Proficiency: όποιος τα είχε αρχίσει συνεχίζει από εκεί */
const fixEn = () => { const p = S.P.en; if (p && p.from == null && [...Object.keys(p.parts), ...Object.keys(p.tests), ...Object.keys(p.srs)].some(k => parseInt(k) >= 300)) p.from = 3; }; fixEn();
const today = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.className = 'on'; clearTimeout(tt); tt = setTimeout(() => t.className = '', 4200); }

/* ---------- κείμενο ---------- */
const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'ye', ё: 'yo', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
function translit(s) {
  let out = '', prev = '';
  for (const ch of s) {
    const lo = ch.toLowerCase(); let r = ch;
    if (ch === "'") r = '\u0301';
    else if (lo in CYR) { r = lo === 'е' && prev && !'аеёиоуыэюяьъ'.includes(prev) ? 'e' : CYR[lo]; if (lo !== ch) r = r.charAt(0).toUpperCase() + r.slice(1); }
    out += r; if (ch !== "'") prev = /[а-яё]/i.test(ch) ? lo : '';
  }
  return out.normalize('NFC');
}
/* t: καθαρό κείμενο (ήχος, σύγκριση) · d: εμφάνιση · r: λατινική απόδοση */
function parse(raw, id) {
  if (id === 'ru') { const c = raw.replace(/'/g, ''); return { t: c, d: raw.replace(/'/g, '\u0301'), r: /[а-яё]/i.test(raw) ? translit(raw) : '' }; }
  if (id === 'en' && raw.includes('^')) { const [t, x] = raw.split('^'); const g = [...x.matchAll(/\{(.+?)\}/g)].map(m => m[1]).join(' '); return { t, d: t, r: '', x, g }; }
  const [t, r] = raw.split('~'); return { t, d: t, r: r || '' };
}
const item = (u, n, id) => parse(rawRow(u, id || S.lang)[n], id || S.lang);
const exs = o => o.x ? `<span class="exs" lang="en">${esc(o.x).replace(/\{(.+?)\}/g, '<b>$1</b>')}</span>` : '';
const htmlLang = id => ({ no: 'nb', zh: 'zh-Hans' })[id] || id;
const la = id => `lang="${htmlLang(id)}"${LANGS[id].rtl ? ' dir="rtl"' : ''}`;
const tl = (o, id, forceRo) => `<span class="tl" ${la(id || S.lang)}>${esc(o.d)}${o.r && (S.ro || forceRo) ? `<span class="ro" lang="und" dir="ltr">${esc(o.r)}</span>` : ''}</span>`;
function norm(s) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/ð/g, 'd').replace(/þ/g, 'th').replace(/ß/g, 'ss')
    .replace(/[ʿʾ\u0640\u064b-\u0655\u0670\u093c\u09bc]/g, '').replace(/[’'`´]/g, '').replace(/[^\p{L}\p{N}\p{M}\u30fc]+/gu, '');
}
const soft = s => norm(s).replace(/ou/g, 'o').replace(/([aeiou])\1/g, '$1');
const strict = s => s.toLowerCase().normalize('NFC').replace(/[’`´]/g, "'").replace(/[.,!?¿¡;:…。、?!؟،।]/g, '').replace(/\s+/g, ' ').trim();

/* ---------- ήχος ---------- */
let voices = [];
const synth = window.speechSynthesis;
const loadV = () => { voices = synth ? synth.getVoices() : []; };
if (synth) { loadV(); synth.addEventListener && synth.addEventListener('voiceschanged', () => { loadV(); if (!ses && route()[0] === 'settings') render(); }); }
function voiceFor(id) {
  for (const want of LANGS[id].tts) {
    const m = voices.filter(v => { const l = v.lang.replace('_', '-').toLowerCase(), w = want.toLowerCase(); return w.length === 2 ? l.split('-')[0] === w : l === w; });
    if (m.length) return m.find(v => /natural|google/i.test(v.name)) || m[0];
  }
  return null;
}
const canHear = id => !!voiceFor(id || S.lang);
function speak(text, id, slow, done) {
  id = id || S.lang;
  if (!synth) { toast('Αυτός ο browser δεν έχει φωνή.'); done && done(); return; }
  const v = voiceFor(id);
  if (!v && voices.length) { toast(`Δεν υπάρχει φωνή για ${LANGS[id].el} σε αυτή τη συσκευή. Δείτε «Ρυθμίσεις», «Φωνές».`); done && done(); return; }
  if (!voices.length) { toast('Ο browser δεν δίνει φωνές. Αν δεν ακούτε ήχο, ανοίξτε την εφαρμογή στον Edge ή στον Chrome.'); if (!text) return; }
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = LANGS[id].tts[0];
  u.rate = slow ? .55 : S.rate; if (done) { u.onend = done; u.onerror = done; }
  window._utt = u; synth.speak(u);
}
const I = {
  play: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a9 9 0 0 1 0 12"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', slow: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 3"/>',
  book: '<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>',
  rep: '<path d="M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5"/>',
  chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>', list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  more: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>', gram: '<path d="M5 19L12 5l7 14M8 14h8"/>', snd: '<path d="M4 12h2l3-7 4 14 3-9 1 2h3"/>',
  cmp: '<path d="M4 5h7v14H4zM13 5h7v14h-7z"/>', prog: '<path d="M5 19V11M12 19V5M19 19v-6"/>', set: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5 5 12 0 17c-5-5-5-12 0-17"/>'
};
const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const say = (t, id, cls) => `<button class="ico ${cls || ''}" data-say="${esc(t)}" data-id="${id || S.lang}" aria-label="Ακούστε: ${esc(t)}">${svg('play')}</button>`;

/* ---------- ομιλία (προαιρετική) ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const micBtn = t => S.mic && SR ? `<button class="btn g" data-mic="${esc(t)}">${svg('mic').replace('<svg', '<svg width="20" height="20" fill="none" stroke="#fff" stroke-width="1.9"')} Πείτε το</button>` : '';
function lev(a, b) { const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const q = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } } return d[b.length]; }
function listenTo(t, btn) {
  const r = new SR(), old = btn.innerHTML; r.lang = L().tts[0]; r.maxAlternatives = 3; btn.textContent = 'Σας ακούω…';
  r.onresult = e => { const alt = [...e.results[0]].map(x => x.transcript), T = norm(t); const best = alt.map(x => [x, 1 - lev(norm(x), T) / Math.max(T.length, norm(x).length, 1)]).sort((a, b) => b[1] - a[1])[0]; toast(best[1] > .85 ? `Πολύ καλά. Ακούστηκε: «${best[0]}»` : `Ακούστηκε: «${best[0]}». Ακούστε το ξανά και δοκιμάστε πάλι.`); };
  r.onerror = e => toast(e.error === 'not-allowed' ? 'Δεν δόθηκε άδεια για το μικρόφωνο.' : 'Δεν ακούστηκε καθαρά. Δοκιμάστε ξανά.');
  r.onend = () => { btn.innerHTML = old; }; try { r.start(); } catch (e) { btn.innerHTML = old; }
}

/* ---------- πρόοδος ---------- */
const PATHS = {
  general: ['Γενική γνώση', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]],
  travel: ['Ταξίδι', [0, 1, 2, 6, 7, 8, 9, 10, 11, 5, 3, 14, 15, 4, 12, 13]],
  work: ['Δουλειά ή μετακόμιση', [0, 1, 2, 3, 12, 13, 7, 8, 10, 11, 15, 4, 5, 6, 14, 9]]
};
const doneParts = (u, id) => [0, 1, 2].filter(p => P(id).parts[u + '-' + p]).length;
const left = () => order().filter(u => stg(u) >= (P().from || 0)).reduce((n, u) => n + 3 - doneParts(u), 0);
const pct = id => { const p = S.P[id]; return p ? Math.round(Math.min(1, Object.keys(p.parts).length / totalParts(id)) * 100) : 0; };
const due = id => { const p = S.P[id || S.lang]; return p ? Object.keys(p.srs).filter(k => p.srs[k].d <= today()) : []; };
const count = n => { const t = today(); S.days[t] = (S.days[t] || 0) + n; };
function streak() { let t = today(), n = 0; if (!S.days[t]) t--; while (S.days[t]) { n++; t--; } return n; }
function nextStep() { const f = P().from || 0; for (const u of order().filter(u => stg(u) >= f)) for (let p = 0; p < 3; p++) if (!P().parts[u + '-' + p]) return [u, p]; return null; }
const BOX = [1, 3, 7, 14, 30, 60, 120];
function grade(k, g) { const c = P().srs[k] || { b: 0 }; c.b = g === 0 ? 0 : g === 1 ? c.b : Math.min(c.b + 1, BOX.length - 1); c.d = today() + (g === 0 ? 0 : BOX[c.b]); P().srs[k] = c; }

/* ---------- σελίδες ---------- */
const NAV = [['home', 'Μαθήματα', 'book'], ['review', 'Επανάληψη', 'rep'], ['dialogs', 'Διάλογοι', 'chat'], ['exam', 'Εξετάσεις C2', 'prog', 'wide'], ['phrases', 'Φράσεις', 'list'], ['more', 'Άλλα', 'more', 'narrow'], ['texts', 'Κείμενα', 'book', 'wide'], ['grammar', 'Γραμματική', 'gram', 'wide'], ['sounds', 'Προφορά και γραφή', 'snd', 'wide'], ['compare', 'Σύγκριση', 'cmp', 'wide'], ['progress', 'Πρόοδος', 'prog', 'wide'], ['langs', 'Γλώσσες', 'globe', 'wide'], ['settings', 'Ρυθμίσεις', 'set', 'wide']];
const navItems = () => NAV.filter(([h]) => S.lang === 'en' || h !== 'exam');
const route = () => location.hash.replace(/^#\/?/, '').split('/');
const go = h => { if (location.hash === '#/' + h) render(); else location.hash = '/' + h; };
function nav(r) {
  const n = S.lang ? due().length : 0, wide = NAV.filter(x => x[3] === 'wide').map(x => x[0]);
  $('#nav').innerHTML = '<div class="brand">ΓΛΩΣΣΕΣ 360°</div>' + navItems().map(([h, t, i, c]) => `<button class="${c || ''} ${r === h || (h === 'home' && r === 'unit') || (h === 'more' && wide.includes(r)) ? 'on' : ''}" data-go="${h}">${svg(i)}<span>${t}</span>${h === 'review' && n ? `<b class="n">${n}</b>` : ''}</button>`).join('');
  $('#nav').style.display = S.lang ? '' : 'none'; document.body.style.paddingLeft = S.lang ? '' : '0';
}
function render() {
  if (synth) synth.cancel(); dlgStop = true; ses = null; document.body.classList.remove('focus');
  let [r, a, b] = route(); r = r || 'home';
  if (!L()) r = 'langs';
  if (!PAGES[r]) r = 'home';
  nav(r); main.innerHTML = PAGES[r](a, b); window.scrollTo(0, 0);
}
const paceSel = () => `<select id="pace" data-set="pace">${[[2, '2 μέρη την ημέρα, περίπου 10 λεπτά'], [4, '4 μέρη την ημέρα, περίπου 20 λεπτά'], [8, '8 μέρη την ημέρα, περίπου 40 λεπτά (εντατικά)'], [12, '12 μέρη την ημέρα, περίπου 1 ώρα (πολύ εντατικά)']].map(([k, v]) => `<option value="${k}" ${S.pace == k ? 'selected' : ''}>${v}</option>`).join('')}</select>`;
const textList = () => `<ol class="toc">${TEXTS.map((d, n) => `<li><button data-go="texts/${n}"><span class="num">${n + 1}</span><span><h3>${d.t}</h3><span class="mut sm">${d.s}</span></span><span class="mut sm">${P().tx && P().tx[n] != null ? P().tx[n] + '%' : ''}</span></button></li>`).join('')}</ol>`;
const PAGES = {
  langs() {
    const G = [['germanic', 'Αγγλικά και γερμανικά', 'Τα αγγλικά φτάνουν ως Proficiency. Τα «ελβετικά» εδώ είναι τα ελβετικά γερμανικά της Ζυρίχης.'], ['romance', 'Λατινογενείς', 'Συγγενικές μεταξύ τους: η πρώτη θέλει χρόνο, η δεύτερη έρχεται πιο γρήγορα.'], ['nordic', 'Σκανδιναβικές και βόρειες', '«Σκανδιναβικά» δεν είναι μία γλώσσα: είναι σουηδικά, νορβηγικά και δανικά, που αλληλοκατανοούνται αρκετά. Τα ισλανδικά είναι μακρινός τους συγγενής και τα φινλανδικά ανήκουν σε άλλη οικογένεια.'], ['east', 'Ανατολική Ευρώπη', 'Η πιο διαδεδομένη σλαβική γλώσσα.'], ['asia', 'Ασία', 'Οι μεγάλες γλώσσες της Κίνας, της Ινδίας, του Μπανγκλαντές, της Ινδονησίας και της Ιαπωνίας.'], ['africa', 'Αφρική και Μέση Ανατολή', 'Αραβικά για τον βορρά, σουαχίλι για την ανατολική Αφρική.']];
    return `<h1>${S.lang ? 'Γλώσσες' : 'Ποια γλώσσα θέλετε να μάθετε;'}</h1><p class="mut" style="margin:8px 0 26px;max-width:62ch">Μπορείτε να αλλάζετε όποτε θέλετε. Κάθε γλώσσα κρατά τη δική της πρόοδο και πάει από το μηδέν ως πάνω από Lower.</p>` +
      G.map(([g, t, s]) => `<h2>${t}</h2><p class="mut sm" style="max-width:70ch">${s}</p><div class="lgrid">${Object.values(LANGS).filter(l => l.grp === g).sort((a, b) => (a.id === 'gsw') - (b.id === 'gsw')).map(l => `<button class="lang ${l.id === S.lang ? 'on' : ''}" data-lang="${l.id}"><span class="tl nat" ${la(l.id)}>${l.nat}</span><b>${l.el}</b><span class="mut">${`Δυσκολία ${l.diff} στα 5${l.id === 'en' ? ', ως Proficiency' : ''}`}${pct(l.id) ? `, έχετε κάνει ${pct(l.id)}%` : ''}</span></button>`).join('')}</div>`).join('') +
      `<h2>Ανά ήπειρο</h2><p class="mut sm" style="max-width:70ch">Με ποια γλώσσα συνεννοείστε με τους περισσότερους ανθρώπους.</p><div class="cont">${[['Ευρώπη', 'en', 'de', 'fr', 'ru'], ['Ασία', 'zh', 'hi', 'id', 'bn', 'ar'], ['Αφρική', 'ar', 'sw', 'fr', 'en'], ['Βόρεια Αμερική', 'en', 'es', 'fr'], ['Νότια Αμερική', 'es', 'pt'], ['Ωκεανία', 'en']].map(([t, ...x]) => `<div><b>${t}</b><span>${x.map(i => `<button data-lang="${i}">${LANGS[i].el}</button>`).join('')}</span></div>`).join('')}</div>` +
      '<p class="mut sm" style="margin-top:18px">Η δυσκολία είναι δική μας εκτίμηση για κάποιον που μιλάει ελληνικά.</p>';
  },
  start() {
    const en = S.lang === 'en';
    return `<h1>${L().el}: από πού ξεκινάτε;</h1><p class="mut" style="margin:8px 0 18px;max-width:62ch">Αν ξέρετε ήδη μέρος της ύλης, μην τη διαβάσετε ξανά. Σε κάθε ενότητα υπάρχει τεστ: με 90% και πάνω θεωρείται ολοκληρωμένη.</p>
      <div class="lgrid">${[['Από το μηδέν', 'Δεν ξέρω τη γλώσσα καθόλου.'], ['Ξέρω τα βασικά', 'Συστήνομαι, παραγγέλνω, ρωτάω τον δρόμο.'], ['Συνεννοούμαι ήδη', en ? 'Θέλω ύλη για Lower και πάνω.' : 'Θέλω κατευθείαν ύλη πάνω από Lower.'], ...(en ? [['Έχω ήδη Lower ή Advanced', 'Θέλω Proficiency.']] : [])].map(([t, d], n) => `<button class="lang" data-from="${n}"><b style="font-size:20px">${t}</b><span class="mut">${d}</span><span>Στάδιο ${n + 1}: ${STAGES[n].t}</span></button>`).join('')}</div>
      <div class="set"><label for="pace"><b>Πόσο γρήγορα θέλετε να πάτε;</b> Κάθε μέρος θέλει περίπου 5 λεπτά.</label>${paceSel()}</div>
      <p class="mut sm" style="max-width:70ch;margin-top:14px"><b>Τι να περιμένετε.</b> Η εφαρμογή δίνει τον κορμό: ${en ? 672 : 480} λέξεις και φράσεις, κείμενα και γραμματική. Για πραγματικό επίπεδο Lower υπολογίζονται συνήθως 500 με 600 ώρες επαφής με τη γλώσσα, και πολύ περισσότερες στα κινεζικά, στα ιαπωνικά και στα αραβικά. Όσο προχωράτε, προσθέστε σειρές, ραδιόφωνο και κουβέντα με ανθρώπους.</p>`;
  },
  home(v) {
    const l = L(), nx = nextStep(), d = due().length, st = streak(), en = l.id === 'en', sts = stagesOf(l.id), done = S.pd[today()] || 0, rem = left(), days = Math.ceil(rem / S.pace);
    let view = v != null && v !== '' && sts.includes(+v) ? +v : nx ? stg(nx[0]) : sts[sts.length - 1]; const Q = STAGES[view];
    return `<section class="hero"><div><div class="tl big" ${la(l.id)}>${l.nat}</div><p class="mut">${l.el}. ${l.where}.</p></div>
      <p class="note">${l.note}</p>
      <div class="row">${nx ? `<button class="btn" data-ses="part/${nx[0]}/${nx[1]}">${Object.keys(P().parts).length ? 'Συνέχεια' : 'Ξεκινήστε'}: ${Un(nx[0]).t}, μέρος ${nx[1] + 1}</button>` : '<b>Ολοκληρώσατε όλα τα μέρη. Κρατήστε τα ζωντανά με την επανάληψη.</b>'}
      ${d ? `<button class="btn g" data-ses="review">Επανάληψη: ${d}</button>` : ''}${en && (view === 3 || P().from === 3) ? '<button class="btn g" data-go="exam">Ασκήσεις εξετάσεων</button>' : ''}</div>
      <div class="facts"><span>Σήμερα <b>${done}</b> από ${S.pace} μέρη</span><span>Συνεχόμενες ημέρες <b>${st}</b></span><span>Ύλη <b>${pct(l.id)}%</b></span>${rem ? `<span>Με αυτόν τον ρυθμό τελειώνετε την ύλη σε <b>${days}</b> ${days === 1 ? 'ημέρα' : 'ημέρες'}</span>` : ''}</div>
      <div class="bar" role="progressbar" aria-label="Στόχος ημέρας" aria-valuenow="${Math.min(100, Math.round(done / S.pace * 100))}"><i style="width:${Math.min(100, done / S.pace * 100)}%"></i></div></section>
      ${`<div class="stages ${en ? 'four' : ''}">${sts.map(x => { const us = unitsIn(x), c = us.reduce((n, u) => n + doneParts(u), 0); return `<button class="${x === view ? 'on' : ''}" data-go="home/${x}"><b>${x + 1}. ${STAGES[x].t}</b><span>${STAGES[x].lv}</span><span class="bar"><i style="width:${c / us.length / 3 * 100}%"></i></span></button>`; }).join('')}</div>`}
      <h2>${Q.t}</h2><p class="mut" style="max-width:62ch">${Q.s}${view === 0 ? ` Σειρά για: ${PATHS[S.path][0].toLowerCase()}, αλλάζει από τις ρυθμίσεις.` : ''}</p>
      ${view !== (P().from || 0) && nx && stg(nx[0]) !== view ? `<p style="margin-top:10px"><button class="btn g" data-from="${view}">Συνεχίζω από αυτό το στάδιο</button></p>` : ''}
      <ol class="toc">${unitsIn(view).map((u, i) => { const c = doneParts(u), ts = P().tests[u]; return `<li class="${nx && nx[0] === u ? 'next' : ''}"><button data-go="unit/${u}"><span class="num">${i + 1}</span><span><h3>${Un(u).t}</h3><span class="mut sm">${Un(u).s}</span></span><span class="dots" aria-label="${c} από 3 μέρη">${ts != null ? `τεστ ${ts}%` : ''}${[0, 1, 2].map(p => `<i class="${P().parts[u + '-' + p] ? 'on' : ''}"></i>`).join('')}</span></button></li>`; }).join('')}</ol>
      ${view === 2 ? `<h2 style="margin-top:28px">Κείμενα</h2>${textList()}` : ''}`;
  },
  texts(i) {
    if (i == null || !TEXTS[i]) return `<h1>Κείμενα</h1><p class="mut" style="margin:8px 0;max-width:62ch">Διαβάστε πρώτα χωρίς μετάφραση. Μετά πατήστε όποια πρόταση σας δυσκόλεψε και απαντήστε στις ερωτήσεις.</p>${textList()}`;
    const T = TEXTS[i];
    return `<button class="mut sm" data-go="texts" style="min-height:40px">← Κείμενα</button><h1>${T.t}</h1><p class="mut">${T.s}</p><div class="tabs"><button data-dplay="${i}" data-src="t">Ακούστε όλο</button><button data-hide="el">Δείξε ή κρύψε τη μετάφραση</button><button data-ses="text/${i}">Ερωτήσεις</button></div>
      <div class="dlg">${ADV[S.lang].texts[i].map((x, n) => `<div class="ln txt">${say(x)}<div><div class="w"><span class="tl" ${la(S.lang)}>${esc(x)}</span></div><div class="mut e hid">${esc(TEXTS_EL[i][n])}</div></div></div>`).join('')}</div><p class="mut sm">Πατήστε πάνω στη θολή γραμμή για να δείτε μόνο εκείνη τη μετάφραση.</p>`;
  },
  exam() {
    if (S.lang !== 'en') return PAGES.home(); const E = P().ex || {};
    return `<h1>Ασκήσεις εξετάσεων</h1><p style="margin:8px 0 6px;max-width:66ch">Οι τέσσερις τύποι του Use of English, όπως στο C2 Proficiency του Cambridge. Κάθε γύρος έχει 10 τυχαίες ερωτήσεις. Οι ασκήσεις είναι πρωτότυπες, όχι παλιά θέματα.</p>
      <ol class="toc">${Object.entries(EXAM).map(([k, e], i) => `<li><button data-ses="exam/${k}"><span class="num">${i + 1}</span><span><h3>${e.t}</h3><span class="mut sm">${e.s}</span></span><span class="mut sm">${E[k] ? `${Math.round(E[k].ok / E[k].n * 100)}% σε ${E[k].n}` : `${e.q.length} ερωτήσεις`}</span></button></li>`).join('')}</ol>
      <section class="gr"><h2>Πώς κερδίζονται βαθμοί</h2><p>Στο open cloze ψάξτε πρώτα τι μέρος του λόγου λείπει. Στο word formation ελέγξτε πάντα αν χρειάζεται αρνητικό πρόθεμα ή πληθυντικός. Στα key word transformations η λέξη κλειδί δεν αλλάζει ποτέ μορφή.</p></section>
      <section class="gr"><h2>Το διαγώνισμα</h2><p>Reading and Use of English 90 λεπτά, Writing 90 λεπτά (ένα υποχρεωτικό essay και ένα κείμενο επιλογής), Listening περίπου 40 λεπτά, Speaking περίπου 16 λεπτά σε ζευγάρι. Για το ECPE του Michigan η δομή είναι άλλη. Πριν δηλώσετε συμμετοχή, δείτε την επίσημη σελίδα, γιατί η μορφή μπορεί να αλλάξει.</p></section>`;
  },
  unit(u) {
    u = +u; if (!Un(u) || !stagesOf(S.lang).includes(stg(u))) return PAGES.home(); const ts = P().tests[u];
    return `<button class="mut sm" data-go="home/${stg(u)}" style="min-height:40px">← ${STAGES[stg(u)].t}</button><h1>${Un(u).t}</h1><p class="mut">${Un(u).s}</p>
      <div class="row" style="margin:18px 0">${[0, 1, 2].map(p => `<button class="btn ${P().parts[u + '-' + p] ? 'g' : ''}" data-ses="part/${u}/${p}">Μέρος ${p + 1}${P().parts[u + '-' + p] ? ' ✓' : ''}</button>`).join('')}<button class="btn g" data-ses="test/${u}">Τεστ${ts != null ? ' (' + ts + '%)' : ''}</button></div>${doneParts(u) < 3 ? '<p class="mut sm">Τα ξέρετε ήδη; Κάντε κατευθείαν το τεστ. Με 90% και πάνω η ενότητα θεωρείται ολοκληρωμένη.</p>' : ''}
      <ul class="items two">${Gr(u).map((e, n) => { const o = item(u, n); return `<li>${say(o.t)}<div>${tl(o)}${exs(o)}</div><span class="mut">${esc(e)}</span></li>`; }).join('')}</ul>`;
  },
  review() {
    const d = due().length, all = Object.keys(P().srs).length;
    return `<h1>Επανάληψη</h1><p style="max-width:62ch;margin:10px 0 20px">Κάθε λέξη που μαθαίνετε ξαναέρχεται σε 1, 3, 7, 14, 30, 60 και 120 ημέρες. Αν την ξεχάσετε, γυρίζει στην αρχή. Έτσι μένει στη μνήμη με τον λιγότερο κόπο.</p>` +
      (d ? `<p style="font-size:20px;margin-bottom:16px">Σήμερα σας περιμένουν <b>${d}</b> από τις ${all} λέξεις και φράσεις σας.</p><button class="btn" data-ses="review">Αρχή επανάληψης</button>` : all ? `<p>Για σήμερα τελειώσατε. Έχετε ${all} λέξεις και φράσεις στη μνήμη.</p><p style="margin-top:14px"><button class="btn g" data-ses="extra">Έξτρα εξάσκηση</button></p>` : `<p>Δεν υπάρχει κάτι ακόμη. Κάντε ένα πρώτο μέρος και από αύριο θα το βρείτε εδώ.</p><p style="margin-top:14px"><button class="btn" data-go="home">Στα μαθήματα</button></p>`);
  },
  dialogs(i) {
    if (i == null) return `<h1>Διάλογοι</h1><p class="mut" style="margin:8px 0">Ακούστε τους ολόκληρους, και μετά παίξτε εσείς τον έναν ρόλο.</p><ol class="toc">${DIALOGS.map((d, n) => `<li><button data-go="dialogs/${n}"><span class="num">${n + 1}</span><span><h3>${d.t}</h3><span class="mut sm">${d.s}</span></span><span></span></button></li>`).join('')}</ol>`;
    i = +i; const D = DIALOGS[i]; if (!D) return PAGES.dialogs();
    return `<button class="mut sm" data-go="dialogs" style="min-height:40px">← Διάλογοι</button><h1>${D.t}</h1><p class="mut">${D.a} και ${D.b}. ${D.s}.</p>
      <div class="tabs"><button data-dplay="${i}">Ακούστε όλο</button><button data-hide="el">Κρύψε τα ελληνικά</button><button data-hide="a">Παίζω: ${D.a}</button><button data-hide="b">Παίζω: ${D.b}</button></div>
      <p class="mut sm">Όταν παίζετε έναν ρόλο, οι ατάκες του θολώνουν. Πείτε τες μόνοι σας και μετά πατήστε πάνω τους για να ελέγξετε.</p>
      <div class="dlg">${L().dialogs[i].map((x, n) => { const o = parse(x, S.lang), r = n % 2 ? 'b' : 'a'; return `<div class="ln ${r}" data-r="${r}">${say(o.t)}<div><span class="mut sm">${D[r]}</span><div class="w">${tl(o)}</div><div class="mut e">${esc(DIALOGS_EL[i][n])}</div></div></div>`; }).join('')}</div>`;
  },
  phrases() {
    setTimeout(filterPh); return `<div class="noprint"><h1>Φράσεις</h1><p class="mut" style="margin:8px 0 14px">Όλη η ύλη σε έναν κατάλογο, για γρήγορη χρήση στον δρόμο.</p><label class="sm mut" for="q">Αναζήτηση στα ελληνικά ή στη γλώσσα</label><input type="search" id="q" autocomplete="off" placeholder="π.χ. λογαριασμός"><div class="tabs"><button data-print>Εκτύπωση ή PDF</button></div></div><h1 class="only-print">${L().el}: φράσεις</h1><div id="ph"></div>`;
  },
  grammar() {
    const sec = g => g.map(([t, b, ex]) => `<section class="gr"><h2>${t}</h2><p>${esc(b)}</p>${ex.map(([x, e]) => { const o = parse(x, S.lang); return `<div class="ex">${say(o.t)}<div>${tl(o)}<span class="mut">${esc(e)}</span></div></div>`; }).join('')}</section>`).join('');
    return `<h1>Γραμματική</h1><p class="mut" style="margin-top:8px;max-width:62ch">Μόνο τα σημεία που αλλάζουν τον τρόπο που σκέφτεστε, σε σύγκριση με τα ελληνικά.</p>` + `<p class="sm mut" style="margin-top:20px">Στάδια 1 και 2</p>${sec(L().g)}<p class="sm mut" style="margin-top:30px">Στάδιο 3, πάνω από Lower</p>${sec(ADV[S.lang].g)}${L().g3 ? `<p class="sm mut" style="margin-top:30px">Στάδιο 4, Proficiency</p>${sec(L().g3)}` : ''}`;
  },
  sounds(k) {
    const s = L().script; let h = `<h1>Προφορά και γραφή</h1>`;
    if (s) h += { kana: () => { const kt = k === 'k'; return `<h2 style="margin-top:20px">${kt ? 'Katakana' : 'Hiragana'}</h2><div class="tabs"><button class="${kt ? '' : 'on'}" data-go="sounds">Hiragana</button><button class="${kt ? 'on' : ''}" data-go="sounds/k">Katakana</button><button data-ses="chars/${kt ? 'k' : 'h'}">Εξάσκηση</button></div><div class="kana">${KANA.flatMap(r => r.map(c => c ? `<button data-say="${kt ? kata(c[0]) : c[0]}" data-id="ja"><span lang="ja">${kt ? kata(c[0]) : c[0]}</span><small>${c[1]}</small></button>` : '<span></span>')).join('')}</div><p class="mut sm">Δύο μικρές γραμμές πάνω δεξιά κάνουν τον ήχο ηχηρό: か ka, が ga. Ο μικρός κύκλος δίνει p: は ha, ぱ pa.</p>`; },
      cyr: () => `<h2 style="margin-top:20px">Το αλφάβητο</h2><div class="tabs"><button data-ses="chars/r">Εξάσκηση</button></div><div class="kana c">${AZ.map(([c, g]) => `<button data-say="${c}" data-id="ru">${c.toUpperCase()} ${c}<small>${g}</small></button>`).join('')}</div>`,
      han: () => `<h2 style="margin-top:20px">Πρώτοι χαρακτήρες</h2><p class="mut sm">24 απλοί χαρακτήρες που ξαναβρίσκετε μέσα σε εκατοντάδες άλλους.</p><div class="tabs"><button data-ses="chars/z">Εξάσκηση</button></div><div class="kana c">${L().chars.map(([c, r, g]) => `<button data-say="${c}" data-id="zh"><span lang="zh-Hans">${c}</span><small>${r}</small><small>${g}</small></button>`).join('')}</div>`, abc: () => `<h2 style="margin-top:20px">Το αλφάβητο</h2><p class="mut sm" style="max-width:70ch">${L().charNote}</p><div class="tabs"><button data-ses="chars/x">Εξάσκηση</button></div><div class="kana c" ${L().rtl ? 'dir="rtl"' : ''}>${L().chars.map(([c, g]) => `<button data-say="${c}" data-id="${S.lang}"><span ${la(S.lang)}>${c}</span><small dir="ltr">${g}</small></button>`).join('')}</div>` }[['arab', 'deva', 'beng'].includes(s) ? 'abc' : s]();
    return h + `<h2 style="margin-top:26px">Ήχοι που θέλουν προσοχή</h2><ul class="items">${[...L().snd, ...(L().snd3 || [])].map(([a, b, x, e]) => { const o = parse(x, S.lang); return `<li>${say(o.t)}<div><b>${a}</b>: ${b}<div class="row" style="gap:4px 12px">${tl(o)}<span class="mut">${e}</span></div></div></li>`; }).join('')}</ul>`;
  },
  compare(u) {
    u = +u || 0; if (!Un(u) || stg(u) > 2) u = 0; const ids = S.cmp.filter(x => LANGS[x]);
    return `<h1>Σύγκριση γλωσσών</h1><p class="mut" style="margin:8px 0 4px;max-width:62ch">Βάλτε δίπλα δίπλα όσες θέλετε. Στις σκανδιναβικές και στις λατινογενείς φαίνεται αμέσως πόσα μοιράζονται.</p>
      <div class="tabs">${Object.values(LANGS).map(l => `<button class="${ids.includes(l.id) ? 'on' : ''}" aria-pressed="${ids.includes(l.id)}" data-cmp="${l.id}">${l.el}</button>`).join('')}</div>
      <label class="sm mut" for="cu">Ενότητα</label><select id="cu">${[0, 1, 2].map(q => `<optgroup label="${q + 1}. ${STAGES[q].t}">${STAGES[q].U.map((x, i) => `<option value="${q * 100 + i}" ${q * 100 + i === u ? 'selected' : ''}>${x.t}</option>`).join('')}</optgroup>`).join('')}</select>
      ${ids.length ? `<div class="scroll"><table><thead><tr><th>Ελληνικά</th>${ids.map(i => `<th>${LANGS[i].el}</th>`).join('')}</tr></thead><tbody>${Gr(u).map((e, n) => `<tr><td>${esc(e)}</td>${ids.map(i => { const o = item(u, n, i); return `<td><button data-say="${esc(o.t)}" data-id="${i}">${tl(o, i)}</button></td>`; }).join('')}</tr>`).join('')}</tbody></table></div><p class="mut sm" style="margin-top:10px">Πατήστε μια λέξη για να την ακούσετε.</p>` : '<p style="margin-top:16px">Διαλέξτε τουλάχιστον μία γλώσσα.</p>'}`;
  },
  progress() {
    const t = today(), ds = Array.from({ length: 14 }, (_, i) => t - 13 + i), mx = Math.max(S.pace * 16, ...ds.map(d => S.days[d] || 0));
    const act = Object.keys(S.P).filter(i => LANGS[i] && Object.keys(S.P[i].parts).length);
    return `<h1>Πρόοδος</h1><h2 style="margin-top:22px">Απαντήσεις τις τελευταίες 14 ημέρες</h2><div class="week">${ds.map(d => { const n = S.days[d] || 0; return `<div title="${n} απαντήσεις"><span>${n || ''}</span><i style="height:${n / mx * 78}%"></i><span>${new Date(d * 864e5).getUTCDate()}</span></div>`; }).join('')}</div>
      <div class="facts"><span>Συνεχόμενες ημέρες <b>${streak()}</b></span><span>Σύνολο απαντήσεων <b>${Object.values(S.days).reduce((a, b) => a + b, 0)}</b></span></div>
      <h2 style="margin-top:28px">Ανά γλώσσα</h2>${act.length ? act.map(i => { const p = S.P[i], known = Object.values(p.srs).filter(c => c.b >= 3).length; return `<div class="set"><div><b>${LANGS[i].el}</b> <span class="mut">${pct(i)}% της ύλης, ${Object.keys(p.srs).length} λέξεις και φράσεις, ${known} σταθερές στη μνήμη</span></div><div class="bar"><i style="width:${pct(i)}%"></i></div></div>`; }).join('') : '<p class="mut" style="margin-top:8px">Θα γεμίσει μόλις τελειώσετε το πρώτο μέρος.</p>'}`;
  },
  settings() {
    return `<h1>Ρυθμίσεις</h1>
      <div class="set"><label for="path"><b>Γιατί μαθαίνετε;</b> Αλλάζει τη σειρά στο πρώτο στάδιο.</label><select id="path" data-set="path">${Object.entries(PATHS).map(([k, v]) => `<option value="${k}" ${S.path === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></div>
      <div class="set"><label for="pace"><b>Ρυθμός.</b> Κάθε μέρος θέλει περίπου 5 λεπτά.</label>${paceSel()}</div>
      <div class="set"><label for="rate"><b>Ταχύτητα φωνής</b></label><select id="rate" data-set="rate">${[[.7, 'Αργή'], [.9, 'Μέτρια'], [1, 'Φυσική']].map(([k, v]) => `<option value="${k}" ${S.rate == k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      <div class="set"><label class="chk"><input type="checkbox" data-chk="ro" ${S.ro ? 'checked' : ''}><span><b>Λατινική απόδοση</b> κάτω από κινεζικά, ιαπωνικά, ρωσικά, αραβικά, χίντι και βεγγαλικά. Κλείστε τη όταν νιώσετε έτοιμοι.</span></label></div>
      <div class="set"><label class="chk"><input type="checkbox" data-chk="mic" ${S.mic ? 'checked' : ''} ${SR ? '' : 'disabled'}><span><b>Εξάσκηση ομιλίας με μικρόφωνο.</b> ${SR ? 'Προσοχή: ο browser στέλνει τη φωνή σας στην υπηρεσία αναγνώρισης της εταιρείας του (π.χ. Google). Χρειάζεται internet.' : 'Δεν υποστηρίζεται από αυτόν τον browser.'}</span></label></div>
      <div class="set"><b>Φωνές σε αυτή τη συσκευή</b><p class="sm">${Object.values(LANGS).map(l => { const v = voiceFor(l.id); return `${l.el}: ${v ? (l.id === 'gsw' ? 'κατά προσέγγιση, με γερμανική φωνή' : v.localService ? 'υπάρχει, και χωρίς internet' : 'υπάρχει, θέλει internet') : '<b>δεν υπάρχει</b>'}`; }).join('<br>')}</p><p class="mut sm">Για όλες τις φωνές ανοίξτε την εφαρμογή στον Microsoft Edge. Αλλιώς προσθέστε φωνές από τα Windows (Ρυθμίσεις, Ώρα και γλώσσα, Ομιλία) ή στο κινητό από τις ρυθμίσεις μετατροπής κειμένου σε ομιλία.</p></div>
      <div class="set"><b>Αντίγραφο προόδου</b><p class="mut sm">Η πρόοδος μένει μόνο σε αυτή τη συσκευή. Με το αρχείο τη μεταφέρετε σε άλλη.</p><div class="row"><button class="btn g" data-exp>Αποθήκευση σε αρχείο</button><button class="btn g" data-imp>Φόρτωση από αρχείο</button><input type="file" id="imp" accept=".json,application/json" hidden></div></div>
      <div class="set"><div class="row"><button class="btn g" data-reset>Μηδενισμός: ${L().el}</button></div></div>
      <p class="mut sm" style="margin-top:18px">ΓΛΩΣΣΕΣ 360°. © Chronis Makris</p>`;
  },
  more() { return `<h1>Άλλα</h1><ol class="toc">${navItems().filter(x => x[3] === 'wide').map(([h, t]) => `<li><button data-go="${h}" style="grid-template-columns:1fr"><h3>${t}</h3></button></li>`).join('')}</ol>`; }
};
function filterPh() {
  const box = $('#ph'); if (!box) return; const q = norm($('#q').value);
  const out = order().map(u => { const U = Un(u), r = Gr(u).map((e, n) => [e, item(u, n)]).filter(([e, o]) => !q || norm(e).includes(q) || norm(o.t).includes(q) || norm(o.r).includes(q)); return r.length ? `<h2 style="margin-top:20px">${U.t}</h2><ul class="items two">${r.map(([e, o]) => `<li>${say(o.t)}<div>${tl(o)}${exs(o)}</div><span class="mut">${esc(e)}</span></li>`).join('')}</ul>` : ''; }).join('');
  box.innerHTML = out || '<p>Δεν βρέθηκε. Δοκιμάστε μια πιο απλή λέξη ή μέρος της.</p>';
}
const KANA = 'あa いi うu えe おo|かka きki くku けke こko|さsa しshi すsu せse そso|たta ちchi つtsu てte とto|なna にni ぬnu ねne のno|はha ひhi ふfu へhe ほho|まma みmi むmu めme もmo|やya - ゆyu - よyo|らra りri るru れre ろro|わwa - をo - んn'.split('|').map(r => r.split(' ').map(x => x === '-' ? null : [x[0], x.slice(1)]));
const kata = c => String.fromCharCode(c.charCodeAt(0) + 96);
const AZ = 'а α|б μπ|в β|г γκ|д ντ|е γιε|ё γιο|ж παχύ ζ|з ζ|и ι|й γι (σύντομο)|к κ|л λ|м μ|н ν|о ο|п π|р ρ|с σ|т τ|у ου|ф φ|х χ|ц τσ|ч παχύ τσ|ш παχύ σ|щ μακρύ παχύ σ|ъ χωρίζει|ы βαθύ ι|ь μαλακώνει|э ε|ю γιου|я για'.split('|').map(x => [x[0], x.slice(2)]);

/* ---------- ασκήσεις ---------- */
const words = s => { if (S.lang === 'zh' || S.lang === 'ja') { const c = s.replace(/[。、,!?!?.\s]/g, ''); return window.Intl && Intl.Segmenter ? [...new Intl.Segmenter(S.lang, { granularity: 'word' }).segment(c)].map(x => x.segment) : [...c]; } return s.replace(/[.,!?¿¡؟،।:]/g, '').split(/\s+/).filter(Boolean); };
function others(k, side) {
  const [u, n] = k; const val = (a, b) => side === 'el' ? Gr(a)[b] : item(a, b).t;
  const me = [norm(Gr(u)[n]), norm(item(u, n).t)], used = new Set([norm(val(u, n))]), len = val(u, n).length, out = [];
  /* λάθος επιλογές που μοιάζουν: ίδιο μήκος, ερώτηση με ερώτηση, κατά προτίμηση από την ίδια ενότητα */
  const isQ = (a, b) => Gr(a)[b].endsWith(';'), cost = ([a, b]) => Math.abs(val(a, b).length - len) + (isQ(a, b) !== isQ(u, n) ? 20 : 0) + (a !== u ? 6 : 0);
  const near = shuf(unitsIn(stg(u)).flatMap(a => Gr(a).map((_, b) => [a, b]))).filter(c => c[0] !== u || c[1] !== n).map(c => [cost(c), c]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  for (const c of near) { const v = norm(val(...c)); if (used.has(v) || norm(Gr(c[0])[c[1]]) === me[0] || norm(item(...c).t) === me[1]) continue; used.add(v); out.push(c); if (out.length === 3) break; }
  return out;
}
/* κενό μέσα στην πρόταση: η πιο μεγάλη λέξη, ποτέ η πρώτη (θα πρόδιδε το κεφαλαίο) */
const blankable = ws => ws.slice(1).filter(w => w.length >= (L().script === 'han' || L().script === 'kana' ? 2 : 4));
function clozeOf(k) {
  const ws = words(item(...k).t), c = blankable(ws); if (ws.length < 4 || !c.length) return null;
  const w = c.slice().sort((a, b) => b.length - a.length)[0], used = new Set(ws.map(norm)), pool = [];
  for (const a of [k[0], ...shuf(unitsIn(stg(k[0])).filter(x => x !== k[0]))]) { for (const x of shuf(Gr(a).flatMap((_, b) => blankable(words(item(a, b).t))))) { if (!used.has(norm(x))) { used.add(norm(x)); pool.push(x); } } if (pool.length > 12) break; }
  const o = pool.sort((a, b) => Math.abs(a.length - w.length) - Math.abs(b.length - w.length)).slice(0, 3); return o.length === 3 ? { k: 'cloze', i: k, w, o: shuf([w, ...o]) } : null;
}
const hard = (k, n = 0) => { if (stg(k[0]) === 3) return { k: 'gap', i: k }; const c = words(item(...k).t).length; if (c < 3) return { k: 'type', i: k }; return (stg(k[0]) && (n % 2 || c > 9) && clozeOf(k)) || { k: 'build', i: k }; };
const cap = x => x.charAt(0).toUpperCase() + x.slice(1);
function start(spec) {
  const [m, a, b] = spec.split('/'); let q = [], title = '';
  if (m === 'part') { const u = +a, it = [0, 1, 2, 3].map(x => [u, +b * 4 + x]); title = `${Un(u).t}, μέρος ${+b + 1}`; const hear = canHear(); q = [...it.slice(0, 2).map(i => ({ k: 'intro', i })), ...shuf(it.slice(0, 2)).map(i => ({ k: 'mc', i })), ...it.slice(2).map(i => ({ k: 'intro', i })), ...shuf(it.slice(2)).map(i => ({ k: 'mc', i })), ...shuf(it).map((i, n) => ({ k: hear && n % 2 ? 'listen' : 'rev', i })), ...shuf(it).map((i, n) => hard(i, n))]; }
  if (m === 'test') { const u = +a; title = `Τεστ: ${Un(u).t}`; q = shuf([...Array(12).keys()]).map((n, x) => x % 3 === 0 ? { k: 'mc', i: [u, n] } : x % 3 === 1 ? { k: 'rev', i: [u, n] } : hard([u, n], x)); }
  if (m === 'exam') { const e = EXAM[a]; title = e.t; q = shuf(e.q).slice(0, 10).map(r => a === 'mcc' ? { k: 'raw', txt: 1, q: r[0], a: r[1], o: shuf(r.slice(1)), sol: r[0].replace('___', r[1]) } : { k: 'x', type: a, q: r[0], as: r[1].split('/'), key: r[2], src: r[3], sol: cap(r[0].replace('___', r[1].split('/')[0])) }); }
  if (m === 'text') { const T = TEXTS[a]; title = T.t; q = T.q.map(r => ({ k: 'raw', txt: 1, el: 1, q: r[0], a: r[1], o: shuf(r.slice(1)), sol: r[1] })); }
  if (m === 'review' || m === 'extra') { const ks = m === 'review' ? due() : Object.keys(P().srs); title = m === 'review' ? 'Επανάληψη' : 'Έξτρα εξάσκηση'; q = shuf(ks).slice(0, 25).map(k => ({ k: 'card', i: k.split('-').map(Number) })); }
  if (m === 'chars') { const src = a === 'z' ? L().chars.map(c => [c[0], c[2] + ' (' + c[1] + ')']) : a === 'r' ? AZ : a === 'x' ? L().chars : KANA.flat().filter(Boolean).map(c => [a === 'k' ? kata(c[0]) : c[0], c[1]]); title = 'Εξάσκηση γραφής'; q = shuf(src).slice(0, 12).map(c => ({ k: 'raw', q: c[0], a: c[1], o: shuf([c[1], ...shuf(src.filter(x => x[1] !== c[1])).slice(0, 3).map(x => x[1])]) })); }
  if (!q.length) return;
  ses = { spec, m, a, b, title, q, p: 0, ok: 0, ans: 0, bad: {}, total: q.length };
  document.body.classList.add('focus'); step();
}
let cur = null;
const blank = q => esc(q).replace('___', '<span class="gapline">&nbsp;</span>');
const inputHtml = '<input type="text" id="ty" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Η απάντησή σας">', checkFoot = '<button class="btn g" data-skip>Δεν ξέρω</button><button class="btn" data-check>Έλεγχος</button>';
const normE = x => norm(x.toLowerCase().replace(/[’`]/g, "'").replace(/can't/g, 'cannot').replace(/n't/g, ' not'));
function shell(body, foot) {
  main.innerHTML = `<div class="ses"><div class="shead"><button class="ico" data-quit aria-label="Έξοδος">${svg('x')}</button><div class="bar" aria-label="${ses.title}"><i style="width:${ses.p / ses.q.length * 100}%"></i></div><span class="mut sm">${ses.p + 1}/${ses.q.length}</span></div><div class="ask">${body}</div><div id="fb" aria-live="polite"></div><div class="sfoot">${foot || ''}</div></div>`; window.scrollTo(0, 0);
}
function step() {
  if (ses.p >= ses.q.length) return finish();
  const s = cur = ses.q[ses.p]; s.done = false;
  if (s.k === 'raw' && s.txt) { shell(`<p class="mut">${s.el ? 'Σύμφωνα με το κείμενο' : 'Ποια λέξη ταιριάζει;'}</p><div class="word mid">${blank(s.q)}</div><div class="opts">${s.o.map((o, n) => `<button class="opt" data-pick="${n}">${esc(o)}</button>`).join('')}</div>`); return; }
  if (s.k === 'x') { shell(`${s.src ? `<p class="mut">Ξαναγράψτε το με 3 έως 8 λέξεις, μαζί με τη λέξη κλειδί.</p><div class="word mid">${esc(s.src)}</div>` : `<p class="mut">${s.type === 'wf' ? 'Σχηματίστε τη λέξη που λείπει.' : 'Μία λέξη στο κενό.'}</p>`}${s.key ? `<div><b class="key">${s.key}</b></div>` : ''}<div class="word mid">${blank(s.q)}</div>${inputHtml}`, checkFoot); $('#ty').focus(); return; }
  if (s.k === 'raw') { shell(`<p class="mut">Ποιος ήχος ή ποια σημασία;</p><div class="word" style="font-size:88px;text-align:center" ${la(S.lang)}>${s.q}</div><div class="opts">${s.o.map((o, n) => `<button class="opt" data-pick="${n}">${o}</button>`).join('')}</div>`); return; }
  const o = item(...s.i), el = Gr(s.i[0])[s.i[1]];
  if (s.k === 'intro') { shell(`<p class="mut">Νέο. Ακούστε το και πείτε το δυνατά.</p><div class="word">${tl(o, 0, true)}</div><p style="font-size:22px">${esc(el)}</p>${exs(o)}<div class="row">${say(o.t, 0, 'big')}<button class="btn g" data-slow="${esc(o.t)}">Πιο αργά</button>${micBtn(o.t)}</div>`, '<button class="btn" data-next>Συνέχεια</button>'); if (canHear()) speak(o.t); return; }
  if (s.k === 'card') { shell(`<p class="mut">Πείτε το ${s.i ? 'στα ' + inLang() : ''} πριν το δείτε.</p><div class="word" style="font-family:var(--book)">${esc(el)}</div><div id="rev"></div>`, '<button class="btn" data-reveal>Δείτε την απάντηση</button>'); return; }
  if (s.k === 'mc' || s.k === 'listen' || s.k === 'rev') {
    const side = s.k === 'rev' ? 'tl' : 'el'; s.o = shuf([s.i, ...others(s.i, side)]);
    const head = s.k === 'mc' ? `<p class="mut">Τι σημαίνει;</p><div class="qline">${say(o.t)}<div class="word">${tl(o)}</div></div>` : s.k === 'listen' ? `<p class="mut">Τι ακούσατε;</p><div class="row">${say(o.t, 0, 'big')}<button class="btn g" data-slow="${esc(o.t)}">Πιο αργά</button></div>` : `<p class="mut">Πώς το λέμε;</p><div class="word" style="font-family:var(--book)">${esc(el)}</div>`;
    shell(head + `<div class="opts">${s.o.map((c, n) => `<button class="opt" data-pick="${n}">${side === 'el' ? esc(Gr(c[0])[c[1]]) : tl(item(...c))}</button>`).join('')}</div>`);
    if (s.k !== 'rev' && canHear()) speak(o.t); return;
  }
  if (s.k === 'cloze') { shell(`<p class="mut">Ποια λέξη λείπει;</p><p style="font-size:19px">${esc(el)}</p><div class="word mid tl" ${la(S.lang)}>${blank(o.t.replace(s.w, '___'))}</div><div class="opts">${s.o.map((w, n) => `<button class="opt tl" ${la(S.lang)} data-pick="${n}">${esc(w)}</button>`).join('')}</div>`); return; }
  if (s.k === 'gap') { shell(`<p class="mut">Συμπληρώστε το κενό. Αρχίζει από «${esc(o.g[0].toLowerCase())}», ${o.g.split(' ').length === 1 ? 'μία λέξη' : o.g.split(' ').length + ' λέξεις'}.</p><p style="font-size:21px">${esc(el)}</p><div class="word mid">${esc(o.x).replace(/\{.+?\}/g, '<span class="gapline">&nbsp;</span>')}</div>${inputHtml}`, checkFoot); $('#ty').focus(); return; }
  if (s.k === 'build') {
    s.w = words(o.t); const have = new Set(s.w.map(norm)); const ex = shuf(Gr(s.i[0]).flatMap((_, n) => words(item(s.i[0], n).t)).filter(w => !have.has(norm(w)))).slice(0, 2); s.t = shuf([...s.w, ...ex]); s.sel = [];
    shell(`<p class="mut">Βάλτε τις λέξεις στη σειρά.</p><div class="word" style="font-family:var(--book)">${esc(el)}</div><div class="tiles ans" id="ans"></div><div class="tiles" id="pool"></div>`, '<button class="btn" data-check disabled>Έλεγχος</button>'); tiles(); return;
  }
  const nonLat = L().script; const keys = nonLat ? [] : [...new Set([...order().flatMap(u => rawRow(u, S.lang)).join('').toLowerCase()].filter(c => /[^\x00-\x7f]/.test(c) && /\p{L}/u.test(c)))].sort().slice(0, 16);
  shell(`<p class="mut">Γράψτε το.${nonLat ? ' Δεκτά και τα λατινικά γράμματα.' : ''}</p><div class="word" style="font-family:var(--book)">${esc(el)}</div><input type="text" id="ty" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Η απάντησή σας">${keys.length ? `<div class="keys">${keys.map(k => `<button data-key="${k}">${k}</button>`).join('')}</div>` : ''}`, '<button class="btn g" data-skip>Δεν ξέρω</button><button class="btn" data-check>Έλεγχος</button>');
  $('#ty').focus();
}
function tiles() {
  const s = cur, lg = la(S.lang); $('#ans').dir = $('#pool').dir = L().rtl ? 'rtl' : 'ltr';
  $('#ans').innerHTML = s.sel.map((n, x) => `<button class="tile tl" ${lg} data-un="${x}">${esc(s.t[n])}</button>`).join('');
  $('#pool').innerHTML = s.t.map((w, n) => `<button class="tile tl" ${lg} data-add="${n}" ${s.sel.includes(n) ? 'disabled' : ''}>${esc(w)}</button>`).join('');
  $('[data-check]').disabled = !s.sel.length;
}
function result(ok, note) {
  const s = cur; if (s.done) return; s.done = true; ses.ans++; count(1);
  if (ok) { if (!s.again) ses.ok++; } else { if (s.i) ses.bad[s.i.join('-')] = 1; else ses.miss = 1; if (ses.m !== 'test' && ses.m !== 'text') ses.q.push(Object.assign({}, s, { again: true })); }
  save();
  const o = s.i ? item(...s.i) : null;
  $('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : ''}"><b>${ok ? 'Σωστά' : 'Η σωστή απάντηση'}</b>${note ? `<div>${note}</div>` : ''}${o ? `<div class="row" style="flex-wrap:nowrap">${say(o.t)}<div>${tl(o, 0, true)}<span class="mut">${esc(Gr(s.i[0])[s.i[1]])}</span>${exs(o)}</div></div>` : `<div style="font-size:20px">${s.sol ? esc(s.sol) : s.q + ': ' + s.a}</div>`}</div>`;
  $('.sfoot').innerHTML = (!ok && s.type === 'kwt' && $('#ty').value.trim() && !s.again ? '<button class="btn g" data-accept>Και η δική μου στέκει</button>' : '') + '<button class="btn" data-next>Συνέχεια</button>';
  const btn = $('[data-next]'); btn.focus({ preventScroll: true }); btn.scrollIntoView({ block: 'nearest' });
  if (o && canHear() && s.k !== 'listen' && s.k !== 'mc') speak(o.t);
}
function check(skip) {
  const s = cur; if (s.done) return;
  if (s.k === 'x' || s.k === 'gap') { const v = $('#ty').value.trim(); if (!v && !skip) return $('#ty').focus(); $('#ty').disabled = true; const as = s.k === 'x' ? s.as : [item(...s.i).g, item(...s.i).t]; result(!skip && as.some(a => normE(a) === normE(v))); return; }
  const o = item(...s.i);
  if (s.k === 'build') { result(norm(s.sel.map(n => s.t[n]).join('')) === norm(s.w.join(''))); return; }
  const v = $('#ty').value.trim(); if (!v && !skip) return $('#ty').focus();
  $('#ty').disabled = true;
  const good = !skip && (norm(v) === norm(o.t) || (o.r && (norm(v) === norm(o.r) || soft(v) === soft(o.r))));
  const exact = strict(v) === strict(o.t) || L().script;
  result(!!good, good && !exact ? 'Προσέξτε μόνο την ακριβή γραφή:' : '');
}
function pick(n, b) {
  const s = cur; if (s.done) return; const hit = x => s.k === 'raw' ? x === s.a : s.k === 'cloze' ? x === s.w : x === s.i, ok = hit(s.o[n]);
  document.querySelectorAll('.opt').forEach((x, m) => { x.disabled = true; if (hit(s.o[m])) x.classList.add('ok'); });
  if (!ok) b.classList.add('no'); result(ok);
}
function reveal() {
  const s = cur, o = item(...s.i), c = P().srs[s.i.join('-')] || { b: 0 };
  $('#rev').innerHTML = `<div class="qline">${say(o.t)}<div class="word">${tl(o, 0, true)}</div></div>${exs(o)}<div style="margin-top:12px">${micBtn(o.t)}</div>`; const D = n => n === 1 ? 'αύριο' : `σε ${n} ημέρες`;
  const x = ses.m === 'extra'; $('.sfoot').innerHTML = [['Το ξέχασα', 'σήμερα ξανά'], ['Με δυσκολία', D(BOX[c.b])], ['Το ήξερα', D(BOX[Math.min(c.b + 1, 6)])]].map(([t, d], g) => `<button class="btn ${g === 2 ? '' : 'g'}" data-grade="${g}" style="flex-direction:column;gap:0;padding:8px 6px">${t}${x ? '' : `<small style="font-weight:400">${d}</small>`}</button>`).join('');
  s.shown = true; if (canHear()) speak(o.t);
}
function doGrade(g) {
  const s = cur, k = s.i.join('-'); if (!s.shown || s.done) return; s.done = true; ses.ans++; count(1);
  if (ses.m === 'review') { if (s.again) { if (g) { P().srs[k] = { b: 0, d: today() + 1 }; } } else grade(k, g); }
  if (g && !s.again) ses.ok++; if (!g) { ses.bad[k] = 1; ses.q.push({ k: 'card', i: s.i, again: true }); } save(); ses.p++; step();
}
function finish() {
  const n = ses.q.filter(s => s.k !== 'intro' && !s.again).length, pc = Math.round(ses.ok / n * 100), bad = Object.keys(ses.bad); let msg = '';
  if (ses.m === 'part') { if (!P().parts[ses.a + '-' + ses.b]) S.pd[today()] = (S.pd[today()] || 0) + 1; P().parts[ses.a + '-' + ses.b] = 1; for (let x = 0; x < 4; x++) { const k = ses.a + '-' + (ses.b * 4 + x); if (!P().srs[k]) P().srs[k] = { b: 0, d: today() + 1 }; } msg = 'Οι τέσσερις νέες λέξεις ή φράσεις μπήκαν στην επανάληψη. Θα τις ξαναδείτε αύριο.'; }
  if (ses.m === 'test') { P().tests[ses.a] = Math.max(pc, P().tests[ses.a] || 0); bad.forEach(k => P().srs[k] = { b: 0, d: today() + 1 }); if (pc >= 90) { for (let p = 0; p < 3; p++) P().parts[ses.a + '-' + p] = 1; for (let x = 0; x < 12; x++) { const k = ses.a + '-' + x; if (!P().srs[k]) P().srs[k] = { b: 1, d: today() + 3 }; } } msg = pc >= 90 ? 'Η ενότητα ολοκληρώθηκε.' : pc >= 80 ? 'Πολύ καλά. Με 90% η ενότητα ολοκληρώνεται.' : 'Θέλει λίγη δουλειά ακόμη. Όσα δεν βρήκατε μπήκαν στην επανάληψη για αύριο.'; }
  if (ses.m === 'exam') { const E = P().ex || (P().ex = {}), e = E[ses.a] || (E[ses.a] = { n: 0, ok: 0 }); e.n += n; e.ok += ses.ok; msg = pc >= 60 ? 'Συνεχίστε με άλλον τύπο άσκησης.' : 'Ξαναδείτε τις λύσεις και κάντε έναν ακόμη γύρο.'; }
  if (ses.m === 'text') { const T = P().tx || (P().tx = {}); T[ses.a] = Math.max(pc, T[ses.a] || 0); msg = pc === 100 ? 'Καταλάβατε όλο το κείμενο.' : 'Διαβάστε το άλλη μία φορά και ξαναδοκιμάστε.'; }
  if (ses.m === 'review') msg = due().length ? `Απομένουν ${due().length} για σήμερα.` : 'Τελειώσατε με τη σημερινή επανάληψη.';
  save(); const nx = nextStep(), m = ses.m, spec = ses.spec;
  main.innerHTML = `<div class="ses"><div class="ask"><h1>${ses.title}</h1><div class="tl" style="font-size:76px;line-height:1">${pc}%</div><p>${ses.ok} από ${n} σωστά με την πρώτη. ${msg}</p>${bad.length ? `<div><h2>Δείτε τα ξανά</h2><ul class="items two">${bad.map(k => { const [u, i] = k.split('-').map(Number), o = item(u, i); return `<li>${say(o.t)}<div>${tl(o)}${exs(o)}</div><span class="mut">${esc(Gr(u)[i])}</span></li>`; }).join('')}</ul></div>` : ''}</div><div class="sfoot"><button class="btn g" data-quit>Τέλος για τώρα</button>${m === 'review' && due().length ? '<button class="btn" data-ses="review">Συνέχεια</button>' : (m === 'part' || m === 'review') && nx ? `<button class="btn" data-ses="part/${nx[0]}/${nx[1]}">Επόμενο μέρος</button>` : `<button class="btn" data-ses="${spec}">Ξανά</button>`}</div></div>`;
  cur = null; ses = { end: true };
}

/* ---------- συμβάντα ---------- */
let dlgStop = true;
function playDialog(i, btn) {
  if (!dlgStop) { dlgStop = true; synth && synth.cancel(); return; }
  if (!canHear()) return speak('', S.lang);
  dlgStop = false; btn.textContent = 'Σταμάτα'; const ls = [...document.querySelectorAll('.ln')], tx = btn.dataset.src ? ADV[S.lang].texts[i] : L().dialogs[i].map(x => parse(x, S.lang).t);
  const run = n => { ls.forEach((x, m) => x.classList.toggle('now', m === n && !dlgStop)); if (dlgStop || n >= tx.length) { dlgStop = true; ls.forEach(x => x.classList.remove('now')); btn.textContent = 'Ακούστε όλο'; return; } speak(tx[n], S.lang, false, () => setTimeout(() => run(n + 1), 450)); }; run(0);
}
document.addEventListener('click', e => {
  const hid = e.target.closest('.hid'); if (hid) { hid.classList.remove('hid'); return; }
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if ('say' in d) return speak(d.say, d.id); if ('slow' in d) return speak(d.slow, S.lang, true); if ('mic' in d) return listenTo(d.mic, b);
  if (d.go) return go(d.go); if (d.ses) return start(d.ses);
  if (d.lang) { S.lang = d.lang; const p = P(); save(); return go(p.from == null && !Object.keys(p.parts).length ? 'start' : 'home'); }
  if (d.from) { P().from = +d.from; save(); return go('home'); }
  if ('accept' in d) { ses.ok++; ses.q.pop(); ses.miss = 0; ses.p++; return step(); }
  if ('quit' in d) return render();
  if ('next' in d) { ses.p++; return step(); }
  if (d.pick) return pick(+d.pick, b); if ('check' in d) return check(); if ('skip' in d) return check(true);
  if (d.add) { cur.sel.push(+d.add); return tiles(); } if (d.un) { if (cur.done) return; cur.sel.splice(+d.un, 1); return tiles(); }
  if (d.key) { const t = $('#ty'); if (t.disabled) return; const p = t.selectionStart; t.value = t.value.slice(0, p) + d.key + t.value.slice(t.selectionEnd); t.focus(); t.selectionStart = t.selectionEnd = p + d.key.length; return; }
  if ('reveal' in d) return reveal(); if (d.grade) return doGrade(+d.grade);
  if (d.dplay) return playDialog(+d.dplay, b);
  if (d.hide) { const els = document.querySelectorAll('.ln.txt .e'); if (els.length) { const h = ![...els].some(x => x.classList.contains('hid')); els.forEach(x => x.classList.toggle('hid', h)); return; } const on = b.classList.toggle('on'); document.querySelectorAll(d.hide === 'el' ? '.ln .e' : `.ln.${d.hide} .w`).forEach(x => x.classList.toggle('hid', on)); return; }
  if (d.cmp) { S.cmp = S.cmp.includes(d.cmp) ? S.cmp.filter(x => x !== d.cmp) : [...S.cmp, d.cmp]; save(); const y = scrollY; render(); scrollTo(0, y); return; }
  if ('print' in d) return window.print();
  if ('exp' in d) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = 'glosses360-proodos.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return; }
  if ('imp' in d) return $('#imp').click();
  if ('reset' in d && confirm(`Να σβηστεί όλη η πρόοδος στα ${inLang()}; Δεν αναιρείται.`)) { delete S.P[S.lang]; P(); save(); toast('Η πρόοδος μηδενίστηκε.'); }
});
document.addEventListener('input', e => { if (e.target.id === 'q') filterPh(); });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'cu') return go('compare/' + t.value);
  if (t.dataset.set) { S[t.dataset.set] = t.dataset.set === 'path' ? t.value : +t.value; save(); toast('Αποθηκεύτηκε.'); }
  if (t.dataset.chk) { S[t.dataset.chk] = t.checked; save(); }
  if (t.id === 'imp' && t.files[0]) t.files[0].text().then(x => { const o = JSON.parse(x); const obj = v => v && typeof v === 'object' && !Array.isArray(v); if (!obj(o) || !obj(o.P) || !obj(o.days) || !LANGS[o.lang] || !Array.isArray(o.cmp) || !PATHS[o.path] || !((o.pace || 4) > 0) || !(o.rate > 0) || !Object.values(o.P).every(p => obj(p) && obj(p.parts) && obj(p.tests) && obj(p.srs))) throw 0; if (!confirm('Η πρόοδος αυτής της συσκευής θα αντικατασταθεί από το αρχείο. Συνέχεια;')) return; S = Object.assign(DEF(), o); fixEn(); save(); render(); toast('Η πρόοδος φορτώθηκε.'); }).catch(() => toast('Το αρχείο δεν είναι αντίγραφο προόδου αυτής της εφαρμογής.')).finally(() => { t.value = ''; });
});
document.addEventListener('keydown', e => {
  if (!ses || ses.end || !cur || e.ctrlKey || e.altKey || e.metaKey) return;
  const inp = e.target.id === 'ty';
  if (e.key === 'Enter' && inp) { e.preventDefault(); return check(); }
  if (inp) return;
  if (/^[1-4]$/.test(e.key)) { const x = document.querySelector(`[data-pick="${e.key - 1}"],[data-grade="${e.key - 1}"]`); if (x) { e.preventDefault(); x.click(); } return; }
  if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('button')) { const x = $('[data-next],[data-reveal],[data-check]'); if (x && !x.disabled) { e.preventDefault(); x.click(); } }
});
window.addEventListener('hashchange', render);
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
render();
