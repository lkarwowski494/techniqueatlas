// Z-22: szablony tytułu, opisu (meta description), nagłówków-pytań i krótkiej odpowiedzi — wyłącznie z danych eksportu (nazwa, mięśnie, sprzęt, wskazówki,
// rodzina ruchu, liczby) i tekstów stałych z src/szablony/<język>.json. Czyste funkcje; wdrożenie w src/pages.mjs to Z-34. Zasady: docs/teksty/szablony-stron.md.
// Uruchomienie `node src/szablony.mjs` drukuje tabelę wzorców dla dokumentu (test pilnuje, że dokument ma aktualną).
import { fileURLToPath } from 'node:url';
import { readdirSync } from 'node:fs';
import { fill, plural, readJson, ROOT } from './lib.mjs';
import { join } from 'node:path';

/* docs/56 krok 1 (KO-165, 29.11.2026): szablony każdego języka, który ma plik src/szablony/<kod>.json (pl, en i 33 przekłady API); pl i en pierwsze */
export const JEZYKI = ['pl', 'en', ...readdirSync(join(ROOT, 'src/szablony')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).filter(l => l !== 'pl' && l !== 'en').sort()];
/** Języki tabeli wzorców w docs/teksty/szablony-stron.md (dokument opisuje wzorce na pl i en). */
export const JEZYKI_WZORCOW = ['pl', 'en'];
/** Granice długości (znaki). Źródła nie podają liczby (Google: „there's no limit”, obcinanie do szerokości urządzenia) — to decyzja studia, opis w dokumencie. */
export const LIMITY = { tytul: { max: 60 }, opis: { min: 50, max: 160 }, odpowiedz: { max: 320 } };
/** 5 ćwiczeń o różnym profilu danych (tabela wzorców w dokumencie). */
export const WZORCE = [
  { slug: 'bench-press', profil: 'wskazówki pełne (ustawienie, ruch, wskazówki, błędy), rysunek, role mięśni' },
  { slug: 'nordic-curl', profil: 'własne wskazówki bez rysunku; sprzęt jako alternatywa 4 pozycji' },
  { slug: 'deadlift', profil: 'jeden sprzęt' },
  { slug: 'seated-barbell-military-press', profil: 'kilka sprzętów (3 grupy), bez sekcji wskazówek' },
  { slug: 'zercher-squat', profil: 'rzadka odmiana (niche), tylko wskazówki ogólne wzorca ruchu — noindex' },
];

const teksty = Object.fromEntries(JEZYKI.map(l => [l, readJson(`src/szablony/${l}.json`)]));
/** Eksperyment opisów (KO-179, 02.12.2026, docs/54): ćwiczenia grupy ZMIANA z src/eksperymenty.json mają opis od wskazówki (ruch, ustawienie, wskazówki), potem mięśnie i sprzęt. */
const EKS_OPISY_ZMIANA = new Set(readJson('src/eksperymenty.json').opisy.zmiana);
/** Słowa pomijane przy porównaniu tytułu z opisem (spójniki i przyimki ≥ 4 litery; krótsze pomija próg długości). */
const POMIJANE = { pl: new Set(['albo', 'przez', 'oraz', 'przy', 'jako', 'żeby', 'który', 'która', 'które']), en: new Set(['with', 'from', 'your', 'into', 'over', 'then', 'that', 'this', 'keep', 'while', 'until']) };
const dl = s => [...s].length;
/** Szerokość tekstu do progów „dość treści” (minimum opisu): znak szeroki CJK (Unicode East Asian Width W/F: kana, kanji, hangul, pełnoszerokie znaki przestankowe) liczy się
 *  podwójnie — jedno takie słowo niesie tyle co kilka liter łacińskich, a wyszukiwarka obcina opis po szerokości. Granice górne (tytuł, opis max, odpowiedź) liczą znaki (`dl`).
 *  docs/56 krok 1 (29.11.2026): bez tego opisy ja, ko, zh-Hant nie osiągają minimum 50 znaków z samych danych; dla języków bez znaków szerokich szer = dl. */
const SZEROKI = /[\u1100-\u115F\u2E80-\u303E\u3041-\u33FF\u3400-\u4DBF\u4E00-\u9FFF\uA960-\uA97F\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF01-\uFF60\uFFE0-\uFFE6]/u;
export const szer = s => [...String(s)].reduce((a, c) => a + (SZEROKI.test(c) ? 2 : 1), 0);

/** Rdzenie słów tekstu: małe litery, słowa ≥ 4 liter, pierwsze 5 liter (łapie odmianę: sztanga/sztangę, press/pressing), bez słów pomijanych. */
export function rdzenie(lang, s) {
  const slowa = String(s).toLocaleLowerCase(lang).normalize('NFC').match(/[\p{L}\p{N}]+/gu) ?? [];
  return new Set(slowa.filter(w => dl(w) >= 4 && !POMIJANE[lang]?.has(w)).map(w => [...w].slice(0, 5).join('')));
}
/** Rdzenie wspólne dwóch tekstów (powtórzenia słów). */
export const wspolne = (lang, a, b) => { const B = rdzenie(lang, b); return [...rdzenie(lang, a)].filter(r => B.has(r)); };

