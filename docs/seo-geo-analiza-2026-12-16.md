# Analiza SEO i GEO strony techniqueatlas (16.12.2026)

Rola: `seo-geo`. Zadanie właściciela z 16.12.2026 (etap 2). Baza wiedzy, na którą powołują się numery „W x.y”: `docs/seo-geo-wiedza.md`.

Dane:
- build `dist/` z treścią main @ 5b3af1d: 27 056 plików `index.html`, 35 języków;
- strona na żywo (curl 16.12.2026 ok. 19:05 UTC): `en/movements/squat/` bajt w bajt równa `dist/`, mapa `sitemap-en.xml` taka sama;
- kod `src/`;
- Search Console: tylko liczby z dziennika koordynacji (repo trening, `docs/koordynacja/stan.md`, wpis 14.12.2026, 18:45 UTC). Świeżego eksportu nie miałem — lista raportów do pobrania jest w „Pytaniach otwartych”.

Pomiary zrobiłem skryptami jednorazowymi (Python na `dist/`, poza repo). Opis metody jest przy każdym znalezisku.

Poprzednie badania strony (`docs/badanie-indeksowania-2026-11-01.md`, `docs/badanie-zasiegu-2026-11-27.md`, A1–A15 i B1–B9) zostały wdrożone i ich nie powtarzam. Wszystko, co jest zgodne z wiedzą z 16.12, trafiło do listy „Dobrze, nie ruszać”.

## Liczby wyjściowe

| Wielkość | Wartość | Skąd |
|---|---|---|
| Strony HTML w `dist/` | 27 056 | `find dist -name index.html` |
| Strony z `noindex` | 13 930 (51%) = 398 ćwiczeń × 35 języków | `grep -l noindex` |
| Adresy w mapach witryny | 13 091 = 374 × 35 + 1 | suma `<loc>` w `sitemap-*.xml` |
| W indeksie Google | 5 774 (44% map), liczba rośnie | stan.md 14.12 |
| „Wykryto – obecnie nie zindeksowano” | 7 317 (= reszta map) | stan.md 14.12 |
| Wyświetlenia / kliknięcia 27.11–14.12 | 70,7 tys. / 60 (CTR ok. 0,08%) | stan.md 14.12 |
| Pozycje stron ćwiczeń en (pary eksperymentu, 29.11–02.12) | ok. 12–37 | `src/eksperymenty.json` → `bazaEn` |

Wniosek ogólny: dziś najbardziej ogranicza **indeksacja** (56% adresów z map nie zostało jeszcze pobranych) i **pozycja** (strony ćwiczeń są głównie na 2.–4. stronie wyników). Tytuły i opisy mają mniejsze znaczenie. Pod jednym wyjątkiem: strony rodzin są na pozycjach 7–9, tam o kliknięciu decyduje wynik i zgodność strony z zapytaniem (znalezisko 1).

---

## Znaleziska według wpływu

### 1. Strony rodzin po KO-202: tytuł i opis obiecują technikę, a nagłówek i treść to sama lista (WYSOKI wpływ, realne)

**Co:**
- Od 16.12 tytuł brzmi „How to do squats: 25 variations”.
- Opis brzmi „Technique for squats: setup, movement and common mistakes for 10 of 25 variations … Start with: Back Squat, Barbell Hack Squat.”
- `<h1>` dalej brzmi „Exercises: Squats”.
- Treść główna to tylko tabela 25 nazw z grupą mięśni i sprzętem. Nie ma na stronie ani zdania o technice.
- „Start with” występuje tylko w `meta description` i `og:description` (2 trafienia w pliku), nie w treści.
- Tak samo jest w innych językach, np. de: tytuł „Kniebeugen richtig ausführen…”, a `<h1>Übungen: Kniebeugen`.

**Dowód:**
- `dist/en/movements/squat/index.html`; to samo na żywo (`cmp` = identyczne).
- `src/pages.mjs:174`: `title = fill(ui.exercisesIn, …)` dla `<h1>`.
- `src/pages.mjs:178–180`: `<title>` z szablonu `sz?.tytul`, a w treści tylko `<h1>${title}</h1>` + `wykaz(...)`.

