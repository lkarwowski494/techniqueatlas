# Baza wiedzy SEO i GEO (stan na 16.12.2026)

Rola: `seo-geo` (definicja w repo trening, `.claude/agents/seo-geo.md`). Zadanie właściciela z 16.12.2026: „otwórz nową rolę, która wyszkoli się w byciu SEO i GEO, a później przeanalizuje naszą stronę pod względem pozycjonowania”.

Zasady zapisu:
- Każda teza ma oznaczenie: **ustalone** (dokumentacja wyszukiwarki lub usługi mówi wprost), **przesłanki** (badania, pomiary niezależne, relacje prasy branżowej z cytatem z firmy), **mit / niepotwierdzone** (brak potwierdzenia u źródła albo źródło przeczy).
- Przy każdej tezie: adres, data odczytu, cytat najwyżej 1–2 zdania (w oryginale, po angielsku). Wszystkie źródła przeczytane 16.12.2026 narzędziem pobierającym stronę; strony dokumentacji Google nie pokazały daty ostatniej zmiany — tam „bez daty strony”.
- Prasa branżowa i blogi agencji SEO to szczebel 5 (opinia): tylko jako wskazówka, oznaczone.
- SEO i GEO zmieniają się szybko: wpis starszy niż ok. 6 miesięcy sprawdzić u źródła przed decyzją.

## 1. Strony wielojęzyczne: hreflang, kanoniczne, język

| # | Teza | Stan | Źródło (odczyt 16.12.2026) | Cytat |
|---|---|---|---|---|
| 1.1 | Każda wersja językowa musi wymieniać siebie i wszystkie pozostałe (linki zwrotne); bez tego Google może zignorować adnotacje. | ustalone | https://developers.google.com/search/docs/specialty/international/localized-versions | „Each language version must list itself as well as all other language versions.” |
| 1.2 | `x-default` — strona dla użytkowników, których język nie pasuje do żadnej wersji. | ustalone | j.w. | „The reserved x-default value is used when no other language/region matches the user's browser setting.” |
| 1.3 | Hreflang w HTML, w nagłówku HTTP i w mapie strony — trzy metody równoważne dla Google. | ustalone | j.w. | „The three methods are equivalent from Google's perspective.” |
| 1.4 | Google **nie** rozpoznaje języka strony z `hreflang` ani `lang` — rozpoznaje z treści. Strona z nieprzetłumaczoną treścią główną (np. tylko przetłumaczony szablon) jest duplikatem. | ustalone | j.w. | „Google doesn't use hreflang or the HTML lang attribute to detect the language of a page.” / „Localized versions of a page are only considered duplicates if the main content of the page remains untranslated.” |
| 1.5 | Kanoniczny adres przy klastrze hreflang wskazuje stronę w tym samym języku; Google woli adresy będące częścią klastrów hreflang. Kanoniczny między językami — błąd. | ustalone (zakaz między językami — wniosek z zalecenia) | https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls | „make sure to specify a canonical page in the same language, or the best possible substitute language if a canonical page doesn't exist for the same language.” |
| 1.6 | `rel=canonical` to silny sygnał, nie polecenie; zalecany kanoniczny wskazujący na siebie. | ustalone | j.w. | „Do include a rel="canonical" link on the canonical page itself (also known as a self-referential canonical).” |
| 1.7 | Bing traktuje hreflang jako słaby sygnał; mocniejsze: `content-language` (meta lub nagłówek), `lang`, linki i ruch. | przesłanki (wypowiedź pracownika Bing w relacji prasy; brak oficjalnej strony Bing przeczytanej) | https://www.seroundtable.com/bing-hreflang-weak-signal-30099.html (szczebel 5) | — (nagłówek relacji: „Bing: Hreflang A Weak Signal For Us”) |

## 2. Indeksowanie dużych serwisów programatycznych i jakość

