# Stan agenta — RM: strony rodzin „Jak robić” (KO-202, programista)

Aktualizacja: 2026-12-14 · gałąź `strona/rodziny-jak-robic` (baza main @ 2e4246d, scalony main @ 3085c9e) · zlecenie od koordynatora (sesja koordynatora)

- Kod: `src/szablony.mjs` — `szablonRodziny` (tytuł/opis stron rodzin, liczby n/c/f z danych, `maTechnike`), wywołane w `szablonyKategorii` tylko dla `family`, tylko gdy język ma komplet nowych kluczy (en, pl); reszta języków bez zmian do przekładu.
- Teksty: `src/szablony/{en,pl}.json` — nowe klucze `tytulRodziny`, `tytulRodzinyKrotki`, `odmian`, `opisRodziny`, `opisRodzinyWszystkie`, `opisRodzinyBezWskazowek`, `rysunekRodziny`, `zacznijOd`, `rodzinaWTytule` (stare klucze nietknięte).
- Testy: nowe `tests/rodziny-jak-robic.test.mjs` + odcisk `tests/dane/odcisk-kategorii-main.json` (zapisany z main @ 3085c9e (dane 53973c7) — kod bez KO-202); `tests/szablony.test.mjs` — reguła „bez powtórzeń” pomija strony rodzin (komentarz KO-202); `tests/z34-zasieg.test.mjs` — h1 rodzin bez zmian.
- Tabela przed/po: `docs/teksty/ko-202-rodziny-przed-po.md`. docs/54 — dopisek KO-202 w sekcji eksperymentu.
- Dalej: push, PR, CI, PRZEKAZANIE do koordynatora.
# Stan agenta — RL: przepięcie danych na v1.1.1-ko184 (KO-184, KO-200, KO-201)

Aktualizacja: 2026-12-07 · gałąź `strona/pin-ko184` (od main @ 2e4246d) · polecenie: docs/koordynacja/polecenia/RL.md (repo trening, gałąź koordynacja)

- Krok 1–2 zrobione: przed = d9382db, po = 53973c7 (`v1.1.1-ko184`); commit roboczy zawiera tylko PIN.json.
- **Krok 3 = STOP (warunek KO-184 niespełniony):** tytuły/opisy stron ćwiczeń różnią się — odcisk `wyniki()`: build 77 stron (46 slugów, 0 tytułów), bez-nazw 79 stron (50 slugów, 2 tytuły: bg kettlebell-clean, vi plate-pinch); en i pl bez zmian na stronach ćwiczeń. ZMIANA: preacher-curl w id, ja, ms, nb, sv, tr (oba tryby) + ro (bez-nazw) = 13; KONTROLA: 0. Przyczyna: dane `cues.*` (setup/move/tips/mistakes, przegląd wskazówek i tłumaczenia) + rozdzielanie opisów-bliźniaków (double-kettlebell-clean w et/lt/lv bez zmian własnych danych). Poza ćwiczeniami: strona główna 35 języków + `/` oraz movements/shrug w 29 językach — licznik „technique cues 567 → 566” (calf-raise-machine-shrug: `cues` → scope none, `pelna` true → false; strona była i jest noindex).
- Krok 5 (raport): ćwiczenia 708 → 708, z figurą 528 → 528, indeksowane 374/język → 374, slugi bez zmian (nic nie zniknęło), rodziny figur bez zmian, figury zmienione 126 (RD1–RD7), labels.phases zmienione w cs, fr, nb.
- Po STOP: decyzja właściciela 07.12.2026 (KO-201) „Przepiąć i zapisać”; ro preacher-curl zostaje w ocenie (opublikowana strona bez zmian) — przyjęte przez koordynatora.
- Krok 4 zrobiony: `tests/odcisk-opisow.mjs --zapisz` zachowuje teraz `zmianaMain` (kod bez eksperymentu na bieżących danych; na starych danych 410/420 wpisów identycznych z zapisanymi, różne tylko 10 preacher-curl) i wymaga `--przesuniecie <data> <KO>` przy zmianie wzorca ZMIANA; odcisk zapisany z `--przesuniecie 2026-12-07 KO-184/KO-201` (10 wpisów: id, ms, nb, tr × 2 tryby, ro i sv po jednym). Test: `PRZESUNIECIA` (lista dokładna, commit 7 znaków — strażnik sekretów). docs/54: punkt „Przesunięcie danych 07.12.2026”.
- Podglądy: `ATLAS_CHROME=/opt/pw-browsers/chromium node scripts/podglad.mjs` — 95 PNG w assets/podglad + src/podglad-skroty.json (zmienione rysunki).
- Testy lokalnie: pełny `npm test` 889 ok / 4 fail → poprawione 2 (sekrety, podglądy; 83/83), build.test i jezyki-podglad zabite SIGKILL (limit pamięci) — osobno z `--test-concurrency=1`: 22/22 i 5/5. `npm run build`: 27057 stron, 592,4 MB.
- Tag `v1.1.1-ko184` w repo aplikacji jeszcze nie istnieje (jest tylko v1.1.1-b1042); dane pobierane po commicie, S4 sprawdza tylko wzorzec ref — zakłada właściciel.
- PR #14 otworzył koordynator; nie scalać.

# Stan agenta — BV: drobiazgi przed publikacją ukrytą (08-programista, build)

Aktualizacja: 2026-11-28 · gałąź `strona/przed-publikacja` (start 3787b15 = strona/integracja-start) · polecenie: docs/koordynacja/polecenia/BV.md (repo trening, gałąź koordynacja)