**Dlaczego to ogranicza:**
- Google buduje tytuł wyniku także z `h1` i głównego widocznego tytułu. Przepisuje tytuły nietrafne i takie, przy których nie ma jasnego tytułu głównego (W 4.1, 4.2).
- Fragment w wyniku powstaje głównie z treści strony (W 4.4). Przy zapytaniu „how to do squats” strona nie daje odpowiedzi, więc obietnica z opisu w wyniku może się nie pojawić. Użytkownik, który wejdzie, wraca do wyników.
- AI Overviews i Copilot cytują treść, która odpowiada na pytanie (W 7.2, 8.2). Sama lista nazw się do tego nie nadaje.
- Efekt KO-202 (ocena po 2–4 tyg.) może więc wyjść słabiej, niż wynika z samej zmiany tytułu.

**Realność:** realne. Dotyczy 43 rodzin × 35 języków = 1 505 stron indeksowanych, czyli tych, które jako jedyne mają pozycje 7–9.

**Opcje:**

| Opcja | Na czym polega | Zysk | Koszt / ryzyko |
|---|---|---|---|
| A | `<h1>` = tytuł z szablonu („How to do squats: 25 variations”). Pod nim 1–2 zdania z liczb, które już są w opisie: „Technique (setup, movement, mistakes) for 10 of 25 variations; start with …”, z linkami do ćwiczeń z „Start with”. W tabeli oznaczyć ćwiczenia z kompletem techniki. | Tytuł, nagłówek, opis i treść mówią to samo. Kliknięcie prowadzi do odpowiedzi w 1 ruchu. Bez nowego tekstu merytorycznego: tylko liczby i nazwy z danych. | Nowe teksty UI × 35 języków (przekład API, ok. 2 USD wg szacunku z 14.12). Zmiana stron rodzin w trakcie oceny KO-202: zmiana tego samego rodzaju, więc ocena zostaje spójna. |
| B | A plus blok „Ogólne wskazówki dla tego ruchu” na stronie rodziny, z istniejących wskazówek wzorca ruchu. Dziś te wskazówki są widoczne tylko na stronach ćwiczeń z `noindex` (np. `en/exercises/axle-deadlift/`, sekcja „General tips for this movement”). | Strona rodziny realnie odpowiada na „jak robić” i nadaje się do cytowania przez AI (W 9.2: konkretne fakty). | Treść merytoryczna na nowym miejscu: rejestr twierdzeń, recenzja niezależna (zasady CLAUDE.md). Trzeba sprawdzić, że wskazówki wzorca pasują do wszystkich odmian rodziny. |
| C | Cofnąć tytuł do neutralnego („Squats: 25 variations”). | Zgodność bez nowej treści. | Odwraca decyzję właściciela KO-202 i rezygnuje z intencji „how to”. |

**Rekomendacja:** A teraz, B jako następny krok po recenzji merytorycznej. C odradzam.

**Wykonalność:**
- A: `src/pages.mjs:174` i `:180` (nagłówek i treść w jednej funkcji `filterPage`). Liczby „10 z 25” i lista „Start with” są już liczone dla opisu (`szablonyKategorii`, `src/pages.mjs:175`).
- B: wykonalność częściowo sprawdzona. Teksty wskazówek ogólnych są w danych aplikacji (`.cache/app/lib/locales/_source.json`, klucz „General tips for this movement”) i są renderowane na stronach ćwiczeń z `noindex`. Nie sprawdziłem, czy dane mają je w układzie „na rodzinę”.

### 2. Indeksacja: 56% adresów z map czeka na pobranie, a połowa wszystkich stron to `noindex` pobierany przez tego samego robota (WYSOKI wpływ, realne)

**Co:**
- 7 317 z 13 091 adresów ma stan „Wykryto – obecnie nie zindeksowano”, czyli Google zna adres, ale go nie pobrał (W 2.1).
- Na domenie jest dodatkowo 13 930 stron `noindex,follow` (398 ćwiczeń × 35 języków). Robot musi je pobrać, żeby zobaczyć `noindex`.
- Ze stron indeksowanych 28% linków wewnętrznych prowadzi do stron `noindex`. Pomiar: graf linków `en/`, adresy względne rozwiązane, średnio 18 linków na stronę.

**Dlaczego to ogranicza:**
- O tym, ile Google pobiera, decyduje popyt na pobieranie: postrzegany zasób, popularność adresów w sieci i nieaktualność (W 2.2).
- Nowa domena z niewielką liczbą linków zewnętrznych ma niski popyt. Zasób ok. 27 tys. adresów (połowa bez wartości dla indeksu) rozkłada go cieniej.
- Przewodnik Google wprost obejmuje serwisy z dużą częścią adresów w tym stanie (W 2.3).