const wlasne = e => e.cues.scope === 'own' && !e.cues.missing;
const sprzetLista = (d, t, e) => e.requires.map(g => g.map(c => d.labels.capabilities[c]).join(t.albo)).join(', ');
function zdanieMiesni(d, t, e) {
  const L = d.labels.regions, glowne = e.regions.filter(r => r.load >= 1).map(r => L[r.id]), pom = e.regions.filter(r => r.load >= 0.5 && r.load < 1).map(r => L[r.id]);
  if (glowne.length) return { zrodlo: 'regions.glowne', tekst: fill(t.miesnieGlowne, { lista: glowne.join(', ') }) };
  if (pom.length) return { zrodlo: 'regions.pomocnicze', tekst: fill(t.miesniePomocnicze, { lista: pom.join(', ') }) };
  return { zrodlo: 'group', tekst: fill(t.partia, { grupa: d.labels.groups[e.group] }) };
}

/**
 * Szablony strony ćwiczenia. `d` — atlas języka z eksportu, `ui` — src/ui/<język>.json, `nazwaLokalna` — po Z-24/Z-32 (zrecenzowana nazwa w języku strony; brak = sama angielska).
 * Zwraca { tytul, opis, odpowiedz, pytania, czesciOpisu, czesciOdpowiedzi } — części z polem `zrodlo` (ścieżka w danych), żeby test sprawdzał, że opis powstał z danych.
 */
