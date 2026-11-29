# 56. Plan włączenia indeksowania dla pozostałych 33 języków

Stan: 2026-11-29 · sesja BY (analityk + 08-programista, tryb plan) · gałąź `strona/plan-jezykow` od `main` @ d6b770c · bez przebiegów płatnych, bez zmian config.json i testów.
Zlecenie: właściciel 29.11.2026 ok. 08:40 UTC wybrał „B: wszystkie 33 naraz” („B, mozesz zaczac prace zeby to wdrozyc?”). Wcześniejsze decyzje: D3 (docs/54-strona-biblioteki.md:154, :495–498: „indeksowane PL, EN i języki po przeglądzie”); „Tłumaczenie i sprawdzanie i wszystko wokół tego ma być przez API Claude”, budżet „Do 80 USD” (docs/przeklad/README.md:4).

Przebiegi lokalne tej sesji (dowody „P”):
- P1: `npm ci && npm run dane`. Wynik: eksport 35 języków, wersja 1.1.1, commit d9382db (PIN.json: tag `v1.1.1-b1042`).
- P2: `build()` z config.json bez zmian: 27 057 stron, 749 indeksowanych (pl i en po 374 plus `/`), 3 mapy, 338,8 MB, 0 ostrzeżeń.
- P3: `build()` z nadpisaniem w pamięci `indeksujJezyki = jezyki` (35); config.json bez zmian. Wynik: 13 091 stron indeksowanych (35 × 374 + 1), 36 map, największa `sitemap-zh-Hant.xml` (374 adresy, 2,4 MB), 583,1 MB, 28 773 pliki, 0 ostrzeżeń i 0 błędów strażników, ok. 174 s. Skrypt leżał w scratchpadzie sesji: build z `cfg: { indeksujJezyki: cfg.jezyki }`, a potem liczenie `pages.filter(p => p.indexable)`.
- P4: `przeglad-api.mjs --szacuj --model opus|sonnet --zgoda-koszt` uruchomione bez `ANTHROPIC_API_KEY`, więc nic nie wysłano. Wynik: 132 żądania, opus ≈ 23,63 USD (górna granica 33,62 USD), sonnet ≈ 11,82 USD (górna granica 16,81 USD).
- P5: `przeklad-api.mjs --szacuj --zgoda-koszt`. Wynik: „nic do przetłumaczenia: wszystkie wybrane pary (źródło, język) mają już tłumaczenie”.
- P6: liczenie kompletów plików (skrypt node na `docs/nazwy`, `src/szablony`, `src/ui`, `docs/teksty/prawne`) i wskazówek w `.cache/dane/atlas-<kod>.json`.

## Stan kroków (29.11.2026, sesja CA, gałąź `strona/jezyki-33`)

Decyzje właściciela 29.11.2026: KO-163 (F1 A), KO-164 (F3 B: ponowny przegląd hu, nb, sv, uk, vi; wszystkie 33 razem), KO-165 (F4 A), KO-168 (F6), KO-169 (zgoda_koszt=tak do 41 USD).

| Krok | Stan | Dowód |
|---|---|---|
| 1 szablony 35 języków + S14 | zrobione | a5d67e7; tests/szablony 284/284, tests/rozmiar 4/4; build 35 jęz.: 13 091 stron indeksowanych, 592,4 MB, 0 ostrzeżeń; docs/teksty/szablony-stron.md pkt 4a |
| 2a przegląd API ui + prawne | zrobione | f0d8f68; run 46246484328, 2,33 USD, 109 uwag (0 kryt.) nałożone; docs/przeklad/przeglad-2026-11-29.md |
| 3 ponowny przegląd hu, nb, sv, uk, vi | zrobione | run 46247589580, 1,38 USD, 53 uwagi (1 kryt.: hu „Sled Push”) — wszystkie nałożone, krytycznych nie zostaje; docs/przeklad/przeglad-2026-11-29.md |
| 5 włączenie 35 języków | zrobione w kodzie (działa po scaleniu do main) | config.json `indeksujJezyki` = 35; tests/jezyki-podglad (KO-168); docs/54 D3 dopisek; tests/build.test: hreflang z ustawień (KO-172), budżet HTML: treść ≤ 20 KB + hreflang ≤ 9 KB (KO-171; przed zmianą 1 358 z 24 815 stron ćwiczeń > 20 KB, hreflang do 8,5 KB) |
| 2b, 4 (opcjonalne) | nie robione | poza zakresem zlecenia CA |