**Realność:** realne. Liczba stron w indeksie rośnie (stan.md 14.12), więc to nie jest blokada, tylko tempo. Udziału pobrań stron `noindex` nie znam: potrzebny raport „Statystyki indeksowania” (pytanie 2).

**Opcje:**

| Opcja | Na czym polega | Zysk | Koszt / ryzyko |
|---|---|---|---|
| A | Czekać i mierzyć: co 2 tygodnie liczba zindeksowanych, plus Statystyki indeksowania (żądania dziennie, podział na odpowiedzi i cel). | Zero pracy. Nie psuje niczego, co działa. | Pełna indeksacja może zająć miesiące. Część języków bez wyświetleń długo. |
| B | Zmniejszyć liczbę języków w mapach i indeksie (`indeksujJezyki`) do tych z wyświetleniami. Pozostałe języki dostają `noindex`, jak dziś 398 ćwiczeń. | Mniejszy zasób: robot skupia się na stronach z popytem. | Utrata długiego ogona w wyciętych językach. Powrót wymaga ponownego odkrycia. Decyzja produktowa. |
| C | Zmniejszyć pobieranie stron `noindex`. Na stronach indeksowanych linkować tylko do ćwiczeń indeksowanych w sekcjach „zamienniki” i „odmiany”; strony `noindex` dostępne z wykazu „Wszystkie ćwiczenia”. | Mniej żądań robota na strony bez wartości dla indeksu. Linkowanie wzmacnia strony indeksowane. | Użytkownik widzi mniej zamienników na stronie ćwiczenia. Dotyka stron ćwiczeń, więc wymaga zgody właściciela (eksperyment opisów). |
| D | Popularność: własne, uczciwe linki zewnętrzne, np. strona aplikacji w App Store wskazuje techniqueatlas jako witrynę, a posty z roli marketing linkują do stron rodzin. | Popularność to jedyny z czynników W 2.2, na który mamy wpływ poza zasobem. | Czas właściciela. Bez kupowania linków (czarne SEO). |

**Rekomendacja:** A + D teraz. B dopiero na danych: eksport wyświetleń według krajów (pytanie 1) i Statystyki indeksowania (pytanie 2). C rozważyć przy ocenie eksperymentu w styczniu 2027 (ZB-058).

**Wykonalność:**
- B: `src/pages.mjs:89` (`indeksujJezyki` decyduje o `noindex`) i `src/pages.mjs:22` (hreflang tylko dla języków indeksowanych).
- C: wykonalność niesprawdzona (sekcja zamienników na stronie ćwiczenia).
- D: wykonalność niesprawdzona (pole w App Store Connect).

### 3. `<lastmod>` jest taki sam dla wszystkich 13 091 adresów i nie zmienił się po zmianie stron rodzin (ŚREDNI wpływ, realne, tanie)

**Co:**
- Wszystkie adresy we wszystkich mapach mają `<lastmod>2026-12-07`; to samo na żywo.
- Strony rodzin zmieniły się 16.12 (KO-202), a mapa dalej mówi 07.12.
- `lastmod` to data commitu danych aplikacji (`src/build.mjs:22–25`, `:96`), więc zmiany samej strony (szablony, układ, teksty) nigdy go nie przesuwają.

**Dlaczego to ogranicza:**
- Google używa `lastmod` tylko wtedy, gdy jest „konsekwentnie i sprawdzalnie” trafny (W 3.2).
- Bing wprost prosi o datę rzeczywistej zmiany treści adresu (W 3.3).
- Dziś robot nie dostaje sygnału, że 1 505 stron rodzin trzeba pobrać ponownie. Gdyby dostał, ocena KO-202 przyszłaby szybciej.
- Data wspólna dla całego zasobu z czasem przestaje być wiarygodna, bo zmienia się przy każdym wydaniu danych dla wszystkich stron naraz.

**Realność:** realne.

**Opcje:**