export function szablonyCwiczenia(d, ui, lang, e, { nazwaLokalna, pelny = false, wspolneZdania = null, zdaniaWczesniejsze = null, sprzetMimoPowtorzenia = false, rozrozniajaceMimoPowtorzenia = false, krotkiMimoPowtorzenia = false } = {}) {
  const t = teksty[lang];
  /* Tytuł: nazwa (lokalna + angielska, gdy jest lokalna) i dopisek w języku strony: etykieta rodziny ruchu, a gdy powtarza słowa nazwy — mięśnie główne. Bez nazwy witryny (podaje ją WebSite JSON-LD na stronie /, A6 Z-06). */
  /* Nazwa lokalna (Z-32): różna od angielskiej (nie tylko wielkością liter) → „{lokalna} ({angielska})”; gdy to przekracza limit — sama lokalna
     (angielska zostaje w h1 strony); lokalna dłuższa niż limit zostaje w całości (nazwy nie ucinamy, obcina wyszukiwarka). */
  const lokalna = nazwaLokalna && nazwaLokalna.toLocaleLowerCase(lang) !== e.name.toLocaleLowerCase(lang) ? nazwaLokalna : null;
  const podwojna = lokalna && fill(t.nazwaPodwojna, { lokalna, angielska: e.name });
  /* KO-175 (29.11.2026, recenzja a77700f): nazwa lokalna, która już zawiera nazwę angielską (np. de „Kniebeugen mit Langhantel (Back Squat)”), nie dostaje jej drugi raz */
  const maAngielska = lokalna && (lokalna.toLocaleLowerCase(lang).includes(e.name.toLocaleLowerCase(lang)) || lokalna.toLowerCase().includes(e.name.toLowerCase())); /* także bez reguł języka: tr „I”→„ı” */
  const nazwa = !lokalna ? e.name : maAngielska ? lokalna : dl(podwojna) <= LIMITY.tytul.max ? podwojna : lokalna;
  const glowne = e.regions.filter(r => r.load >= 1).map(r => d.labels.regions[r.id]).join(', ');
  /* dopisek z myślnikiem w etykiecie (np. „barki — przód”) odpada: tytuł miałby dwa myślniki */
  const dopiski = lokalna ? [] : [ui.families?.[e.family], glowne].filter(k => k && !k.includes('—') && !wspolne(lang, nazwa, k).length && dl(fill(t.tytulCwiczenia, { nazwa, dopisek: k })) <= LIMITY.tytul.max);
  const rodzina = ui.families?.[e.family];
  const jezykNazwy = lang !== 'en' && !lokalna; /* strona nie po angielsku, a w tytule tylko nazwa angielska */
  const warianty = [...dopiski.map(k => fill(t.tytulCwiczenia, { nazwa, dopisek: k })), nazwa];

  /* Opis: zdania z danych w kolejności ważności; zdanie, które powtarza słowo tytułu albo przekracza limit, wypada (bierze się następne). */
  const c = e.cues, cue = (k, i) => wlasne(e) && c[k]?.[i] ? { zrodlo: `cues.${k}.${i}`, tekst: k === 'mistakes' ? fill(t.blad, { zdanie: c[k][i] }) : c[k][i] } : null;
  /* zdanie z listy błędów zawsze w ramce „Częsty błąd: …” (06-tresci-001): w opisie meta nie ma nagłówka sekcji, a bez ramki zdanie czyta się jak zalecenie */
  const sprzet = e.requires.length ? { zrodlo: 'requires', tekst: fill(t.sprzet, { lista: sprzetLista(d, t, e) }) } : null;
  const miesnie = zdanieMiesni(d, t, e);
  const wszystkie = k => (wlasne(e) ? c[k] ?? [] : []).map((_, i) => cue(k, i));
  const L = d.labels.regions, pomocnicze = miesnie.zrodlo === 'regions.glowne' ? e.regions.filter(r => r.load >= 0.5 && r.load < 1).map(r => L[r.id]) : [];
  const zdPom = pomocnicze.length ? { zrodlo: 'regions.pomocnicze', tekst: fill(t.miesniePomocnicze, { lista: pomocnicze.join(', ') }) } : null;
  const zdRodzaj = ui.families?.[e.family] ? { zrodlo: 'family', tekst: fill(t.rodzaj, { rodzaj: ui.families[e.family] }) } : null;
  /* kolejność: pierwsze zdanie ruchu, mięśnie główne, sprzęt, pierwsze zdania ustawienia i wskazówek, dalsze zdania, mięśnie pomocnicze, rodzaj ruchu */
  const kolejka0 = [cue('move', 0), miesnie, sprzet, cue('setup', 0), cue('tips', 0), ...wszystkie('move').slice(1), ...wszystkie('setup').slice(1), ...wszystkie('tips').slice(1), ...wszystkie('mistakes'), zdPom, zdRodzaj].filter(Boolean);
  const kolejka = [...kolejka0]
    .sort((x, y) => sprzetMimoPowtorzenia ? (y === sprzet) - (x === sprzet) : 0)
    .sort((x, y) => zdaniaWczesniejsze ? zdaniaWczesniejsze.has(x.tekst) - zdaniaWczesniejsze.has(y.tekst) : 0) /* zdania bliźniaków z wcześniejszych przebiegów — dalej, ale przed zdaniami bliźniaków bieżących */
    .sort((x, y) => wspolneZdania ? wspolneZdania.has(x.tekst) - wspolneZdania.has(y.tekst) : 0); /* opis powtarzany z innym ćwiczeniem: najpierw zdania, których tamto nie ma (sort stabilny) */
  const zloz = tytul => {
    const czesci = [];
    for (const z of kolejka) {
      const nowy = [...czesci, z].map(x => x.tekst).join(' ');
      if (dl(nowy) > LIMITY.opis.max || (wspolne(lang, tytul, z.tekst).length && !(sprzetMimoPowtorzenia && z === sprzet) && !(rozrozniajaceMimoPowtorzenia && wspolneZdania && !wspolneZdania.has(z.tekst)))) continue;
      czesci.push(z);
      if (!pelny && szer(nowy) >= LIMITY.opis.min * 2) break; /* dość treści — nie dokładamy kolejnych zdań do granicy (pelny: dokładamy, gdy opis powtarza się z innym ćwiczeniem) */
    }
    /* opis krótszy niż minimum (strona indeksowana, dane bez powtórzeń wyczerpane): zdania z powtórzeniem słowa tytułu dochodzą w kolejności kolejki do minimum (06-tresci-007, SZ-5) */
    if (krotkiMimoPowtorzenia) for (const z of kolejka) {
      const teraz = czesci.map(x => x.tekst).join(' '), nowy = [...czesci, z].map(x => x.tekst).join(' ');
      if (szer(teraz) >= LIMITY.opis.min) break;
      if (!czesci.includes(z) && dl(nowy) <= LIMITY.opis.max) czesci.push(z);
    }
    czesci.sort((x, y) => kolejka0.indexOf(x) - kolejka0.indexOf(y)); /* wybrane zdania w zwykłej kolejności (ruch, mięśnie główne, sprzęt…) */
    const tekst = czesci.map(x => x.tekst).join(' ');
    const pominiete = kolejka.filter(z => !czesci.includes(z)).map(z => ({ ...z, powod: wspolne(lang, tytul, z.tekst).length ? 'powtórzenie' : 'długość' }));
    /* ocena wariantu: opis w limicie > dopisek w języku strony, gdy nazwa jest tylko angielska (Google: tytuł w języku treści) > zawiera zdanie ruchu > zawiera mięśnie > kolejność wariantu (dopisek rodziny, dopisek mięśni, sama nazwa) */
    const ocena = (szer(tekst) >= LIMITY.opis.min ? 16 : tekst ? szer(tekst) / LIMITY.opis.min * 12 : -100) + (jezykNazwy && tytul !== nazwa ? 4 + (tytul.endsWith(rodzina ?? '\u0000') ? 1 : 0) : 0) + (czesci.includes(kolejka0[0]) && kolejka0[0].zrodlo.startsWith('cues.') ? 2 : 0) + (czesci.includes(miesnie) ? 1 : 0);
    return { tytul, czesci, tekst, ocena, pominiete };
  };
  /* Tytuł: wariant, przy którym opis bez powtórzeń słów niesie najwięcej (zdanie ruchu, mięśnie); przy remisie wcześniejszy. */
  const wybor = warianty.map(zloz).reduce((a, b) => b.ocena > a.ocena ? b : a);
  const { tytul, czesci: czesciOpisu, tekst: opis, pominiete } = wybor;

  /* Krótka odpowiedź (akapit pod h1): co robisz (pierwsze zdanie ruchu, tylko własne wskazówki) i co pracuje. Bez wskazówek ogólnych — te są wspólne dla 28 grup i nie opisują tego ćwiczenia. */
  const ruch = cue('move', 0) ?? cue('setup', 0);
  const czesciOdpowiedzi = [ruch, miesnie, ruch ? null : sprzet].filter(Boolean);
  const odpowiedz = czesciOdpowiedzi.map(x => x.tekst).join(' ');

  /* Nagłówki-pytania: tylko sekcje, które strona pokazuje (pusta sekcja = brak nagłówka); bez nazwy ćwiczenia w nagłówku (nazwa raz, w h1). */
  const P = t.pytania, pytania = {};
  if (wlasne(e) && c.setup?.length) pytania.setup = P.setup;
  if (wlasne(e) && c.move?.length) pytania.move = P.move;
  if (e.regions.some(r => r.load >= 0.5)) pytania.miesnie = P.miesnie; /* sekcja mięśni na stronie pokazuje partie z obciążeniem ≥ 0,5 (main/aux w exercisePage); same lekkie regiony nie tworzą sekcji (Z-34: pusta sekcja = brak nagłówka) */
  if (wlasne(e) ? c.tips?.length : c.ok?.length) pytania.tips = P.tips;
  if (c.mistakes?.length) pytania.mistakes = P.mistakes;
  if (e.requires.length) pytania.sprzet = P.sprzet;
  if (e.alternatives.length) pytania.zamienniki = P.zamienniki;
  const wyjatek = czesciOpisu.filter(z => wspolne(lang, tytul, z.tekst).length).map(z => z.zrodlo); /* zdania wpuszczone mimo powtórzenia słowa z tytułem (tylko przy rozdzielaniu powtórzonych opisów) */
  /* pusty opis (tylko strony noindex: wszystkie słowa danych są w tytule) → pominOpis: Z-34 nie wstawia <meta name="description"> (jak layout() przy pustym polu) */
  return { tytul, opis, pominOpis: opis === '', odpowiedz, pytania, czesciOpisu, czesciOdpowiedzi, pominiete, wyjatek };
}