Nazwane wyjątki w nowych asercjach dla 33 języków (tests/szablony.test.mjs; przyjęte przez koordynatora w zakresie KO-165, bo żadna asercja pl/en nie jest osłabiona):
- opis krótszy niż minimum (50, szerokość CJK = 2, KO-170): ko 2, zh-Hant 2 strony rodzaju ruchu z 2–5 ćwiczeniami — każda nazwa powtarza słowo tytułu, a zdanie z liczbami ma mniej niż minimum; vi 2 strony — dwa filtry z tymi samymi liczbami dostają przykłady nazw, bo unikalność opisu jest ważniejsza niż minimum;
- powtórzenie słowa tytułu z tekstu stałego przekładu (fi „liike/liikk”, id „gerak”, tr „egzer”, pt-BR „desen”): mechanizm nie ma zdania zastępczego; naprawa = zmiana `src/szablony/<kod>.json` i przegląd API;
- znak zapytania według pisowni: el „;”, ja i zh-Hant „？”;
- tytuł > 60 tylko, gdy sama nazwa lokalna ma > 60 znaków (reguła istniejąca, pkt 2.1 szablonów).

## a) Inwentarz treści w 33 językach

Źródła tekstów strony: docs/przeklad/zrodla.json. Jest ich cztery:
- `nazwy`: 708 pozycji;
- `szablony`: 17 kluczy;
- `prawne`: 2 dokumenty;
- `ui`: 103 klucze liści w en.

Wskazówki i opisy ćwiczeń pochodzą z eksportu aplikacji z tagu PIN (`.cache/dane/atlas-<kod>.json`).

Komplet (P6): każdy z 33 języków ma:
- nazwy 708/708;
- szablony 17/17;
- prawne 2/2;
- ui 103/103.

Wyjątek w ui: id, ms, vi, ja, ko, zh-Hant mają 101/103, bo `countLine` jest u nich jednym napisem. To poprawne, bo te języki mają jedną kategorię CLDR (docs/przeklad/przeglad-szablony-liczba-mnoga-2026-11-28.md:11).

Przekład brakujących pozycji: brak (P5).

Przeglądy API (każdy nałożony skryptem, bez przeglądu człowieka):

| Przegląd | Zakres | Uwagi | Nałożone | Dowód |
|---|---|---|---|---|
| pełny 28.11 | nazwy, szablony, prawne (stare 3 dokumenty), 33 języki (bez nazw el) | 226 (7 kryt.) | 226/226 | docs/przeklad/pelny-przebieg-2026-11-28.md:16, :59 |
| nazwy el | 708 | 57 | 57/57 | docs/przeklad/przeglad-el-2026-11-28.md:4–6 |
| szablony cs, hr, sl, lv (po nowym przekładzie) | 4 języki | 1 | 1/1 | docs/przeklad/przeglad-szablony-liczba-mnoga-2026-11-28.md:4–5 |
| prawne (nowe 2 dokumenty, BR) | 33 | 2 kryt., 3 śr., 9 nis. | 5/14 | STAN-AGENTA.md:225 |
| ramka | 33 × 9 zdań | 12 | 12/12 | docs/przeklad/przeglad-ramka-2026-11-28.md:4–6 |
| ui (całe pliki) | 33 | 287 (24 kryt.) | 287/287 | docs/przeklad/przeglad-ui-2026-11-28.md:5–7 |
| ui po zmianach ramki (BQ4) | 33 | 1 kryt., 8 śr., 9 nis. | 1/18 | STAN-AGENTA.md:28 |
| formy `countLine` (przekład) | 17 | objęte przeglądem ui | — | przeglad-ui-2026-11-28.md:5 |

