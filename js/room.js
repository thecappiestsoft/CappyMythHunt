/* CappyMythHunt – lekcja z telefonami przez CappyRoom. Stan i zasady są w klasa.js; tutaj tylko przesyłanie i ekran telefonu.
   © 2026 CappySoft.pl, licencja MIT */
(function () {
'use strict';
const KM = window.KM, KR = window.CappyRoom, U = KM.ui, K = KM.klasa, { S, L, h, btn } = U;
const R = KM.room = { on: !!KR, host: null, guest: null, busy: false, err: '', msg: '', pick: null, swap: null };
const PUB = 'https://app.cappysoft.pl/CappyMythHunt/', RKEY = 'kapimythhunt.room';
const cfg = () => {
  const c = { app: 'kapimythhunt', nicks: 'generated', lang: S.lang }; if (location.protocol === 'file:') c.joinUrl = PUB;
  const q = new URLSearchParams(location.search), mine = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || location.protocol === 'file:';   // tylko pokazy i testy na tym komputerze
  if (mine && /^\d+$/.test(q.get('broker') || '')) c.brokers = ['ws://127.0.0.1:' + q.get('broker')]; if (mine && q.has('local')) c.local = true; return c;
};
const errText = e => KR.errorText(e, S.lang), own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const draw = () => KM.render(true), team = t => L(K.TEAM[t] || '?');

/* ---------- prowadzący ---------- */
let last = {}, sig = '';
const push = () => {
  const r = R.host, s = S.cls, c = s && U.find(s.caseId), put = (k, v, f) => { const j = JSON.stringify(v); if (last[k] !== j) { last[k] = j; f(v); } };
  put('state', c ? K.board(s, c) : { phase: 'wait' }, v => r.setState(v)); put('cls', s, v => r.setHostData({ cls: v }));
  for (const p of r.people) put('p' + p.id, c ? K.phone(s, c, p.id) : null, v => r.setData(p.id, v));
};
const sync = () => {
  const r = R.host; if (!r) return; let s = S.cls; const P = r.people;
  if (s) { for (const p of P) { const t = p.pilot || p.team == null ? null : +p.team; if (t == null) { if (own(s.who, p.id)) s = K.reduce(s, { do: 'leave', who: p.id }); } else if (s.who[p.id] !== t) s = K.reduce(s, { do: 'join', who: p.id, team: t }); }
    for (const w in s.who) if (!P.some(p => p.id === w)) s = K.reduce(s, { do: 'leave', who: w }); if (s !== S.cls) { S.cls = s; U.save(); } }
  push(); const x = JSON.stringify([P.map(p => [p.team, p.online]), r.status, !!s, s && Object.keys(s.votes).length]); if (x !== sig) { sig = x; if (s && KM.view() === 'class') draw(); }
};
R.sync = () => { if (R.host) sync(); };
R.count = t => R.host ? R.host.people.filter(p => p.online && !p.pilot && p.team === String(t)).length : 0;
R.online = () => R.host ? R.host.online : 0;
R.teams = n => { const r = R.host; if (!r) return; const old = r.teams.length; r.setTeams(K.TEAM.slice(0, n).map((t, i) => ({ id: String(i), name: L(t) })), 'auto'); if (old !== n) r.shuffleTeams(); sync(); };
R.shuffle = () => { R.host.shuffleTeams(); sync(); };
const panels = () => { R.panel = h('div', { class: 'kr' }); R.list = h('div', { class: 'kr' }); KR.ui.host(R.panel, R.host, { lang: S.lang }); KR.ui.people(R.list, R.host, { lang: S.lang, teams: true, pilot: true }); R.lang = S.lang; };
const attach = (r, back) => {
  R.host = r; last = {}; sig = ''; R.err = '';
  if (back) { if (r.hostData && r.hostData.cls !== undefined) S.cls = r.hostData.cls; } else if (S.cls) S.cls = Object.assign({}, S.cls, { who: {}, votes: {}, offers: [] });
  panels(); r.on('people status', sync);
  r.on('message', m => {
    if (m.type !== 'act' || !m.data || typeof m.data !== 'object' || !S.cls) return m.reject('late'); sync();
    const d = m.data, a = { do: String(d.do), who: m.from }; if (!['offer', 'accept', 'refuse', 'vote'].includes(a.do)) return m.reject('late');
    for (const k of ['to', 'card', 'offer']) if (Number.isInteger(d[k])) a[k] = d[k]; if (typeof d.verdict === 'string') a.verdict = d.verdict;
    const n = K.reduce(S.cls, a, false); if (n === S.cls) return m.reject('late'); S.cls = n; U.save(); m.reply('ok'); push(); if (KM.view() === 'class' && a.do !== 'offer' && a.do !== 'refuse') draw();
  });
  r.on('end', () => { if (R.host !== r) return; R.host = null; if (S.cls) S.cls = Object.assign({}, S.cls, { who: {}, offers: [] }); U.save(); if (r.status === 'replaced') U.toast('Pokój przejęła inna karta.|Another tab took over the room.'); if (KM.view() === 'class') draw(); });
  if (S.cls && !back) R.teams(S.cls.teams.length); sync();
};
R.open = async () => { if (R.busy) return; R.busy = true; R.err = ''; draw(); try { attach(await KR.create(cfg())); } catch (e) { R.err = errText(e); } R.busy = false; if (KM.view() === 'class') draw(); };
/* Panel z kodem i lista osób: te same elementy przy każdym rysowaniu, żeby nic nie migało */
R.hostBox = () => {
  if (!R.on) return null;
  if (!R.host) return h('section', { class: 'box rm' }, h('h3', {}, L('Telefony w klasie|Phones in class')), h('p', {}, L('Każda osoba zobaczy karty swojej drużyny, zaproponuje wymianę i odda głos. Wchodzi się kodem, linkiem albo kodem QR.|Everyone sees their team’s cards, offers trades and votes. You join with a code, a link or a QR code.')),
    h('p', { class: 'dim' }, L('Bez kont i nazwisk: pseudonimy są losowane. Potrzebny jest internet i ta karta przeglądarki. Pośredniczą publiczne serwery, które widzą adresy IP, ale nie treść.|No accounts or names: nicknames are random. You need the internet and this browser tab. Public relay servers see IP addresses, but not the content.')), R.err ? h('p', { class: 'warn', role: 'alert' }, R.err) : null,
    h('div', { class: 'row' }, btn(R.busy ? 'Łączę…|Connecting…' : 'Załóż pokój|Open a room', R.open, { disabled: R.busy })));
  if (R.lang !== S.lang) panels();
  return h('section', { class: 'rm' }, h('details', { open: !S.cls || R.show, ontoggle: e => { if (S.cls) R.show = e.target.open; } }, h('summary', {}, `${L('Kod pokoju|Room code')}: ${R.host.displayCode}`), R.panel), h('details', { open: R.showP, ontoggle: e => { R.showP = e.target.open; } }, h('summary', {}, L('Osoby i drużyny|People and teams')), R.list));
};

/* ---------- dołączanie ---------- */
R.joinBox = () => {
  if (!R.on || R.host) return null; if (!R.form || R.formLang !== S.lang) { R.form = h('div', { class: 'kr' }); R.formLang = S.lang; const link = !!KR.parseJoin(location.hash), f = KR.ui.join(R.form, cfg(), { lang: S.lang, nick: false, focus: link, onJoin: enter }); if (link) setTimeout(f.submit, 0); }
  return h('section', { class: 'box rm join' }, h('h3', { 'aria-level': 2 }, L('Mam kod od nauczyciela|I have a code from my teacher')), R.form);
};

/* ---------- telefon ---------- */
let rate = {}; try { rate = JSON.parse(sessionStorage.getItem(RKEY)) || {}; } catch (e) { /* brak pamięci karty */ }
const keep = () => { try { sessionStorage.setItem(RKEY, JSON.stringify(rate)); } catch (e) { /* brak pamięci karty */ } };
const enter = g => {
  history.replaceState(null, '', location.pathname + location.search); R.form = null; R.guest = g; R.msg = ''; R.pick = R.swap = null; let seen = '', ph = '';
  const upd = () => { if (R.guest !== g) return; const x = JSON.stringify([g.state, g.data, g.me, g.status]); if (x === seen) return; seen = x; const p = g.state && g.state.phase, moved = p !== ph; ph = p; if (moved) R.pick = R.swap = null; draw(); if (moved) window.scrollTo(0, 0); };
  g.on('state data me status', upd); g.on('end', () => { if (R.guest !== g) return; R.guest = null; R.msg = g.status === 'left' ? '' : errText(g.status); KM.go('class'); }); upd();
};
const send = async a => { const g = R.guest; try { await g.send('act', a); R.pick = R.swap = null; if (a.do === 'offer') U.toast('Propozycja wysłana.|Offer sent.'); } catch (e) { U.toast(e && e.detail === 'late' ? 'Już nieaktualne: karta zmieniła drużynę albo etap się skończył.|Out of date: the card has moved or this stage is over.' : errText(e)); } if (R.guest === g) draw(); };
const src = c => h('span', { class: 'srcline' }, L(c.src));
const mine = (g, d, act) => h('ul', { class: 'mine' }, d.cards.map(c => {
  const key = d.caseId + ':' + c.i, r = rate[key] || '----', out = d.offers.filter(o => o.from === d.team && o.card.i === c.i), sw = R.swap != null && d.offers.find(o => o.id === R.swap);
  return h('li', {}, KM.cardFace(c, c.i, src(c)),
    h('div', { class: 'q4', role: 'group', 'aria-label': L('Moja ocena źródła|My rating of the source') }, U.QS.map((q, k) => h('label', {}, L(q), h('select', { onchange: e => { rate[key] = [...(rate[key] || '----')].map((y, j) => j === k ? e.target.value : y).join(''); keep(); } }, [['-', '?'], ['1', 'tak|yes'], ['0', 'nie|no']].map(([v, t]) => h('option', { value: v, selected: r[k] === v }, L(t))))))),
    act ? h('div', { class: 'row' }, sw ? btn('Oddaj tę kartę|Give this card', () => send({ do: 'accept', offer: sw.id, card: c.i }), { class: 'go' }) : R.pick === c.i ? [h('span', {}, L('Komu?|To whom?')), Array.from({ length: d.teams }, (_, t) => t).filter(t => t !== d.team && !out.some(o => o.to === t)).map(t => btn(K.TEAM[t], () => send({ do: 'offer', to: t, card: c.i }), { class: 'go' })), btn('Anuluj|Cancel', () => { R.pick = null; draw(); }, { class: 'plain' })] : d.teams > 1 ? btn('Zaproponuj wymianę|Offer a trade', () => { R.pick = c.i; draw(); }) : null,
      out.map(o => h('span', { class: 'sent' }, L('Czeka: |Waiting: ') + team(o.to), btn('Wycofaj|Withdraw', () => send({ do: 'refuse', offer: o.id }), { class: 'plain' })))) : null);
}));
const refs = l => h('ul', { class: 'refs' }, l.filter(r => /^https?:\/\//i.test(r[1])).map(r => h('li', {}, h('a', { href: r[1], target: '_blank', rel: 'noopener noreferrer' }, L(r[0])))));
R.guestView = () => {
  const g = R.guest, s = g.state || { phase: 'wait' }, d = g.data && g.data.caseId ? g.data : null, wait = s.phase === 'wait' || !s.claim;
  const top = h('div', { class: 'gtop' }, h('p', {}, h('b', {}, g.me ? g.me.nick : ''), d && d.team != null ? ' · ' + L('Drużyna: |Team: ') + team(d.team) : ''), btn('Wyjdź z pokoju|Leave the room', e => { const b = e.target; if (b.dataset.sure) g.leave(); else { b.dataset.sure = 1; b.textContent = L('Na pewno wyjść?|Really leave?'); } }, { class: 'plain' }));
  const line = h('p', { class: 'warn', role: 'status' }, g.status === 'reconnecting' ? L('Łączę ponownie… Karty i głos są zapisane.|Reconnecting… Your cards and vote are saved.') : '');
  if (wait) return [top, line, h('section', { class: 'rev' }, U.kapi('happy', 'Kapi'), h('div', { class: 'bubble' }, h('p', { class: 'lead' }, L('Jesteś w pokoju! Zaraz dostaniesz karty dowodów. Ja już założyłem szalik.|You are in! You will get your evidence cards soon. I already have my scarf on.'))))];
  const out = [top, line, h('h2', { class: 'gh' }, L(s.claim))];
  if (s.phase === 'cards') {
    if (!d || d.team == null) return out.concat(h('p', {}, L('Zaraz trafisz do drużyny.|You will be put in a team soon.')));
    const inc = d.offers.filter(o => o.to === d.team);
    out.push(inc.length ? h('section', { class: 'inc' }, h('h3', {}, L('Propozycje dla was|Offers for you')), inc.map(o => h('div', { class: 'offer' }, h('p', {}, h('b', {}, L('Od drużyny: |From team: ') + team(o.from))), KM.cardFace(o.card, o.card.i, src(o.card)), h('div', { class: 'row' }, R.swap === o.id ? h('span', {}, L('Wskaż niżej kartę, którą oddajecie w zamian.|Below, pick the card you give in return.')) : btn('Wymieniamy się|Let’s trade', () => { R.swap = o.id; R.pick = null; draw(); }, { class: 'go' }), btn('Nie tym razem|Not this time', () => send({ do: 'refuse', offer: o.id })))))) : null,
      h('p', {}, L('Oceńcie źródła kart i wymieńcie się z innymi drużynami, żeby zebrać mocne dowody.|Judge the sources and trade with other teams to collect strong evidence.')), mine(g, d, true));
  } else if (s.phase === 'vote') out.push(h('section', { class: 'gv' }, h('h3', {}, L('Co mówią dowody?|What does the evidence say?')), KM.VERDICTS.map(v => h('button', { type: 'button', class: 'v-' + v, disabled: !d || d.team == null, 'aria-pressed': String(!!d && d.vote === v), onclick: () => send({ do: 'vote', verdict: v }) }, (d && d.vote === v ? '✓ ' : '') + L(U.VERD[v]))), h('p', { class: 'dim' }, L('Do odsłonięcia możesz zmienić zdanie. Szybkość nie ma znaczenia.|You can change your mind until the reveal. Speed does not matter.'))), d && d.cards.length ? h('details', {}, h('summary', {}, L('Karty mojej drużyny|My team’s cards')), mine(g, d, false)) : null);
  else { const x = s.reveal || {}, t = x.tally || { m: 0, t: 0, c: 0 };
    out.push(h('section', { class: 'rev' }, U.kapi('win', 'Kapi'), h('div', { class: 'bubble' }, KM.VERDICTS.includes(x.verdict) ? U.stamp(x.verdict) : null, h('p', { class: 'lead' }, L(x.end || KM.END)))), h('p', {}, d && d.vote ? [L('Twój głos: |Your vote: '), h('b', {}, L(U.VERD[d.vote]))] : L('Bez głosu z tego telefonu.|No vote from this phone.')), h('p', {}, L('Klasa: |Class: ') + KM.VERDICTS.map(v => `${L(U.VERD[v])} ${t[v]}`).join(' · ')), h('p', { class: 'why' }, L(x.why)), h('h4', {}, L('Prawdziwe źródła|Real sources')), refs(x.refs || [])); }
  return out;
};

/* ---------- start: powrót po odświeżeniu albo wejście z linku ---------- */
R.start = async () => {
  if (!R.on) return; if (KR.parseJoin(location.hash)) return KM.go('class');
  try { const r = await KR.resumeHost(cfg()); if (r) { attach(r, true); return KM.go('class'); } const g = await KR.resumeJoin(cfg()); if (g) enter(g); } catch (e) { R.msg = errText(e); KM.go('class'); }
};
})();
