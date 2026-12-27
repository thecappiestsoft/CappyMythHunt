/* CappyMythHunt – wspólne części interfejsu: zapis, język, okładki i rysunek Kapiego. © 2026 CappySoft.pl, licencja MIT */
(function () {
'use strict';
const KM = window.KM, U = KM.ui = {}, $ = U.$ = id => document.getElementById(id), KEY = 'kapimythhunt';
const S = U.S = { lang: /^pl/i.test(navigator.language || 'pl') ? 'pl' : 'en', done: {}, log: [], cur: {}, own: [], set: null, draft: null, cls: null };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') for (const k in S) if (s[k] != null && (S[k] === null || (typeof s[k] === typeof S[k] && Array.isArray(s[k]) === Array.isArray(S[k])))) S[k] = s[k]; } catch (e) { /* uszkodzony zapis: zaczynamy od nowa */ }
S.own = S.own.map(c => { try { return KM.clean(c); } catch (e) { return null; } }).filter(Boolean);
if (S.lang !== 'en') S.lang = 'pl';
U.save = () => { if (KM.room && KM.room.guest) return; /* telefon w pokoju niczego tu nie zmienia */ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* tryb prywatny */ } };
U.wipe = () => { try { localStorage.removeItem(KEY); } catch (e) { /* tryb prywatny */ } };
const en = U.en = () => S.lang === 'en', L = U.L = s => { s = String(s == null ? '' : s); const i = s.indexOf('|'); return i < 0 ? s : en() ? s.slice(i + 1) : s.slice(0, i); };
const h = U.h = (t, a, ...kids) => { const e = document.createElement(t); for (const k in a || {}) if (a[k] != null && a[k] !== false) k.startsWith('on') ? e.addEventListener(k.slice(2), a[k]) : e.setAttribute(k, a[k] === true ? '' : a[k]); e.append(...kids.flat(Infinity).filter(x => x != null && x !== false)); return e; };
U.btn = (txt, fn, a) => h('button', Object.assign({ type: 'button', onclick: fn }, a), L(txt));
let tt; U.toast = m => { const e = $('toast'); e.textContent = L(m); e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 3600); };
U.copy = async t => { try { await navigator.clipboard.writeText(t); } catch (e) { const a = h('textarea', { 'aria-hidden': 'true' }); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); } U.toast('Link skopiowany.|Link copied.'); };
U.download = (name, text) => { const a = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'application/json' })), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
U.base = () => location.href.split('#')[0];
const dlg = $('dlg'); U.dialog = (...kids) => { dlg.replaceChildren(...kids); const g = dlg.querySelector('h2,h3'); if (g) dlg.setAttribute('aria-label', g.textContent); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }; U.close = () => dlg.open && dlg.close(); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
U.print = (...kids) => { $('print').replaceChildren(...kids); window.print(); };

U.SUBJ = { bio: 'Biologia|Biology', fiz: 'Fizyka|Physics', geo: 'Geografia|Geography', his: 'Historia|History', che: 'Chemia|Chemistry', inf: 'Informatyka|Computing', own: 'Własne|Custom' };
U.VERD = { m: 'mit|myth', t: 'prawda|true', c: 'to bardziej skomplikowane|it’s more complicated' };
U.TYPE = { book: 'książka|book', exp: 'doświadczenie|experiment', expert: 'osoba z branży|specialist', data: 'dane z pomiarów|measurements', doc: 'dokument|document', forum: 'wpis na forum|forum post', film: 'film z internetu|online video', head: 'nagłówek|headline', ad: 'reklama|advert', rumor: 'zasłyszane|hearsay' };
U.SIDE = { '+': 'za|for', '-': 'przeciw|against', g: 'ziarno prawdy|grain of truth', 0: 'nie na temat|off topic' };
U.Q = ['Czy wiadomo, kto to mówi, i czy zna się na temacie?|Do we know who says it, and do they know the subject?', 'Czy mówi, skąd to wie?|Do they say how they know?', 'Czy da się to sprawdzić?|Can it be checked?', 'Czy ktoś zarabia na tym, że uwierzymy?|Does anyone profit if we believe it?'];
U.QS = ['Kto?|Who?', 'Skąd wie?|How do they know?', 'Da się sprawdzić?|Checkable?', 'Ktoś zarabia?|Profit?'];
U.BADGE = { ev: ['Mocne dowody|Strong evidence', 'Tylko wiarygodne karty na temat|Only credible cards on the topic'], tone: ['Dobry ton|Good tone', 'Bez drwin i pouczania|No mocking or lecturing'], eye: ['Czujne oko|Sharp eye', 'Co najmniej 3 karty ocenione trafnie za pierwszym razem|At least 3 cards judged well at the first try'] };
U.all = () => KM.CASES.concat(S.own); U.find = id => U.all().find(c => c.id === id);
U.num = c => c.custom ? '★' : String(KM.CASES.indexOf(c) + 1).padStart(2, '0');

