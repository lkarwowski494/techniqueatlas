# Search Console 27.11–16.12.2026: spadek od 12–13.12 i aktualizacja analizy

Rola: `seo-geo`, 16.12.2026. Dokument uzupełnia `docs/seo-geo-analiza-2026-12-16.md` (numery znalezisk 1–7) i `docs/seo-geo-wiedza.md` (numery „W x.y”).

## Dane

Eksporty od właściciela z 16.12.2026. Pliki CSV nie są w repo, tutaj tylko rachunek na nich.

- **Skuteczność**, typ „Sieć (tekstowe)”, 27.11–16.12:
  - wykres dzienny;
  - Zapytania i Strony: po 1000 wierszy, czyli limit eksportu;
  - Kraje (196), Urządzenia;
  - Wygląd w wyszukiwarce: pusty.
- **Indeksowanie → Strony**: zrzut ekranu.
- **Ustawienia → Statystyki indeksowania**: wykres dzienny, hosty, odpowiedzi, cele, typy Googlebota, typy plików.

Sumy kontrolne:
- wykres: 72 882 wyświetlenia i 61 kliknięć;
- Kraje: suma ta sama;
- Strony: 1000 adresów, 59 602 wyświetlenia (pomoc GSC 7576553: suma po stronach różni się od sumy po usłudze, „differences in aggregation (property vs. page)”);
- Zapytania: 1000 wierszy, 33 393 wyświetlenia. Reszta to zapytania anonimowe albo spoza limitu.

Sprawdzenia własne (curl, 16.12 ok. 20 UTC):
- Wszystkie 1000 adresów z eksportu Strony są w obecnych mapach witryny (13 091 adresów; `comm` = 0 różnic). Wyświetlenia nie pochodzą ze stron `noindex` ani z adresów usuniętych.
- Losowa próbka 150 adresów z map: 0 stron z `noindex`.
- Strony z największą liczbą wyświetleń zwracają 200 i mają poprawny kanoniczny.

Źródła odczytane 16.12.2026:
- Google Search Status Dashboard: https://status.search.google.com/incidents/AXrqxXXdtSjj3672ux7X (core update) i https://status.search.google.com/incidents/heo3hA3QQ3rnMjqxFW5z (spam update).
- Pomoc Search Console: https://support.google.com/webmasters/answer/7576553 (raport Skuteczność), https://support.google.com/webmasters/answer/7042828 (liczenie wyświetleń i pozycji), https://support.google.com/webmasters/answer/9679690 (Statystyki indeksowania).

## 1. Dzień po dniu: wyświetlenia a pobieranie przez robota

Daty w Search Console są liczone w czasie pacyficznym.

| Data | Wyświetlenia | Śr. pozycja | Kliknięcia | Żądania robota | Czas odp. (ms) | Zdarzenie |
|---|---|---|---|---|---|---|
| 28.11 | 0 | — | 0 | 2 762 | 95 | |
| 29.11 | 158 | 24,9 | 1 | **31 703** | 110 | pierwsze pobranie całości |
| 30.11 | 2 985 | 26,5 | 3 | 638 | 153 | |
| 01.12 | 7 246 | 31,5 | 3 | 67 | 175 | |
| 02.12 | 6 031 | 29,4 | 6 | 60 | 129 | **start core update (grudzień 2026)** |
| 03.12 | 5 998 | 28,9 | 5 | 18 | 55 | wdrożenie 2e4246d |
| 04.12 | 6 489 | 31,2 | 2 | 42 | 81 | |
| 05.12 | 6 437 | 34,3 | 6 | 33 | 77 | |
| 06.12 | 6 976 | 34,4 | 2 | 4 861 | 48 | |
| 07.12 | 6 366 | 27,9 | 7 | 1 671 | 61 | |
| 08.12 | 4 955 | 29,1 | 7 | 4 321 | 56 | **spam update 08.12 00:29 – 09.12 04:43 PT** |
| 09.12 | 4 817 | 29,6 | 4 | 1 062 | 63 | |
| 10.12 | 4 327 | 27,2 | 6 | 825 | 62 | |
| 11.12 | 3 542 | 27,8 | 6 | 336 | 66 | |
| 12.12 (sob.) | 2 994 | 28,0 | 1 | 119 | 65 | |
| 13.12 (niedz.) | 1 166 | 51,9 | 1 | 1 635 | 82 | |
| 14.12 | 1 173 | 56,6 | 0 | 1 178 | 57 | wdrożenie 3085c9e, 20:40 UTC |
| 15.12 | 1 125 | 55,5 | 1 | 413 | 70 | |
| 16.12 | 97 | 40,2 | 0 | — | — | dane niepełne, wdrożenie 5b3af1d |