Wskazówki ćwiczeń (repo aplikacji, szczegóły w b):
- 310 ćwiczeń ma własne wskazówki w każdym z 35 języków.
- W 33 językach przegląd API batch był w dniach 22.10, 28.10 i 31.10 dla zdań istniejących wtedy.
- Przegląd W-12 z 12.11 objął wybrane zdania: 96 z 516 wskazówek nowych lub zmienionych od 1.0.
- 420 nowych zdań „ustawienie i przebieg ruchu” ma tylko recenzje fal przekładu robione przez agenta.

Pozycje otwarte (nienałożone lub „do sprawdzenia przez rodzimych użytkowników”):
- prawne, uwagi niskie nienałożone (9): el (prywatność); es-419, fi, id, it, lt, ms, pt-BR, sl (warunki) (STAN-AGENTA.md:225). Artefakt przebiegu wygasa 05.12.2026.
- ui BQ4, uwagi nienałożone (8 średnich i 9 niskich): ich lista języków jest tylko w artefakcie przebiegu 46159918705 (STAN-AGENTA.md:28). STAN-AGENTA.md:54 proponuje zatwierdzić średnie poprawki et, ro, sl. **[OTWARTE: pełna lista języków; artefakt wygasa po 7 dniach od 28.11.2026]**
- Do rodzimych: pozycje z uwagami krytycznymi w hu, nb, sv, uk, vi (pelny-przebieg-2026-11-28.md:67); sk „Jumping Jacks”, cs „Atlas Stones” (STAN-AGENTA-BM.md:21); el „Lower Back Curl” (przeglad-el-2026-11-28.md:7); hr `countLine`, de/fr „Ausrüstung”/„matériel” (przeglad-ui-2026-11-28.md:8); lv „ieraksts” (STAN-AGENTA.md:104, :126); 9 zdań ramki z3/z7 w cs, sk, ro, de, et, el, ko, sl (STAN-AGENTA.md:34–43); zh-Hant „Ściąganie”/Muscle Up (repo aplikacji, docs/49-wydanie-1-1.md:93).

Tabela 33 wierszy. Każdy język ma komplet i przegląd API wszystkich źródeł strony, więc kolumny różnią się tylko uwagami. Kolumna „226” podaje uwagi z pełnego przebiegu w postaci krytyczne/średnie/niskie (pelny-przebieg-2026-11-28.md:20–54); wszystkie są nałożone. „Prawne otwarte” to nienałożone niskie z przeglądu BR.

| Język | Komplet n/s/p/ui | Przegląd API | 226 (kryt./śr./nis.) | Prawne otwarte | Do rodzimych | Wskazówki own |
|---|---|---|---|---|---|---|
| cs | tak | wszystkie 4 | 0/2/2 | — | Atlas Stones, ramka z3 | 310 |
| sk | tak | wszystkie 4 | 0/0/4 | — | Jumping Jacks, ramka z3 | 310 |
| hu | tak | wszystkie 4 | 3/4/0 | — | krytyczne (Triceps Kickback) | 310 |
| ro | tak | wszystkie 4 | 0/1/6 | — | ramka z3; ui BQ4? | 310 |
| bg | tak | wszystkie 4 | 0/19/0 | — | — | 310 |
| hr | tak | wszystkie 4 | 0/10/6 | — | countLine | 310 |
| sl | tak | wszystkie 4 | 0/6/2 | warunki | ramka z7; ui BQ4? | 310 |
| sr | tak | wszystkie 4 | 0/5/2 | — | — | 310 |
| lt | tak | wszystkie 4 | 0/4/3 | warunki | — | 310 |
| lv | tak | wszystkie 4 | 0/4/2 | — | „ieraksts” | 310 |
| et | tak | wszystkie 4 | 0/9/3 | — | ramka z3, z7; ui BQ4? | 310 |
| uk | tak | wszystkie 4 | 1/6/2 | — | krytyczna (albo) | 310 |
| es | tak | wszystkie 4 | 0/1/4 | — | — | 310 |
| es-419 | tak | wszystkie 4 | 0/1/2 | warunki | — | 310 |
| pt | tak | wszystkie 4 | 0/1/4 | — | — | 310 |
| pt-BR | tak | wszystkie 4 | 0/4/3 | warunki | — | 310 |
| de | tak | wszystkie 4 | 0/4/2 | — | Ausrüstung, ramka z3 | 310 |
| fr | tak | wszystkie 4 | 0/8/4 | — | matériel | 310 |
| it | tak | wszystkie 4 | 0/3/3 | warunki | — | 310 |
| nl | tak | wszystkie 4 | 0/3/4 | — | — | 310 |
| sv | tak | wszystkie 4 | 1/2/2 | — | krytyczna (regulamin) | 310 |
| da | tak | wszystkie 4 | 0/2/5 | — | — | 310 |
| nb | tak | wszystkie 4 | 1/3/4 | — | krytyczna (regulamin) | 310 |
| fi | tak | wszystkie 4 | 0/2/2 | warunki | — | 310 |
| tr | tak | wszystkie 4 | 0/2/4 | — | — | 310 |
| el | tak | wszystkie 4 (nazwy osobno) | 0/2/0 (+57 nazw) | prywatność | Lower Back Curl, ramka z7 | 310 |
| id | tak (ui 101, poprawnie) | wszystkie 4 | 0/2/3 | warunki | — | 310 |
| ms | tak (ui 101) | wszystkie 4 | 0/3/2 | warunki | — | 310 |
| vi | tak (ui 101) | wszystkie 4 | 1/4/3 | — | krytyczna (regulamin) | 310 |
| ru | tak | wszystkie 4 | 0/3/3 | — | — | 310 |
| ja | tak (ui 101) | wszystkie 4 | 0/0/3 | — | — | 310 |
| ko | tak (ui 101) | wszystkie 4 | 0/5/1 | — | ramka z7 | 310 |
| zh-Hant | tak (ui 101) | wszystkie 4 | 0/1/3 | — | Ściąganie, Muscle Up (aplikacja) | 310 |