/** Szablony wszystkich ćwiczeń języka (Map slug → wynik): opis, który powtarza się u innego ćwiczenia, dostaje kolejne zdania z danych do limitu (unikalność, Z-06 A10).
 *  `bezEksperymentu` — wynik jak przed eksperymentem KO-179 (porównanie w testach i w ocenie). */
export function szablonyCwiczen(d, ui, lang, opcje = {}, { bezEksperymentu = false } = {}) {
  const wynik = new Map(d.exercises.map(e => [e.slug, szablonyCwiczenia(d, ui, lang, e, opcje[e.slug])]));
  /* Unikalność liczona wśród stron indeksowanych (własne wskazówki, P-1): strony noindex nie pokazują się w wynikach, więc nie dostają wyjątków od zakazu powtórzeń. */
  const idx = d.exercises.filter(wlasne), policz = () => { const m = new Map(); for (const e of idx) { const o = wynik.get(e.slug).opis; m.set(o, (m.get(o) ?? 0) + 1); } return m; };
  const ile = policz();
  /* zdania bliźniaków z poprzednich przebiegów (slug → Set); używane tylko w przebiegu ostatnim (pamiec), gdy opis nadal powtarza się przy różnych danych */
  const unikaj = new Map();
  const rozdziel = (ile, { pamiec = false, ...dodatkowe } = {}) => {
    const grupy = new Map(); for (const e of idx) { const o = wynik.get(e.slug).opis; if (ile.get(o) > 1) grupy.set(o, [...(grupy.get(o) ?? []), e]); }
    for (const grupa of grupy.values()) for (const e of grupa) {
      /* zdania obecne w danych pozostałych ćwiczeń grupy (te same wskazówki wzorca ruchu) idą na koniec kolejki */
      const inne = new Set(grupa.filter(x => x !== e).flatMap(x => { const w = szablonyCwiczenia(d, ui, lang, x, { ...opcje[x.slug], pelny: true, ...dodatkowe }); return [...w.czesciOpisu, ...w.pominiete].map(z => z.tekst); }));
      const wczesniejsze = pamiec ? unikaj.get(e.slug) ?? null : null;
      unikaj.set(e.slug, new Set([...(unikaj.get(e.slug) ?? []), ...inne]));
      wynik.set(e.slug, szablonyCwiczenia(d, ui, lang, e, { ...opcje[e.slug], pelny: true, wspolneZdania: inne, zdaniaWczesniejsze: wczesniejsze, ...dodatkowe }));
    }
  };
  rozdziel(ile);
  /* Ostatnia próba: ćwiczenia różnią się tylko sprzętem, a sprzęt jest w nazwie (Dumbbell…, Barbell…) — zdanie o sprzęcie wchodzi mimo powtórzenia słowa z tytułem
     (unikalność opisu ma źródło: Google, snippet; zakaz powtórzeń to zasada planu — wyjątek nazwany w polu `wyjatek` i w dokumencie). */
  const ile2 = policz();
  rozdziel(ile2, { sprzetMimoPowtorzenia: true });
  /* Gdy i to nie wystarcza (warianty różnią się tylko zdaniami ze słowem z nazwy, np. „kettlebell”, „dual”), wchodzi zdanie, którego nie ma u bliźniaka, mimo powtórzenia. */
  const ile3 = policz();
  rozdziel(ile3, { rozrozniajaceMimoPowtorzenia: true });
  /* Rozdzielenie jednej grupy potrafi trafić w zdanie wspólne z grupą z wcześniejszego przebiegu (docs/56 krok 1: pt-BR clean-and-jerk ↔ power-clean, potem ↔ split-jerk):
     ostatni przebieg tylko dla grup, które zostały, ze zdaniami wszystkich dotychczasowych bliźniaków na końcu kolejki. W pl i en takich grup nie ma. */
  const klucz = e => JSON.stringify([e.regions, e.requires, e.cues]);
  const zostaly = () => idx.some(e => idx.some(x => x !== e && wynik.get(x.slug).opis === wynik.get(e.slug).opis && klucz(x) !== klucz(e)));
  for (let i = 0; i < 5 && zostaly(); i++) rozdziel(policz(), { rozrozniajaceMimoPowtorzenia: true, pamiec: true }); /* do 5 powtórzeń: każde dokłada nowych bliźniaków do pamięci */
  /* Opis strony indeksowanej krótszy niż minimum: zdanie z powtórzeniem słowa tytułu jest lepsze niż „Muscle group: other.” (06-tresci-007; wyjątek w polu `wyjatek`).
     Opcje rozdzielania bliźniaków zostają, żeby opis nie wrócił do wspólnego. */
  for (const e of idx) if (szer(wynik.get(e.slug).opis) < LIMITY.opis.min) {
    const bliz = idx.filter(x => x !== e && wynik.get(x.slug).opis === wynik.get(e.slug).opis);
    const inne = bliz.length ? new Set(bliz.flatMap(x => { const w = szablonyCwiczenia(d, ui, lang, x, { ...opcje[x.slug], pelny: true }); return [...w.czesciOpisu, ...w.pominiete].map(z => z.tekst); })) : null;
    wynik.set(e.slug, szablonyCwiczenia(d, ui, lang, e, { ...opcje[e.slug], wspolneZdania: inne, krotkiMimoPowtorzenia: true }));
  }
  /* Eksperyment KO-179 (02.12.2026, docs/54): po rozdzieleniu bliźniaków (w zwykłej kolejności — opisy pozostałych ćwiczeń, w tym grupy KONTROLA, jak bez eksperymentu;
     kolejność eksperymentu liczona w rozdzielaniu przenosiła zmiany na bliźniaki, np. dumbbell-lateral-raise, split-jerk, w lt kontrolny barbell-curl) ćwiczenia grupy
     ZMIANA dostają przestawione zdania. Unikalność opisów pilnuje tests/szablony.test.mjs. */
  if (!bezEksperymentu) for (const e of d.exercises) if (EKS_OPISY_ZMIANA.has(e.slug)) {
    /* KO-179 „bez nowego tekstu — tylko kolejność” (recenzja koordynatora 02.12.2026, W-1): te same zdania co bez eksperymentu, wskazówki (cues.*) przed mięśniami,
       sprzętem i resztą; zbiór zdań, długość i tytuł bez zmian (sort stabilny: wskazówki i reszta we własnej kolejności) */
    const w = wynik.get(e.slug), czesci = [...w.czesciOpisu].sort((x, y) => !x.zrodlo.startsWith('cues.') - !y.zrodlo.startsWith('cues.'));
    const opis = czesci.map(x => x.tekst).join(' ');
    /* przestawienie potrafi zrównać opis z innym ćwiczeniem, od którego różniła go tylko kolejność tych samych zdań (clean-and-jerk = split-jerk: es, es-419, id, it, nl)
       — decyzja właściciela 03.12.2026 (KO-180, wariant A): opis jak bez eksperymentu (jak na main), strona poza grupą pomiaru; pole `kolizjaEksperymentu` nazywa wyjątek */
    const bliz = idx.filter(x => x !== e && wynik.get(x.slug).opis === opis);
    if (wlasne(e) && bliz.length) {
      wynik.set(e.slug, { ...w, kolizjaEksperymentu: bliz.map(x => x.slug) });
    } else wynik.set(e.slug, { ...w, opis, czesciOpisu: czesci });
  }
  return wynik;
}