Spadek ma dwie fazy:
- **08–12.12:** wyświetlenia spadają stopniowo z ok. 6,5 tys. do 3,0 tys. dziennie, a średnia pozycja stoi w miejscu (27–30).
- **13.12:** jednego dnia wyświetlenia spadają do ok. 1,15 tys., a pozycja skacze do ok. 55.

Rachunek mieszanki:
- 01–11.12: średnio 5 744 wyświetlenia dziennie na pozycji 30,4.
- 13–15.12: 1 155 dziennie na pozycji 54,7.
- Utracone ok. 4 590 wyświetleń dziennie miały średnio pozycję ok. 24. Zniknęły więc wyświetlenia z lepszych pozycji. Zostały te z dalekich.

Kliknięcia:
- 01–11.12: 54 kliknięcia, czyli 4,9 dziennie.
- 13–15.12: 2 kliknięcia przy oczekiwanych ok. 15. Przy rozkładzie Poissona prawdopodobieństwo ≤ 2 wynosi ok. 0,00005.
- Ubyło więc także **prawdziwych** wejść, nie tylko wyświetleń. Liczby są małe, ale różnica nie jest przypadkowa.

Robot a wyświetlenia — nie widać zależności:
- 03–05.12 robot prawie nie pobierał (18–42 żądania), a wyświetlenia były najwyższe.
- 13.12 robot pobierał więcej (1 635) niż w dniach przed spadkiem.
- Niska liczba z 12.12 (119) mieści się w zwykłych wahaniach. Nie jest przyczyną.

## 2. Hipotezy spadku

### H1. Zmiana algorytmu Google: core update z grudnia 2026 albo spam update — **najbardziej prawdopodobna, pewność średnia**

Dowód (Status Dashboard, odczyt 16.12.2026):
- Core update: „Released the December 2026 core update on December 2, 2026. … The rollout may take up to 3 weeks to complete.” Wpis dodany 16.12, czyli rollout trwa mniej więcej do 23.12. Ogłoszenie z 24.11 mówi o zmianach w rozumieniu „longer and more complex questions” i w personalizacji.
- Spam update: „Released the December 2026 spam update, which applies globally and to all languages.” Start 08.12 00:29 PT, „complete as of December 9”.
- Spadek zaczyna się **dokładnie 08.12**, czyli w dniu startu spam update. Uskok z 13.12 wypada w trakcie rolloutu core update.
- Na naszą stronę nie było wtedy żadnego wdrożenia: w `main` brak commitów między 2e4246d (03.12) a 3085c9e (14.12), sprawdzone `git log`. Skok pozycji na całej usłudze o ok. 25 miejsc jednego dnia i spadek prawdziwych kliknięć pasują do obniżenia oceny całej witryny.
- Serwis ma 35 języków, 27 tys. stron programatycznych i bardzo mało linków zewnętrznych. Taki profil spam update dotyczący nadużycia treści masowych (W 2.4) może dotknąć. To **przesłanka**, nie dowód. Google nie informuje o algorytmicznym obniżeniu oceny.

Przeciw:
- W fazie 08–12.12 pozycja się nie pogorszyła. Przy obniżeniu oceny pogorszyłaby się od razu.
- Nie da się z tych plików oddzielić core od spam update.

Co rozstrzyga: eksport E1 i E2 (niżej). Jeżeli **te same zapytania i strony** mają po 13.12 pozycję gorszą o ok. 20–30 miejsc, potwierdza to H1. Wtedy E4 (Ręczne działania) odróżnia działanie ręczne od algorytmu.

### H2. Wypadły zapytania sztuczne (automatyczne), które dawały dużo wyświetleń na pozycjach 7–9 — **pewne, że takie zapytania są; jako przyczyna całego spadku mało prawdopodobna**

Dowód z Zapytań: zapytania z szablonów dają razem ok. 8,9 tys. wyświetleń, na pozycji ok. 8, z 0 kliknięć.

