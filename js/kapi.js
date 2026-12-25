/* CappyMythHunt – kwestie Kapiego. Każda kwestia ma warianty; wybór zależy od przebiegu rozmowy, a nie od losu. „polski|English” */
(function (G) {
'use strict';
const KM = G.KM = G.KM || {};
const T = KM.LINES = {
  strong: {
    exp: ['Ktoś to naprawdę sprawdził i mogę to powtórzyć? Takie dowody lubię najbardziej.|Somebody really tested it and I could repeat it? That is my favourite kind of evidence.', 'Próba, opis i wyniki. Aż mi się uszy wyprostowały.|A test, a description and results. My ears just stood up.'],
    data: ['Liczby, i to wiadomo, skąd się wzięły. Liczę na łapach… zgadza się.|Numbers, and we know where they came from. Counting on my paws… it adds up.', 'Zmierzone, a nie zgadnięte. To robi na mnie wrażenie.|Measured, not guessed. That impresses me.'],
    expert: ['Ta osoba zajmuje się tym na co dzień i mówi, skąd wie. Szanuję.|This person does it for a living and says how they know. Respect.', 'Ktoś, kto zna temat, a do tego podaje, gdzie to sprawdzić. Dobrze.|Someone who knows the subject and says where to check it. Good.'],
    book: ['Książka, którą ktoś przed drukiem sprawdził. Może być nudna, ale solidna.|A book somebody checked before printing. Boring perhaps, but solid.', 'Podręcznik z przypisami. Wujek czyta raczej okładki, więc to coś nowego.|A textbook with references. Uncle mostly reads covers, so this is new.'],
    doc: ['Oryginał z archiwum! Lubię rzeczy, które były na miejscu, kiedy to się działo.|An original from an archive! I like things that were there when it happened.', 'Tego nikt nie opowiada z pamięci, to po prostu widać.|Nobody is telling this from memory, you can simply see it.'],
    any: ['To porządne źródło. Muszę się chwilę zastanowić.|That is a decent source. I need a moment to think.']
  },
  medium: ['Niezłe, choć czegoś mi tu brakuje. Odkładam na półkę „prawie na pewno”.|Not bad, though something is missing. It goes on the “almost certainly” shelf.', 'To już coś. Jeszcze jedno takie, najlepiej mocniejsze, i zacznę się wiercić.|That is something. One more like it, ideally stronger, and I will start to fidget.'],
  weak: [
    ['Kto to właściwie mówi? Bo jeśli nie wiadomo, to mogła to powiedzieć nawet moja wanna.|Who is actually saying this? If nobody knows, it could have been my bathtub.', 'Nie wiem, kim jest ta osoba ani czy się na tym zna.|I do not know who this person is or whether they know the subject.'],
    ['A skąd ta osoba to wie? Bo tu tego nie widzę.|And how does this person know? I do not see it here.', 'Powiedzieć można wszystko. Brakuje mi słów „zbadano” albo „zmierzono”.|Anyone can say anything. I miss the words “tested” or “measured”.'],
    ['Nie mam jak tego sprawdzić. Mam wierzyć na słowo?|I have no way to check it. Should I just take their word?', 'Brak odnośnika, brak opisu. Szukam z lupą i nic.|No link, no description. I am looking with a magnifying glass and find nothing.'],
    ['Hm, ktoś na tym zarabia. To jeszcze nie kłamstwo, ale ucho mi drgnęło.|Hmm, somebody makes money on this. That does not make it a lie, but my ear twitched.', 'Czy to dowód, czy reklama? Bo cenę już widzę, a dowodu nie.|Is it evidence or an advert? I can see the price but not the proof.']
  ],
  off: ['Ciekawe, naprawdę! Tylko co to ma do naszej sprawy?|Interesting, really! But what does it have to do with our case?', 'To pewnie prawda, ale odpowiada na inne pytanie.|It is probably true, but it answers a different question.'],
  against: ['Zaraz, zaraz. Ta karta mówi coś odwrotnego, niż próbujesz mi pokazać.|Hold on. This card says the opposite of what you are trying to show me.', 'Czekaj, przecież to przemawia za drugą stroną!|Wait, that speaks for the other side!'],
  grainCard: ['To dobrze wyjaśnia, skąd wzięło się całe zamieszanie. Samej sprawy jeszcze nie rozstrzyga.|That explains well where all the confusion came from. It does not settle the case yet.', 'A, czyli stąd to się wzięło! Miło to wiedzieć, ale potrzebuję jeszcze dowodu.|Ah, so that is where it comes from! Nice to know, but I still need evidence.'],
  half: ['Dobrze, to jedna strona. Skoro sprawa jest skomplikowana, pokaż mi też drugą.|Fine, that is one side. If it is complicated, show me the other one too.'],
  toneC: ['Podoba mi się, że pytasz, zamiast mnie pouczać.|I like that you ask instead of lecturing me.', 'Dobrze mi się z tobą myśli.|It is nice thinking with you.'],
  toneSweak: ['Tyle pewności, a karta taka cienka…|So much confidence, and such a thin card…'],
  lecture: ['Rozmawiaj ze mną, a nie do mnie. Nie jestem tablicą.|Talk with me, not at me. I am not a blackboard.', '„No przecież to oczywiste”? Dla mnie nie. Dlatego pytam.|“It is obvious”? Not to me. That is why I ask.'],
  offended: ['Odwracam się do ściany. Można się mylić i nie być wyśmianym. Wujka też proszę w to nie mieszać.|I am turning to face the wall. One can be wrong without being laughed at. And please leave uncle out of it.', 'Auć. Teraz nie słyszę dowodów, słyszę tylko śmiech.|Ouch. Now I cannot hear any evidence, only laughter.'],
  silent: ['(Kapi patrzy w ścianę. Najpierw trzeba to naprawić).|(Kapi stares at the wall. This needs fixing first.)'],
  sorry: ['Dziękuję. Przyjmuję przeprosiny i odwracam się z powrotem. Na czym stanęło?|Thank you. I accept the apology and turn back. Where were we?', 'W porządku. Każdemu się zdarza. Mów dalej, słucham.|All right. It happens to everyone. Go on, I am listening.'],
  sorryNoNeed: ['Nie ma za co przepraszać, dobrze się rozmawia.|There is nothing to be sorry about, this is a good talk.'],
  ask: ['Fajnie, że pytasz.|Nice of you to ask.'], grain: ['Miło, że nie udajesz, że to głupota.|Nice that you do not pretend it is stupid.'],
  exp: ['Doświadczenie, które mogę zrobić sam? Już zakładam fartuch!|An experiment I can do myself? Putting on my apron already!'],
  indep: ['Różne osoby, różne metody i ten sam wniosek? Trudno mi się z tym kłócić.|Different people, different methods, same conclusion? Hard for me to argue with that.'],
  indepC: ['Czyli obie strony mówią prawdę, tylko o czym innym? To układa się w całość.|So both sides tell the truth, just about different things? It fits together.'],
  indepBad: ['Na razie nie widzę dwóch porządnych źródeł na to samo. Pokaż mi je najpierw.|I do not see two solid sources for the same thing yet. Show me those first.'],
  extraLost: ['Może i dobry pomysł, ale tym tonem go nie kupuję.|Perhaps a good idea, but I am not buying it in that tone.'],
  again: ['Tę kartę już widziałem. Od powtarzania nie robi się mocniejsza.|I have seen that card already. Repeating it does not make it stronger.'],
  counter: ['No dobrze, ale co powiesz na tę kartę? Leżała na tablicy:|All right, but what about this card? It was on the board:', 'A wujek pokazałby ci teraz to:|And uncle would now show you this:'],
  answerBad: ['Sprawdź jeszcze raz tył tej karty. Z tym akurat jest w porządku.|Check the back of that card again. That part is actually fine.'],
  thesis: ['Zmieniasz zdanie, bo dowody tak mówią? To wymaga odwagi. Szanuję.|You are changing your mind because of the evidence? That takes courage. Respect.'],
  swap: ['Nowe karty? Proszę bardzo, dzban herbaty jeszcze ciepły.|New cards? Go ahead, the teapot is still warm.'],
  early: ['Werdykt po jednej karcie? Pokaż mi najpierw co najmniej dwie.|A verdict after one card? Show me at least two first.'],
  ignored: ['Chwileczkę. Na tablicy leży porządna karta, która mówi co innego. Nie można jej pominąć:|Just a moment. There is a solid card on the board that says otherwise. We cannot skip it:'],
  oneSided: ['Skomplikowane? Szukam porządnych dowodów po obu stronach, a widzę je tylko po jednej.|Complicated? I am looking for solid evidence on both sides, and I only see it on one.'],
  needBoth: ['Jeśli to skomplikowane, chcę zobaczyć mocną kartę za i mocną kartę przeciw.|If it is complicated, I want to see a strong card for and a strong card against.'],
  needCards: ['Czuję, że jesteś blisko, ale potrzebuję co najmniej dwóch porządnych źródeł na temat.|I sense you are close, but I need at least two solid sources on the topic.'],
  needTalk: ['Prawie mnie masz. Zapytaj, skąd to wziąłem, odpowiedz na moje wątpliwości albo pokaż jeszcze jedną mocną kartę.|You nearly have me. Ask where I got it, answer my doubts, or show one more strong card.']
};
T.answerOk = [
  'Racja, nie wiadomo, kto to mówi i czy się zna. Skreślam.|Right, we do not know who says it or whether they know the subject. Crossed out.',
  'Racja, nie ma słowa o tym, skąd to wiadomo. Skreślam.|Right, not a word about how they know. Crossed out.',
  'Racja, nie da się tego sprawdzić. Skreślam.|Right, it cannot be checked. Crossed out.',
  'Racja, ktoś na tym zarabia i nie daje dowodu. Skreślam.|Right, someone profits from it and gives no proof. Crossed out.'];
const v = (a, n) => a[n % a.length];
/* Zamienia zdarzenia silnika na listę {who, text, card} do dymków */
KM.speak = (cs, before, after, ev) => {
  const n = after.turns + cs.id.length, out = [], add = (t, card) => out.push({ t, card });
  for (const e of ev) {
    const c = e.card != null ? cs.cards[e.card] : null;
    if (e.k === 'card') {
      const r = KM.cred(c), good = r >= 2, th = after.thesis;
      if (c.s === '0') add(v(T.off, n));
      else if (good && c.s === 'g') add(v(T.grainCard, n));
      else if (!good) { const f = KM.flaws(c), ks = [0, 1, 2, 3].filter(i => f[i]); add(e.tone === 's' ? T.toneSweak[0] : v(T.weak[ks[n % ks.length]], n)); if (e.tone === 's') add(v(T.weak[ks[n % ks.length]], n)); }
      else if ((th === 'm' && c.s === '+') || (th === 't' && c.s === '-')) add(v(T.against, n));
      else {
        add(r === 3 ? v(T.strong[c.t] || T.strong.any, n) : v(T.medium, n));
        if (th === 'c' && !['+', '-'].every(s => after.shown.some(i => cs.cards[i].s === s && KM.cred(cs.cards[i]) >= 2))) add(T.half[0]);
        else if (e.tone === 'c' && after.shown.length % 2) add(v(T.toneC, n));
      }
    } else if (e.k === 'ask') { add(T.ask[0]); add(cs.reason || KM.REASON); }
    else if (e.k === 'grain') { add(T.grain[0]); add(cs.grain || KM.GRAIN); }
    else if (e.k === 'counter' || e.k === 'ignored') add(v(T[e.k], n), e.card);
    else if (e.k === 'answerOk') add(T.answerOk[e.v]);
    else if (e.k === 'win') add(cs.end || KM.END);
    else if (T[e.k]) add(v(T[e.k], n));
  }
  return out.filter(o => o.t);
};
/* Kwestie zastępcze dla własnych spraw, w których nauczyciel zostawił puste pola */
KM.REASON = 'Wujek mówił to z taką pewnością, że nie zapytałem o źródło.|Uncle said it with such confidence that I did not ask for a source.';
KM.GRAIN = 'Dobrze, że to zauważasz. Coś w tym jest, tylko trzeba sprawdzić, ile.|Good that you see it. There is something in it, we just need to check how much.';
KM.END = 'Dobrze, zmieniam zdanie. Dowody są porządne, a zmiana zdania to żaden wstyd.|All right, I change my mind. The evidence is solid, and changing your mind is nothing to be ashamed of.';
/* Powitanie z pamięcią poprzednich spraw. log: [{id, claim, verdict, mocks, flip, changes}] od najstarszej */
KM.greet = log => {
  const n = log.length, l = log[n - 1]; if (!n) return 'Dobrze, że jesteś! Mam rewelację prosto od wujka.|Good that you are here! I have news straight from uncle.';
  const q = s => '„' + s.split('|')[0] + '”', qe = s => '“' + (s.split('|')[1] || s) + '”', both = (p, e) => p.replace('#', q(l.claim)) + '|' + e.replace('#', qe(l.claim));
  if (l.mocks) return both('Ostatnio przy sprawie # było mi przykro. Dziś zaczynamy od nowa, dobrze?', 'Last time, with #, my feelings were hurt. Today we start afresh, all right?');
  if (n >= 3 && log.slice(-3).every(x => x.verdict === 't')) return 'Trzy razy z rzędu wujek miał rację. Chodzi teraz dumny jak paw.|Uncle was right three times in a row. He struts around like a peacock now.';
  if (n >= 3 && log.slice(-3).every(x => x.verdict === 'm')) return 'Trzy mity pod rząd! Tylko nie zakładaj, że teraz też. Wujek czasem trafia.|Three myths in a row! But do not assume this is another. Uncle is sometimes right.';
  if (l.changes) return both('Przy sprawie # zmieniły się dowody, więc zmieniła się i teza. Spodobało mi się to i też próbuję.', 'With # you showed you can change your mind when the evidence does. I have been trying it too.');
  if (l.verdict === 'c') return both('Wciąż myślę o sprawie #. „To zależy” to teraz moje ulubione zdanie.', 'I still think about #. “It depends” is now my favourite sentence.');
  if (l.verdict === 't') return both('Pamiętasz sprawę #? To była prawda! Wujek do dziś się uśmiecha.', 'Remember #? It was true! Uncle is still smiling.');
  if (n >= 10) return both('Po sprawie # wujek zaczął pytać: „a skąd to wiadomo?”. To twoja zasługa.', 'After # uncle began asking: “how do we know that?” That is thanks to you.');
  return l.flip ? both('Po sprawie # wiem, że umiesz mnie przekonać. Dlatego słucham.', 'After # I know you can convince me. So I am listening.') : both('Przy sprawie # przydał mi się porządny powód. Dziś znów go szukam.', 'With # I needed a proper reason. I am looking for one again today.');
};
})(typeof globalThis === 'object' ? globalThis : window);