const liczby = d => ({ n: d.exercises.length, f: d.exercises.filter(e => e.figure).length, c: d.exercises.filter(e => e.cues.scope !== 'none').length, z: d.exercises.filter(e => e.alternatives.length).length });
/** Strona główna języka: tytuł = nazwa witryny; opis z liczb eksportu (co strona ma i przy ilu pozycjach — bez twierdzenia, że każda ma wszystko). */
export function szablonyGlownej(d, ui, lang) {
  const t = teksty[lang], k = liczby(d);
  return { tytul: ui.siteName, opis: fill(t.opisGlownej, { ...k, opisow: plural(lang, t.opisow, k.n) }) };
}
/** Rzeczownik przy liczbie w opisie listy i kategorii: `pozycji`, a gdy powtarza słowo tytułu (przekład „pozycji” jako „ćwiczenia”: da, fr, nl, sv…) — `opisow` („opisy”).
 *  docs/56 krok 1 (29.11.2026): naprawa w mechanizmie, bez zmiany przetłumaczonych tekstów; w pl i en `pozycji` nie powtarza tytułu, więc wynik bez zmian. */
const rzeczownik = (lang, t, tytul, n) => { const p = plural(lang, t.pozycji, n); return wspolne(lang, tytul, p).length && !wspolne(lang, tytul, plural(lang, t.opisow, n)).length ? plural(lang, t.opisow, n) : p; };
/** Lista A–Z: tytuł bez nazwy witryny (powtarzałby „ćwiczenia/exercise”). */
export function szablonyListy(d, ui, lang) {
  const t = teksty[lang], n = d.exercises.length;
  return { tytul: ui.allExercises, opis: fill(t.opisListy, { n, pozycji: rzeczownik(lang, t, ui.allExercises, n) }) };
}
/** Teksty stałe KO-202 (strony rodzin „Jak robić”); język bez kompletu (przekład API jeszcze nie przyszedł) zostaje na starym brzmieniu („Ćwiczenia: …”, przykłady). */
const KLUCZE_RODZINY = ['tytulRodziny', 'tytulRodzinyKrotki', 'odmian', 'opisRodziny', 'opisRodzinyWszystkie', 'opisRodzinyBezWskazowek', 'rysunekRodziny', 'zacznijOd', 'opisRodzinyLista'];
/** Komplet tekstów rodziny w języku: KLUCZE_RODZINY plus każda forma przypadka ({odmianDop}, {odmianMiejsc}), której używają jego szablony — brak = stare brzmienie (KO-202 RN pkt 5:
 *  bez cichego powrotu do mianownika, gdy przekład doda szablon z {odmianDop}, a pominie klucz). */