| Opcja | Na czym polega | Zysk | Koszt / ryzyko |
|---|---|---|---|
| A | `lastmod` na stronę = data ostatniej zmiany treści głównej tej strony. Odcisk (hash) treści głównej zapisany w pliku blokady w repo (wzór: `slugs.lock.json`); zmiana odcisku podnosi datę. | Trafny dla każdej strony, także przy zmianach samej strony. Zgodny z KO-135 (nigdy data budowania). | Nowy plik blokady i test. Pierwsze wdrożenie podniesie datę tylko tam, gdzie treść faktycznie się zmieniła. |
| B | `lastmod` = późniejsza z dwóch dat: wydania danych albo commitu zmiany szablonu danego rodzaju strony (rodziny, ćwiczenia, …). | Prostsze niż A. | Zgrubne: zmiana jednego słowa w szablonie przesuwa datę wszystkim stronom rodzaju. |
| C | Bez zmian. | — | Sygnał świeżości bezużyteczny. |

**Rekomendacja:** A.

**Wykonalność:** `src/build.mjs:96` (jedno miejsce tworzenia `<lastmod>`). Treść główna jest dostępna w `p.html` stron w tym samym przebiegu.

### 4. Bing (a przez niego Copilot i częściowo ChatGPT): IndexNow nigdy nie wysłany, stan indeksu nieznany (ŚREDNI wpływ, realne)

**Co:**
- Skrypt `scripts/indexnow.mjs` istnieje (wysyła tylko z `--wyslij`) i plik klucza leży w `dist/`.
- W dzienniku koordynacji jest tylko zapis z 28.11: „Nie używać teraz URL Submission/IndexNow w Bing” (stan.md:799). Nie ma żadnego zapisu wysyłki.
- Ostatni znany stan Bing (29.11, stan.md:826): mapy czytane stopniowo.

**Dlaczego to ogranicza:**
- Copilot stoi na indeksie Bing (W 8.1, przesłanki).
- ChatGPT search korzysta z partnerów wyszukiwania, w tym z Microsoftu wg polityki prywatności (W 8.3, 8.6, przesłanki).
- Bing poleca IndexNow wprost, także na potrzeby wyszukiwania z AI (W 3.3).

**Realność:** realne. Wielkość wpływu otwarta, bo brak danych z Bing Webmaster Tools (pytanie 3).

**Opcje:**

| Opcja | Na czym polega | Zysk | Koszt / ryzyko |
|---|---|---|---|
| A | Jednorazowo wysłać 13 091 adresów (2 żądania po ≤ 10 000) po zgodzie właściciela. Zgodnie z modelem pracy L-001 najpierw 1 adres, sprawdzenie w Bing, potem całość. | Szybsze pobranie przez Bing i inne wyszukiwarki protokołu. | Działanie zewnętrzne: wymaga zgody. Ryzyko praktycznie zerowe (adresy z map). |
| B | Wysyłać tylko adresy zmienione (po znalezisku 3A), ręcznie po każdym wdrożeniu. | Sygnał „co się zmieniło” zamiast całego zasobu. | Zależy od 3A. |
| C | Czekać na pobieranie Bing z map. | Zero pracy. | Wolniej. |

**Rekomendacja:** najpierw pytanie 3 (stan indeksu Bing). Jeśli zindeksowanych jest mniej niż ok. połowa: A (wejście zawężone, potem całość), a później B.

**Wykonalność:** `scripts/indexnow.mjs` (gotowy; nagłówek: „RĘCZNIE … wymaga zgody właściciela”).

### 5. Strony mięśni i sprzętu mają ten sam wzór, który u rodzin dał 0 kliknięć (ŚREDNI wpływ, realne)

**Co:**
- 17 stron × 35 języków.
- Przykłady: tytuł `Exercises: chest` (mała litera, mikroszablon „Exercises: X”), opis „65 entries, including Around the World, Band Bench Press, Barbell Guillotine Bench Press.”, `<h1>` taki sam jak tytuł.
- To dokładnie wzór sprzed KO-202 (decyzje.md, KO-202: „tytuł ‘Exercises: X’, opis ‘N entries, including …’”).

**Dowód:**
- `dist/en/muscles/chest/index.html`, `dist/en/equipment/barbell/index.html`.
- `src/pages.mjs:174–179` (ta sama funkcja `filterPage`; szablon z `szablonyKategorii` dla `group`/`equipment`).