const svg = (vb, inner, cls, label) => { const d = h('div'); d.innerHTML = `<svg viewBox="${vb}" class="${cls || ''}" ${label ? 'role="img"' : 'aria-hidden="true"'} focusable="false">${inner}</svg>`; const s = d.firstChild; if (label) s.setAttribute('aria-label', L(label)); return s; };
const OWN_ART = '<circle class="a" cx="44" cy="42" r="28"/><circle class="c" cx="44" cy="42" r="18"/><path class="a" d="M62 58l28 28-8 8-28-28z"/><path class="b" d="M38 34q8-8 12 0 2 6-6 10v4M42 54h4v4h-4z"/>';
U.art = c => svg('0 0 100 100', c.art || OWN_ART, 'art');
U.cover = (c, big) => h('div', { class: 'cover s-' + c.subj + (big ? ' big' : '') }, h('span', { class: 'cv-top' }, h('span', {}, L(U.SUBJ[c.subj])), h('span', { class: 'cv-no' }, U.num(c))), U.art(c), h('span', { class: 'cv-t' }, L(c.claim)));

/* Kapi: calm, think, happy, sad, away (odwrócony), win */
U.kapi = (mood, label) => {
  const eye = { calm: '<path d="M74 88h20M146 88h20" class="k-l"/><circle cx="84" cy="92" r="6" class="k-d"/><circle cx="156" cy="92" r="6" class="k-d"/>', think: '<circle cx="86" cy="88" r="7" class="k-d"/><circle cx="158" cy="88" r="7" class="k-d"/><path d="M72 74q12-8 24-2M146 70q12 0 22 8" class="k-l"/>', happy: '<circle cx="84" cy="88" r="8" class="k-d"/><circle cx="156" cy="88" r="8" class="k-d"/><circle cx="87" cy="85" r="2.5" class="k-w"/><circle cx="159" cy="85" r="2.5" class="k-w"/>', sad: '<circle cx="84" cy="92" r="6" class="k-d"/><circle cx="156" cy="92" r="6" class="k-d"/><path d="M72 82l22-8M168 82l-22-8" class="k-l"/>', win: '<path d="M74 92q10-14 20 0M146 92q10-14 20 0" class="k-l"/>' }[mood] || '';
  const mouth = { calm: 'M106 152h28', think: 'M108 153l24-3', happy: 'M102 148q18 16 36 0', sad: 'M106 156q14-10 28 0', win: 'M98 146q22 24 44 0' }[mood];
  const body = '<path class="k-b2" d="M28 230q0-74 92-74t92 74z"/>', ears = '<circle class="k-b2" cx="72" cy="40" r="12"/><circle class="k-b2" cx="168" cy="40" r="12"/>', head = '<path class="k-b" d="M58 72q0-40 62-40t62 40l6 62q0 42-68 42t-68-42z"/>', scarf = '<path class="k-s" d="M58 168q62 28 124 0l6 20q-68 30-136 0z"/>';
  return svg('0 0 240 230', mood === 'away' ? body + ears + head + scarf + '<path class="k-s" d="M108 184l24 0 8 36-20-6-18 8z"/><path class="k-l" d="M96 60q6 8 4 18M120 54v20M144 60q-6 8-4 18"/>' : body + ears + '<circle class="k-d" cx="72" cy="40" r="5"/><circle class="k-d" cx="168" cy="40" r="5"/>' + head + scarf + '<path class="k-s" d="M150 182l22-6 10 40-16-6-12 10z"/><path class="k-n" d="M70 128q0-24 50-24t50 24v18q0 26-50 26t-50-26z"/><ellipse class="k-d" cx="98" cy="120" rx="8" ry="5"/><ellipse class="k-d" cx="142" cy="120" rx="8" ry="5"/>' + eye + `<path class="k-l" d="M120 128v18M${mouth.slice(1)}"/>`, 'kapi m-' + mood, label);
};
U.stamp = v => h('span', { class: 'stamp v-' + v }, L(U.VERD[v]));
U.badges = b => h('ul', { class: 'badges' }, ['ev', 'tone', 'eye'].map(k => h('li', { class: b && b[k] ? 'on' : '' }, h('b', {}, (b && b[k] ? '✓ ' : '– ') + L(U.BADGE[k][0])), h('small', {}, L(U.BADGE[k][1])))));
U.pips = r => h('span', { class: 'pips', role: 'img', 'aria-label': `${L('Wiarygodność|Credibility')} ${r}/3` }, [0, 1, 2].map(i => h('i', { class: i < r ? 'on' : '' })));
})();
