/* CappyMythHunt – zasady gry: wiarygodność kart, werdykt z dowodów i rozmowa. Bez DOM. © 2026 CappySoft.pl, licencja MIT */
(function (G) {
'use strict';
const KM = G.KM = G.KM || {};
KM.CASES = KM.CASES || [];
KM.VERDICTS = ['m', 't', 'c'];
KM.TYPES = ['book', 'exp', 'expert', 'data', 'doc', 'forum', 'film', 'head', 'ad', 'rumor'];
KM.SUBJ = ['bio', 'fiz', 'geo', 'his', 'che', 'inf', 'own'];
KM.WIN = 75; const START = 20, EXTRA_MAX = 24, PEN_MAX = 12, W = [-4, 3, 13, 22];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* Cztery pytania: f = 'kto, skąd wie, da się sprawdzić, ktoś zarabia' jako cyfry 0/1 */
KM.cred = c => { const f = c.f; return clamp(+f[0] + +f[1] + +f[2] - +f[3], 0, 3); };
KM.flaws = c => [c.f[0] === '0', c.f[1] === '0', c.f[2] === '0', c.f[3] === '1'];
/* Werdykt wynika z wiarygodnych kart po obu stronach. null = za mało dowodów */
KM.derive = cards => { const good = s => cards.some(c => c.s === s && KM.cred(c) >= 2); const p = good('+'), n = good('-'); return p && n ? 'c' : n ? 'm' : p ? 't' : null; };
const other = { m: '+', t: '-' }, own = { m: '-', t: '+' };

/* Siła pokazanych kart dla danej tezy */
KM.evidence = (cards, shown, thesis) => {
  const set = shown.map(i => cards[i]); let sum = 0;
  if (thesis === 'c') {
    const both = ['+', '-'].every(s => set.some(c => c.s === s && KM.cred(c) >= 2));
    for (const c of set) { const r = KM.cred(c); if (c.s === '+' || c.s === '-') sum += r >= 2 ? (both ? W[r] : 6) : W[r] - 1; }
    return sum;
  }
  for (const c of set) { const r = KM.cred(c); if (c.s === own[thesis]) sum += W[r]; else if (c.s === other[thesis]) sum += r >= 2 ? -15 : -5; }
  return sum;
};
const EXTRA = { ask: 4, grain: 6, exp: 6, indep: 6, counter: 7 };
KM.newTalk = (cs, thesis) => ({ thesis, shown: [], mood: 60, extra: {}, pen: 0, offended: false, mocks: 0, lectures: 0, changes: 0, fails: 0, counter: null, countered: [], turns: 0, won: false });
KM.conviction = (cs, s) => {
  let ev = KM.evidence(cs.cards, s.shown, s.thesis); if (ev > 0 && s.mood < 45) ev *= .85;
  const ex = Math.min(EXTRA_MAX, Object.keys(s.extra).reduce((a, k) => a + EXTRA[k], 0));
  return Math.round(clamp(START + ev + ex - s.pen, 0, 100));
};
const supports = (c, th) => KM.cred(c) >= 2 && (th === 'c' ? c.s === '+' || c.s === '-' : c.s === own[th]);
KM.supports = supports;
/* Słaba karta z tablicy, którą Kapi wyciąga jako kontrargument */
const pickCounter = (cs, s) => {
  const free = cs.cards.map((c, i) => i).filter(i => KM.cred(cs.cards[i]) <= 1 && !s.countered.includes(i) && !s.shown.includes(i) && cs.cards[i].s !== '0');
  if (!free.length || s.countered.length >= 2) return null;
  const opp = free.filter(i => cs.cards[i].s === other[s.thesis]); const list = opp.length ? opp : free;
  return list[(cs.id.length + s.shown[0] + s.countered.length) % list.length];
};
/* Jeden ruch w rozmowie. Zwraca nowy stan i listę zdarzeń, z których powstają kwestie Kapiego. */
KM.move = (cs, prev, m) => {
  const s = JSON.parse(JSON.stringify(prev)), ev = [], say = (k, d) => ev.push(Object.assign({ k }, d)); s.turns++;
  if (s.won) return { s: prev, ev };
  if (m.do === 'sorry') {
    if (!s.offended) { say('sorryNoNeed'); s.mood = clamp(s.mood + 1, 0, 100); return { s, ev }; }
    s.offended = false; s.mood = 50; s.pen = Math.floor(s.pen / 2); say('sorry'); return { s, ev };
  }
  if (m.do === 'thesis') { if (m.v !== s.thesis) { s.thesis = m.v; s.changes++; s.counter = null; if (!s.offended) s.mood = clamp(s.mood + 5, 0, 100); say('thesis', { v: m.v }); } return { s, ev }; }
  if (m.do === 'swap') { s.shown = []; s.counter = null; say('swap'); return { s, ev }; }
  if (s.offended) { say('silent'); return { s, ev }; }
  if (m.do === 'verdict') {
    const right = KM.derive(cs.cards);
    if (s.shown.length < 2) { say('early'); return { s, ev }; }
    if (s.thesis !== right) {
      s.fails++; s.pen = clamp(s.pen + 4, 0, PEN_MAX);
      if (s.thesis === 'c') say('oneSided'); else say('ignored', { card: cs.cards.findIndex(c => c.s === other[s.thesis] && KM.cred(c) >= 2) });
      return { s, ev };
    }
    if (KM.conviction(cs, s) >= KM.WIN) { s.won = true; say('win'); return { s, ev }; }
    s.fails++; const good = s.shown.filter(i => supports(cs.cards[i], s.thesis)).length;
    if (s.thesis === 'c' && !['+', '-'].every(x => s.shown.some(i => cs.cards[i].s === x && KM.cred(cs.cards[i]) >= 2))) say('needBoth');
    else say(good < 2 ? 'needCards' : 'needTalk'); return { s, ev };
  }
  if (m.do === 'answer') {
    if (s.counter == null) return { s: prev, ev };
    const i = s.counter;
    if (KM.flaws(cs.cards[i])[m.v]) { s.extra.counter = 1; s.counter = null; s.mood = clamp(s.mood + 4, 0, 100); say('answerOk', { v: m.v, card: i }); }
    else { s.mood = clamp(s.mood - 5, 25, 100); say('answerBad', { v: m.v, card: i }); }
    return { s, ev };
  }
  /* pozostałe ruchy mają ton: c – z ciekawością, s – konkretnie, l – z góry, m – z drwiną */
  const t = m.tone || 'c', card = m.do === 'show' ? cs.cards[m.card] : null, nice = t === 'c' || t === 's';
  if (t === 'm') { s.mocks++; s.offended = true; s.mood = Math.min(s.mood - 38, 24); s.mood = clamp(s.mood, 0, 100); s.pen = clamp(s.pen + 8, 0, PEN_MAX); say('offended'); return { s, ev }; }
  if (t === 'l') { s.lectures++; s.mood -= 14; if (s.mood < 25) { s.mood = clamp(s.mood, 0, 24); s.offended = true; say('offended'); return { s, ev }; } say('lecture'); }
  if (t === 'c') s.mood += 6;
  if (t === 's') s.mood += card && KM.cred(card) < 2 ? -6 : 3;
  s.mood = clamp(s.mood, 25, 100);
  if (m.do === 'show') {
    if (s.shown.includes(m.card)) { say('again', { card: m.card }); return { s, ev }; }
    s.shown.push(m.card); say('card', { card: m.card, tone: t });
    if (s.counter == null && s.shown.length < 4) { const c = pickCounter(cs, s); if (c != null) { s.counter = c; s.countered.push(c); say('counter', { card: c }); } }
  } else if (m.do === 'indep') {
    const good = s.shown.map(i => cs.cards[i]).filter(c => supports(c, s.thesis)), c2 = s.thesis === 'c';
    if (good.length < 2 || (c2 && !['+', '-'].every(x => good.some(c => c.s === x)))) { s.mood = clamp(s.mood - 6, 25, 100); say(c2 ? 'needBoth' : 'indepBad'); }
    else if (nice) { s.extra.indep = 1; say(c2 ? 'indepC' : 'indep'); } else say('extraLost');
  } else if (EXTRA[m.do]) { if (nice) { s.extra[m.do] = 1; say(m.do); } else if (m.do !== 'counter') say('extraLost'); }
  return { s, ev };
};
/* Najlepsza teczka trzech kart dla danej tezy – do panelu nauczyciela i testów */
KM.bestFile = (cs, thesis) => {
  const n = cs.cards.length; let best = null, top = -1e9;
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) { const v = KM.evidence(cs.cards, [a, b, c], thesis); if (v > top) { top = v; best = [a, b, c]; } }
  return best;
};
/* Kontrola sprawy: ta sama dla spraw wbudowanych i dla edytora. Zwraca kody uwag. */
KM.check = cs => {
  const o = [], c = cs.cards || [], v = KM.derive(c), good = s => c.filter(x => x.s === s && KM.cred(x) >= 2).length;
  if (!cs.claim) o.push('claim'); if (!cs.why) o.push('why');
  if (c.length < 8 || c.length > 10) o.push('count'); if (c.some(x => !x.x || !x.src)) o.push('empty');
  if (!v) o.push('none'); else {
    if (cs.verdict !== v) o.push('verdict:' + v);
    if (START + KM.evidence(c, KM.bestFile(cs, v), v) < KM.WIN) o.push('strong');
  }
  if (!c.some(x => KM.cred(x) <= 1)) o.push('weak'); if (!c.some(x => x.s === '0')) o.push('off');
  return o;
};
KM.badges = (cs, s, ratings) => {
  const r = Object.values(ratings || {}); let hit = 0, all = 0; for (const x of r) { hit += x.first; all += 4; }
  return { ev: s.shown.length >= 2 && s.shown.every(i => supports(cs.cards[i], s.thesis)), tone: !s.mocks && !s.lectures, eye: r.length >= 3 && hit / all >= .8 };
};
/* Powtarzalne tasowanie: ta sama sprawa ma zawsze ten sam układ kart */
KM.order = (n, seed) => { let h = 2166136261; for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); const r = () => { h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x6d2b79f5 | 0; return ((h ^ (h >>> 13)) >>> 0) / 4294967296; }; const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- sprawy z edytora: czyszczenie, link i plik ---------- */
const str = (v, n) => String(v == null ? '' : v).replace(/\|/g, '/').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, n);
const pick = (v, list, d) => list.includes(v) ? v : d;
KM.clean = o => {
  if (!o || typeof o !== 'object' || !Array.isArray(o.cards)) throw new Error('format');
  const c = { id: 'own-' + str(o.id, 40).replace(/^own-/, '').replace(/[^\w-]/g, ''), subj: pick(o.subj, KM.SUBJ, 'own'), verdict: pick(o.verdict, KM.VERDICTS, 'm'), stance: pick(o.stance, ['b', 'd'], 'b'), custom: true };
  if (c.id === 'own-') c.id += Math.random().toString(36).slice(2, 8);
  for (const [k, n] of [['claim', 200], ['open', 400], ['reason', 400], ['grain', 400], ['try', 500], ['end', 500], ['why', 2000], ['author', 60]]) c[k] = str(o[k], n);
  c.cards = o.cards.slice(0, 10).map(x => ({ t: pick(x && x.t, KM.TYPES, 'forum'), s: pick(x && x.s, ['+', '-', '0', 'g'], '0'), f: /^[01]{4}$/.test(x && x.f) ? x.f : '0000', x: str(x && x.x, 500), src: str(x && x.src, 500) }));
  c.refs = (Array.isArray(o.refs) ? o.refs : []).slice(0, 8).filter(r => Array.isArray(r) && /^https?:\/\//i.test(r[1])).map(r => [str(r[0], 160) || str(r[1], 160), str(r[1], 400)]);
  c.q = (Array.isArray(o.q) ? o.q : []).slice(0, 5).map(x => str(x, 300)).filter(Boolean);
  return c;
};
const b64 = u8 => { let s = ''; for (const b of u8) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const un64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const LIMIT = 200000;
const pipe = async (u8, st) => {
  const w = st.writable.getWriter(); w.write(u8).catch(() => {}); w.close().catch(() => {});
  const rd = st.readable.getReader(), out = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; n += value.length; if (n > LIMIT) { rd.cancel().catch(() => {}); throw new Error('size'); } out.push(value); }
  const all = new Uint8Array(n); let p = 0; for (const x of out) { all.set(x, p); p += x.length; } return all;
};
KM.pack = async cs => { const u = new TextEncoder().encode(JSON.stringify(cs)); return typeof CompressionStream === 'function' ? 'z' + b64(await pipe(u, new CompressionStream('deflate-raw'))) : 'j' + b64(u); };
KM.unpack = async t => { if (t.length > LIMIT) throw new Error('size'); const u = un64(t.slice(1)), raw = t[0] === 'z' ? await pipe(u, new DecompressionStream('deflate-raw')) : u; return KM.clean(JSON.parse(new TextDecoder().decode(raw))); };
if (typeof module === 'object') module.exports = KM;
})(typeof globalThis === 'object' ? globalThis : window);