| Szablon | Zapytania | Wyświetlenia | Śr. poz. | Przykłady |
|---|---|---|---|---|
| „X workout plan” | 9 | 3 423 | 7,7 | dips, calf raises, lunges |
| „how to do X correctly” | 6 | 2 568 | 7,7 | overhead press, sumo deadlifts |
| „benefits of X” | 2 | 751 | 8,2 | |
| „X at home” | 6 | 497 | 9,5 | |
| „X for <grupa>” (teachers, preschoolers, kids, engineers, office workers, heavy sleepers, graduate students…) | 77 | 1 318 | ok. 9 | |
| „X vs Y” bez sensu („barre vs snatch”, „hip thrusts vs clean and jerk”, „clean and jerk vs ski erg”) | 23 | 324 | 9,2 | |

- Kilkanaście tematów (overhead press, power clean, clean and jerk, dips, sumo deadlift…) zestawionych mechanicznie z listą dopisków. Tak wyglądają permutacje generowane przez narzędzia (badanie słów kluczowych, śledzenie pozycji, agenci). Ludzie tak nie szukają.
- Wyświetlenia tych zapytań skupiają się na kilku stronach en: `movements/overhead-press` (2 300 wyśw., poz. 13,3), `movements/dip` (2 193, poz. 8,7), `movements/calf-raise` (1 149), `exercises/sumo-deadlift` (1 499, poz. 11,8).
- Kraje o najlepszej pozycji i prawie bez kliknięć też wyglądają na ruch automatyczny: Rosja 5 701 wyśw. na poz. 10,2 (1 klik), Indie 4 335 na poz. 15,3 (0 klików). To przesłanka.
- Komputery: 41 tys. wyświetleń, poz. 38,9, CTR 0,05%. Telefony: 31,6 tys., poz. 21,6, CTR 0,12%. Większy udział ruchu automatycznego na komputerach jest możliwy, ale niepotwierdzony.

Przeciw (jako przyczyna całości):
- Widoczne zapytania z szablonów to ok. 8,9 tys. wyświetleń. Nadwyżka do odrobienia z 29.11–12.12 nad dzisiejszym poziomem to ok. 52 tys.
- Wypadnięcie zapytań, które nie dawały kliknięć, nie tłumaczy spadku kliknięć z 4,9 do 0,7 dziennie.
- Część spadku może pochodzić stąd. Wtedy nie jest szkodą, bo nie dotyczy prawdziwych użytkowników.

Co rozstrzyga: E1 z filtrem wyrażenia regularnego (E3).

### H3. Średnia pozycja wzrosła przez nowe zapytania na dalekich pozycjach — **wyjaśnia skok pozycji, nie spadek**

- Średnia pozycja to średnia pozycja najwyżej położonego wyniku witryny, ważona wyświetleniami (pomoc GSC 7042828: „topmost position occupied by a link to your property”).
- Skok z 28 do 55 wynika z rachunku: ubyło wyświetleń z pozycji ok. 24, zostały te z ok. 55. Nie trzeba do tego nowych zapytań.
- Hipoteza nie tłumaczy utraty ok. 80% wyświetleń ani kliknięć. Sama w sobie nie jest przyczyną, tylko skutkiem H1 albo H2.

Co rozstrzyga: E1, czyli czy po 13.12 są zapytania, których przed 13.12 nie było.

### H4. Problem techniczny strony — **odrzucona, pewność wysoka**

Wszystkie sprawdzenia wypadły dobrze:
- **Wdrożenia:** brak między 03.12 a 14.12.
- **Odpowiedzi serwera:** 99,91% to 200, 5xx 0,01%, 404 0,02%. Czas odpowiedzi w dniach spadku 57–82 ms.
- **Indeks:** liczba stron zindeksowanych (zielone słupki na zrzucie) stoi na ok. 5,77 tys. przez cały okres, także po 13.12. Strony nie wypadły z indeksu.
- **Mapy:** wszystkie 1000 stron z wyświetleniami nadal są w mapach.
- **Próbka:** 0 z 150 stron z map ma `noindex`.
- **Ten sam adres:** host www ma 51 746 żądań, host bez www tylko 9.

### H5. „Okres próbny” nowej witryny: najpierw testowe wyższe pozycje, potem ustalenie — **niepotwierdzone (opinia, szczebel 5)**

- Witryna weszła do indeksu 29–30.11, a spadek przyszedł 2 tygodnie później.
- Google nie opisuje takiego mechanizmu w dokumentacji, więc nie traktuję tego jako ustalenia.
- Dane wyglądałyby tak samo jak przy H1. Odróżni to dopiero dłuższa obserwacja: po zakończeniu rolloutu core update (ok. 23.12) i 2–4 tygodnie później.

### Czego z tych plików nie da się rozstrzygnąć