**Dlaczego to ogranicza:**
- Mikroszablon w tytule to jeden z powodów przepisywania tytułów (W 4.2).
- Zapytania typu „chest exercises” to intencja „lista ćwiczeń na partię”, której ta strona akurat dobrze odpowiada. Tytuł i opis jej nie sprzedają.

**Realność:** realne (wyświetleń tych stron nie znam: pytanie 1).

**Opcje:**

| Opcja | Na czym polega | Zysk | Koszt / ryzyko |
|---|---|---|---|
| A | Teraz, analogicznie do KO-202: tytuł z liczbą („Chest exercises: 65, with technique for N”), opis z liczb i 2–3 przykładów z kompletem techniki. Nagłówek zgodny z tytułem (lekcja ze znaleziska 1). | Strona jest już dobrą odpowiedzią na intencję listy, więc zmiana powinna działać szybciej niż u rodzin. | Przekład 35 języków. Nakłada się w czasie z oceną KO-202, więc trudniej przypisać efekt. |
| B | Poczekać na ocenę KO-202 (ok. 2–4 tyg. od 16.12), potem przenieść to, co zadziałało. | Czysta ocena. | 2–4 tygodnie zwłoki. |

**Rekomendacja:** B, chyba że eksport z pytania 1 pokaże strony mięśni lub sprzętu na pozycjach ≤ 10 z wyświetleniami. Wtedy A.

**Wykonalność:** jak w znalezisku 1A (`src/pages.mjs:174–180`, `szablonyKategorii`).

### 6. Strony ćwiczeń: 42% treści głównej to stała sekcja o aplikacji, a treść własna strony jest mała (ŚREDNI wpływ, brzegowe; strony zamrożone, tylko opcje do zgody)

**Co** (pomiar na 310 indeksowanych stronach ćwiczeń `en`, treść `<main>` bez skryptów):
- Sekcja „In the RepsGoat app” ma medianę 151 słów, czyli 42% słów treści głównej. Ten sam tekst stoi na każdej stronie.
- Mediana: tylko 22% trójek słów strony występuje na ≤ 5 stronach (10. percentyl: 11%).
- U 173 z 311 stron najbliższa sąsiednia strona ma podobieństwo trójek słów (Jaccard) > 0,7. Pary skrajne: `standing-calf-raise` ↔ `smith-machine-calf-raise` 0,96, `seated-cable-row` ↔ `seated-dual-cable-row` 0,96.

**Dlaczego to ogranicza:**
- Google rozpoznaje duplikaty i wybiera jeden adres kanoniczny (W 1.5, 1.6).
- Prawie identyczne strony konkurują ze sobą i mogą trafić do „Duplikat, Google wybrał inny kanoniczny” albo „Pobrano – nie zindeksowano” (W 2.1).
- Nie jest to nadużycie treści masowych (W 2.4): treść jest prawdziwa, recenzowana i przetłumaczona (znalezisko „dobrze” nr 6). Mały udział treści własnej osłabia jednak ocenę wartości strony.

**Realność:** brzegowe. Strony są w indeksie i mają wyświetlenia. Skala wpływu otwarta, potrzebny raport stron wykluczonych (pytanie 2).

**Opcje (każda wymaga zgody właściciela: eksperyment opisów KO-179, ocena 2027-01 ZB-058):**

| Opcja | Na czym polega | Zysk | Koszt / ryzyko |
|---|---|---|---|
| A | Skrócić sekcję aplikacji na stronie ćwiczenia do 1–2 zdań + plakietka i link. Pełny opis aplikacji na jednej stronie („O aplikacji”). | Udział treści własnej strony rośnie z ok. 58% do ok. 85–90% (szacunek z mediany). | Mniej tekstu sprzedażowego na stronie ćwiczenia. Zmiana treści stron ćwiczeń (nie tytułów i opisów, więc eksperymentu nie psuje, ale wymaga zgody). |
| B | Dla par prawie identycznych (Jaccard > 0,9) jedna strona indeksowana, druga `noindex` z linkiem. | Mniej konkurencji wewnętrznej. | Odmiany są różnymi ćwiczeniami; użytkownik szukający odmiany nie trafi na nią z wyszukiwarki. |
| C | Bez zmian do oceny w styczniu 2027. | Czysty eksperyment. | — |

**Rekomendacja:** C do ZB-058, potem A. B odradzam: odmiany są prawdziwymi, różnymi zapytaniami.