- a) zrobione: assets/fonty/OFL-ibm-plex-sans-condensed.txt (kopia 1:1 z makiet, 93 linie, nota Copyright 2019 IBM); build kopiuje assets/ do dist. Test: tests/bv-przed-publikacja.test.mjs.
- b) zrobione: zdanie „The database right protecting it applies in the EU.” było tylko w warunki.en.md (pozostałe 34 języki z przekładu pl — bez niego; sprawdzone: 2 akapity w sekcji bazy w każdym z 35, brak EU/database right). Usunięte z en. Test nowy łapie dopisane zdanie (regex + liczba zdań en = pl). Zmiana istniejącego testu: tests/prawne-proste.test.mjs:42 — z listy wymagań en usunięto /database right/ i /\bEU\b/ (test wymagał właśnie usuwanego zdania; powód w komentarzu).
- c) zrobione po zgodzie koordynatora (KO-154): config.json appStoreId=6819977165, dataObowiazywania=2026-11-28; indeksowanie=false, indeksowanieOd puste bez zmian. 3 testy zakładające puste appStoreId (z40-plakietka:56, build.test:208-209, z33-prawne-ramka:12/74) przekazują appStoreId:'' jawnie przez cfg (asercje ścieżki „bez App Store” bez zmian); nowy test BV c) pilnuje config.json oraz meta apple-itunes-app, linku apps.apple.com i daty w pl/terms. Testy celowane: 96/96 zielone.
- c, poprawka po CI (run 46181578410 czerwony: z34-zasieg.test.mjs:86 — plakietka App Store <img> na 1056 stronach): asercja linii 90 wycina tylko <img> z src=assets/plakietka/<język>.svg, każdy inny <img> nadal błędem (wariant A, zgoda koordynatora na podstawie KO-154). Lokalnie uruchomione wszystkie pliki dotykające appStoreId/<img>/plakietki: z34-zasieg, z40-plakietka, z40-poprawki, z33-prawne-ramka, straznik-analityka, build, bv-przed-publikacja — 87/87.
- d) zrobione: docs/55-plan-startu.md Z-35, Z-40, Z-41, Z-50 „zrobione” 2026-11-28 z podanymi dowodami; test plan-startu zielony.

# Stan agenta — BT: poprawki z przeglądu Z-35 (08-programista, build)

Aktualizacja: 2026-11-28 · gałąź `strona/z35-poprawki` (start 58ae378 = strona/integracja-start) · polecenie: docs/koordynacja/polecenia/BT.md (repo trening, gałąź koordynacja)

- a) 001 WYSOKIE: pasek tempa (`wymiarHtml`, src/pages.mjs) tylko dla ćwiczeń z `metric` = `reps` / `weight_reps` (wartości z eksportu: weight_reps 488, time 66, reps 129, weight_distance 15, distance_time 8, weight_time 2). Karty bez paska: 22 (time 21 + weight_time 1; pozostałe time/distance nie mają faz). Dane figury (`figureModule`, assets/figura-strona.js) niosą tempo tylko do animacji, bez napisu — bez zmiany.
- b) 002 ŚREDNIE: opis stron kategorii z nazwami lokalnymi. build.mjs dopisuje do ćwiczeń pole `nazwaLokalna` (ta sama reguła co h1), `szablonyKategorii` używa go do sortowania i przykładów. Limity opisu (LIMITY.opis) i reguła „bez słów tytułu” bez zmian.
- c) 003 ŚREDNIE: `<title>`, og:title i JSON-LD karty w językach bez szablonu = `nazwaStrony(ctx, lang, ex)` (pages.mjs).
- Testy: nowy tests/z35-poprawki.test.mjs (7 testów; przed poprawką 6 czerwonych z właściwego powodu: wall-sit/plank z paskiem, „Barbell Curl” w opisie /pl/muscles/biceps/, uk back-squat title „Back Squat”; po poprawce 7 zielonych). Zmiana istniejącego testu za zgodą właściciela (28.11.2026, „Test pilnuje braku (Rekomendowane)”, KO-153): tests/z31-wyglad.test.mjs — wyjątek dla metryki ≠ powtórzenia z asercją BRAKU paska tempa; asercje dla powtórzeń bez zmian. tests/z34-zasieg (opis kategorii = szablonyKategorii(ctx.data…)) pozostaje spójny dzięki polu na ćwiczeniach.
- Środowisko: pełny `npm test` równolegle ubijany przez limit pamięci (jak w BQ3); uruchamiany z `--test-concurrency=1`. Wynik pełny i CI: patrz PRZEKAZANIE.
- Propozycja do backlogu aplikacji Trening: sprawdzić, czy aplikacja pokazuje tempo powtórzenia przy ćwiczeniach na czas (plank, dead-hang) — tylko opis, bez zmian tutaj.

# Stan agenta — BQ4: ramka z3/z7 w 8 językach wg nazw z aplikacji, pokrycie zapasu en (09-lokalizacja, build)

Aktualizacja: 2026-11-28 · gałąź `strona/ramka-terminy` (od `strona/integracja-start` @ 58ae378, SHA zgodny) · polecenie: docs/koordynacja/polecenia/BQ4.md (repo trening, gałąź koordynacja)