Dzienne dane są tylko dla całej usługi. Nie wiadomo więc, dla każdej z tych grup osobno, czy spadek jej dotyczy:
- rodzaje stron;
- języki;
- kraje;
- urządzenia;
- zapytania sztuczne kontra prawdziwe.

Nie da się też oddzielić core update od spam update, ani obu od H5.

## 3. Indeksowanie i robot (zrzut i Statystyki indeksowania)

- **7 317 „Strona wykryta – obecnie niezindeksowana”** = 13 091 adresów w mapach − 5 774 zindeksowanych. Google zna cały zasób map, ale ponad połowy jeszcze nie pobrał (W 2.1).
  - Z wydajnością serwera to nie ma związku. 29.11 robot pobrał 31,7 tys. adresów w jeden dzień przy 110 ms. Ograniczeniem nie jest pojemność, tylko **zapotrzebowanie** na pobieranie: postrzegany zasób i popularność (W 2.2). To wzmacnia znalezisko 2 (opcja D: linki zewnętrzne) i 6 (wartość strony).
  - **Ze spadkiem wyświetleń nie ma związku bezpośredniego:** te strony nigdy nie były w indeksie, więc nie miały wyświetleń, które mogłyby stracić. Słupki zindeksowanych nie spadły.
  - Wspólny mechanizm jest możliwy. Jeśli ocena jakości witryny spadła (H1), Google ma mniej powodów pobierać resztę. Przyrost „wykryta” od ok. 8–9.12 i spadek od 08.12 wypadają w tym samym czasie. To przesłanka, nie dowód.
- **Cele:** odświeżenie 69,6%, wykrywanie 30,4% (definicje: „Discovery: The URL requested was never crawled by Google before.”, pomoc 9679690). Robot głównie odświeża to, co już zna.
- **„Inny typ agenta” 52%:**
  - Według dokumentacji: „Another Google crawler not specified here.” (pomoc 9679690, odczyt 16.12.2026). Dokumentacja nie mówi, który to robot.
  - Kandydaci, np. GoogleOther albo narzędzie inspekcji adresów, są **niepotwierdzeni**. GitHub Pages nie daje dzienników serwera, więc nie da się tego sprawdzić. Raport ma kartę „Inny typ agenta” z przykładami adresów, ale tylko z adresami, bez nazwy robota.
  - Wniosek: tylko połowa pobrań to Googlebot wyszukiwarki (smartfony 22%, komputery 16%, zasoby 9,8%). Na pobranie przez Googlebota wyszukiwarki przypada więc mniej, niż sugeruje suma 51 tys. Nic z tym nie robimy: `robots.txt` nie powinien blokować robotów Google (W 7.5, KO-130).
- **Typy plików:** HTML 74%, JS 13%, grafika 11,5%. JS to jeden moduł 3 KB pobierany ponownie. Nie widzę problemu.
- **`noindex` na 5 719 stronach: zamierzony.**
  - Strona celowo ma 13 930 stron `noindex,follow` (398 ćwiczeń bez własnych wskazówek × 35 języków, analiza, „Dobrze, nie ruszać” 7). Google zobaczył dotąd 41% z nich.
  - Żadna strona z map nie ma `noindex` (próbka 150/150), więc nie ma sprzeczności między mapą a znacznikiem.
  - Komunikat „Weryfikacja: nie rozpoczęto” jest prawidłowy. **Nie klikać „Sprawdź poprawkę”**, bo nie ma czego poprawiać.
  - Dla pewności można przejrzeć przykłady w tym wierszu raportu (E5): wszystkie powinny być stronami ćwiczeń `/exercises/`, nie rodzin, mięśni, sprzętu ani stron głównych.
- **404 (2) i przekierowanie (1):**
  - Przekierowanie to znane `wide-grip-pulldown-behind-the-neck` (analiza, „Dobrze” 2).
  - Dwa adresy 404 — otwarte, potrzebne przykłady (E5).

## 4. Rodzaje stron, języki, kraje, urządzenia (cały okres)

| Rodzaj | Adresów w eksporcie | Wyświetlenia | Udział | Śr. poz. | Kliknięcia |
|---|---|---|---|---|---|
| exercises | 831 | 44 806 | 75% | 35,2 | 52 |
| movements (rodziny) | 130 | 13 319 | 22% | 24,2 | 6 |
| muscles | 26 | 993 | 1,7% | 41,7 | 1 |
| equipment | 10 | 405 | 0,7% | 48,1 | 1 |
| strony główne / wykazy | 6 | 194 | 0,3% | — | 2 |