| # | Teza | Stan | Źródło | Cytat |
|---|---|---|---|---|
| 2.1 | „Wykryto – obecnie nie zindeksowano” = Google zna adres, ale go jeszcze nie pobrał (często odłożone, by nie przeciążyć serwisu). „Pobrano – nie zindeksowano” = pobrał i zdecydował nie dodawać. | ustalone | https://support.google.com/webmasters/answer/7440203 | „The page was found by Google, but not crawled yet.” |
| 2.2 | Zapotrzebowanie na pobieranie zależy m.in. od „postrzeganego zasobu”, popularności (adresy popularniejsze w sieci pobierane częściej) i nieaktualności. Duplikaty marnują czas pobierania. | ustalone | https://developers.google.com/search/docs/crawling-indexing/large-site-managing-crawl-budget | „URLs that are more popular on the Internet tend to be crawled more often to keep them fresher in our systems.” |
| 2.3 | Przewodnik o budżecie pobierania dotyczy serwisów 1 mln+ stron albo 10 tys.+ stron zmienianych codziennie, ale też serwisów z dużą częścią adresów „wykryte – nie zindeksowane”. | ustalone | j.w. | „Medium or larger sites (10,000+ unique pages) with very rapidly changing content (daily)” |
| 2.4 | Nadużycie treści masowych (scaled content abuse): wiele stron tworzonych głównie po to, by manipulować rankingiem, a nie pomagać. Przykłady obejmują generowanie AI „bez wartości” i automatyczne przekształcenia, **w tym tłumaczenie**, gdy daje mało wartości. | ustalone | https://developers.google.com/search/docs/essentials/spam-policies | „Scaled content abuse is when many pages are generated for the primary purpose of manipulating search rankings and not helping users.” |
| 2.5 | Treści z pomocą AI są dozwolone; spam to wiele stron bez wartości dodanej. Google wymaga sprawdzenia faktów i metadanych (tytuł, opis, dane strukturalne, alt). | ustalone | https://developers.google.com/search/docs/fundamentals/using-gen-ai-content | „It is critical to manually factcheck and review all AI-generated content for accuracy and trustworthiness before publishing.” |
| 2.6 | Wniosek dla stron programatycznych: o ryzyku decyduje wartość dla czytelnika na każdej stronie (unikalna treść główna), nie sama automatyzacja ani tłumaczenie maszynowe. | przesłanki (wniosek z 2.4–2.5 i 1.4, nie cytat) | — | — |

## 3. Mapy stron

| # | Teza | Stan | Źródło | Cytat |
|---|---|---|---|---|
| 3.1 | Limit: 50 MB (bez kompresji) albo 50 000 adresów na plik. | ustalone | https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap | „All supported formats limit a single sitemap to 50MB (uncompressed) or 50,000 URLs.” |
| 3.2 | Google używa `lastmod` tylko, gdy jest konsekwentnie i sprawdzalnie trafne; `priority` i `changefreq` ignoruje. | ustalone | j.w. | „Google ignores <priority> and <changefreq> values.” |
| 3.3 | Bing: pełna mapa strony, `lastmod` tylko przy realnej zmianie treści (nie czas wygenerowania mapy), IndexNow do zgłaszania zmian w czasie rzeczywistym — także na potrzeby wyszukiwania z AI. | ustalone (blog Bing, 31.07.2025) | https://blogs.bing.com/webmaster/July-2025/Keeping-Content-Discoverable-with-Sitemaps-in-AI-Powered-Search | „Avoid setting lastmod to the time your sitemap was generated unless the content on that URL was actually updated.” |
| 3.4 | Dla dużych serwisów: `lastmod` przy zmienionej treści pomaga ponownemu pobraniu. | ustalone | https://developers.google.com/search/docs/crawling-indexing/large-site-managing-crawl-budget | „If your site includes updated content, we recommend including the <lastmod> tag.” |

## 4. Tytuły i opisy