- a) Przywrócone wersje sprzed 58ae378 (`4f08073`) dla 9 zdań (z3: cs sk ro de et; z7: et el ko sl). Te teksty = terminy zalecane ze słownika aplikacji (`.cache/dane/slownik-terminow.json`): przerwa = Pauza/Pauza/Pauză/Pause/Paus; plan (tygodnia) = Πρόγραμμα/플랜/Načrt/Plaan. z3 el/ko/sl i z7 cs/sk/ro/de bez zmian (nie kolidowały). Pojęcia „plan tygodnia” w słowniku nie ma jako osobnego id; użyto id `plan`.
- b) Strażnik: czerwony na tych zdaniach (17 trafień: dzien_wolny, pauza_treningu, faza_pauza × z3; plan_subskrypcji × z7), potem 17 wyjątków w `WYJATKI` z komentarzem grupy i powodem nazywającym oba pojęcia, zielony (3/3). Logika i asercje testu bez zmian.
- c) Nowy test w tests/z40-poprawki.test.mjs: kopia `ctx.ui.de` bez „wynik” → `listPage` daje angielski tekst z `lang="en"`, liczby n/m; kontrola: nietknięty de bez `lang="en"`. Czerwony po zepsuciu zapasu w src/pages.mjs (zmiana cofnięta), zielony po cofnięciu. Istniejącego testu nie zmieniono.
- d) Przegląd API: szacunek opus 1,20 USD (górna granica 1,70; sonnet 0,60) — powyżej spodziewanych 0,5, bo workflow przegląda całe src/ui (98 tys. tokenów wejścia), nie 17 zdań; uruchomiono na opus (decyzja „analogia, do weta”). Run szacunku 46159846782, run płatny 46159918705, batch msgbatch_01WwD4Pn2D3bVvrB2c6qM2tB, koszt rzeczywisty 0,39 USD (zaksięgowane: wydatki.json 32,86 z 80). 0 uwag do zdań ramki z3/z7. Poza ramką: 1 krytyczna (et families.forearm „Käsivarred” = ręce, nie przedramiona → „Küünarvarred”) — NAŁOŻONA; 8 średnich i 9 niskich nienałożonych (et: bench_press, overhead_press, leg_machine, chest_press_machine…; ro cable_row/cable_press „helcometru”; sl lunge „klop→podest”; cs, sk, de, el niskie) — do decyzji.
- e) docs/55-plan-startu.md: Z-33 i Z-34 → zrobione, 2026-11-28, dowód: integracja @ 58ae378, tests.yml 46156099923 (success). Test plan-startu 9/9. tests/z33-prawne-ramka.test.mjs: oznaczenie „CZEKA Z-33” zostało tylko w komentarzu (linia 3) i niewykorzystanym imporcie `CZEKA` (linia 7); wywołań `CZEKA(` brak — komentarz nieaktualny, założeń testu nie zmieniano.
- Zakres 9, nie 17 zdań: 17 to liczba kluczy wyjątków (zdanie × pojęcie), zmienionych zdań jest 9.

## 9 zdań przed (58ae378 / BQ3) → po (BQ4)
| zdanie | przed (58ae378) | po (BQ4) |
|---|---|---|
| cs z3 | Po odškrtnutí série se spustí odpočítávání odpočinku. | Po odškrtnutí série se spustí odpočet pauzy. |
| sk z3 | Po odškrtnutí série sa spustí odpočítavanie odpočinku. | Po odškrtnutí série sa spustí odpočítavanie pauzy. |
| ro z3 | După ce bifați o serie, pornește cronometrul de odihnă. | După ce bifați o serie, pornește cronometrul pentru pauză. |
| de z3 | Sobald du einen Satz abhakst, läuft der Timer für die Erholung. | Sobald du einen Satz abhakst, läuft der Timer für die Pause. |
| et z3 | Kui märgid seeria tehtuks, algab puhkeaja loendus. | Kui märgid seeria tehtuks, algab pausi loendus. |
| et z7 | Mallidest saad koostada nädalakava või lasta mõne valiku põhjal luua mallid ja kava. | Mallidest saad koostada nädalaplaani või lasta mõne valiku põhjal luua mallid ja plaani. |
| el z7 | Από τα πρότυπα φτιάχνεις το εβδομαδιαίο πλάνο ή δημιουργείς πρότυπα και πλάνο με βάση λίγες επιλογές. | Από τα πρότυπα φτιάχνεις το εβδομαδιαίο πρόγραμμα ή δημιουργείς πρότυπα και πρόγραμμα με βάση λίγες επιλογές. |
| ko z7 | 루틴으로 주간 계획을 짜거나, 몇 가지 조건만 정해 루틴과 계획을 자동으로 만들 수 있습니다. | 루틴으로 주간 플랜을 짜거나, 몇 가지 조건만 정해 루틴과 플랜을 자동으로 만들 수 있습니다. |
| sl z7 | Iz predlog sestavite tedenski spored ali pa predloge in spored ustvarite na podlagi nekaj izbir. | Iz predlog sestavite tedenski načrt ali pa predloge in načrt ustvarite na podlagi nekaj izbir. |

## Koszt API: 32,86 z 80 USD (start 32,47; ta sesja 0,39)

## Decyzje (analogia, do weta)
1. Przegląd na opus mimo szacunku 1,20 USD (> 0,5): jakość et/sl/ko ważniejsza, koszt rzeczywisty 0,39.
2. Nałożona tylko 1 krytyczna poprawka spoza ramki; średnie i niskie czekają na decyzję (poza zakresem BQ4).

## Propozycje
- U źródła (repo Trening, słownik aplikacji): zakazy pojęć pauza_treningu, faza_pauza, dzien_wolny (cs/sk/ro „pauz”, de „Pause”, et „paus”) trafiają w termin zalecany pojęcia przerwa; plan_subskrypcji zakazuje „plaan/πρόγραμμ/플랜/načrt”, które są terminami zalecanymi pojęcia plan. Poprawka: zawęzić wzorce (np. wymagać kontekstu treningu lub dodać wyklucz) albo zmienić termin zalecany jednego z pojęć. Tylko opis, bez zmiany tutaj.
- Zatwierdzić et/ro/sl średnie poprawki u rodzimych użytkowników.

## Otwarte
- Brak przeglądu człowieka (przegląd modelu go nie zastępuje).
- Komentarz „CZEKA Z-33” w tests/z33-prawne-ramka.test.mjs do usunięcia przez koordynatora.

---

# Stan agenta — BQ3: scalenie z integracją, przekład kluczy UI w 33 językach (09-lokalizacja, build)

Aktualizacja: 2026-11-28 · gałąź `strona/liczba-mnoga-el` (start 190f564; scalone `strona/scalenie-prawne` 6885fd1 i `main` e97094e) · polecenie: docs/koordynacja/polecenia/BQ3.md (repo trening, gałąź koordynacja)