Rozkład pozycji (wyświetlenia po stronach):

| Pozycja | Udział wyświetleń |
|---|---|
| 1–10 | 8,6% |
| 10–20 | 22% |
| 20–50 | 49% |
| > 50 | 20% |

Języki:
- en: 56% wyświetleń (33,6 tys.), tylko 5 kliknięć (CTR 0,015%).
- Pozostałe 33 języki: 26 tys. wyświetleń i **56 z 61 kliknięć (92%)**, CTR ok. 0,2%, czyli 14 razy więcej.
- Najlepiej wypadają: zh-hant (poz. 15,2, 6 klików), cs (poz. 11,0, 5), lv (5 klików z 63 wyświetleń), hu (4), bg, ro, tr, ja (po 2).
- Języki duże poza en mają dużo wyświetleń na słabych pozycjach: es 3,8 tys. (poz. 36,6), it 3,5 tys. (35,3), es-419 3,1 tys., de 3,0 tys. (47,0), fr 1,6 tys. (41,5).

Kraje:
- Kliknięcia przychodzą z małych rynków: Tajwan, Czechy, Łotwa po 5, Węgry 4.
- USA: 3,5 tys. wyświetleń na poz. 42,8, 0 kliknięć.

## 5. Co to zmienia w analizie z 16.12

**Znalezisko 1 (rodziny: tytuł obiecuje technikę, treść to lista) — zostaje WYSOKIE, zmienia się uzasadnienie.**
- Zapytania „how to do X correctly” i „X workout plan” na pozycjach 7–9 z 0 kliknięć to w większości zapytania z szablonów (H2). Ich 0 kliknięć **nie jest** dowodem słabego wyniku w wyszukiwarce, bo prawdopodobnie nie stoi za nimi człowiek.
- Znalezisko opiera się teraz tylko na niezgodności tytułu, nagłówka i treści (W 4.1, 4.2, 4.4, 7.2). To argument niezależny od tych danych.
- Pomiar KO-202 należy liczyć bez zapytań z szablonów (filtr E3).

**Znalezisko 2 (indeksowanie) — zostaje WYSOKIE, opcja B (wycięcie języków) słabnie.**
- 92% kliknięć pochodzi spoza en, z małych języków na dobrych pozycjach. Wycięcie języków „bez popytu” zabrałoby właśnie te kliknięcia. B odradzam.
- Statystyki indeksowania pokazują, że ograniczeniem jest zapotrzebowanie, nie pojemność serwera. Rekomendacja A + D wzmocniona.
- Opcja C (mniej linków do stron `noindex`) bez zmian, do oceny w styczniu.

**Znalezisko 3 (`lastmod`) — bez zmian.** Wdrożenie 14.12 przesunęło `lastmod` wszystkich adresów na 07.12 naraz, co tylko potwierdza problem.

**Znalezisko 4 (Bing / IndexNow) — rośnie znaczenie danych z Bing jako grupy kontrolnej.** Jeśli w Bing nie ma spadku od 08–13.12, to dodatkowy dowód na H1 (zmiana po stronie Google). Wysyłka IndexNow nadal tylko za zgodą.

**Znalezisko 5 (mięśnie i sprzęt) — rekomendacja B (czekać) potwierdzona.**
- Te strony mają 1,4 tys. wyświetleń na pozycjach 42–48. Nie ma tu pozycji ≤ 10, które uzasadniałyby wariant A teraz.
- Mają też nowe zadanie: są **grupą kontrolną** dla KO-202. Te same szablony, nie zmienione 16.12. Nie ruszać ich do oceny KO-202.

**Znalezisko 6 (strony ćwiczeń, treść własna) — zostaje ŚREDNIE.**
- Gdyby H1 okazała się spam update (nadużycie treści masowych), znalezisko 6 rośnie do WYSOKIEGO.
- Decyzje dotyczące stron ćwiczeń dalej wymagają zgody właściciela.

**Znalezisko 7 (zaufanie) — bez zmian.**

**Kolejność po aktualizacji:** 1, 2, 6 (warunkowo w górę), 3, 4, 5, 7.

**Ocena KO-202 i eksperymentu opisów (ZB-058) jest zakłócona:**
- Rollout core update trwa do ok. 23.12, a poziom bazowy zmienił się 13.12.
- Porównania „przed/po” na całej usłudze są bezwartościowe.
- Porównywać trzeba grupy w tym samym czasie:
  - rodziny (zmienione) kontra mięśnie i sprzęt (bez zmian);
  - pary eksperymentu opisów między sobą.