| # | Teza | Stan | Źródło | Cytat |
|---|---|---|---|---|
| 4.1 | Google tworzy „title link” automatycznie z wielu źródeł: `<title>`, główny widoczny tytuł, `h1`, `og:title`, tekst kotwic, linki przychodzące, `WebSite`. | ustalone | https://developers.google.com/search/docs/appearance/title-link | „Content in <title> elements” (pierwsza pozycja listy źródeł) |
| 4.2 | Najczęstsze powody przepisania: tytuły w połowie puste, nieaktualne, nietrafne, mikroszablon (długi tekst zmieniający się o jeden element), brak jasnego tytułu głównego, **niezgodny język/pismo**, powtórzona nazwa serwisu. | ustalone | j.w. | „Long text in the <title> element that varies by only a single piece of information.” |
| 4.3 | Długość tytułu nie jest wymieniona jako powód przepisania — Google tylko przycina. Limity znaków to konwencja branżowa. | ustalone (brak na liście) / limit znaków: konwencja | j.w. | „truncated in Google Search results as needed” |
| 4.4 | Fragment (snippet) powstaje głównie z treści strony; meta opis — gdy lepiej streszcza. Identyczne opisy na wielu stronach nie pomagają; opisy generowane programowo są dopuszczone i zalecane w dużych serwisach, jeśli czytelne i zróżnicowane. Brak limitu długości opisu. | ustalone | https://developers.google.com/search/docs/appearance/snippet | „Snippets are primarily created from the page content itself.” / „There's no limit on how long a meta description can be.” |

## 5. Dane strukturalne

| # | Teza | Stan | Źródło | Cytat |
|---|---|---|---|---|
| 5.1 | HowTo jest wycofane (od 13.09.2023 bez wyników rozszerzonych, także na komputerze). FAQ — tylko dobrze znane, autorytatywne serwisy rządowe i zdrowotne. | ustalone | https://developers.google.com/search/blog/2023/08/howto-faq-changes | „As of September 13, Google Search no longer shows How-to rich results on desktop, which means this result type is now deprecated.” |
| 5.2 | Galeria danych strukturalnych Google (odczyt 16.12.2026) nie zawiera HowTo ani FAQ; zawiera m.in. Article, Breadcrumb, Organization, Video, Image metadata, Q&A, Discussion forum. | ustalone | https://developers.google.com/search/docs/appearance/structured-data/search-gallery | „The actual appearance in search results might be different.” |
| 5.3 | 2025: dwie fale wycofań mało używanych typów (czerwiec i listopad 2025), bez wpływu na ranking; lista z listopada znana z prasy, nie z wpisu. | ustalone (fakt wycofania) / przesłanki (lista z listopada) | https://developers.google.com/search/blog/2025/06/simplifying-search-results ; https://developers.google.com/search/blog/2025/11/update-on-our-efforts | — |
| 5.4 | Dane strukturalne nie są wymagane do funkcji AI w wyszukiwarce Google, ale warto je dalej stosować. | ustalone | https://developers.google.com/search/docs/appearance/ai-features | „it's a good idea to continue using it as part of your overall SEO strategy.” |
| 5.5 | Dla strony z ćwiczeniami: pożytek realny ma `BreadcrumbList` (okruszki w wyniku), `WebSite`/`Organization` (nazwa serwisu), `ImageObject`/metadane obrazu; `HowTo`/`FAQPage` nie dają wyniku rozszerzonego — mogą zostać jako opis znaczeniowy, ale nie są dźwignią. | przesłanki (wniosek z 5.1–5.2) | — | — |

## 6. Core Web Vitals i wrażenia ze strony

| # | Teza | Stan | Źródło | Cytat |
|---|---|---|---|---|
| 6.1 | Progi „dobre”: LCP ≤ 2,5 s, INP < 200 ms, CLS < 0,1. | ustalone | https://developers.google.com/search/docs/appearance/core-web-vitals | „strive to have an INP of less than 200 milliseconds.” |
| 6.2 | CWV są używane przez systemy rankingowe, ale nie gwarantują pozycji; trafność ma pierwszeństwo; gonienie idealnego wyniku „tylko dla SEO” to zwykle zły wydatek czasu. | ustalone | https://developers.google.com/search/docs/appearance/page-experience | „Google Search always seeks to show the most relevant content, even if the page experience is sub-par.” |

## 7. GEO — Google: AI Overviews i AI Mode