- a) Scalenie: konflikty tylko STAN-AGENTA.md (oba stany) i docs/przeklad/wydatki.json (suma wpisów obu stron). `main` scalił się bez konfliktów; źródło „ui”, enOther i test zrodlo-ui (linia src/ui w workflowach) zostają. Testy celowane 340/340.
- b) Test `tests/ui-bez-zapasu-en.test.mjs` (czerwony przed: 627 braków = 33×19). Przekład: run 46150028188 (szacunek 1,69 USD, rzeczywiście 0,89), nałożono 627 tłumaczeń. Przegląd całych plików src/ui w dwóch przebiegach (run 46150551150, 46150558592; 1,87 USD), 287 poprawek nałożonych: docs/przeklad/przeglad-ui-2026-11-28.md.
- c) Formy `countLine` (18 języków) objęte tym samym przeglądem (19 uwag, nałożone); osobny przebieg niepotrzebny.
- Koszt: wydatki.json = 32,47 z 80 USD (start sesji: 29,72 wg pliku po scaleniu; koordynator podał ok. 28,9 — rozbieżność 0,8 USD do wyjaśnienia).
- Zmiany istniejących testów (opis): z34-przeklad-ui — fixtura `kopia()` przywraca stan „czeka na przekład” dla de i ja (asercje bez zmian); z40-poprawki 002 — fallback angielski sprawdzany warunkowo, bo de ma już „wynik”. Test straznik-terminy NIE zmieniony (KO: koordynator).
- Strażnik terminów (po przeglądzie): 17 zdań ramki.z3 (przerwa: cs, sk, ro, de, et) i ramka.z7 (plan tygodnia: el, et, ko, sl) przeformułowane ręcznie, bo słownik jest sprzeczny: dla „przerwa” zaleca „Pauza/Pause/paus”, a pojęcia dzien_wolny, faza_pauza, pauza_treningu zakazują „pauz…”; podobnie „plan” (zalecany Načrt/Plaan/플랜/Πρόγραμμα) vs zakaz w plan_subskrypcji. Prompt dostaje słownik (blokPromptu), ale sprawdzenie odpowiedzi jest bramkowane polskim źródłem (wykrywaj), więc API nie widziało konfliktu. Zdania: z3 cs „odpočítávání odpočinku”, sk „odpočítavanie odpočinku”, ro „cronometrul de odihnă”, de „Timer für die Erholung”, et „puhkeaja loendus”; z7 el „πλάνο”, et „kava”, ko „계획”, sl „spored” (maszynowe, Sonnet, do przeglądu człowieka). Przywrócone 2 teksty sprzed przeglądu (ja families.sled_throw, uk families.hip_abd_add), bo ich wyjątki w teście strażnika inaczej byłyby nieużywane.
- docs/teksty/ramka/<kod>.json: martwe w buildzie, ale z33-ramka-przeklad i zrodla (źródło ramka) na nich stoją; usunięcie wymaga przepisania testu — zostawione, zgłoszone.
- Przegląd człowieka nie odbył się (tylko przegląd modelu). Lokalnie `build.test`/`jezyki-podglad` kończą SIGKILL (pamięć), sprawdza CI.
- Propozycje: zatwierdzić 24 krytyczne poprawki u rodzimych użytkowników najpierw dla sl, lv, ru, zh-Hant.

---

# Stan agenta — BQ2: domknięcie przeglądów tłumaczeń i licznika (09-lokalizacja, build)

Aktualizacja: 2026-11-28 · gałąź `strona/liczba-mnoga-el` (start bb10f4d; scalone `strona/integracja-start` b5d8db4 i `main` dbf4233) · polecenie: docs/koordynacja/polecenia/BQ2.md (repo trening, gałąź koordynacja)