Uwaga: uwagi krytyczne nb, sv i vi z pełnego przebiegu dotyczyły starego regulaminu. Te dokumenty usunięto w BR (STAN-AGENTA.md:217), a nowe przetłumaczono i przejrzano od nowa.

**Ważne ustalenie, nie tylko inwentarz.** Przetłumaczone szablony 33 języków (`src/szablony/<kod>.json`) **nie są używane w buildzie**:
- `src/szablony.mjs:7` ma `JEZYKI = ['pl', 'en']`;
- `src/build.mjs:65` liczy szablony tylko dla tych języków;
- `src/pages.mjs:295–296` mówi: „pozostałe języki — nazwa i mięśnie, do czasu przekładu szablonów przez API”;
- akapit-odpowiedź jest tylko dla pl i en (`src/pages.mjs:278`).

Strony 33 języków mają więc tytuł równy nazwie ćwiczenia i opis w postaci „nazwa: mięśnie”. To jest uboższe niż pl i en (zob. A10 w docs/badanie-zasiegu-2026-11-27.md:31). Tytuły są unikalne w każdym języku: 0 powtórzeń wśród 310 (P6). Udział nazw lokalnych różnych od angielskiej waha się od 203/310 (id) do 310/310 (bg, sr, ru, ja, ko, zh-Hant) (P6).

## b) Teksty ćwiczeń z aplikacji (lkarwowski494/trening, odczyt @ d9382db)

Liczba ćwiczeń z własnymi wskazówkami (D1: `cues.scope = own` i brak `missing`, src/pages.mjs:277) wynosi **310 w każdym z 35 języków**. Żaden język nie ma braków ani kopii angielskich wskazówek (P6: 0 identycznych z en).

Liczba stron indeksowanych na język: 374, czyli:
- 310 ćwiczeń;
- strona główna;
- lista;
- 11 stron mięśni;
- 6 stron sprzętu;
- 43 strony ruchów;
- 2 strony prawne.

Skąd to: P2, P3.

