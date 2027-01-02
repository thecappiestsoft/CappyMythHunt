/* CappyMythHunt – półka, śledztwo, rozmowa i raport. © 2026 CappySoft.pl, licencja MIT */
(function () {
'use strict';
const KM = window.KM, U = KM.ui, { $, S, L, h, btn, save } = U, G = { view: 'shelf', cs: null, subj: 'all', say: null };
const main = $('main');

/* ---------- nagłówek i nawigacja ---------- */
const chrome = () => {
  const inRoom = KM.room.guest;
  document.documentElement.lang = S.lang; $('skip').textContent = L('Przejdź do treści|Skip to content');
  const nav = (v, t) => btn(t, () => go(v), { 'aria-current': G.view === v ? 'page' : null });
  $('top').replaceChildren(...[h('h1', {}, h('button', { type: 'button', class: 'logo', onclick: () => inRoom || go('shelf') }, 'Cappy', h('b', {}, 'Myth'), 'Hunt')),
    inRoom ? null : h('nav', { 'aria-label': L('Główne|Main') }, nav('shelf', 'Sprawy|Cases'), nav('class', 'Klasa|Class'), nav('teacher', 'Dla nauczyciela|For teachers')),
    btn('EN|PL', () => { S.lang = U.en() ? 'pl' : 'en'; save(); render(); }, { class: 'lang', 'aria-label': 'EN, switch to English|PL, przełącz na polski'.split('|')[U.en() ? 1 : 0] })].filter(Boolean));
  $('foot').replaceChildren(h('span', {}, L('Źródła na kartach są zmyślone, choć typowe. Prawdziwe źródła są przy wyjaśnieniach.|Sources on the cards are made up, though typical. Real sources are listed with the explanations.')), h('span', {}, '© 2026 ', h('a', { href: 'https://cappysoft.pl', target: '_blank', rel: 'noopener' }, 'CappySoft.pl'), h('a', { class: 'cs-o', href: 'https://cappysoft.pl/2026/12/25/cappymythhunt/', target: '_blank', rel: 'noopener' }, h('span', { lang: 'pl' }, 'O aplikacji na CappySoft.pl'), h('span', { lang: 'en' }, 'About this app on CappySoft.pl'))));
};
const go = KM.go = (v, id) => { if (KM.room.guest) return render(); U.close(); G.view = v; if (v === 'case') { G.cs = U.find(id); G.say = null; if (!G.cs) G.view = 'shelf'; } render(); window.scrollTo(0, 0); main.focus({ preventScroll: true }); };
KM.view = () => G.view;
/* Rysowanie od nowa nie gubi miejsca osobie, która używa klawiatury: wraca do tego samego albo najbliższego elementu */
const FOC = 'button,input,select,textarea,summary,a[href]', name = e => e.id || (e.getAttribute('aria-label') || e.textContent || '').slice(0, 60);
const render = KM.render = () => {
  const a = document.activeElement, box = main.contains(a) && a !== main ? main : $('top').contains(a) ? $('top') : null, was = box && [...box.querySelectorAll(FOC)], at = was ? was.indexOf(a) : -1, nm = at >= 0 ? name(a) : '';
  paint(); if (at < 0 || a.isConnected && document.activeElement === a) return;
  const now = [...box.querySelectorAll(FOC)].filter(e => !e.disabled), same = now.filter(e => e.tagName === a.tagName && name(e) === nm), old = was.slice(0, at).filter(e => name(e) === nm && e.tagName === a.tagName).length, to = same[Math.min(old, same.length - 1)] || now[Math.min(at, now.length - 1)]; if (to) to.focus({ preventScroll: true });
};
const NAZWA = { class: 'Klasa|Class', teacher: 'Dla nauczyciela|For teachers', edit: 'Edytor spraw|Case editor' };
const paint = () => { document.title = (G.view === 'case' && G.cs ? L(G.cs.claim) + ' – ' : NAZWA[G.view] ? L(NAZWA[G.view]) + ' – ' : '') + 'CappyMythHunt' + (G.view === 'shelf' ? L(' – śledztwa w sprawie mitów| – myth investigations') : ''); chrome(); if (KM.room.guest) { main.className = 'v-guest'; return main.replaceChildren(...KM.room.guestView().filter(Boolean)); } main.className = 'v-' + G.view; main.replaceChildren(...[].concat(({ shelf, case: caseView, teacher: KM.teacherView, class: KM.classView, edit: KM.editView })[G.view]()).filter(Boolean)); };

/* ---------- półka ---------- */
const shelf = () => {
  const list = S.set ? S.set.map(U.find).filter(Boolean) : U.all().filter(c => G.subj === 'all' || c.subj === G.subj), pool = S.set ? list : U.all(), n = pool.filter(c => S.done[c.id]).length;
  const open = Object.keys(S.cur).filter(id => !S.done[id] && U.find(id) && (!S.set || S.set.includes(id))).pop(), next = open || (pool.find(c => !S.done[c.id]) || {}).id, subs = KM.SUBJ.filter(s => U.all().some(c => c.subj === s));
  return [
    h('section', { class: 'hero' }, h('div', { class: 'moon' }), U.kapi(n === pool.length && n ? 'win' : 'happy', 'Kapi, kapibara w szaliku|Kapi, a capybara in a scarf'), h('div', { class: 'bubble' },
      h('p', { class: 'lead' }, n === pool.length && n ? L('Wszystkie sprawy zamknięte. Najbardziej podoba mi się to, że teraz sam pytam: skąd to wiadomo?|All cases closed. What I like most is that now I ask by myself: how do we know that?') : n ? L(KM.greet(S.log)) : L('Mój wujek codziennie przynosi jakąś rewelację. Część to mity, część to prawda, a część jest bardziej skomplikowana. Pomożesz mi to sprawdzić?|My uncle brings me amazing news every day. Some of it is myth, some is true, and some is more complicated. Will you help me check?')),
      h('div', { class: 'row' }, next ? btn(open ? 'Wróć do otwartej sprawy|Back to the open case' : n ? 'Następna sprawa|Next case' : 'Otwórz pierwszą sprawę|Open the first case', () => go('case', next), { class: 'go' }) : null, h('span', { class: 'count' }, `${L('Zamknięte sprawy|Cases closed')}: ${n} / ${pool.length}`)))),
    S.set ? h('div', { class: 'note row' }, h('span', {}, L('To zestaw spraw od nauczyciela.|This is a set of cases from your teacher.')), btn('Pokaż wszystkie sprawy|Show all cases', () => { S.set = null; save(); render(); })) : h('div', { class: 'filters', role: 'group', 'aria-label': L('Przedmiot|Subject') }, ['all', ...subs].map(s => h('button', { type: 'button', class: 'chip s-' + s, 'aria-pressed': String(G.subj === s), onclick: () => { G.subj = s; render(); } }, s === 'all' ? L('Wszystkie|All') : L(U.SUBJ[s])))),
    h('ul', { class: 'shelf' }, list.map(c => { const d = S.done[c.id]; return h('li', {}, h('button', { type: 'button', class: 'vol', onclick: () => go('case', c.id) }, U.cover(c), d ? U.stamp(d.verdict) : S.cur[c.id] ? h('span', { class: 'ribbon' }, L('w toku|open')) : null, d ? h('span', { class: 'dots', 'aria-label': `${L('Pieczątki|Badges')}: ${['ev', 'tone', 'eye'].filter(k => d.badges[k]).length}/3`, role: 'img' }, ['ev', 'tone', 'eye'].map(k => h('i', { class: d.badges[k] ? 'on' : '' }))) : null)); }))
  ];
};

/* ---------- sprawa ---------- */
const cur = () => { const c = G.cs; return S.cur[c.id] = S.cur[c.id] || { stage: 0, rate: {}, file: [], talk: null, chat: [], text: '' }; };
const STG = ['Rewelacja|The news', 'Dowody|Evidence', 'Rozmowa|The talk', 'Werdykt|Verdict'];
const stage = i => { cur().stage = i; G.say = null; save(); render(); seeLast(); window.scrollTo(0, 0); main.focus({ preventScroll: true }); };
const caseView = () => {
  const c = G.cs, s = cur(), max = s.talk && s.talk.won ? 3 : s.talk ? 2 : s.stage >= 1 ? 1 : 0;
  return [h('div', { class: 'casebar s-' + c.subj }, h('button', { type: 'button', class: 'back', onclick: () => go('shelf') }, '← ' + L('Półka|Shelf')), h('h2', {}, h('span', { class: 'no' }, U.num(c)), L(c.claim)),
    h('ol', { class: 'steps' }, STG.map((t, i) => h('li', {}, h('button', { type: 'button', disabled: i > max && i !== s.stage, 'aria-current': i === s.stage ? 'step' : null, onclick: () => stage(i) }, `${i + 1}. ${L(t)}`))))), [intro, board, talk, verdict][s.stage]()];
};
const intro = () => {
  const c = G.cs, before = S.log.filter(x => x.id !== c.id);
  return h('section', { class: 'scene' }, U.cover(c, true), h('div', { class: 'scene-r' }, h('div', { class: 'bubble' }, h('p', { class: 'dim' }, L(KM.greet(before))), h('p', { class: 'lead' }, L(c.open || c.claim)), h('p', {}, L(c.stance === 'd' ? 'Ja w to wątpię, ale sam nie umiem tego dobrze uzasadnić.|I doubt it, but I cannot justify that properly myself.' : 'Ja w to wierzę. Przekonają mnie tylko porządne dowody.|I believe it. Only solid evidence will persuade me.'))),
    U.kapi(c.stance === 'd' ? 'think' : 'happy', 'Kapi'), h('div', { class: 'row' }, btn('Rozpocznij śledztwo|Start the investigation', () => stage(1), { class: 'go' })),
    h('p', { class: 'dim' }, L('Rewelacja może być mitem, prawdą albo czymś bardziej skomplikowanym. Nie ma limitu czasu.|The news may be a myth, true, or more complicated. There is no time limit.'))));
};

/* ---------- tablica dowodów ---------- */
const right = (c, r) => r && r.a.every((v, i) => v === +c.f[i]);
const rated = r => r && r.a.every(v => v != null);
const cardFace = (c, i, extra) => h('div', { class: 'ev t-' + c.t }, h('span', { class: 'ev-type' }, L(U.TYPE[c.t])), h('p', {}, L(c.x)), extra);
KM.cardFace = cardFace;
const board = () => {
  const c = G.cs, s = cur(), ord = KM.order(c.cards.length, c.id);
  return h('section', { class: 'boardwrap' },
    h('p', { class: 'howto' }, L('Odwracaj karty i sprawdzaj źródła. Trzy najlepsze włóż do teczki. Uwaga: niektóre karty są prawdziwe, ale nie na temat.|Turn the cards over and check the sources. Put the best three in your file. Note: some cards are true but off topic.')),
    h('ul', { class: 'board' }, ord.map(i => { const r = s.rate[i], inF = s.file.includes(i); return h('li', {}, h('button', { type: 'button', id: 'ev' + i, class: 'evb' + (inF ? ' in' : ''), onclick: () => openCard(i) }, cardFace(c.cards[i], i, h('span', { class: 'ev-foot' }, rated(r) ? (right(c.cards[i], r) ? U.pips(KM.cred(c.cards[i])) : h('span', {}, L('ocena do poprawy|needs another look'))) : h('span', { class: 'turn' }, r ? L('oceń źródło|judge the source') : L('odwróć ↻|turn over ↻')), inF ? h('b', {}, L('w teczce|in the file')) : null)))); })),
    h('div', { class: 'tray' }, h('div', { class: 'tray-in' }, h('b', {}, `${L('Teczka|File')} ${s.file.length}/3`), h('ul', {}, [0, 1, 2].map(k => { const i = s.file[k]; return h('li', { class: i == null ? 'empty' : '' }, i == null ? L('puste|empty') : [h('span', {}, L(c.cards[i].x)), h('button', { type: 'button', 'aria-label': L('Wyjmij z teczki|Remove from the file'), onclick: () => { s.file.splice(k, 1); save(); render(); } }, '×')]); })),
      btn(s.talk ? 'Wróć do Kapiego|Back to Kapi' : 'Idę do Kapiego|Go to Kapi', () => { if (s.file.length < 3) return U.toast('Włóż do teczki trzy karty.|Put three cards in the file.'); if (s.talk && s.talk.shown.some(i => !s.file.includes(i))) apply({ do: 'swap' }, null, true); stage(2); }, { class: 'go' }))));
};
const HINT = [
  ['Nie wiadomo, kim jest ta osoba, albo nie zna się na temacie.|We do not know who this is, or they do not know the subject.', 'Na odwrocie jest osoba lub instytucja, która zajmuje się tym tematem.|The back names a person or institution that deals with this subject.'],
  ['Nie ma tu słowa o tym, jak to ustalono.|There is not a word here about how it was found out.', 'Źródło mówi, skąd to wiadomo: z pomiaru, badania, dokumentu albo własnej pracy.|The source says how it is known: a measurement, a study, a document or their own work.'],
  ['Brakuje opisu, danych i odnośnika, więc trzeba by wierzyć na słowo.|No description, data or reference, so you would have to take their word.', 'Jest opis, dane lub miejsce, w którym można to sprawdzić.|There is a description, data or a place to check it.'],
  ['Nikt nie zarabia na tym, że uwierzymy akurat w to.|Nobody makes money if we believe this in particular.', 'Ktoś coś tu sprzedaje albo zarabia na kliknięciach.|Someone is selling something here or earning from clicks.']];
const openCard = i => {
  const s = cur(), c = G.cs.cards[i], r = s.rate[i] = s.rate[i] || { a: [null, null, null, null], first: null }; save();
  const shut = () => U.close();
  const paint = focus => {
    const done = rated(r), okAll = right(c, r), inF = s.file.includes(i);
    const rows = U.Q.map((q, k) => h('fieldset', { class: done ? (r.a[k] === +c.f[k] ? 'good' : 'redo') : '' }, h('legend', {}, L(q)), h('div', { class: 'yn' }, [1, 0].map(v => h('button', { type: 'button', id: `q${k}${v}`, 'aria-pressed': String(r.a[k] === v), onclick: () => { r.a[k] = v; if (rated(r) && r.first == null) r.first = r.a.filter((x, j) => x === +c.f[j]).length; save(); paint(`q${k}${v}`); } }, L(v ? 'Tak|Yes' : 'Nie|No')))), done ? h('p', { class: 'hint' }, r.a[k] === +c.f[k] ? '✓ ' + L(HINT[k][+c.f[k]]) : '↻ ' + L('Przeczytaj źródło jeszcze raz i zmień odpowiedź, jeśli trzeba.|Read the source again and change your answer if needed.')) : null));
    U.dialog(h('div', { class: 'flip' }, h('div', { class: 'dlg-top' }, h('h3', {}, L('Karta dowodu|Evidence card')), h('button', { type: 'button', class: 'x', 'aria-label': L('Zamknij|Close'), onclick: shut }, '×')), cardFace(c, i),
      h('div', { class: 'src' }, h('b', {}, L('Na odwrocie: źródło|On the back: the source')), h('p', {}, L(c.src))), rows,
      done ? h('div', { class: 'cred' }, okAll ? [h('b', {}, L('Wiarygodność|Credibility')), U.pips(KM.cred(c)), h('span', {}, L(['bardzo słaba|very weak', 'słaba|weak', 'niezła|decent', 'mocna|strong'][KM.cred(c)]))] : h('span', {}, L('Coś się tu nie zgadza. Popraw zaznaczone odpowiedzi, żeby zobaczyć wiarygodność.|Something does not fit. Fix the marked answers to see the credibility.'))) : null,
      h('div', { class: 'row end' }, btn(inF ? 'Wyjmij z teczki|Remove from file' : 'Włóż do teczki|Put in the file', () => { if (inF) s.file.splice(s.file.indexOf(i), 1); else if (s.file.length >= 3) return U.toast('Teczka jest pełna. Najpierw coś wyjmij.|The file is full. Take something out first.'); else s.file.push(i); save(); shut(); }, { class: inF ? '' : 'go', disabled: !done && !inF }), done ? null : h('span', { class: 'dim' }, L('Najpierw odpowiedz na cztery pytania.|Answer the four questions first.')))));
    if (focus && $(focus)) $(focus).focus();
  };
  paint(); const y = window.scrollY; $('dlg').onclose = () => { $('dlg').onclose = null; if (G.view !== 'case') return; render(); window.scrollTo(0, y); const b = $('ev' + i); if (b) b.focus({ preventScroll: true }); };
};

/* ---------- rozmowa ---------- */
const SAY = {
  show: { c: ['Zobacz tę kartę. Co o niej myślisz?|Look at this card. What do you think of it?', 'Ciekawi mnie, czy to cię przekona:|I wonder if this will convince you:'], s: ['Mam konkretny dowód:|I have solid evidence:', 'Ta karta mówi to wprost:|This card says it plainly:'], l: ['To przecież oczywiste. Patrz i zapamiętaj:|It is obvious. Look and remember:', 'Każde dziecko to wie. Przeczytaj wreszcie:|Every child knows this. Just read it:'], m: ['Ha, ha, i ty w to wierzysz? Masz, poczytaj:|Ha ha, you fell for that? Here, read:', 'Wujek ci naopowiadał, a ty jak zwykle łykasz. Masz:|Uncle told you a tale and you swallow it as usual. Here:'] },
  ask: { c: ['Opowiesz mi, skąd to masz?|Will you tell me where you got it?', 'Co cię w tym najbardziej przekonuje?|What convinces you most about it?'], s: ['Chcę zrozumieć twój powód. Jaki on jest?|I want to understand your reason. What is it?', 'Zanim pójdziemy dalej: na czym opierasz swoje zdanie?|Before we go on: what is your opinion based on?'], l: ['Pewnie nawet nie wiesz, skąd to masz, co?|I bet you do not even know where you got it.', 'No słucham, uzasadnij. Tylko porządnie.|Go on, justify it. Properly this time.'], m: ['Kto ci takich bzdur nagadał?|Who fed you such rubbish?', 'Wymyśliło ci się to we śnie?|Did you dream it up?'] },
  grain: { c: ['Rozumiem, skąd to się mogło wziąć. Coś w tym jest, prawda?|I see where it might come from. There is something in it, right?', 'Też brzmi mi to znajomo. Poszukajmy, co się w tym zgadza.|It sounds familiar to me too. Let us find what fits.'], s: ['Część tej historii się zgadza i warto to powiedzieć.|Part of this story is right, and it is worth saying so.', 'W tej opowieści jest ziarno prawdy. Od niego zacznijmy.|There is a grain of truth in this story. Let us start there.'], l: ['Powiedzmy, że trochę masz racji. Trochę.|Let us say you are a bit right. A bit.', 'No dobrze, pochwalę cię, że próbujesz myśleć.|Fine, I will praise you for trying to think.'], m: ['Gratulacje, zepsuty zegar też czasem ma rację.|Congratulations, even a broken clock is sometimes right.', 'Wujek raz trafił, trzeba to zapisać w kalendarzu!|Uncle got one right, mark the calendar!'] },
  exp: { c: ['A może sprawdzimy to razem?|Shall we test it together?', 'Mam pomysł na małe doświadczenie. Chcesz spróbować?|I have an idea for a small experiment. Want to try?'], s: ['Można to sprawdzić samemu, oto sposób:|You can test it yourself, here is how:', 'Proponuję próbę, którą każdy może powtórzyć:|I suggest a test anyone can repeat:'], l: ['Zrób to doświadczenie, to może wreszcie dotrze.|Do this experiment, maybe it will finally sink in.', 'Masz zadanie domowe, skoro nie rozumiesz:|Here is homework, since you do not get it:'], m: ['Nawet ty dasz radę zrobić takie doświadczenie.|Even you could manage this experiment.', 'Weź wujka, we dwóch może to ogarniecie.|Take uncle, perhaps two of you can handle it.'] },
  indep: { c: ['Zauważ, że różne źródła doszły do tego samego. Ciekawe, prawda?|Notice that different sources reached the same point. Interesting, right?', 'Jak myślisz, co to znaczy, że te źródła się zgadzają?|What do you think it means that these sources agree?'], s: ['Te karty są od siebie niezależne i pokazują to samo.|These cards are independent and show the same thing.', 'Dwa osobne źródła, dwie metody, jeden obraz sprawy.|Two separate sources, two methods, one picture.'], l: ['Umiesz policzyć do dwóch? No właśnie, dwa źródła.|Can you count to two? Exactly, two sources.', 'Jak dwa źródła mówią to samo, to się nie dyskutuje.|When two sources agree, there is nothing to discuss.'], m: ['Wszyscy to wiedzą oprócz ciebie i wujka.|Everyone knows except you and uncle.', 'Cały świat się zgadza, a wy dwaj swoje. Zabawne.|The whole world agrees, but not you two. Hilarious.'] },
  both: { c: ['A gdyby obie strony miały trochę racji? Jak to połączyć?|What if both sides are partly right? How do we combine them?', 'Te karty wydają się sprzeczne, a obie są porządne. Dlaczego?|These cards seem to disagree, yet both are solid. Why?'], s: ['Jedna karta pokazuje, kiedy to się zgadza, a druga, kiedy nie.|One card shows when it holds, the other when it does not.', 'Potrzebne są obie karty: każda opisuje inną część sprawy.|We need both cards: each describes a different part of the case.'], l: ['To zbyt trudne, żeby streścić to jednym zdaniem. Skup się.|It is too hard to sum up in one sentence. Focus.', 'Dorośli ludzie wiedzą, że sprawy bywają złożone.|Grown-ups know that things can be complex.'], m: ['Dla wujka pewnie za trudne, ale są dwie strony.|Probably too hard for uncle, but there are two sides.', 'Wiem, wiem, więcej niż jedna myśl naraz to dla ciebie dużo.|I know, more than one thought at a time is a lot for you.'] }
};
const REASON = ['Nie wiadomo, kto to mówi i czy się zna.|We do not know who says it or whether they know the subject.', 'Nie ma tu słowa o tym, skąd to wiadomo.|It does not say how they know.', 'Nie da się tego sprawdzić.|There is no way to check it.', 'Ktoś na tym zarabia, a dowodu nie daje.|Someone profits from it and gives no proof.'];
const apply = (mv, me, quiet) => {
  const c = G.cs, s = cur(), prev = s.talk, o = KM.move(c, prev, mv); s.talk = o.s; if (me) s.chat.push({ w: 'me', t: me, card: mv.do === 'show' ? mv.card : undefined, note: mv.do === 'exp' ? c.try : undefined, v: mv.do === 'thesis' ? mv.v : undefined });
  for (const l of KM.speak(c, prev, o.s, o.ev)) s.chat.push({ w: 'kapi', t: l.t, card: l.card }); G.say = null;
  if (o.s.won && !prev.won) finish(); save(); if (!quiet) { render(); seeLast(); const f = $('ctl'); if (f) f.focus({ preventScroll: true }); }
};
const seeLast = () => { const e = $('chat'); if (!e) return; const m = e.querySelectorAll('.me'), l = m[m.length - 1]; e.scrollTop = l ? l.offsetTop - e.offsetTop - 12 : e.scrollHeight; };
const finish = () => {
  const c = G.cs, s = cur(), t = s.talk, b = KM.badges(c, t, s.rate), old = S.done[c.id]; if (old) for (const k in b) b[k] = b[k] || old.badges[k];
  S.done[c.id] = { verdict: t.thesis, badges: b, text: s.text }; S.log = S.log.filter(x => x.id !== c.id).concat({ id: c.id, claim: c.claim, verdict: t.thesis, mocks: t.mocks, changes: t.changes, flip: t.thesis === 'c' || (t.thesis === 'm') === (c.stance === 'b') }).slice(-60);
};
const moodOf = t => t.offended ? 'away' : t.won ? 'win' : t.mood < 40 ? 'sad' : t.mood >= 75 ? 'happy' : t.shown.length ? 'think' : 'calm';
const MOODT = { away: 'obrażony|offended', win: 'przekonany|convinced', sad: 'zjeżony|bristling', happy: 'w świetnym humorze|in a great mood', think: 'zastanawia się|thinking', calm: 'spokojny|calm' };
const talk = () => {
  const c = G.cs, s = cur();
  if (!s.talk) return h('section', { class: 'room start' }, U.kapi('calm', 'Kapi'), h('div', { class: 'bubble' }, h('p', { class: 'lead' }, L('Widzę, że masz teczkę. Zanim zaczniemy: co mówią dowody?|I see you have a file. Before we start: what does the evidence say?')), h('div', { class: 'thesis' }, KM.VERDICTS.map(v => btn(U.VERD[v], () => { s.talk = KM.newTalk(c, v); s.chat = [{ w: 'me', t: 'Moim zdaniem: |I think: ' }, { w: 'kapi', t: 'Zapisałem. Zdanie wolno zmienić w każdej chwili. Pokaż, co masz.|Noted. You may change your mind at any time. Show me what you have.' }]; s.chat[0].v = v; save(); render(); }, { class: 'v-' + v }))), h('p', { class: 'dim' }, L('Możesz też wrócić do tablicy i sprawdzić więcej kart.|You can also go back to the board and check more cards.'))));
  const t = s.talk, conv = KM.conviction(c, t), mood = moodOf(t);
  const say = (mv, key) => { G.say = { mv, key }; render(); seeLast(); const e = $('phr'); if (e) { e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest' }); } };
  const extra = (k, txt) => t.extra[k] ? null : btn(txt, () => say({ do: k }, k), { class: 'act' });
  let ctl;
  if (t.won) ctl = [btn('Zobacz wyjaśnienie i raport|See the explanation and report', () => stage(3), { class: 'go' })];
  else if (t.offended) ctl = [h('p', {}, L('Kapi się odwrócił. Co robisz?|Kapi has turned away. What do you do?')), btn('Przepraszam. Drwina nie była w porządku.|I am sorry. Mocking you was not okay.', () => apply({ do: 'sorry' }, 'Przepraszam. Drwina nie była w porządku.|I am sorry. Mocking you was not okay.'), { class: 'go' })];
  else if (G.say) {
    const { mv, key } = G.say, k = (t.turns >> 1) % 2, o = KM.order(4, c.id + key + t.turns).map(i => 'cslm'[i]);
    ctl = [h('p', {}, h('b', {}, L('Jak to powiesz?|How will you say it?'))), mv.do === 'show' ? cardFace(c.cards[mv.card], mv.card) : null, h('div', { class: 'phr' }, o.map(x => btn('„' + L(SAY[key][x][k]) + '”', () => apply(Object.assign({ tone: x }, mv), SAY[key][x][k])))), btn('← Wróć|← Back', () => { G.say = null; render(); seeLast(); }, { class: 'plain' })];
  } else {
    const left = s.file.filter(i => !t.shown.includes(i));
    ctl = [
      t.counter != null ? h('div', { class: 'ctr' }, h('b', {}, L('Dlaczego karta Kapiego jest słaba?|Why is Kapi’s card weak?')), h('p', { class: 'ctr-c' }, '„' + L(c.cards[t.counter].x) + '”', h('small', {}, L(c.cards[t.counter].src))), h('div', { class: 'phr' }, KM.order(4, c.id + t.counter).map(i => btn(REASON[i], () => apply({ do: 'answer', v: i }, REASON[i]))))) : null,
      left.length ? h('div', {}, h('b', {}, L('Pokaż kartę z teczki|Show a card from the file')), h('div', { class: 'mini' }, left.map(i => h('button', { type: 'button', class: 'mc t-' + c.cards[i].t, onclick: () => say({ do: 'show', card: i }, 'show') }, h('span', { class: 'ev-type' }, L(U.TYPE[c.cards[i].t])), L(c.cards[i].x))))) : null,
      h('div', {}, h('b', {}, L('Porozmawiaj|Talk')), h('div', { class: 'acts' }, extra('ask', 'Zapytaj o jego powód|Ask for his reason'), extra('grain', 'Doceń ziarno prawdy|Credit the grain of truth'), c.try ? extra('exp', 'Zaproponuj doświadczenie|Suggest an experiment') : null, t.shown.length ? t.extra.indep ? null : t.thesis === 'c' ? btn('Połącz obie strony|Connect both sides', () => say({ do: 'indep' }, 'both'), { class: 'act' }) : extra('indep', 'Wskaż zgodne źródła|Point to agreeing sources') : null, btn('Zmień karty w teczce|Change cards in the file', () => stage(1), { class: 'act' }))),
      h('div', { class: 'vline' }, h('label', {}, L('Twój werdykt|Your verdict'), h('select', { onchange: e => apply({ do: 'thesis', v: e.target.value }, 'Zmieniam zdanie. Moim zdaniem: |I have changed my mind. I think: ') }, KM.VERDICTS.map(v => h('option', { value: v, selected: v === t.thesis }, L(U.VERD[v]))))), btn('Przedstaw werdykt|Present the verdict', () => apply({ do: 'verdict' }, 'To mój ostateczny werdykt. Przekonuje cię to?|This is my final verdict. Are you convinced?'), { class: 'go' }))
    ];
  }
  const bub = m => h('div', { class: 'msg ' + m.w }, h('p', {}, L(m.t), m.v ? h('b', {}, L(U.VERD[m.v])) : null), m.card != null && c.cards[m.card] ? cardFace(c.cards[m.card], m.card) : null, m.note ? h('p', { class: 'dim' }, L(m.note)) : null);
  return h('section', { class: 'room' }, h('div', { class: 'seat' }, h('div', { class: 'moon' }), U.kapi(mood, 'Kapi: ' + L(MOODT[mood])), h('p', { class: 'moodt' }, 'Kapi: ' + L(MOODT[mood])), h('div', { class: 'meter' }, h('span', { id: 'mt' }, L('Przekonanie Kapiego|How convinced Kapi is')), h('div', { class: 'bar', role: 'meter', 'aria-labelledby': 'mt', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': conv }, h('i', { style: `width:${conv}%` }), h('u', { style: `left:${KM.WIN}%`, title: L('Tyle wystarczy|This is enough') })))),
    h('div', { class: 'desk' }, h('div', { id: 'chat', class: 'chat', role: 'log', 'aria-live': 'polite', tabindex: 0, 'aria-label': L('Rozmowa z Kapim|Talk with Kapi') }, s.chat.slice(-40).map(bub)), h('div', { id: 'ctl', class: 'ctl', tabindex: -1 }, h('div', { id: 'phr', tabindex: -1 }), ctl)));
};

/* ---------- werdykt i raport ---------- */
const refs = c => c.refs.length ? h('ul', { class: 'refs' }, c.refs.map(r => h('li', {}, h('a', { href: r[1], target: '_blank', rel: 'noopener noreferrer' }, r[0])))) : h('p', { class: 'dim' }, L('Autor sprawy nie podał źródeł.|The author of this case gave no sources.'));
KM.refsList = refs;
const report = () => {
  const c = G.cs, s = cur(), t = s.talk, d = S.done[c.id];
  return h('article', { class: 'report' }, h('header', {}, h('span', {}, 'CappyMythHunt'), h('b', {}, L('Raport ze śledztwa|Investigation report')), h('span', {}, `${L('Sprawa|Case')} ${U.num(c)}`)), h('h2', {}, L(c.claim)), h('p', { class: 'rv' }, L('Werdykt: |Verdict: '), h('b', {}, L(U.VERD[t.thesis]))),
    h('h3', {}, L('Dowody, które przekonały Kapiego|The evidence that convinced Kapi')), h('ol', {}, t.shown.map(i => h('li', {}, L(c.cards[i].x), h('small', {}, L(c.cards[i].src))))),
    h('h3', {}, L('Moje wyjaśnienie|My explanation')), h('p', { class: 'mine' }, s.text || '\u00a0'), h('h3', {}, L('Wyjaśnienie sprawy|The explanation')), h('p', {}, L(c.why)),
    h('p', { class: 'small' }, L('Źródła na kartach są zmyślone, choć typowe. Prawdziwe źródła wyjaśnienia:|Sources on the cards are made up, though typical. Real sources of the explanation:')), h('ul', { class: 'small' }, c.refs.map(r => h('li', {}, r[0] + ' – ' + r[1]))),
    h('footer', {}, h('span', {}, L('Śledztwo prowadzi: ............................|Investigated by: ............................')), h('span', {}, ['ev', 'tone', 'eye'].filter(k => d && d.badges[k]).map(k => L(U.BADGE[k][0])).join(' · ')), h('span', {}, '© 2026 CappySoft.pl')));
};
const verdict = () => {
  const c = G.cs, s = cur(), d = S.done[c.id]; if (!s.talk || !s.talk.won) { s.stage = 0; return intro(); }
  const pool = S.set ? S.set.map(U.find).filter(Boolean) : U.all(), next = pool.find(x => !S.done[x.id]);
  return h('section', { class: 'verdict' }, h('div', { class: 'vd-top' }, U.kapi('win', 'Kapi'), h('div', { class: 'bubble' }, U.stamp(s.talk.thesis), h('p', { class: 'lead' }, L(c.end || KM.END)))), U.badges(d.badges),
    h('div', { class: 'cols' }, h('section', {}, h('h3', {}, L('Jak jest naprawdę|What is really going on')), h('p', {}, L(c.why)), h('h3', {}, L('Prawdziwe źródła|Real sources')), refs(c), c.try ? [h('h3', {}, L('Sprawdź samodzielnie|Try it yourself')), h('p', {}, L(c.try))] : null),
      h('section', {}, h('h3', {}, h('label', { for: 'mine' }, L('Twoje wyjaśnienie do raportu|Your explanation for the report'))), h('p', { class: 'dim' }, L('Napisz jeden akapit tak, żeby zrozumiał go wujek Kapiego.|Write one paragraph that Kapi’s uncle would understand.')), (() => { const a = h('textarea', { id: 'mine', rows: 7, maxlength: 1500, oninput: e => { s.text = e.target.value; save(); } }); a.value = s.text; return a; })(),
        h('div', { class: 'row' }, btn('Drukuj raport|Print the report', () => U.print(report()), { class: 'go' }), next ? btn('Następna sprawa|Next case', () => go('case', next.id)) : btn('Na półkę|To the shelf', () => go('shelf')), btn('Zbadaj od nowa|Investigate again', () => { delete S.cur[c.id]; save(); go('case', c.id); }, { class: 'plain' })))));
};

/* ---------- start i linki ---------- */
const fromHash = async () => {
  const m = location.hash.match(/^#(s|set|own)=(.+)$/); if (!m) return; const v = m[2]; history.replaceState(null, '', location.pathname + location.search);
  if (m[1] === 's') return go('case', decodeURIComponent(v));
  if (m[1] === 'set') { const l = decodeURIComponent(v).split(',').filter(id => KM.CASES.some(c => c.id === id)); if (l.length) { S.set = l; save(); } return go('shelf'); }
  try { const c = KM.addOwn(await KM.unpack(v)); go('case', c.id); } catch (e) { U.toast('Ten link jest uszkodzony lub niepełny. Poproś o niego jeszcze raz.|This link is damaged or incomplete. Ask for it again.'); }
};
/* Sprawa z linku lub pliku nigdy nie nadpisuje innej o tym samym identyfikatorze */
KM.addOwn = c => { const same = S.own.find(x => x.id === c.id); if (same) { if (JSON.stringify(same) === JSON.stringify(c)) return same; c.id = 'own-' + Math.random().toString(36).slice(2, 10); } S.own.push(c); save(); return c; };
window.addEventListener('hashchange', fromHash); render(); fromHash(); KM.room.start();
})();
