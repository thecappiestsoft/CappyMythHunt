#!/usr/bin/env node
/* Testy zasad, wszystkich spraw, kwestii Kapiego, linków i lekcji. Użycie: node tools/test.js */
const fs = require('fs'), path = require('path'), R = f => path.join(__dirname, '..', f);
for (const f of ['engine', 'cases-1', 'cases-2', 'cases-3', 'kapi', 'klasa']) require(R('js/' + f + '.js'));
const KM = globalThis.KM; let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('  BŁĄD ' + m); } };
const part = t => console.log(t), rng = s => () => { s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x6d2b79f5 | 0; return ((s ^ (s >>> 13)) >>> 0) / 4294967296; };
const play = (cs, s, ...ms) => { for (const m of ms) s = KM.move(cs, s, m).s; return s; };
const EX = [{ do: 'ask', tone: 'c' }, { do: 'grain', tone: 'c' }, { do: 'exp', tone: 'c' }, { do: 'indep', tone: 'c' }];
const answer = (cs, s) => { while (s.counter != null) s = play(cs, s, { do: 'answer', v: KM.flaws(cs.cards[s.counter]).indexOf(true) }); return s; };
/* Uczciwa droga do końca, z dowolnego stanu */
const solve = (cs, s) => {
  const v = KM.derive(cs.cards); if (s.won) return s; if (s.offended) s = play(cs, s, { do: 'sorry' });
  s = play(cs, s, { do: 'thesis', v }, { do: 'swap' }); for (const c of KM.bestFile(cs, v)) { s = play(cs, s, { do: 'show', card: c, tone: 'c' }); s = answer(cs, s); }
  return play(cs, s, ...EX, { do: 'verdict' });
};

part('Zasady');
const card = (s, f) => ({ t: 'book', s, f, x: 'x', src: 'y' });
ok(KM.cred(card('+', '1110')) === 3 && KM.cred(card('+', '1111')) === 2 && KM.cred(card('+', '0001')) === 0, 'wiarygodność z czterech pytań');
ok(KM.derive([card('-', '1110')]) === 'm' && KM.derive([card('+', '1110')]) === 't' && KM.derive([card('+', '1110'), card('-', '1010')]) === 'c' && KM.derive([card('+', '0001')]) === null, 'werdykt wynika z wiarygodnych kart');