Status przeglądu w repo aplikacji:
- Rejestr języków (docs/lokalizacja/jezyki.md:11–47): każdy z 33 języków ma przekład „agent AI”. Recenzja drugim agentem: „tak” dla 26 języków, „brak zapisu” dla es-419, pt-BR, id, ms, vi, ru, ja, ko, zh-Hant. Przegląd native speakera: „niewykonany” wszędzie.
- R-010 (docs/40-lekcje.md:22) jest zamknięty 28.10.2026 przeglądem przez API (docs/16-jezyki-i-marka.md:368). Decyzja właściciela 20.10 i 21.10.2026: drugi przegląd robi „wyłącznie Claude”, a native speakerów odrzucono (docs/18-archiwum-do-30.10.md:301, K-P4-2). Kopie raportów API: docs/lokalizacja/raport-api-2026-10-22 (34 × 399 zdań, w tym 306 wskazówek), 2026-10-28 (34 × 480 zdań, „wszystkie zdania wskazówek techniki”), 2026-10-31 (ACG-003).
- Po 1.0: W-12 (docs/research/recenzje/w12-tresc-krytyczna-2026-11-12.md:10–11) przejrzał zdanie medyczne, asekurację i 96 z 516 nowych lub zmienionych wskazówek (opisy błędów, bezpieczeństwo). Nazwany wyjątek: „pozostałe 420 nowych wskazówek (ustawienie i przebieg ruchu) × 33 języki ≈ 13,9 tys. zdań” mają tylko recenzje fal przekładu (`docs/lokalizacja/do-recenzji-przekladu-*.md`). W wyniku: 2 krytyczne (nb, sv), naprawione.
- **[OTWARTE]** Ile z 310 indeksowanych ćwiczeń korzysta z tych 420 zdań bez przeglądu API: raporty API nie zawierają listy przejrzanych kluczy, więc nie da się tego policzyć bez historii repo aplikacji.
- Poprawek wskazówek nie da się nanieść w repo strony. Teksty pochodzą z tagu aplikacji (PIN.json), a skrypty przekładu strony nie mają takiego źródła (docs/przeklad/zrodla.json). Każda poprawka wymaga zmiany w repo aplikacji, nowego tagu i przepięcia PIN.

## c) Co technicznie blokuje indeksowanie języka

Mechanizm:
- `config.json` → `indeksujJezyki` steruje `robotsFor` (src/pages.mjs:87–89), flagami `indexable` (src/pages.mjs:132, :164, :177, :294, :309), hreflang w HTML (src/pages.mjs:23) i mapami (src/build.mjs:89–101).
- Mapy dodają się same: osobna `sitemap-<kod>.xml` dla każdego języka z indeksowanymi stronami, wpisana do `sitemap.xml` (src/build.mjs:100). GSC czyta indeks map, więc nie trzeba niczego zgłaszać ręcznie.
- Build z 35 językami przechodzi bez błędów strażników (P3). S6 (`checkIndexingRule`) sprawdza D1 niezależnie od języka. S13 (src/straznicy.mjs:94) sprawdza ramkę tylko w pl i en; dla innych języków nie blokuje.

Testy, które zakładają, że nie wszystkie języki są w indeksie. **Nie zmieniam ich; zmiana wymaga zgody właściciela.**
- `tests/jezyki-podglad.test.mjs:24`: `assert.ok(cfg0.indeksujJezyki.length < cfg0.jezyki.length, 'nie wszystkie języki są w indeksie bez przeglądu')`. Przy 35 językach jest czerwony.
- `tests/jezyki-podglad.test.mjs:39` i :42: `other = ALL.find(l => !idxLangs.includes(l))` daje `undefined`, a potem `other.toLowerCase()` rzuca wyjątek.
- `tests/jezyki-podglad.test.mjs:57` i :59: `add = ALL.find(...)` daje `undefined`, więc `add.toLowerCase()` też rzuca wyjątek.

Testy z jawnym pl i en w konfiguracji testu nie zależą od config.json, więc nie blokują: build.test.mjs:54, :75; hreflang.test.mjs:13; straznicy-startu.test.mjs:64, :102; z31-*, z33-*, bv-*, dostepnosc.test.mjs:32 (pełna macierz tylko pl i en). Partia 2 włączenia może dodać testy dla nowego stanu (patrz e).

Nie blokuje indeksowania, ale wpływa na jakość: szablony 33 języków nie są podłączone (a).
- Podłączenie to zmiana `src/szablony.mjs:7`.
- Obejmie `tests/szablony.test.mjs:11–13`, który iteruje po `JEZYKI`.
- Limity tytułu do 60 znaków i opisu 50–160 znaków (src/szablony.mjs:9) nie były mierzone dla 33 języków. **[OTWARTE]**