| # | Teza | Stan | Źródło | Cytat |
|---|---|---|---|---|
| 7.1 | Nie trzeba żadnych specjalnych plików, znaczników ani Markdown; obowiązują zwykłe praktyki SEO. | ustalone | https://developers.google.com/search/docs/appearance/ai-features | „You don't need to create new machine readable files, AI text files, markup, or Markdown to appear in Google Search.” |
| 7.2 | Warunek bycia linkiem źródłowym: strona zindeksowana i uprawniona do fragmentu (snippet). Brak gwarancji. | ustalone | j.w. | „a page must be indexed and eligible to be shown in Google Search with a snippet.” |
| 7.3 | „Query fan-out”: model wysyła wiele powiązanych zapytań równolegle — strona może być cytowana za odpowiedź na pytanie poboczne, nie główne. | ustalone (definicja) | j.w. | „A set of concurrent, related queries generated by the model to request more information.” |
| 7.4 | Udział w AI Overviews / AI Mode / Discover AI kontroluje przełącznik w Search Console (domyślnie włączony, od 31.08.2026 dla wszystkich), niebędący sygnałem rankingu reszty wyszukiwarki. | ustalone | https://support.google.com/webmasters/answer/16908024?hl=en | „isn't used as a ranking or inclusion signal affecting other parts of Search.” |
| 7.5 | `Google-Extended` (robots.txt) dotyczy trenowania i ugruntowania modeli Gemini poza wyszukiwarką; nie wpływa na obecność ani ranking w Google Search i **nie** steruje AI Overviews/AI Mode. | ustalone | https://developers.google.com/crawling/docs/google-extended | „Google-Extended doesn't impact a site's inclusion in Google Search” |
| 7.6 | Kontrola fragmentów (`nosnippet`, `max-snippet`, `data-nosnippet`) ogranicza fragmenty, a przez warunek 7.2 — także użycie w AI. | ustalone (kontrolki) / przesłanki (skutek dla AI, wniosek z 7.2) | https://developers.google.com/search/docs/appearance/snippet | — |

## 8. GEO — Bing / Copilot, ChatGPT, Perplexity

| # | Teza | Stan | Źródło | Cytat |
|---|---|---|---|---|
| 8.1 | Bing w lutym 2026 przepisał wytyczne dla webmasterów: obejmują Copilot i ugruntowanie (grounding), nazywają GEO; masowe treści „bez nadzoru i redakcji” jako nadużycie; zalecane strony o jednym temacie z kluczową informacją u góry. | przesłanki (relacja prasy z cytatem; strona wytycznych Bing nie dała się odczytać narzędziem — wymaga JS) | https://www.searchenginejournal.com/bing-adds-geo-to-official-guidelines-expands-ai-abuse-definitions/568442/ (27.02.2026, szczebel 5) | „Large-scale content generated without oversight, quality control, or editorial review” (cytat wytycznych w relacji) |
| 8.2 | Bing: agenci AI jako wyszukiwacze wolą treść ustrukturyzowaną, sprawdzalną i praktyczną; Bing Webmaster Tools ma raport „AI Performance” (cytowania w Copilot). | ustalone (blog Bing 12.02.2026) | https://blogs.bing.com/search/February-2026/Elevating-the-Role-of-Grounding-on-the-AI-Web | „drawn to structured, verifiable, and applicable content.” |
| 8.3 | ChatGPT search: warunek obecności — dopuścić `OAI-SearchBot`; zapytania przepisywane na kilka zapytań do partnerów wyszukiwania; miejsce niegwarantowane. | ustalone | https://help.openai.com/en/articles/9237897-chatgpt-search | „To make a website eligible for inclusion, allow OAI-Searchbot to crawl the site.” |
| 8.4 | OpenAI: `OAI-SearchBot` (wyszukiwanie), `GPTBot` (trening), `ChatGPT-User` (działania użytkownika) — ustawienia niezależne; blokada `GPTBot` nie usuwa z wyników ChatGPT. | ustalone | https://developers.openai.com/api/docs/bots | „Each setting is independent.” |
| 8.5 | Perplexity: `PerplexityBot` — indeks wyników z linkami (nie trening); `Perplexity-User` — pobranie na żądanie użytkownika, zwykle ignoruje robots.txt. | ustalone | https://docs.perplexity.ai/guides/bots | „this fetcher generally ignores robots.txt rules.” |
| 8.6 | Ponieważ ChatGPT korzysta z partnerów wyszukiwania (w polityce prywatności m.in. Microsoft), a Copilot stoi na indeksie Bing, obecność w indeksie Bing ma znaczenie dla dwóch asystentów. | przesłanki (wniosek z 8.1, 8.3) | — | — |