export const maTekstyRodziny = t => KLUCZE_RODZINY.every(k => t[k]) && KLUCZE_RODZINY.every(k => typeof t[k] !== 'string' || [...t[k].matchAll(/\{(odmian\w+)\}/g)].every(([, x]) => t[x]));
/** Ćwiczenie ma na stronie sekcje „ustawienie”, „ruch” i „częste błędy” (jak nagłówki-pytania w szablonyCwiczenia: setup i move tylko przy własnych wskazówkach). */
export const maTechnike = e => wlasne(e) && !!e.cues.setup?.length && !!e.cues.move?.length && !!e.cues.mistakes?.length;
/** {rodzina} w środku zdania: pierwsza litera mała, chyba że druga jest wielka (skrót, np. „TRX”); {Rodzina} — etykieta bez zmian (początek zdania, języki z wielkimi rzeczownikami);
 *  w tytule i opisie en/pl {rodzina} = fraza z rodzinaWTytule, gdy jest (nazwy własne, np. en „Olympic lifts”; etykiety niebędące czynnością, np. „neck exercises”). */
const malaPierwsza = (lang, s) => { const z = [...s]; return z.length > 1 && z[1] === z[1].toLocaleUpperCase(lang) && z[1] !== z[1].toLocaleLowerCase(lang) ? s : z[0].toLocaleLowerCase(lang) + z.slice(1).join(''); };
/**
 * KO-202 (decyzja właściciela 14.12.2026): tytuł i opis strony rodziny ruchu w brzmieniu „Jak robić”. Liczby z danych: n — ćwiczenia rodziny, c — z sekcjami ustawienie, ruch
 * i częste błędy (maTechnike), f — z rysunkiem ruchu. Obietnica „ustawienie, ruch i częste błędy” tylko dla c ćwiczeń (c = n: wszystkie; 0 < c < n: „c z n”; c = 0: opis bez obietnicy).
 * „Zacznij od” (RN pkt 1, 14.12.2026): najpierw ćwiczenia z kompletem sekcji (maTechnike, to samo kryterium co c), potem pozostałe indeksowane (S6), każda grupa A–Z
 * (nazwa jak w h1); nigdy strona noindex — bez indeksowanych brak frazy „Zacznij od”. Za długi opis: odpadają przykłady (2 → 1 → 0), potem fraza
 * o rysunku; za długi tytuł — wariant bez liczby. Separator listy przykładów: t.separatorListy (ja, zh-Hant „、”; recenzja lokalizacji 15.12.2026), domyślnie „, ”;
 * inne listy na stronach (mięśnie, kategorie) bez zmian — należą do stron zamrożonych eksperymentem opisów. Zwraca null, gdy język nie ma kompletu tekstów (stare brzmienie).
 */