**Wykonalność:** A: wykonalność niesprawdzona (sekcja ramki aplikacji: `docs/teksty/ramka/`, renderowanie w `src/pages.mjs`, nie wskazałem linii).

### 7. Zaufanie (E-E-A-T) i cytowanie przez AI przy anonimowych źródłach: brak strony o tym, jak powstaje i jak jest sprawdzana treść (ŚREDNI wpływ, realne)

**Co:**
- Na stronie są tylko: strona główna, wykazy, ćwiczenia, polityka prywatności i regulamin (`ls dist/en`).
- Nie ma strony „o serwisie / jak sprawdzamy treść” ani `Organization` w danych strukturalnych.
- Nazwa witryny w `WebSite` i `og:site_name` brzmi „Exercise library” (ogólna). Marka w nagłówku to „Technique Atlas” (`src/pages.mjs:15`, `:97`).

**Dlaczego to ogranicza:**
- Zasada właściciela „strona nie wymienia źródeł” jest stała i jej nie podważam.
- Bez nazwanych źródeł jedynym sygnałem wiarygodności jest opis procesu i spójna tożsamość wydawcy.
- Bing wymienia treść „sprawdzalną” jako preferowaną przez systemy ugruntowania (W 8.2).
- Badanie GEO pokazuje, że powołanie na źródła należy do najsilniejszych metod (W 9.2). Tej drogi nie mamy (W 9.5), więc tym bardziej liczą się fakty liczbowe i opis procesu.
- Ogólna nazwa witryny słabo odróżnia serwis od innych „bibliotek ćwiczeń”.

**Realność:** realne. Wpływ trudno zmierzyć bezpośrednio (przesłanki, nie ustalone).

**Opcje:**

| Opcja | Na czym polega | Zysk | Koszt / ryzyko |
|---|---|---|---|
| A | Jedna strona „Jak powstaje ta biblioteka” (35 języków): każda wskazówka przechodzi sprawdzenie w niezależnych materiałach i recenzję drugiej osoby, rysunki są recenzowane z torem ruchu, data ostatniego przeglądu. Bez nazw źródeł i organizacji. Link ze stopki. | Sygnał procesu dla ludzi i dla modeli, zgodny z decyzją o anonimowych źródłach. | Tekst wymaga sprawdzenia strażnikiem `tests/zrodla-wiedzy.test.ts` (repo trening): „nawet ogólnie” może wykluczać część sformułowań. Do decyzji właściciela, jak daleko wolno opisać proces. |
| B | A + `WebSite.name` = „Technique Atlas” z `alternateName` „Exercise library” (tłumaczone) + `Organization` na stronie `/`. | Spójna tożsamość wydawcy w wynikach i u asystentów. | Nazwa marki to decyzja właściciela (zasada „nazwa ostateczna najpierw w App Store Connect”: sprawdzić, czy „Technique Atlas” ma ten status). |
| C | Na stronie ćwiczenia widoczna data „sprawdzono: MM.RRRR” (z danych recenzji). | Świeżość i proces widoczne na każdej stronie. | Dotyka stron ćwiczeń: wymaga zgody (eksperyment). |

**Rekomendacja:** A, a B po potwierdzeniu statusu nazwy. C po ocenie eksperymentu.

**Wykonalność:** A i B: wzór strony prawnej `legal` w `src/pages.mjs:66` (ścieżka) i `WebSite` w `src/pages.mjs:97`. C: wykonalność niesprawdzona (czy dane mają datę recenzji na ćwiczenie).

---

## Dobrze, nie ruszać