## 9. Badania nad GEO

| # | Teza | Stan | Źródło | Cytat |
|---|---|---|---|---|
| 9.1 | Aggarwal i in., „GEO: Generative Engine Optimization”, KDD 2024 (arXiv v1 16.11.2023, v3 28.06.2024): metody zmiany treści podnoszą widoczność w odpowiedziach silników generatywnych do ok. 40%. | przesłanki (jedno badanie, silnik symulowany GPT‑3.5 na wynikach Google + test na Perplexity) | https://arxiv.org/abs/2311.09735 | „can boost visibility by up to 40% in generative engine responses.” |
| 9.2 | Najlepiej działały: dodanie cytatów, statystyk (liczb) i powołań na źródła; płynność tekstu 15–30%; upychanie słów kluczowych — bez poprawy lub gorzej. | przesłanki | https://arxiv.org/html/2311.09735v3 | „we find such methods offer little to no improvement on generative engine's responses.” (o upychaniu słów kluczowych) |
| 9.3 | Strony niżej w rankingu zyskują na GEO najwięcej (np. „Cite Sources” +115% dla 5. pozycji). | przesłanki | j.w. | „lower-ranked websites, which typically struggle for visibility, benefit significantly more from GEO.” |
| 9.4 | Skutki różnią się zależnie od dziedziny — brak jednego przepisu. | przesłanki | https://arxiv.org/abs/2311.09735 | „the efficacy of these strategies varies across domains” |
| 9.5 | Uwaga dla tej strony: „powołanie na źródła” zderza się z decyzją właściciela o anonimowych źródłach (25.10.2026) — dostępne bez łamania decyzji są liczby i konkretne fakty w treści, jasne odpowiedzi na pytania, płynny tekst. | przesłanki (wniosek) | — | — |

## 10. llms.txt i inne „pliki dla AI”

| # | Teza | Stan | Źródło | Cytat |
|---|---|---|---|---|
| 10.1 | `llms.txt` to propozycja Jeremy'ego Howarda (03.09.2024); strona propozycji nie twierdzi, że jakakolwiek wyszukiwarka lub asystent używa go do wyszukiwania czy cytowania. | ustalone (treść propozycji) | https://llmstxt.org/ | „A proposal to standardise on using an /llms.txt file to provide information to help agents use a website.” |
| 10.2 | Google Search ignoruje pliki typu llms.txt — ani nie pomagają, ani nie szkodzą. | ustalone | https://developers.google.com/search/docs/appearance/ai-features | „will neither harm nor help your site's visibility or rankings in Google Search, as Google Search ignores them.” |
| 10.3 | „llms.txt poprawia cytowanie w ChatGPT/Perplexity/Copilot” — brak oficjalnego potwierdzenia którejkolwiek z tych usług w przeczytanej dokumentacji (8.3–8.5). | mit / niepotwierdzone | — | — |

## 11. Ściąga: co z tego wynika dla serwisu programatycznego w wielu językach

1. Indeksacja w Google i Bing to warunek wstępny GEO (7.2, 8.3, 8.6) — najpierw indeks, potem „optymalizacja pod AI”.
2. Treść główna przetłumaczona i różna między stronami (1.4, 2.4); szablon zmieniający jedno słowo w tytule = mikroszablon (4.2).
3. Klastry hreflang pełne i zwrotne, kanoniczny w tym samym języku (1.1, 1.5); dla Bing dodatkowo `lang`/`content-language` (1.7).
4. `lastmod` tylko przy realnej zmianie treści (3.2, 3.3); IndexNow dla Bing (3.3).
5. Roboty AI: osobno decyzja „trening” (GPTBot, Google-Extended) i „wyszukiwanie/cytowanie” (OAI-SearchBot, PerplexityBot, Googlebot, Bingbot) (7.5, 8.4, 8.5).
6. Pod cytowanie: konkretne fakty i liczby, jasne krótkie odpowiedzi, tekst płynny; bez upychania słów (9.2, 8.1, 8.2).
7. HowTo/FAQ nie dają wyników rozszerzonych (5.1); llms.txt nie jest dźwignią (10.2–10.3).