export function szablonRodziny(lang, t, col, label, ex) {
  if (!maTekstyRodziny(t)) return null;
  const nz = e => e.nazwaLokalna ?? e.name, n = ex.length, c = ex.filter(maTechnike).length, f = ex.filter(e => e.figure).length;
  /* rodzinaWTytule (opcjonalna mapa rodzina → fraza): etykieta, która nie jest czynnością („Szyja”, „Rotator cuff”), w tytule dostaje frazę z dopełnieniem („ćwiczenia na szyję”) */
  const wTytule = t.rodzinaWTytule?.[ex[0].family];
  const zm = { rodzina: wTytule ?? malaPierwsza(lang, label), Rodzina: label, n, c, f, odmian: plural(lang, t.odmian, n), ...(t.odmianDop && { odmianDop: plural(lang, t.odmianDop, n) }), ...(t.odmianMiejsc && { odmianMiejsc: plural(lang, t.odmianMiejsc, n) }) };
  let tytul = fill(t.tytulRodziny, zm);
  if (!wTytule && label.includes(':')) tytul = tytul.replace(`${zm.rodzina}: `, `${zm.rodzina} — `); /* etykieta z dwukropkiem (pl „Kettlebell: swingi i rwania”) — drugi dwukropek zastępuje myślnik */
  const krotki = dl(tytul) > LIMITY.tytul.max;
  if (krotki) tytul = fill(t.tytulRodzinyKrotki, zm);
  const ab = (a, b) => col.compare(nz(a), nz(b)), wKolejnosci = [...ex.filter(maTechnike).sort(ab), ...ex.filter(e => wlasne(e) && !maTechnike(e)).sort(ab)], kolej = wKolejnosci.map(nz), separator = t.separatorListy ?? ', ';
  const glowny = c === n ? t.opisRodzinyWszystkie : c > 0 ? t.opisRodziny : t.opisRodzinyBezWskazowek;
  const zloz = (ile, rysunek) => fill(glowny, { ...zm, rysunek: rysunek && f > 0 ? fill(t.rysunekRodziny, zm) : '' }) + (ile ? fill(t.zacznijOd, { lista: kolej.slice(0, ile).join(separator) }) : '');
  const proby = [[2, true], [1, true], [0, true], [0, false]].filter(([ile]) => ile <= kolej.length);
  let [ile, rysunek] = proby.find(([i, r]) => dl(zloz(i, r)) <= LIMITY.opis.max) ?? proby.at(-1);
  while (szer(zloz(ile, rysunek)) < LIMITY.opis.min && ile < kolej.length && dl(zloz(ile + 1, rysunek)) <= LIMITY.opis.max) ile++; /* krótki opis: kolejny przykład do minimum */
  /* RN pkt 1: bez indeksowanych przykładów opis bywa krótszy niż minimum (en/pl neck) — dopełnienie zdaniem o tabeli strony (nazwa, partia mięśni, sprzęt: każda strona rodziny ją ma) */
  const lista = szer(zloz(ile, rysunek)) < LIMITY.opis.min;
  return { tytul, opis: zloz(ile, rysunek) + (lista ? t.opisRodzinyLista : ''), dane: { n, c, f, przyklady: ile, rysunek: rysunek && f > 0, tytulKrotki: krotki, lista,
    /* KO-202 (16.12.2026): h1 strony = tytulRodzinyKrotki (zawsze, także gdy tytuł meta ma liczbę); wstęp = opis, w którym lista przykładów („Zacznij od”) staje się linkami — ćwiczenia, ich nazwy złączone separatorem */
    h1: fill(t.tytulRodzinyKrotki, zm), listaNazw: kolej.slice(0, ile).join(separator), separator, przykladyEx: wKolejnosci.slice(0, ile) } };
}
/** Strony jednego filtra (partia, sprzęt, rodzaj ruchu): przykłady = pierwsze 3 nazwy A–Z (lokalne, gdy ćwiczenie ma pole `nazwaLokalna`) bez słów tytułu. */
export function szablonyKategorii(d, ui, lang) {
  const t = teksty[lang], col = new Intl.Collator(lang), out = [];
  const grupy = [['group', d.labels.groups], ['equipment', d.labels.equipment], ['family', Object.fromEntries(Object.entries(ui.families ?? {}))]];
  for (const [klucz, etykiety] of grupy) for (const wartosc of [...new Set(d.exercises.map(e => e[klucz]))]) {
    const label = etykiety[wartosc]; if (!label) continue;
    const tytul = fill(ui.exercisesIn, { nazwa: label });
    const nz = e => e.nazwaLokalna ?? e.name; /* nazwa jak w h1 strony: lokalna, gdy build ją dopisał (Z-35 002) */
    const ex = d.exercises.filter(e => e[klucz] === wartosc).sort((a, b) => col.compare(nz(a), nz(b))), n = ex.length;
    const wolne = ex.map(nz).filter(x => !wspolne(lang, tytul, x).length), przyklady = wolne.slice(0, 3);
    const pozycji = rzeczownik(lang, t, tytul, n), zKategorii = lista => fill(t.opisKategorii, { n, pozycji, lista: lista.join(', ') });
    /* długie nazwy (np. ro, ru, el): trzy przykłady przekraczają limit — odpadają ostatnie, do jednego (docs/56 krok 1) */
    while (przyklady.length > 1 && dl(zKategorii(przyklady)) > LIMITY.opis.max) przyklady.pop();
    for (const x of wolne.slice(3)) { if (szer(zKategorii(przyklady)) >= LIMITY.opis.min || dl(zKategorii([...przyklady, x])) > LIMITY.opis.max) break; przyklady.push(x); } /* krótkie nazwy: dokładamy przykład, aż opis osiągnie minimum */
    const bez = fill(t.opisKategoriiBezPrzykladow, { n, pozycji, f: ex.filter(e => e.figure).length, c: ex.filter(e => e.cues.scope !== 'none').length });
    const zPrzykladami = n === 1 && przyklady.length ? fill(t.opisKategoriiJedna, { lista: przyklady[0] }) : przyklady.length ? zKategorii(przyklady) : '';
    /* przykłady nazw, a gdy za mało nazw bez słów tytułu — liczby z danych (rysunek, wskazówki) */
    const rodz = klucz === 'family' ? szablonRodziny(lang, t, col, label, ex) : null;
    out.push({ rodzaj: klucz, wartosc, label, tytul, zPrzykladami, bez, ...(rodz && { rodz }) });
  }
  /* Ta sama etykieta w dwóch rodzajach (np. „inne” jako partia i jako sprzęt): tytuł z nazwą filtra zamiast „Ćwiczenia: …”, żeby tytuły były unikalne. */
  const filtr = { group: ui.filterMuscle, equipment: ui.filterEquipment, family: ui.filterMovement };
  const powt = new Set(out.map(x => x.tytul).filter((x, i, a) => a.indexOf(x) !== i));
  for (const s of out) if (powt.has(s.tytul)) s.tytul = `${filtr[s.rodzaj]}: ${s.label}`;
  /* KO-202 (14.12.2026): strony rodzin w języku z tekstami „Jak robić” — tytuł i opis z szablonRodziny (bez reguły „bez powtórzeń z tytułem”: nazwa rodziny jest celowo w obu) */
  for (const s of out) if (s.rodz) Object.assign(s, { tytul: s.rodz.tytul, zPrzykladami: s.rodz.opis, bez: s.rodz.opis, rodzinaJakRobic: s.rodz.dane });
  /* Opis wybierany po ustaleniu tytułu: przykłady nazw, gdy w limicie i bez słowa tytułu; inaczej zdanie z liczbami, gdy ono jest bez powtórzenia (docs/56 krok 1:
     tekst stały przekładu potrafi powtórzyć etykietę, np. da „blandt andet” przy „andet”); gdy oba powtarzają — dotychczasowa reguła (przykłady, jeśli w limicie). */
  const wLimicie = o => o && szer(o) >= LIMITY.opis.min && dl(o) <= LIMITY.opis.max, bezPowt = (s, o) => !wspolne(lang, s.tytul, o).length;
  const wynik = out.map(({ zPrzykladami, bez, ...s }) => ({ ...s, zPrzykladami, opis: wLimicie(zPrzykladami) && bezPowt(s, zPrzykladami) ? zPrzykladami : bezPowt(s, bez) || !wLimicie(zPrzykladami) ? bez : zPrzykladami }));
  /* dwa filtry z tymi samymi liczbami mają to samo zdanie z liczbami (vi: „Duỗi lưng” i „Bụng khi treo xà”) — wtedy przykłady nazw, nawet krótsze niż minimum (unikalność opisu ważniejsza) */
  const ile = new Map(); for (const s of wynik) ile.set(s.opis, (ile.get(s.opis) ?? 0) + 1);
  for (const s of wynik) if (ile.get(s.opis) > 1 && s.zPrzykladami && dl(s.zPrzykladami) <= LIMITY.opis.max && bezPowt(s, s.zPrzykladami)) s.opis = s.zPrzykladami;
  return wynik.map(({ zPrzykladami, rodz, ...s }) => s);
}