1. **hreflang:** pełny i zwrotny klaster 35 języków + `x-default` na każdej stronie indeksowanej (56 wpisów, bo `es-419` jest rozpisane na kraje). Ten sam zestaw w HTML i w mapach. Strony `noindex` nie wchodzą do klastra (`src/pages.mjs:22`). Zgodne z W 1.1–1.3.
2. **Kanoniczne:** wskazują na siebie, w tym samym języku. Przekierowanie `wide-grip-pulldown-behind-the-neck` → `refresh` + kanoniczny na wykaz, poza mapą. Zgodne z W 1.5–1.6.
3. **Mapy:** 1 mapa na język (374 adresy, daleko od limitu 50 000), indeks map, `Sitemap:` w robots.txt, bez `priority` i `changefreq` (W 3.1–3.2). Zbiór adresów w mapach = zbiór stron indeksowanych.
4. **robots.txt (KO-130):** roboty wyszukiwania i cytowań dozwolone. Zakaz dotyczy tylko robotów uczenia (GPTBot, ClaudeBot, CCBot, Applebot-Extended). `Google-Extended` dozwolony. `OAI-SearchBot` i `PerplexityBot` są w grupie `*`. Zgodne z W 7.5, 8.4, 8.5. Pamiętać, że AI Overviews steruje przełącznik w Search Console (W 7.4), domyślnie włączony; nie wyłączać.
5. **Bez llms.txt, bez HowTo i FAQPage:** zgodne z W 5.1, 10.2–10.3. Dane strukturalne `WebPage` + `BreadcrumbList` + `ImageObject` na ćwiczeniach, `WebSite` na stronie głównej (W 5.4–5.5).
6. **Przekład:** treść główna przetłumaczona we wszystkich 34 językach. Udział czwórek słów wspólnych z en na 60 stronach ćwiczeń wynosi 0,4–1,4% (głównie nazwy). Strony nie są „nieprzetłumaczonymi duplikatami” (W 1.4). `es`/`es-419` i `pt`/`pt-br` się różnią i są rozdzielone hreflangiem.
7. **398 ćwiczeń bez własnych wskazówek z `noindex,follow`:** zgodne z W 2.4 (strona bez wartości dodanej nie powinna trafiać do indeksu). Nie zdejmować `noindex` bez treści własnej (por. znalezisko 2C: tylko linkowanie).
8. **Linkowanie wewnętrzne:** każda strona indeksowana `en` jest najwyżej 2 kliknięcia od `/en/` (263 na głębokości 1, 110 na 2). Każde ćwiczenie indeksowane ma ≥ 4 linki ze stron indeksowanych.
9. **Wydajność:** HTML strony ćwiczenia ok. 13–17 KB, wspólny CSS 26 KB, jeden mały moduł JS (3 KB), obrazki o stałych wymiarach. Nie widzę ryzyka dla progów CWV (W 6.1). Ustalone: CWV nie przeważą trafności (W 6.2), więc nie warto tu inwestować przed znaleziskami 1–5. Raport CWV w Search Console potwierdzi to, gdy będzie miał dane.
10. **Przekierowania:** domena bez `www` i adres bez ukośnika → 301 na postać kanoniczną.
11. **Nagłówki-pytania na stronach ćwiczeń** („How do you set up?”, „Which mistakes should you avoid?”) i liczby tempa: format dobry do cytowania (W 9.2, 8.2).

## Pytania otwarte do właściciela (eksporty, których nie mam)

1. **Search Console → Skuteczność → Wyniki wyszukiwania**, zakres 27.11–dziś. Eksport (przycisk „Eksportuj” → CSV) z kart **Strony**, **Zapytania** i **Kraje**. Służy do: znaleziska 2B (języki z popytem), 5 (pozycje stron mięśni i sprzętu), 1 (bazowe pozycje rodzin przed KO-202).
2. **Search Console → Indeksowanie → Strony**:
   - liczby i eksport przykładów dla „Wykryto – obecnie nie zindeksowano”, „Strona wykluczona za pomocą tagu noindex”, „Duplikat, Google wybrał inną stronę kanoniczną niż użytkownik” i „Pobrano – obecnie nie zindeksowano”;
   - **Ustawienia → Statystyki indeksowania**: żądania dziennie, podział według odpowiedzi i według celu (odkrywanie / odświeżanie). Służy do: znalezisk 2 i 6.
3. **Bing Webmaster Tools**: liczba stron w indeksie (Site Explorer albo raport indeksu), stan map witryny i raport **AI Performance** (cytowania w Copilot), jeśli ma dane. Służy do: znaleziska 4 i do pomiaru GEO.
4. Czy strona aplikacji w App Store ma w polu witryny lub wsparcia adres techniqueatlas.com? (Znalezisko 2D. Szukałem w stan.md i decyzje.md, nie znalazłem.)
5. Czy „Technique Atlas” to nazwa ostateczna w rozumieniu zasady z 30.10.2026 (najpierw rekord w App Store Connect)? Od tego zależy znalezisko 7B.
6. Jak daleko wolno opisać proces sprawdzania treści na stronie przy zasadzie „źródła anonimowo, nawet ogólnie” (znalezisko 7A)?