## Zrobione
- a) Przegląd ramki (33 języki): batch msgbatch_01JtRNeh2fxFNEB65r9MyED7, run 46137398803, 0 krytycznych; 12 poprawek nałożonych skryptem (docs/przeklad/przeglad-ramka-2026-11-28.md); koszt rzeczywisty 0,57 USD (szacunek zlecenia 3,80 był zawyżony); testy ramki zielone.
- b) Przegląd szablonów cs, hr, sl, lv: msgbatch_016a8sMRukZNoccnuZsPmU7p, run 46141711071, 0,09 USD; 1 poprawka niska (sl) nałożona; tests/liczba-mnoga.test.mjs zielony dla 35 języków.
- c) KO-147 P3: `ui.countLine` z formami wg Intl.PluralRules w 18 językach (+ en). Test tests/liczba-mnoga-napisy.test.mjs czerwony (18 języków) → zielony. Przekład: msgbatch_01R3pxmosuVwH3q6UinC2Vj6 (run 46140513113), 0,23 USD. Opis i obejście (workflow nie czyta src/ui): docs/przeklad/przeglad-szablony-liczba-mnoga-2026-11-28.md.
- Scalono `main` (PR #8, pozycjeDlaJezyka) do gałęzi: bez niego źródło „ui” prosiło o formy few/many dla języków, które ich nie mają (test z34 „dokładnie klucze czekające”). Konflikt w rdzen.mjs rozwiązany (oba importy).
- scripts/przeklad/zrodla.mjs: angielski odpowiednik pozycji w frazie liczby mnogiej, której en nie ma (pl few/many), to forma `other` en (zapas CLDR); bez tego test z34 „pozycje z angielskim” czerwony po dodaniu form do en.
- tests/z34-przeklad-ui.test.mjs: w dwóch testach (fixtura de → ja; w teście nadpisz propozycja `countLine.other` zamiast `.few`, bo ja ma po scaleniu PR #8 tylko `other`) „napis zamiast drzewa” fixtura de → ja (de ma już formy; mechanizm i asercje bez zmian).

- CI 46143520547 (7821ef8): 513/515 zielone, 1 czerwony: sprzatanie.test „katalogi tymczasowe przez pomoc.mjs” — tests/przeklad-liczba-mnoga.test.mjs (z PR #8) używał mkdtempSync; przepisany na tmpDir() z pomoc.mjs (asercje bez zmian). Skutek scalenia main z integracją, nie zmiany BQ2.
- e) (dodatkowe, KO-147/KO-149): gałąź `strona/przeklad-zrodlo-ui` od main dbf4233 (źródło ui zamiast ramka, test tests/zrodlo-ui.test.mjs, workflowy src/ui — zmiana koordynatora 70026b7), raport SHA c26129b. Bez PR i bez scalania.

- **CI zielony: tests.yml run 46146411051 na d6ee491 (success).** Wcześniejszy run 46143520547 (7821ef8) czerwony z powodu strażnika tmpDir (naprawione).

## Koszt API (docs/przeklad/wydatki.json): 28,13 z 80 USD (start sesji 27,24; ta sesja 0,89)

## Decyzje (analogia, do weta)
1. Wszystkie 12 poprawek ramki i 1 poprawka sl nałożone (nie tylko średnie).
2. Przekład countLine tylko dla 18 języków z >1 kategorią CLDR; ja, ko, zh-Hant, vi, id, ms zostają z jednym napisem.
3. Dwa pośrednie pushe z `[skip ci]` (workflow czyta teksty tylko z gałęzi zdalnej); końcowy push bez znacznika.
4. Bez przeglądu API form countLine (~0,1 USD) — do decyzji koordynatora.

## Otwarte
- Brak przeglądu człowieka dla jakiegokolwiek języka (przegląd modelu go nie zastępuje); w lv „ieraksts” i el „Lower Back Curl” bez zmian.
- Kolejka współbieżności `przeklad-api` ma jeden slot oczekujący: kolejne zlecenie wypiera poprzednie (mój pierwszy przegląd szablonów został tak anulowany; ponowiony).
- `{dni}` (5, stała z aplikacji) i `{m}` w „wynik” zakładają liczbę ≥ 2; zmiana wartości w aplikacji wymaga formy liczby mnogiej (teoretyczne).

---
## Wcześniej (BQ)

# Stan agenta — BQ: liczba mnoga w 4 językach, test nazw, nazwy greckie, ramka (09-lokalizacja, build)

Aktualizacja: 2026-11-28 · gałąź `strona/liczba-mnoga-el` (od `strona/integracja-start` @ 074e3f8) · polecenie: docs/koordynacja/polecenia/BQ.md (repo trening, gałąź koordynacja)

## Zrobione (test czerwony przed, zielony po)
- a) `tests/liczba-mnoga.test.mjs`: każdy język z config.json × frazy z formami liczby (szablony + ui): formy wg `Intl.PluralRules`, liczby próbne 0, 1, 2, 3, 5, 11, 21, 22, 25, 101, 102, 708. Czerwony: sl bez `two`, lv bez `zero`. Zielony dla 35 języków po przekładzie API: cs/hr (zamienione many/other), sl, lv. Przekład sl/lv wymagał zmiany rdzenia (PR #8, KO-146: formy wg kategorii języka docelowego).
- b) `tests/z32-nazwy.test.mjs`: `en` = sama nazwa angielska (h1 lang="en"), gałąź „bez pliku nazw” przez opcję build `bezNazw` (src/build.mjs:44) na fixture (de), de i ja = nazwa lokalna + angielska; 0 skip; czerwony po zepsuciu gałęzi (sprawdzone).
- c) `docs/nazwy/el.json` 708/708 (batch msgbatch_01KQVj9LbwLRxZAne5oog1zZ), przegląd API (msgbatch_01Rthee1AgDCN64Tfxs9DVBU): 0 krytycznych, 57 poprawek nałożonych (docs/przeklad/przeglad-el-2026-11-28.md).
- e) ramka „w aplikacji”: źródło `docs/teksty/ramka/{pl,en}.json` (kopia ramki z src/ui), przekład 33 języków (msgbatch_014brBTYuygaYCcBK6dmK484), `build.mjs` czyta ramkę z docs/teksty/ramka dla języków bez niej w src/ui, zdjęte CZEKA('Z-33') z testu de, „Oczekujące: brak”, test `tests/z33-ramka-przeklad.test.mjs`.

## Koszt API (docs/przeklad/wydatki.json): 27,24 z 80 USD (start sesji 25,68; ta sesja 1,57)

## Otwarte
- Przegląd API ramki (33 języki, ok. 3,8 USD) zlecony workflowem, wynik NIEPRZEJRZANY ani nienałożony; przegląd szablonów po finalnym przekładzie (cs, hr, sl, lv) niezrobiony.
- `ui.countLine` w 24 językach to napis bez form (np. „{n} exercises”): poprawne tylko dla n=708; przy małych liczbach błędne; test sprawdza tylko frazy z formami.
- Wybór nazwy w lv: model użył „ieraksts” (wpis) zamiast „vingrinājums”; do przeglądu rodzimego użytkownika. Brak przeglądu człowieka dla żadnego języka (przegląd modelu go nie zastępuje).
- Przegląd el: „Lower Back Curl” zmieniony przez model na „κάμψη μέσης”; do sprawdzenia przez rodzimego użytkownika.

---
## Wcześniej (BN/BP — integracja-start)

# Stan agenta — BP: naprawa 2 czerwonych testów tests.yml #113 (08-programista, fix)

Aktualizacja: 2026-11-28 · gałąź `strona/plakietka-apple` (od 59eedd6)

## Zrobione
- CI113-1: `tests/z40-plakietka.test.mjs` używa `tmpDir()` z `tests/pomoc.mjs` zamiast `mkdtempSync`; asercje bez zmian. Przed: sprzatanie.test 5/6 (czerwony); po: z40-plakietka + sprzatanie 12/12.
- CI113-2: `src/build.mjs` usuwa `assets/plakietka/ZRODLA.json` z dist po kopiowaniu `assets/` (plik zostaje w repo). Nowy test w z40-plakietka: brak ZRODLA.json w dist, SVG są (czerwony przed poprawką). Po: z40-plakietka + straznik-dane 14/14. Strażnik bez zmian.
- Pełny `npm test`: NIE uruchomiony lokalnie (ciężki); weryfikacja przez tests.yml na SHA z gałęzi — wynik w raporcie PRZEKAZANIE.

## Decyzje (analogia, do weta)
1. Wykluczenie ZRODLA.json przez `rmSync` po `cpSync` (wzorzec jak MANIFEST.json silnika w tej samej linii), nie filtr `cpSync` ani przeniesienie pliku — najmniejszy diff, istniejący wzorzec.
2. Decyzja BN nr 3 (ZRODLA.json w dist) zastąpiona: nie trafia do dist.

---
## Wcześniej (BN)