Rozmiar i limity:
- Indeksowanych stron: 749 dziś, 13 091 po włączeniu (P2, P3).
- Mapy: 374 adresy na plik, największa 2,4 MB. Limit pliku: 50 000 adresów i 50 MB (docs/54:295).
- Rozmiar witryny rośnie z 338,8 MB do 583,1 MB (+72%) przez klaster hreflang na każdej stronie (es-419 rozpisany na regiony, src/taksonomia.mjs:15). Limit Pages to 1 GB, a budżet z docs/54:365 to 700 MB z przerwaniem przy 800 MB. **Strażnika rozmiaru w kodzie nie ma** (grep `src/`, `tests/`: brak). 583 MB to 83% budżetu 700 MB.
- Czas buildu lokalnie ok. 174 s (P3). Wdrożenie Pages jest przerywane po 10 min (docs/54:207).

## d) Ryzyka

| Ryzyko | Ocena | Uzasadnienie i dowód | Zaradczo |
|---|---|---|---|
| Masowe treści z jednego szablonu (R2) | **realny** | 13 091 stron, z czego 33 × 374 to strony tego samego szablonu. W 33 językach tytuł i opis są ubogie, bez akapitu-odpowiedzi (a). Google wymienia tłumaczenie automatyczne „where little value is provided” (docs/54:310). Treść główna (310 zestawów wskazówek) jest własna i przetłumaczona, nie generowana pod frazy. | D1 zostaje; podłączyć szablony 33 języków przed włączeniem albo w tym samym PR; partie z obserwacją GSC. |
| Jakość tłumaczeń (R3) | **realny** | Przekład i przegląd robi ta sama klasa modeli; błędy skorelowane mogą przejść (pelny-przebieg-2026-11-28.md:67). 420 zdań wskazówek bez przeglądu API (b). Pozycje „do rodzimych” są otwarte (a). | Przegląd weryfikacyjny po nałożeniu; język z otwartymi krytycznymi później. |
| Duplikaty między językami | **brzegowy** | Google: wersje są duplikatami tylko, gdy treść główna jest nieprzetłumaczona (docs/54:289). 0 wskazówek identycznych z en (P6). Część nazw zostaje angielska, np. id 107/310 (P6), ale z `lang="en"`. Hreflang jest wzajemny (test jezyki-podglad:56). | Nic poza D1 i hreflang. |
| Budżet indeksowania | **teoretyczny** | 13 tys. adresów to mało wobec progów, przy których Google mówi o budżecie skanowania. **[OTWARTE: progu nie czytałem w tej sesji u źródła]** Mapy z lastmod (src/build.mjs:93). | Partie, obserwacja „Odkryto – obecnie nie zindeksowano” w GSC. |
| Ocena jakości całej domeny | **realny** | Domena ma dzień indeksowania (od 29.11.2026). Gdy 17× więcej stron trafi do indeksu naraz, a większość będzie słabsza (a), może to obniżyć ocenę także pl i en. Siły efektu nie da się zmierzyć z góry. | Partie i porównanie wskaźników GSC pl/en przed i po. |
| Rozmiar witryny (R8) | **brzegowy** | 583 MB wobec budżetu 700 MB i limitu 1 GB; brak strażnika (c). | Strażnik rozmiaru w buildzie (osobne zadanie). |

## e) Plan wdrożenia

Kroki:
0. **Decyzje właściciela** (f). Czas właściciela: kilka minut.
1. **Kod, bez API:** podłączyć szablony 33 języków (`src/szablony.mjs:7` i akapit-odpowiedź), sprawdzić limity długości i unikalność opisów; dodać strażnika rozmiaru (budżet 700/800 MB). To osobny PR z testami, który wymaga zgody na zmianę `tests/szablony.test.mjs` przez rozszerzenie `JEZYKI`. Koszt API: 0.
2. **Przegląd weryfikacyjny po nałożeniu (API strony).** Kolejność:
   - (a) `ui` i `prawne`, bo mają otwarte uwagi i ich artefakty wygasają (05.12.2026): szacunek opus 4,71 + 3,70 = 8,41 USD, górna granica 6,78 + 5,37 = 12,15 USD;
   - (b) opcjonalnie `nazwy` i `szablony` (po 226 + 57 poprawkach): opus 11,34 + 3,87 = 15,21 USD, górna granica 15,84 + 5,63 = 21,47 USD.
   Każde źródło to osobny przebieg. Górna granica `ui`, `nazwy` i ewentualnie `szablony` przekracza 6 USD, więc trzeba podzielić przebieg `--jezyki` na dwie połowy jak w BQ3 albo dać `zgoda_koszt`.
