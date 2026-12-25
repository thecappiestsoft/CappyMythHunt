# CappyMythHunt – plan

## Zasada, na której stoi gra

Werdykt wynika z kart, a nie z ukrytego klucza. Każda karta mówi „za”, „przeciw”, jest „ziarnem prawdy” albo jest nie na temat. Wiarygodność (0–3) liczy się z czterech pytań: kto, skąd wie, czy da się sprawdzić (po punkcie za „tak”) i czy ktoś zarabia na tym, żebyśmy uwierzyli (minus punkt).

| Wiarygodne karty (2–3) na tablicy | Werdykt |
| --- | --- |
| tylko przeciw | mit |
| tylko za | prawda |
| za i przeciw | to bardziej skomplikowane |

Tę samą regułę stosują: rozmowa, testy i edytor nauczyciela.

## Sprawy (27)

- **Biologia:** 10% mózgu (mit), byk i czerwień (mit), złota rybka (mit), trzy serca ośmiornicy (prawda), marchewka i wzrok (skomplikowane)
- **Fizyka:** radioaktywne banany (prawda), piorun dwa razy (mit), brak grawitacji na stacji kosmicznej (mit), ciepła woda zamarza szybciej (skomplikowane), cięższe spada szybciej (skomplikowane)
- **Geografia:** zima i odległość od Słońca (mit), Wielki Mur z Księżyca (mit), Everest najwyższy (skomplikowane), pył z Sahary nawozi Amazonię (prawda), Antarktyda największą pustynią (prawda)
- **Historia:** płaska Ziemia w średniowieczu (mit), rogi wikingów (mit), Kleopatra bliżej Księżyca niż piramid (prawda), Enigmę złamali Brytyjczycy (skomplikowane)
- **Chemia:** szkło płynie (mit), naturalne znaczy bez chemii (mit), diament można spalić (prawda), woda przewodzi prąd (skomplikowane)
- **Informatyka:** tryb incognito ukrywa wszystko (mit), usunięty plik znika od razu (mit), e-mail starszy niż WWW (prawda), pierwszy „bug” był ćmą (skomplikowane)

Mitów jest 13, pozostałych werdyktów 14, więc odpowiadanie zawsze „mit” się nie opłaca. Kapi raz wierzy w rewelację, a raz w nią wątpi, więc jego zdanie też nie zdradza werdyktu.

## Śledztwo

1. **Rewelacja** – Kapi podaje swój powód i nawiązuje do poprzednich spraw.
2. **Tablica** – karta z ukrytym źródłem; po odwróceniu cztery pytania. Do teczki trafiają trzy ocenione karty.
3. **Rozmowa** – przed nią uczeń stawia tezę (można ją zmienić, Kapi to szanuje). Ruchy: pokaż kartę, zapytaj o powód, doceń ziarno prawdy, zaproponuj doświadczenie, wskaż niezależne źródła, odpowiedz na kontrargument, przeproś, przedstaw werdykt. Każdy ruch ma ton.
4. **Werdykt i raport** – przyznanie się Kapiego, wyjaśnienie, akapit ucznia, druk.

Przekonanie liczy się z zestawu pokazanych kart, a dodatki z rozmowy mają górny limit, więc sama uprzejmość nie wystarczy. Drwina zbija humor; obrażony Kapi nie słucha, dopóki nie usłyszy przeprosin. Pominięcie wiarygodnej karty z drugiej strony Kapi wytyka. Z każdego stanu można przeprosić, zmienić tezę i wrócić po inne karty, więc nie ma ślepych zaułków. Nie ma czasu ani rankingu: są trzy pieczątki (mocne dowody, dobry ton, czujne oko).

## Nauczyciel

- Panel: wyjaśnienie, prawdziwe źródła, wzorcowa teczka, ocena każdej karty, pytania na lekcję, link do wybranych spraw.
- Edytor: formularz sprawy, kontrola tą samą regułą co w testach, próba, plik `.cappymyth` i link (cała sprawa w adresie po `#`).
- Gorące tematy społeczne i zdrowotne: nie ma ich w zestawie; nauczyciel może dodać je sam w edytorze.

## Praca w klasie

Bez pokoju: rzutnik, podział kart na drużyny (także do druku), wymiana kart, głosowanie przez podniesienie ręki.

Z pokojem: `js/klasa.js` trzyma cały stan lekcji w zwykłym obiekcie i zmienia go tylko przez `reduce(stan, akcja)`. `js/room.js` używa modułu CappyRoom 1.1.0 (`js/kapi-room.js`) tylko do przenoszenia akcji do prowadzącego i widoków do uczniów. Telefon dostaje `phone()` (karty drużyny, propozycje, własny głos) i `board()` (etap lekcji), nigdy oceny kart ani werdykt przed odsłonięciem:

| Akcja ucznia | Znaczenie |
| --- | --- |
| `join {who, team}` | wejście do drużyny |
| `offer {who, card, to}` | propozycja oddania karty |
| `accept {who, offer, card}` / `refuse {who, offer}` | wymiana karta za kartę |
| `vote {who, verdict}` | głos nad werdyktem |

`viewFor(stan, who)` zwraca tylko to, co dana osoba ma widzieć; głosy innych pojawiają się dopiero po odsłonięciu. Podział nie daje żadnej drużynie samej pełnej sprawy, jeśli drużyny są co najmniej dwie i karty na to pozwalają.

## Wygląd

Seria kieszonkowych kryminałów: każda sprawa to okładka z geometryczną ilustracją i numerem tomu. Atrament w kolorze bakłażana, chłodny papier, żółć i malina. Karty wyglądają jak to, czym są: wpis, kadr filmu, strona podręcznika, tabela.

## Testy

Każdą sprawę da się rozwiązać; same słabe karty i sama uprzejmość nie wystarczają; błędny werdykt nie przechodzi przy żadnym zestawie; drwina szkodzi; z losowych stanów rozmowy zawsze jest droga do rozwiązania; oba języki są kompletne; link i plik zachowują sprawę.