# Stan agenta — BN: oficjalne plakietki App Store (08-programista, build)

Aktualizacja: 2026-11-28 · gałąź `strona/plakietka-apple` (od `strona/integracja-start`)

## Zrobione
- 35 oficjalnych czarnych plakietek SVG z Apple Marketing Tools w `assets/plakietka/<kod>.svg`, bajt w bajt; źródło, data i SHA-256 w `assets/plakietka/ZRODLA.json`; skrypt `scripts/plakietka-pobierz.mjs`. Opis i odwzorowania języków: `docs/teksty/plakietka-app-store.md`.
- `build()` dostał opcję `plakietkaDir` (test wariantu bez pliku). Generator bez zmian zachowania.
- `tests/z40-plakietka.test.mjs` (6 testów): komplet 35 plików, sumy niezmienione, SVG Apple, `<img alt height≥40>` + linia znaków tylko przy pliku, link tekstowy bez pliku, puste `appStoreId` = bez niczego. Czerwony przed (bez plików: padło na odczycie ZRODLA.json), zielony po.
- Zrzuty i kontrast: `pomiary/plakietka/` (pl, en; jasny, ciemny).

## Weryfikacja (stan na 09:26 UTC)
- Commit funkcji: d80df79 na `strona/plakietka-apple`. CI Tests run #113 (https://github.com/lkarwowski494/techniqueatlas/actions/runs/46129185148) w toku — wynik NIEZNANY. Lokalny `npm test` też w toku (ciężki, ~25+ min na tej maszynie); wynik niezweryfikowany. Przeszło lokalnie: tests/z40-plakietka.test.mjs 6/6.
- Źródło plików: https://toolbox.marketingtools.apple.com/api/v2/badges/download-on-the-app-store/black/<język Apple> (35 plików: pl en cs sk hu ro bg hr sl sr lt lv et uk es es-419 pt pt-BR de fr it nl sv da nb fi tr el id ms vi ru ja ko zh-Hant), odczyt 2026-11-28.

## Następny krok
1. Sprawdzić wynik CI #113 (zielony = koniec); przy czerwonym: log zadania, ocenić, czy to plakietka, czy stan wyjściowy.
2. Powtórzyć `npm run dane` + `npm test` lokalnie nie jest konieczne, jeśli CI zielone.
3. Właściciel: weto do sr/es-419; `appStoreId` przy publikacji.

## Pułapki
- `npm ci` i `npm run dane` trzeba uruchomić przed testami; zrzuty: `ATLAS_CHROME=/opt/pw-browsers/chromium node pomiary/plakietka/zrzuty.mjs`.
- Pełny `npm test` buduje stronę wielokrotnie (GB RAM, dziesiątki minut) — nie uruchamiać dwa razy równolegle.
- Pliki SVG nie wolno przeformatowywać (suma SHA-256 w teście); hr i uk bez <title> to norma Apple.

## Decyzje (analogia, do weta)
1. `sr` → plakietka angielska; `es-419` → es-mx; `nb` → no-no; `zh-Hant` → zh-tw.
2. `appStoreId` zostaje puste (ustawia właściciel przy publikacji).
3. `ZRODLA.json` trafia też do dist (cały katalog assets/ jest kopiowany) — nieszkodliwe, do ewentualnego wykluczenia.

---

---
## Wcześniej (BO i integracja)

# STAN-AGENTA (sesja BO, 28.11.2026, rola 08-programista build)
Gałąź `strona/przeklad-poprawki`. Koordynator zakończył pracę przed końcem (limit konta); CI nie sprawdzone.

## Zrobione (kod i testy: tests/przeklad-api.test.mjs, 48 testów, wszystkie zielone; nowe 15 były czerwone przed zmianą)
1. `--jezyki` / wejście `jezyki` w obu workflowach (wzorzec w powłoce i w skrypcie, kody z config.json).
2. max_tokens: grecki współczynnik 2,6; podział źródła na części > 16 000 tokenów wyjścia (przegląd 30 000), custom_id `pr-<źródło>-p<N>-<język>`, scalanie raportów; granica kosztu dalej z sumy max_tokens, limity 6/80 USD nietknięte.
3. Spacje: przyczyna = `v.trim()` w parsujOdpowiedz (nie model). `zachowajSpacje` + zdanie w obu promptach + poprawki przeglądu.
4. Istniejące tłumaczenia pomijane (tylko brakujące pozycje), `--nadpisz` / wejście `nadpisz` (tylko przekład).
5. Licznik z gałęzi tekstów: `--wydatki-galaz`, scalanie po batch_id, nigdy nie obniża sumy, limit tylko ze stałej.
Opis: docs/przeklad/README.md (sekcja „Zmiany 28.11.2026”).

## Wynik testów
- tests/przeklad-api.test.mjs: 48/48 zielone.
- Cały `npm test` na czystym main (przed zmianami): 118 pass, 3 fail: build.test, jezyki-podglad.test, straznicy-startu.test (niezwiązane z przekładem; przyczyna niezbadana). Pełnego zestawu po zmianach nie dokończono (przerwany).

## Zostało / następny krok
- Sprawdzić tests.yml na gałęzi po pushu; ustalić, czy 3 testy wyżej padają też w CI na main.
- Brak pomiaru rzeczywistego zapotrzebowania greki: współczynnik 2,6 i podział to hipoteza [DO USTALENIA po przebiegu el].
- PR do main otwiera koordynator; płatnych przebiegów nie uruchamiano.

## Pułapki
- `--wznow` wymaga tego samego stanu plików celów co przy wysłaniu (podział i pomijanie od nich zależą).
- Przekład domyślnie pomija istniejące: stary `el` ma szablony i prawne, brak `nazwy/el`, więc ponowienie jest tylko dla nazw.
- Ponowienie nazw el: workflow przekładu z main, `galaz_tekstow`=gałąź z tekstami, `zrodlo`=nazwy, `jezyki`=el, najpierw `tylko_szacuj`=tak (ok. 0,5 USD).

---
## Wcześniej (integracja-start)

---

# Stan agenta — BR: dwie krótkie strony prawne (08-programista, build)