const kom = s => String(s).replace(/\|/g, '\\|');
/** Tabela wzorców (Markdown) dla 5 ćwiczeń × pl, en — wklejana do docs/teksty/szablony-stron.md. */
export function tabelaWzorcow(dane, ui) {
  const w = ['| Ćwiczenie (profil) | Język | Tytuł (znaki) | Opis (znaki) | Krótka odpowiedź | Nagłówki-pytania | Powtórzenia tytuł↔opis |', '|---|---|---|---|---|---|---|'];
  const wszystkie = Object.fromEntries(JEZYKI_WZORCOW.map(l => [l, szablonyCwiczen(dane[l], ui[l], l)]));
  for (const { slug, profil } of WZORCE) for (const lang of JEZYKI_WZORCOW) {
    const s = wszystkie[lang].get(slug);
    const p = wspolne(lang, s.tytul, s.opis);
    w.push(`| ${lang === 'pl' ? `\`${slug}\` — ${kom(profil)}` : ''} | ${lang} | ${kom(s.tytul)} (${dl(s.tytul)}) | ${kom(s.opis)} (${dl(s.opis)}) | ${kom(s.odpowiedz)} | ${kom(Object.values(s.pytania).join(' · '))} | ${p.length ? `${p.join(', ')} (wyjątek: ${s.wyjatek.join(', ')})` : 'brak'} |`);
  }
  return w.join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dane = Object.fromEntries(JEZYKI.map(l => [l, readJson(`.cache/dane/atlas-${l}.json`)])), ui = Object.fromEntries(JEZYKI.map(l => [l, readJson(`src/ui/${l}.json`)]));
  console.log(tabelaWzorcow(dane, ui));
  if (process.argv.includes('--strony')) for (const l of JEZYKI) for (const s of [szablonyGlownej(dane[l], ui[l], l), szablonyListy(dane[l], ui[l], l), ...szablonyKategorii(dane[l], ui[l], l)]) console.log(`${l} | ${s.tytul} | ${s.opis} (${dl(s.opis)})`);
}