- Najlepiej liczyć od 24.12 i bez zapytań z szablonów.

## 6. Zapytania-śmieci: co to jest i co z nimi robić

Co to jest:
- To zapytania z szablonów: „X for teachers”, „for preschoolers”, „for heavy sleepers”, „X vs Y” bez sensu, „X workout plan”, „how to do X correctly”.
- Najbardziej prawdopodobne źródło: automatyczne narzędzia, które wysyłają do Google permutacje słów kluczowych. Ocena: przesłanka z kształtu danych, nie ustalenie.
- Search Console liczy wyświetlenie, gdy wynik jest na bieżącej stronie wyników (pomoc 7042828: „an impression is counted whenever an item appears in the current page of results”). Nie odróżnia ludzi od narzędzi.

Co robić:

| Opcja | Na czym polega | Kompromis |
|---|---|---|
| A (rekomendacja) | Nic na stronie. W raportach odfiltrowywać je wyrażeniem regularnym (E3), żeby nie zaniżały CTR i nie zakłamywały pozycji. | Zero ryzyka. Pomiar uczciwszy. |
| B | Dopasować tytuły i opisy do tych zapytań („workout plan”, „benefits of”). | Odradzam. Optymalizacja pod ruch, za którym nie stoi człowiek. Strona nie ma planów treningowych ani treści o korzyściach (zasady merytoryczne). |
| C | Próbować je blokować. | Niewykonalne: to wyszukiwania w Google, nie wejścia na naszą stronę. |

## 7. Eksporty, które rozstrzygną hipotezy (dla właściciela, krok po kroku)

**E1. Porównanie zapytań i stron przed i po spadku (rozstrzyga H1, H2, H3):**
1. Search Console → **Skuteczność** → **Wyniki wyszukiwania**.
2. Na górze kliknij **Data** → karta **Porównaj** → **Niestandardowe**. Pierwszy zakres: 01.12.2026–11.12.2026. Drugi: 13.12.2026–15.12.2026 (albo do najnowszego pełnego dnia). Kliknij **Zastosuj**.
3. Nad wykresem zaznacz wszystkie cztery pola: Kliknięcia, Wyświetlenia, CTR, Pozycja.
4. Przycisk **Eksportuj** (prawy górny róg) → **Pobierz plik CSV**. Plik zawiera karty Zapytania, Strony, Kraje, Urządzenia i Dni z obu okresów.

**E2. To samo tylko dla stron rodzin i dla mięśni i sprzętu (grupa kontrolna KO-202):**
1. W tym samym widoku: **+ Dodaj filtr** → **Strona** → **Adresy URL zawierające** → `/movements/` → Zastosuj → Eksportuj.
2. Zmień filtr na `/muscles/` → Eksportuj.
3. Zmień filtr na `/equipment/` → Eksportuj.

**E3. Zapytania z szablonów osobno (rozstrzyga H2):**
1. W tym samym widoku porównania: **+ Dodaj filtr** → **Zapytanie** → **Niestandardowe (wyrażenie regularne)**.
2. Wklej: `workout plan|correctly|benefits of|at home| for | vs ` → Zastosuj.
3. Eksportuj.
4. Ten sam filtr z opcją **Nie pasuje do wyrażenia regularnego** → Eksportuj.

**E4. Działania ręczne i bezpieczeństwo (odróżnia algorytm od kary ręcznej):**
1. Menu po lewej: **Bezpieczeństwo i ręczne działania** → **Ręczne działania**.
2. Zrzut ekranu. Oczekiwane: „Nie wykryto problemów”.
3. To samo dla **Problemy dotyczące bezpieczeństwa**.

**E5. Przykłady z Indeksowania:**
1. **Indeksowanie** → **Strony** → kliknij wiersz „Strona wykluczona za pomocą tagu noindex” → **Eksportuj**.
2. To samo dla wierszy „Nie znaleziono (404)” i „Strona zawiera przekierowanie”.

**E6. Bing jako grupa kontrolna:**
1. Bing Webmaster Tools → **Search Performance**, ostatnie 30 dni.
2. Zrzut wykresu kliknięć i wyświetleń. Jeżeli w Bing nie ma spadku od 08–13.12, to dowód na zmianę po stronie Google.

**Terminy:** E1–E4 od razu. E1 i E2 powtórzyć po 24.12, po zakończeniu rolloutu core update, z okresem po: 24.12–07.01.