Aktualizacja: 2026-11-28 · gałąź `strona/prawne-proste` (od `strona/integracja-start` @ 074e3f8)

## Zrobione (decyzje właściciela 28.11.2026 cytowane w commitach)
- Teksty: `docs/teksty/prawne/{prywatnosc,warunki}.{pl,en}.md` (55/96 słów pl, 63/119 en); stare regulamin/licencja/polityka (35 języków) usunięte.
- Kod: `src/prawne.mjs` (2 dokumenty, slugi privacy-policy i terms), stopka „© 2026 Apps4Brew, Warszawa · support@apps4brew.com” z `config.json` (prowadzacy, kontakt, rokStrony); bez TA_ADMINISTRATOR/TA_KONTAKT; S12 tylko data.
- Wsparcie: „bez subskrypcji” / „without a subscription” (src/ui, docs/teksty/ramka-w-aplikacji.md).
- Testy: `tests/prawne-proste.test.mjs` (nowy), zmienione z powodu decyzji: z33-prawne-ramka, z33-moduly, z34-przeklad-ui, straznik-sekrety (mailto/e-mail), figura-przegladarka (404 dopuszcza mailto:).
- Lokalnie `npm test`: 246/253 zielone; czerwone: build.test i jezyki-podglad (SIGKILL — też przed zmianami), z30 (todo bez CZEKA — naprawione), 404 (naprawione).

## Przekład i przegląd API (zrobione)
- Przekład 33 języków (tylko dokumenty `prawne`: `prywatnosc`, `warunki`): run 46141591575, batch msgbatch_01Xppxh9kvx55HxRaDi9fLpM, 0,89 USD rzeczywiste, 66/66 przyjęte; nałożone `--zastosuj`.
- Przegląd API: run 46143719757, batch msgbatch_01BE4Z6eN2JurtfnzQwNaAqS, 0,70 USD; uwagi: 2 krytyczne (warunki et, zh-Hant: zawężenie zakazu bazy), 3 średnie (warunki nl, sk; prywatnosc sr), 9 niskich. Nałożone poprawki krytyczne i średnie (5 plików); niskie (el prywatnosc; es-419, fi, id, it, lt, ms, pt-BR, sl warunki) NIE nałożone — do przeglądu człowieka/natywnego (artefakt run-u wygasa 05.12.2026).
- wydatki.json: łącznie 27,26 z 80 USD (poprzednio 25,68 + 0,89 + 0,70).
- Teksty prawne nie były czytane przez prawnika (decyzja właściciela 13: nie zlecamy).
- Klucze UI (prawne.nav/privacy/terms, wsparcie.w2) w 33 językach: angielski zapas z lang="en"; przekład źródła `ui` robi BQ2 po dodaniu źródła na main (KO-148).

## Propozycje / otwarte
- Nieużywany klucz `ui.rights` (stopka bierze dane z config.json) — usunąć w BQ2.
- Na main zostały stare tłumaczenia regulamin/licencja-tresci/polityka-prywatnosci; ta gałąź je usuwa (scalenie przenosi usunięcie).
- Lokalnie `build.test` i `jezyki-podglad` kończą SIGKILL (pamięć kontenera, występowało też przed zmianami); w CI zielone.

---
## Wcześniej

# Stan agenta — BL: poprawki po audycie wyglądu Z-40 (08-programista, build)

Aktualizacja: 2026-11-28 · gałąź `strona/z40-poprawki` (od `strona/z40-audyt-wygladu` @ 6b78851)

## Zrobione (każde: test akceptacyjny czerwony przed, zielony po; `tests/z40-poprawki.test.mjs`, `tests/z40-przewijanie.test.mjs`)
- 001 nagłówek: zawijanie marki, podtytuł znika w nagłówku < 22rem (zapytanie kontenera); przy teście 35 języków wyszły jeszcze: wykaz, `.grupy`, przyciski figury, linki stopki — `overflow-wrap`/`minmax(0,1fr)` w `komponenty.css`. 35 języków × 3 strony: 0 px.
- 002 licznik `p.wynik` (aria-live, aria-atomic) na liście i stronach filtra, aktualizowany w `szukaj.js`; klucz UI `wynik` (pl, en).
- 003 przycisk animacji bez `aria-pressed`; 004 podpis figury = „rysunek schematyczny”; 005 przyciski błędów: tekst = nazwa bez kropki, `aria-label` „Pokaż częsty błąd: …”; 006 stopka: bieżący + angielski + „wszystkie języki (N)”; 007 wykaz w zapytaniu kontenera (35rem); 008 `a.jezyk` min-height 44 px; 011 design-spec dostosowany do tekstu strony.
- 009 plakietka: `assets/plakietka/<język>.svg` (od właściciela) → `<img alt height=44>`; brak pliku → zwykły link tekstowy + UWAGA w budowaniu; linia znaków Apple (`appleZnaki`) tylko przy grafice. Instrukcja: `docs/teksty/plakietka-app-store.md`. Apple, odczyt 28.11.2026, https://developer.apple.com/app-store/marketing/guidelines/.
- Pomiary: `pomiary/z40/` (40 widoków: axe 0, przewijanie 0 px przy 320 px/200%).

## Decyzje (analogia, do weta)
1. KO-138 (koordynator): wariant (a) ze spadkiem do (b); pliki Apple tylko od właściciela po akceptacji licencji.
2. 007: próg wykazu jako zapytanie kontenera `.arkusz` 35rem (≈ dawne 640 px), bo `@media` w em nie skaluje się z ustawieniem tekstu w teście 200%.
3. 011: zostaje tekst stały „Jak zrobić to ćwiczenie?”; design-spec poprawiony (opcja b raportu).
4. Dodatkowo w systemie `overflow-wrap:anywhere` i `minmax(0,1fr)` (reszta przewijania wykryta testem 35 języków).
5. Istniejące testy zmienione z powodem (komentarze): figura-przegladarka, petla-jednokierunkowa (podpis → linia), hreflang i jezyki-podglad (stopka), z31 i z34-przeklad-ui (nowe klucze UI).

