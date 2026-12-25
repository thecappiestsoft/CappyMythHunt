/* CappyMythHunt – lekcja z drużynami. Czysty stan: rzutnik używa go lokalnie, a CappyRoom ma tylko przenosić akcje i widoki.
   © 2026 CappySoft.pl, licencja MIT */
(function (G) {
'use strict';
const KM = G.KM, K = KM.klasa = {}; K.PHASES = ['cards', 'vote', 'reveal'];
K.TEAM = ['Lupa|Magnifier', 'Kapelusz|Hat', 'Notes|Notebook', 'Latarka|Torch', 'Klucz|Key', 'Trop|Trail'];
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
/* Wiarygodne karty rozdaje po kolei, żeby żadna drużyna nie dostała całej sprawy, a potem dokłada resztę */
K.deal = (cs, n) => {
  const t = Array.from({ length: n }, () => []), ord = KM.order(cs.cards.length, cs.id + n), v = KM.derive(cs.cards), key = i => KM.supports(cs.cards[i], v) ? 0 : 1;
  ord.sort((a, b) => key(a) - key(b)).forEach((c, i) => t[i % n].push(c)); return t.map(x => x.sort((a, b) => a - b));
};
K.start = (cs, n) => ({ v: 1, caseId: cs.id, phase: 'cards', teams: K.deal(cs, Math.max(1, Math.min(6, n))), who: {}, offers: [], votes: {}, hands: { m: 0, t: 0, c: 0 }, trades: 0, seq: 1 });
const has = (s, t, c) => Array.isArray(s.teams[t]) && s.teams[t].includes(c);
const swap = (s, a, ca, b, cb) => { s.teams[a] = s.teams[a].filter(x => x !== ca).concat(cb); s.teams[b] = s.teams[b].filter(x => x !== cb).concat(ca); s.trades++; s.offers = s.offers.filter(o => has(s, o.from, o.card)); };
/* Akcja nieprawidłowa albo spóźniona nie zmienia stanu. host = akcja prowadzącego lekcję */
K.reduce = (prev, a, host) => {
  const s = JSON.parse(JSON.stringify(prev)), my = typeof a.who === 'string' && own(s.who, a.who) ? s.who[a.who] : null;
  switch (a.do) {
    case 'join': if (typeof a.who !== 'string' || !a.who || a.who === '__proto__' || !s.teams[a.team]) return prev; s.who[a.who] = +a.team; return s;
    case 'leave': if (my == null) return prev; delete s.who[a.who]; delete s.votes[a.who]; return s;
    case 'offer': if (s.phase !== 'cards' || my == null || my === a.to || !s.teams[a.to] || !has(s, my, a.card) || s.offers.some(o => o.from === my && o.card === a.card && o.to === a.to)) return prev; s.offers.push({ id: s.seq++, from: my, to: +a.to, card: a.card }); return s;
    case 'accept': { const o = s.offers.find(x => x.id === a.offer); if (!o || s.phase !== 'cards' || my !== o.to || !has(s, my, a.card)) return prev; swap(s, o.from, o.card, o.to, a.card); return s; }
    case 'refuse': { const o = s.offers.find(x => x.id === a.offer); if (!o || (my !== o.to && my !== o.from)) return prev; s.offers = s.offers.filter(x => x !== o); return s; }
    case 'vote': if (s.phase !== 'vote' || my == null || !KM.VERDICTS.includes(a.verdict)) return prev; s.votes[a.who] = a.verdict; return s;
    case 'swap': if (!host || a.a === a.b || !has(s, a.a, a.ca) || !has(s, a.b, a.cb)) return prev; swap(s, a.a, a.ca, a.b, a.cb); return s;
    case 'hand': if (!host || !KM.VERDICTS.includes(a.verdict)) return prev; s.hands[a.verdict] = Math.max(0, Math.min(99, s.hands[a.verdict] + (a.by > 0 ? 1 : -1))); return s;
    case 'phase': if (!host || !K.PHASES.includes(a.phase)) return prev; s.phase = a.phase; return s;
  }
  return prev;
};
K.tally = s => { const r = { m: s.hands.m, t: s.hands.t, c: s.hands.c }; for (const w in s.votes) r[s.votes[w]]++; return r; };
/* Widok jednej osoby: karty jej drużyny; głosy klasy dopiero po odsłonięciu */
K.viewFor = (s, who) => {
  const t = own(s.who, who) ? s.who[who] : null, open = s.phase === 'reveal';
  return { caseId: s.caseId, phase: s.phase, team: t, teams: s.teams.length, cards: t == null ? [] : s.teams[t].slice(), offers: s.offers.filter(o => o.to === t || o.from === t), vote: own(s.votes, who) ? s.votes[who] : null, voted: Object.keys(s.votes).length, tally: open ? K.tally(s) : null };
};
/* To, co idzie do telefonów. Oceny kart, ich strona i werdykt nie wychodzą z komputera prowadzącego przed odsłonięciem */
const face = (cs, i) => ({ i, t: cs.cards[i].t, x: cs.cards[i].x, src: cs.cards[i].src });
K.phone = (s, cs, who) => { const v = K.viewFor(s, who); return { caseId: v.caseId, team: v.team, teams: v.teams, vote: v.vote, cards: v.cards.map(i => face(cs, i)), offers: v.offers.map(o => ({ id: o.id, from: o.from, to: o.to, card: face(cs, o.card) })) }; };
K.board = (s, cs) => ({ phase: s.phase, claim: cs.claim, reveal: s.phase === 'reveal' ? { verdict: cs.verdict, end: cs.end, why: cs.why, refs: cs.refs, tally: K.tally(s) } : null });
})(typeof globalThis === 'object' ? globalThis : window);
