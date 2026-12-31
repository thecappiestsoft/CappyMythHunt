# CappyMythHunt

🌐 **Opis, zrzuty ekranu i wskazówki dla nauczycieli:** [CappyMythHunt na CappySoft.pl](https://cappysoft.pl/2026/12/25/cappymythhunt/)

**Śledztwa w sprawie popularnych mitów.** Kapi przynosi rewelację od wujka, a Ty sprawdzasz, czy to prawda: odwracasz karty dowodów, oceniasz źródła i rozmawiasz z Kapim tak, żeby go przekonać, a nie obrazić. Działa w przeglądarce, bez instalacji i konta, po polsku i po angielsku. Internet jest potrzebny tylko do lekcji z telefonami. Dla szkoły podstawowej (klasy 6–8), liceum i technikum.

**Uruchom:** otwórz `index.html` albo jednoplikową wersję `dist/CappyMythHunt.html`.

## Co jest w środku

- **27 spraw** z biologii, fizyki, geografii, historii, chemii i informatyki: 13 mitów, 7 prawd i 7 spraw „bardziej skomplikowanych”. Odpowiadanie zawsze „mit” się nie opłaca.
- **Karty dowodów z ukrytym źródłem** i cztery pytania: kto to mówi, skąd wie, czy da się to sprawdzić i czy ktoś na tym zarabia. Część kart jest prawdziwa, ale nie na temat.
- **Rozmowa z Kapim:** liczą się dowody i ton. Drwina szkodzi, przeprosiny pomagają, a sama uprzejmość nie wystarcza. Kapi pamięta wcześniejsze sprawy.
- **Raport ze śledztwa** z własnym akapitem ucznia, gotowy do druku.

Nie ma limitu czasu, rankingu ani AI.

**Źródła na kartach są zmyślone, choć typowe.** Nie powołują się na prawdziwe osoby ani serwisy. Wyjaśnienia spraw opierają się na prawdziwych źródłach, które są podane w raporcie i w panelu nauczyciela.

## Dla nauczycieli

- **Panel:** werdykty, wyjaśnienia, źródła, ocena każdej karty, pytania na lekcję i doświadczenia. Panel nie ma hasła, więc uczniowie też mogą go otworzyć.
- **Zestaw dla klasy:** link, po którym uczniowie widzą tylko wybrane sprawy.
- **Edytor spraw:** sprawdza na bieżąco, czy sprawę da się rozwiązać. Gotową sprawę wyślesz linkiem albo plikiem `.cappymyth`.
- **Klasa bez telefonów:** podział kart na 2–6 drużyn, wymiana na rzutniku, karty do wycięcia i głosowanie przez podniesienie ręki.
- **Klasa z telefonami:** uczniowie dołączają kodem, linkiem lub kodem QR. Każda drużyna ma inne karty, wymienia je z innymi, a potem cała klasa głosuje nad werdyktem. Głosy widać dopiero po odsłonięciu, a szybkość nie ma znaczenia.

W zestawie nie ma gorących tematów społecznych ani zdrowotnych.

## Prywatność

Postępy zapisują się tylko w przeglądarce. Bez lekcji z telefonami nic nie trafia na serwer, a własna sprawa w linku jest zapisana w samym adresie, po znaku `#`.

Lekcja z telefonami korzysta z publicznych serwerów pośredniczących. Treść jest zaszyfrowana, ale serwery widzą adresy IP, a przy połączeniu bezpośrednim (WebRTC) także komputer prowadzącego i telefon ucznia widzą nawzajem swoje adresy. Uczniowie dostają wylosowane pseudonimy i nie wpisują żadnych tekstów.

## Ograniczenia lekcji z telefonami

- Karta prowadzącego musi być otwarta przez całą lekcję.
- Jeśli prowadzący otworzy grę z dysku, link i kod QR prowadzą do `app.cappysoft.pl/CappyMythHunt/`, więc działają dopiero po opublikowaniu gry pod tym adresem.
- Szkolna sieć może blokować połączenie. Wtedy zostaje lekcja bez telefonów.

## Dla programistów

- `js/engine.js` – zasady oceny i rozmowy, `js/kapi.js` – kwestie Kapiego, `js/cases-*.js` – sprawy
- `js/app.js` i `js/ui.js` – gra, `js/teacher.js` – panel, edytor i lekcja, `js/klasa.js` – stan lekcji z drużynami, `js/room.js` – pokój i widok ucznia, `js/kapi-room.js` – niezmieniona kopia CappyRoom 1.1.0
- `node tools/test.js` – sprawdza m.in., że każdą sprawę da się rozwiązać, a słabe dowody nie wystarczają
- `node tools/bundle.js` – buduje `dist/CappyMythHunt.html`
- `node tools/browser-test.js` – po zbudowaniu `dist/` sprawdza w Chrome pokój, pliki i obsługę klawiaturą

Zasady i układ opisuje [plan](docs/plan.md). Licencja MIT. © 2026 [CappySoft.pl](https://cappysoft.pl)

## Program na Windows, macOS i Linux

Gotowe wersje, które działają bez internetu i przeglądarki, są w [wydaniach](https://github.com/thecappiestsoft/CappyMythHunt/releases/latest). Nie mają płatnego podpisu, więc przy pierwszym uruchomieniu system pokaże ostrzeżenie.

Buduje je GitHub Actions z folderu [`desktop/`](desktop): podnieś wersję w `desktop/package.json`, scal zmianę i dodaj tag z tym samym numerem, np. `v1.0.1`. Paczki trafią do szkicu wydania.