## Nie zrobione
- 010 (OG i opis na listach, stronach prawnych, 404; 180 ćwiczeń bez figury): wymaga zasobu graficznego i decyzji właściciela (`[DO USTALENIA]`, design-spec §10 pkt 4).
- Przyjęte zgłoszenia (`[hidden]`, `.widoki`, `.drobne`, `.tekst-prawny`, `p.odp`) nie przeniesione z `src/css.mjs` do systemu — zadanie roli 04 (fix).
- Przekład kluczy `wynik`, `wszystkieJezyki`, `appleZnaki` na 33 języki: przekład API (`docs/teksty/ui-do-przekladu-z33.md`).

---
## Wcześniej (Z-34, sesja BJ)

Aktualizacja: 2026-11-28 · gałąź `strona/z34-zasieg` (od `strona/integracja-start` @ 7a8dcb4)

## Zrobione
- **Z-34 wg A1–A15** (15 testów `tests/z34-zasieg.test.mjs` bez `CZEKA`, zielone):
  - tytuły, opisy, nagłówki-pytania `h2` i krótka odpowiedź (`p.odp`) z szablonów Z-22 dla pl i en (`ctx.sz` w `src/build.mjs`, `src/pages.mjs`); inne języki: dotychczasowe zachowanie do czasu przekładu szablonów;
  - `/`: `WebSite` JSON-LD, opis witryny, `og:site_name` (A6); linki wewnętrzne na adres kanoniczny — już były (test z31), bez zmian (A5);
  - ikona PNG 96/192 + `apple-touch-icon.png` (assets/, kopia w korzeniu dist) (A7);
  - `og:*`, `og:image` = `assets/podglad/<slug>.png`, `WebPage.primaryImageOfPage` (A8, A9, A11); 528 PNG 1200×630, 64 kolory, ≤ 16 KB, razem 6,3 MB, generator `scripts/podglad.mjs` (Chromium + ImageMagick, ręcznie), skróty w `src/podglad-skroty.json`, test świeżości w `tests/z34-indexnow-podglad.test.mjs`;
  - `robots.txt` wg KO-130 przy `indeksowanie=true` (`UCZENIE_MODELI` w `src/build.mjs`); przy `false` bez zmian;
  - mapy witryny: `<lastmod>` = data commitu aplikacji z PIN.json (`npm run dane` zapisuje `.cache/dane/data-wydania.json`), bez changefreq/priority (A13);
  - IndexNow: `config.json → indexNowKlucz`, plik `<klucz>.txt` w korzeniu dist, `scripts/indexnow.mjs` (próba na sucho; wysyłka tylko z `--wyslij`, ręcznie po publikacji i zgodzie; niczego nie wysłano).
- **Z-33 NISKIE**: niepełny blok ramki/wsparcia spada w całości na angielski z `lang="en"` (bez „undefined”); parytet kluczy UI sprawdza podklucze (`brakujacePodklucze`).
- **Źródło `ui`** w `docs/przeklad/zrodla.json` (zastąpiło `ramka`); test `tests/z34-przeklad-ui.test.mjs`. W trakcie wykryto i naprawiono: `countLine` (pl: 4 formy liczby mnogiej, de/ja/en: jeden napis) — bez poprawki przebieg prosiłby o formy few/many, a `zastosuj` zastąpiłby napis drzewem (utrata `countLine` → „undefined”); `zastosuj` zachowuje wcięcie istniejącego pliku (src/ui: 2 spacje).

## Decyzje (analogia, do weta)
1. KO-137 (koordynator, do weta): wizualnie ukryty `<img>` rysunku usunięty (B4, czytnik ekranu, `<figure>`). Obraz ćwiczenia: `og:image`, `WebPage.primaryImageOfPage` i `<image:image>` w mapach witryny (strony z rysunkiem); test A8 dostosowany z powodem (czerwony przed zmianą). Zgłoszenie do roli 04 o `.wizualnie-ukryte` na `<img>` odpada.
2. Obrazki podglądu commitowane w repo (6,3 MB), nie generowane przy budowaniu (budowanie zostaje bez przeglądarki; test świeżości pilnuje zgodności z danymi).
3. Bez figury (180 ćwiczeń): brak `og:image` (bez sylwetek, bez logo).
4. `lastmod` jedną datą wydania dla wszystkich adresów (data commitu aplikacji z PIN.json); przy każdej zmianie PIN-u `npm run dane` odświeża.
5. Klucz IndexNow 32 znaki szesnastkowe w `config.json`: strażnik sekretów go nie łapie (wzorzec 40 znaków), więc wyjątek strażnika nie był potrzebny.
6. Zmiany istniejących testów (powody w komentarzach): `z31` regex krótkiej odpowiedzi (`<p class="odp">`, wymóg testu Z-34); `szablony.test` i `src/szablony.mjs` — nagłówek mięśni tylko przy regionach o obciążeniu ≥ 0,5 (83 ćwiczenia pl i en miały pytanie bez sekcji; doc szablony-stron 2.4 zaktualizowany); Z-34 unikalność opisów dopuszcza bliźniaki o identycznych danych (jak `szablony.test`: seated-cable-row, seated-dual-cable-row); `przeklad-api` lista źródeł (`ui` zamiast `ramka`).

## Otwarte
- Plan startu (`docs/55-plan-startu.md`): stan Z-34 i innych zadań ustawia koordynator (nie zmieniałem); Z-33 nadal ma 1 test oczekujący (ramka w języku podglądu de — wymaga przekładu API).
- `appStoreId` puste, dane administratora/kontakt (TA_ADMINISTRATOR, TA_KONTAKT), `dataObowiazywania` — jak w Z-33.
- Po zmianie PIN.json: `npm run dane`, potem `node scripts/podglad.mjs` (ATLAS_CHROME=<chromium>), commit zmienionych PNG i `src/podglad-skroty.json`.
- Zgłoszenie do roli 04: `p.odp` (uzupełnienie w `src/css.mjs`).
- `zastosuj` pomija węzeł, który język ma jako napis (countLine), także z `--nadpisz`.