3. **Nałożenie** (lokalnie, `--zastosuj`, bez sieci) i ewentualnie mały **ponowny przegląd** tylko języków z uwagami krytycznymi (`--jezyki`, rzędu 0,1–1 USD na źródło; por. BQ2 0,09 USD).
4. **Wskazówki ćwiczeń (opcjonalne, poza repo strony):** przegląd 420 zdań lub pełny przegląd 1353 zdań na język w 33 językach przez workflow repo aplikacji, potem poprawki, nowy tag i PIN. Mój szacunek (metoda `przyblizTokeny` i założenia przeglądu z `wspolne.mjs`, 310 ćwiczeń, pl + en jako źródło): opus ≈ 20,83 USD (górna granica 27,75), sonnet ≈ 10,41 USD (górna granica 13,88). To mój rachunek, nie tryb szacunku skryptu; skrypt aplikacji może liczyć inaczej.
5. **PR włączenia:** `indeksujJezyki` i zmiana 3 asercji `jezyki-podglad` (c), za zgodą. Potem CI, scalenie i Pages. GSC odczyta nowe mapy z `sitemap.xml`; IndexNow ręcznie (`scripts/indexnow.mjs`).
6. **Obserwacja GSC** przez 2–4 tygodnie na partię: stan map, „Strony”, pl/en bez spadku.

Koszt wobec budżetu (wydatki.json: 18 wpisów rzeczywistych, suma **32,86 USD**; zapas **47,14 USD**):

| Wariant | Szacunek | Górna granica | Mieści się w 47,14? |
|---|---|---|---|
| Minimum: bez nowych przebiegów (przegląd = to, co zrobiono 28.11) | 0 | 0 | tak |
| Rekomendowany: krok 2a (opus) + 3 | ≈ 8,4 + ~1 | ≈ 13,2 | tak |
| Krok 2a+2b (opus, wszystkie 4 źródła) | 23,63 | 33,62 | tak |
| Wszystkie 4 źródła opus + wskazówki opus | 44,5 | 61,4 | **nie** |
| Wszystkie 4 źródła sonnet + wskazówki sonnet | 22,2 | 30,7 | tak |
| Krok 2a opus + wskazówki opus | 29,2 | 39,9 | tak |

Rzeczywiste koszty były dotąd niższe od szacunku:
- pełny przegląd: szacunek ≈ 10,1, wydano 9,04;
- ui: szacunek 4,69, wydano 1,87;
- ramka: szacunek 3,80, wydano 0,57.

Źródło: pelny-przebieg-2026-11-28.md:12, przeglad-ui-2026-11-28.md:4, przeglad-ramka-2026-11-28.md:3. Limity skryptu liczą jednak górną granicę (README:31), więc tabela ją pokazuje. Ceny w kodzie (wspolne.mjs:9: opus 4/20, sonnet 2/10 USD za MTok, batch −50%) są **[DO USTALENIA w dniu przebiegu]** (README:103).

Konieczne do włączenia: kroki 0, 5 i 6. Rekomendowane przed włączeniem: krok 1 (jakość R2), krok 2a (artefakty wygasają 05.12.2026). Opcjonalne: krok 2b i krok 4.

## f) Decyzje dla właściciela

**F1. Czy przegląd modelu wystarcza jako „przegląd” z D3?**
- A: tak. Kompromis: zgodne z decyzją 27.11 („wszystko przez API Claude”) i z precedensem aplikacji (K-P4-2, R-010 zamknięte przeglądem Claude); ryzyko błędów skorelowanych zostaje.
- B: nie, wymagany rodzimy użytkownik dla każdego języka. Kompromis: wyższa jakość, ale brak ludzi i terminu, więc w praktyce 33 języki zostają z noindex.
- C: A plus rodzimy użytkownik tylko dla pozycji z listy „do rodzimych” (a), bez blokowania włączenia.
- **Rekomendacja: A** (zgodne z wcześniejszymi decyzjami właściciela). D3 w docs/54:154 dopisać jako „przegląd = przegląd API Claude”, z datą.