part('Sprawy: ' + KM.CASES.length);
ok(KM.CASES.length >= 20, 'co najmniej 20 spraw'); ok(new Set(KM.CASES.map(c => c.id)).size === KM.CASES.length, 'różne identyfikatory');
ok(KM.CASES.every((c, i, a) => i < 2 || !(a[i - 1].verdict === c.verdict && a[i - 2].verdict === c.verdict)), 'najwyżej dwa takie same werdykty z rzędu');
const share = v => KM.CASES.filter(c => c.verdict === v).length / KM.CASES.length; ok(share('m') < .5 && share('t') >= .2 && share('c') >= .2, 'odpowiadanie zawsze „mit” się nie opłaca');
for (const v of KM.VERDICTS) for (const st of ['b', 'd']) ok(KM.CASES.some(c => c.verdict === v && c.stance === st), `zdanie Kapiego nie zdradza werdyktu (${v}, ${st})`);
for (const s of ['bio', 'fiz', 'geo', 'his', 'che', 'inf']) ok(KM.CASES.filter(c => c.subj === s).length >= 3, 'co najmniej 3 sprawy: ' + s);
const two = (s, w) => { const p = String(s).split('|'); ok(p.length === 2 && p[0].trim() && p[1].trim(), 'dwa języki: ' + w); ok(!/[ąćęłńóśźż]/i.test((p[1] || '').replace(/„[^”]*”|Różycki|zł/g, '')), 'polskie litery w angielskim: ' + w); };
for (const cs of KM.CASES) {
  const id = cs.id, v = KM.derive(cs.cards); ok(!KM.check(cs).length, id + ': kontrola sprawy ' + KM.check(cs));
  for (const k of ['claim', 'open', 'reason', 'grain', 'try', 'end', 'why']) two(cs[k], id + '.' + k); cs.q.forEach((q, i) => two(q, id + '.q' + i)); cs.cards.forEach((c, i) => { two(c.x, id + '.karta' + i); two(c.src, id + '.źródło' + i); });
  ok(cs.refs.length >= 2 && cs.refs.every(r => /^https:\/\//.test(r[1])), id + ': co najmniej dwa prawdziwe źródła'); ok(/^</.test(cs.art), id + ': ilustracja');
  ok(!/\b[a-ząćęłńóśźż]{2,}(łeś|łaś|łbyś|łabyś)\b/i.test(JSON.stringify(cs).replace(/właś/g, '')), id + ': zwroty neutralne co do płci');
  ok(solve(cs, KM.newTalk(cs, 'm')).won, id + ': da się rozwiązać');
  const weak = cs.cards.map((c, i) => i).filter(i => KM.cred(cs.cards[i]) <= 1), full = { ask: 1, grain: 1, exp: 1, indep: 1, counter: 1 };
  ok(KM.conviction(cs, Object.assign(KM.newTalk(cs, v), { shown: weak, extra: full, mood: 100 })) < KM.WIN, id + ': same słabe karty nie wystarczą');
  ok(KM.conviction(cs, Object.assign(KM.newTalk(cs, v), { extra: full, mood: 100 })) < KM.WIN, id + ': sama uprzejmość nie wystarczy');
  ok(cs.cards.every((c, i) => KM.conviction(cs, Object.assign(KM.newTalk(cs, v), { shown: [i], extra: full, mood: 100 })) < KM.WIN), id + ': jedna karta nie wystarczy');
  for (const w of KM.VERDICTS) if (w !== v) { let won = false; for (let a = 0; a < cs.cards.length; a++) for (let b = a + 1; b < cs.cards.length; b++) for (let c = b + 1; c < cs.cards.length; c++) if (KM.move(cs, Object.assign(KM.newTalk(cs, w), { shown: [a, b, c], extra: full, mood: 100 }), { do: 'verdict' }).s.won) won = true; ok(!won, `${id}: błędny werdykt ${w} nie przechodzi`); }
}

part('Rozmowa');
const c0 = KM.CASES[0], v0 = KM.derive(c0.cards), b0 = KM.bestFile(c0, v0);
let s = play(c0, KM.newTalk(c0, v0), { do: 'show', card: b0[0], tone: 'c' }); const before = KM.conviction(c0, s);
let m = play(c0, s, { do: 'show', card: b0[1], tone: 'm' }); ok(m.offended && KM.conviction(c0, m) < before && !m.shown.includes(b0[1]), 'drwina obraża i obniża przekonanie');
ok(play(c0, m, { do: 'show', card: b0[1], tone: 'c' }).shown.length === 1, 'obrażony Kapi nie przyjmuje dowodów'); m = play(c0, m, { do: 'sorry' }); ok(!m.offended && solve(c0, m).won, 'po przeprosinach można dokończyć');
ok(play(c0, KM.newTalk(c0, v0), ...Array(5).fill({ do: 'ask', tone: 'l' })).offended, 'ciągłe pouczanie też obraża');
ok(!KM.badges(c0, solve(c0, m), {}).tone && KM.badges(c0, solve(c0, KM.newTalk(c0, v0)), {}).tone, 'pieczątka za ton');
for (const cs of KM.CASES) { const r = rng(cs.id.length * 7919 + cs.cards.length); for (let g = 0; g < 40; g++) {
  let q = KM.newTalk(cs, KM.VERDICTS[g % 3]); const len = 1 + Math.floor(r() * 25);
  for (let i = 0; i < len && !q.won; i++) {
    const d = ['show', 'show', 'show', 'ask', 'grain', 'exp', 'indep', 'answer', 'sorry', 'thesis', 'swap', 'verdict'][Math.floor(r() * 12)], mv = { do: d, card: Math.floor(r() * cs.cards.length), tone: 'cslm'[Math.floor(r() * 4)], v: d === 'thesis' ? KM.VERDICTS[Math.floor(r() * 3)] : Math.floor(r() * 4) };
    const o = KM.move(cs, q, mv), lines = KM.speak(cs, q, o.s, o.ev); if (o.ev.length && !lines.length) ok(false, `${cs.id}: Kapi milczy po ${JSON.stringify(mv)}`); for (const l of lines) if (l.t.split('|').length !== 2) ok(false, 'kwestia w dwóch językach: ' + l.t); q = o.s;
  }
  if (!solve(cs, q).won) { ok(false, cs.id + ': ślepy zaułek po losowej rozmowie'); break; } } n++; }
for (const k in KM.LINES) JSON.stringify(KM.LINES[k]).match(/"[^"]*\|[^"]*"/g)?.forEach(l => two(JSON.parse(l), 'kwestia ' + k));
const L = (verdict, o) => Object.assign({ id: 'x', claim: 'A|B', verdict, mocks: 0, changes: 0, flip: true }, o);
const gr = [[], [L('m')], [L('m', { mocks: 1 })], [L('t')], [L('c')], [L('m', { changes: 1 })], [L('t'), L('t'), L('t')], [L('m'), L('m'), L('m')], [L('m', { flip: false })]].map(KM.greet); ok(new Set(gr).size === gr.length && gr.every(g => g.split('|').length === 2), 'Kapi pamięta poprzednie sprawy na różne sposoby');

part('Lekcja z drużynami');
const K = KM.klasa; for (const cs of KM.CASES) for (let t = 1; t <= 6; t++) { const st = K.start(cs, t); ok(st.teams.flat().sort((a, b) => a - b).join() === cs.cards.map((_, i) => i).join(), `${cs.id}/${t}: każda karta trafia do jednej drużyny`); if (t > 2) ok(st.teams.every(x => x.filter(i => KM.supports(cs.cards[i], cs.verdict)).length < 3), `${cs.id}/${t}: żadna drużyna nie ma całej sprawy`); }
let k = K.start(c0, 2); const J = (who, team) => k = K.reduce(k, { do: 'join', who, team }); J('ala', 0); J('olo', 1);
const [a0, a1] = [k.teams[0][0], k.teams[1][0]]; k = K.reduce(k, { do: 'offer', who: 'ala', to: 1, card: a0 }); ok(K.viewFor(k, 'olo').offers.length === 1, 'propozycja dociera');
ok(K.reduce(k, { do: 'accept', who: 'ala', offer: 1, card: a0 }) === k, 'nie można przyjąć własnej propozycji'); k = K.reduce(k, { do: 'accept', who: 'olo', offer: 1, card: a1 }); ok(k.teams[1].includes(a0) && k.teams[0].includes(a1) && !k.offers.length, 'wymiana karta za kartę');
ok(K.reduce(k, { do: 'vote', who: 'ala', verdict: 'm' }) === k, 'głos przed głosowaniem nie liczy się'); ok(K.reduce(k, { do: 'phase', phase: 'vote', who: 'ala' }) === k, 'etap zmienia tylko prowadzący'); k = K.reduce(k, { do: 'phase', phase: 'vote' }, true);
k = K.reduce(k, { do: 'vote', who: 'ala', verdict: 'm' }); k = K.reduce(k, { do: 'vote', who: 'ala', verdict: 'c' }); ok(K.tally(k).c === 1 && K.tally(k).m === 0, 'jeden głos na osobę'); ok(K.viewFor(k, 'olo').tally === null, 'głosy są ukryte do odsłonięcia'); k = K.reduce(k, { do: 'phase', phase: 'reveal' }, true); ok(K.viewFor(k, 'olo').tally.c === 1, 'po odsłonięciu widać wynik');
ok(K.reduce(k, { do: 'join', who: '__proto__', team: 0 }) === k && K.reduce(k, { do: 'vote', who: 'constructor', verdict: 'm' }) === k && K.reduce(k, {}) === k, 'dziwne akcje niczego nie zmieniają');

/* do telefonu nie może wyjść nic, co zdradza werdykt */
for (const cs of KM.CASES) { let q = K.reduce(K.start(cs, 3), { do: 'join', who: 'a', team: 1 }); q = K.reduce(q, { do: 'join', who: 'b', team: 0 }); q = K.reduce(q, { do: 'offer', who: 'b', to: 1, card: q.teams[0][0] });
  for (const ph of ['cards', 'vote']) { q = K.reduce(q, { do: 'phase', phase: ph }, true); const v = K.phone(q, cs, 'a'), all = JSON.stringify([v, K.board(q, cs)]); ok(v.cards.concat(v.offers.map(o => o.card)).every(c => Object.keys(c).join() === 'i,t,x,src') && v.offers.length === 1 && !/"(verdict|why|end|tally|hands)"/.test(all) && v.cards.map(c => c.i).join() === q.teams[1].join(), cs.id + ': telefon nie dostaje rozwiązania ani cudzych kart w etapie ' + ph); }
  q = K.reduce(q, { do: 'phase', phase: 'reveal' }, true); ok(K.board(q, cs).reveal.verdict === cs.verdict, cs.id + ': po odsłonięciu telefon zna werdykt'); }

(async () => {
  part('Link i plik');
  const src = Object.assign({}, KM.CASES[4], { id: 'moja', refs: [['zły', 'javascript:alert(1)'], ['dobry', 'https://example.org/a']] }), c = KM.clean(src), t = await KM.pack(c), u = await KM.unpack(t);
  ok(JSON.stringify(u) === JSON.stringify(c), 'link zachowuje całą sprawę'); ok(c.refs.length === 1, 'tylko bezpieczne odnośniki'); ok(!JSON.stringify(c.cards).includes('|'), 'pionowa kreska nie psuje tekstu'); ok(t.length < 9000, 'link ma rozsądną długość: ' + t.length);
  ok((await KM.unpack('j' + Buffer.from(JSON.stringify(c)).toString('base64url'))).claim === c.claim, 'link bez kompresji'); let err = 0; for (const x of ['', 'zzzz', 'jbnVsbA', 'j!!!']) try { await KM.unpack(x); } catch (e) { err++; } ok(err === 4, 'uszkodzony link daje błąd, a nie awarię');
  ok(KM.clean({ cards: [null, { f: 'abcd', s: 'x' }] }).cards.every(x => x.f === '0000' && x.s === '0'), 'błędne pola dostają bezpieczne wartości');
  console.log(bad ? `\n${bad} z ${n} sprawdzeń nie przeszło` : `\nWszystko w porządku: ${n} sprawdzeń, ${KM.CASES.length} spraw`); process.exit(bad ? 1 : 0);
})();