**F2. Jednym PR wszystkie 33 czy partiami?**
- A: jeden PR, 33 naraz (wybór z 29.11). Kompromis: najszybciej (jedna zmiana testów, jeden przegląd), ale 17× więcej stron naraz i trudno przypisać spadek do języka.
- B: dwie partie, np. 16 języków z najmniejszą liczbą otwartych pozycji, a po 2 tygodniach GSC pozostałe 17. Kompromis: wolniej o 2–3 tygodnie, ale ryzyko domeny (d) jest kontrolowane.
- **Rekomendacja: A, jeśli najpierw wejdzie krok 1** (szablony). Bez kroku 1: B. Właściciel wybrał już „wszystkie naraz”; ta rekomendacja tylko wiąże ją z krokiem 1.

**F3. Co z językiem bez kompletu tekstów lub z otwartymi uwagami krytycznymi?**
- Dziś żaden język nie ma braków (a), więc pytanie dotyczy tylko uwag.
- A: włączać wszystkie, otwarte pozycje poprawiać po fakcie. Kompromis: zasięg od razu.
- B: wstrzymać hu, nb, sv, uk, vi do ponownego przeglądu API języków z krytycznymi uwagami (krok 3). Kompromis: kilka dni zwłoki, ok. 1 USD.
- **Rekomendacja: B** (tania kontrola zamiast żadnej).

**F4. Szablony 33 języków przed włączeniem?**
- A: tak, krok 1 przed PR włączenia. Kompromis: kilka godzin pracy agenta i jedna zmiana testu (zgoda).
- B: włączyć bez nich. Kompromis: szybciej, ale tytuł i opis 12 tys. stron to sama nazwa i mięśnie (R2).
- **Rekomendacja: A.**

**F5. Przegląd wskazówek ćwiczeń z aplikacji (krok 4)?**
- A: nie teraz. R-010 jest zamknięte, a W-12 objął zdania najbardziej szkodliwe przy błędzie.
- B: przegląd 420 zdań bez przeglądu API: sonnet, górna granica ≈ 14 USD, plus wydanie aplikacji (tag i PIN).
- C: B na opus, górna granica ≈ 28 USD.
- Kompromis: B i C podnoszą jakość treści głównej, ale wymagają nowego wydania aplikacji i zjadają zapas.
- **Rekomendacja: A teraz, B po obserwacji GSC.** Do ustalenia: czy budżet 80 USD obejmuje też przebiegi w repo aplikacji.

**F6. Zmiana założeń `tests/jezyki-podglad.test.mjs:24, :39, :57`?**
- A: zastąpić test „nie wszystkie w indeksie” testem nowego stanu (wszystkie języki w mapach i hreflang, :39 i :57 na fixture z podzbiorem języków). Asercje mechanizmu zostają.
- B: zostawić jeden język poza indeksem, żeby test przechodził bez zmian. Kompromis: sztuczne, ale bez zmiany testów.
- **Rekomendacja: A.**

## g) Czas

Praca agenta:
- krok 1: ok. 2–4 h (kod, testy, pomiar limitów);
- krok 2 i 3: ok. 1–2 h (zlecenie, odbiór, nałożenie, księgowanie);
- krok 5: ok. 1 h;
- krok 4 (opcjonalny): ok. 3–5 h w repo aplikacji plus wydanie.

Na co się czeka:
- batch API: zwykle do kilkudziesięciu minut na przebieg, maksymalnie 24 h;
- tests.yml przy każdym pushu: pełny przebieg w CI, czas nieznany (lokalnie pełnego `npm test` nie uruchamiam, WG-24);
- Pages: kilka minut;
- GSC: dni do tygodni.

Czas właściciela:
- decyzje F1–F6: ok. 10 min;
- zgoda na zmianę testów;
- uruchomienie workflowów płatnych, jeśli nie deleguje: po ok. 5 min na przebieg;
- przegląd GSC po 2 tygodniach: ok. 10 min.
