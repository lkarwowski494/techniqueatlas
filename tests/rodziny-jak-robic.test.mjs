// KO-202 (decyzja właściciela 14.12.2026): tytuły i opisy stron rodzin ruchu (/{lang}/movements/{rodzina}/) w brzmieniu „Jak robić” — tylko strony rodzin, tylko języki z kompletem
// nowych tekstów w src/szablony/<kod>.json (en i pl 14.12.2026; pozostałe 33 przełożone 15.12.2026). Strony mięśni, sprzętu, główna, lista i strony ćwiczeń bez zmian (porównanie z main @ 3085c9e).
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { requireData } from './pomoc.mjs';
import { readJson, plural } from '../src/lib.mjs';
import { JEZYKI, LIMITY, szer, maTechnike, maTekstyRodziny, szablonRodziny } from '../src/szablony.mjs';
import { PLIK_KAT, stronyJezyka, odciskKategorii } from './odcisk-kategorii.mjs';

requireData();
const dl = s => [...s].length, zapisany = readJson(PLIK_KAT);
const wlasne = e => e.cues.scope === 'own' && !e.cues.missing;
const NOWE = ['en', 'pl'];
const POCZATEK = { en: 'How to do ', pl: 'Jak robić ' };
/* fraza obietnicy treści — tylko gdy ćwiczenia rodziny mają sekcje ustawienie, ruch i częste błędy */
const OBIETNICA = { en: 'setup, movement and common mistakes', pl: 'ustawienie, ruch i częste błędy' };
const RYSUNEK = { en: f => `${f} with a movement drawing`, pl: f => `rysunek ruchu przy ${f}` };
const CZESC = { en: (c, n) => `for ${c} of ${n} variations`, pl: (c, n) => `w ${c} z ${n} odmian` };
const ZACZNIJ = { en: ' Start with: ', pl: ' Zacznij od: ' };

test('odcisk kategorii z main: ten sam commit danych i ten sam zestaw języków', () => {
  assert.equal(zapisany.commit, readJson('PIN.json').commit);
  assert.deepEqual(Object.keys(zapisany.jezyki), JEZYKI);
});

/* KO-202 (15.12.2026): przekład 33 języków (agenci tłumacze w sesji koordynatora zamiast API — klucz API nieważny) — wszystkie 35 języków mają komplet tekstów rodzin,
   więc strony rodzin zmienione wszędzie; reszta stron dalej jak na main. Brak kompletu w którymkolwiek języku = czerwony test (bez cichego powrotu do starego brzmienia). */
for (const lang of JEZYKI) test(`${lang}: główna, lista, mięśnie i sprzęt jak na main @ 3085c9e; rodziny zmienione (komplet tekstów)`, () => {
  const o = odciskKategorii(lang), z = zapisany.jezyki[lang];
  assert.equal(o.inne, z.inne, `${lang}: zmienione strony poza rodzinami`);
  assert.ok(maTekstyRodziny(readJson(`src/szablony/${lang}.json`)), `${lang}: niepełny komplet tekstów rodzin`);
  assert.notEqual(o.rodziny, z.rodziny, `${lang}: rodziny bez nowego brzmienia`);
});

test('żaden język nie ma pustego tytułu ani opisu strony rodziny; poza en żaden nie ma tytułu angielskiego', () => {
  const en = new Set(stronyJezyka('en').filter(s => s.rodzaj === 'family').map(s => s.tytul));
  for (const lang of JEZYKI) for (const s of stronyJezyka(lang).filter(s => s.rodzaj === 'family')) {
    assert.ok(s.tytul.trim() && s.opis.trim(), `${lang}/${s.wartosc}`);
    if (lang !== 'en') { assert.ok(!en.has(s.tytul) && !s.tytul.startsWith(POCZATEK.en), `${lang}/${s.wartosc}: ${s.tytul}`); }
  }
});

for (const lang of NOWE) test(`${lang}: strony rodzin — wzór „Jak robić”, liczby z danych, prawdziwość obietnicy, przykłady, limity, unikalność`, () => {
  const d = readJson(`.cache/dane/atlas-${lang}.json`), ui = readJson(`src/ui/${lang}.json`), t = readJson(`src/szablony/${lang}.json`), col = new Intl.Collator(lang);
  const strony = stronyJezyka(lang), rodziny = strony.filter(s => s.rodzaj === 'family');
  assert.equal(rodziny.length, new Set(d.exercises.map(e => e.family).filter(f => ui.families[f])).size);
  const nz = existsSync(`docs/nazwy/${lang}.json`) ? readJson(`docs/nazwy/${lang}.json`) : {};
  for (const s of rodziny) {
    const ex = d.exercises.filter(e => e.family === s.wartosc), n = ex.length, c = ex.filter(maTechnike).length, f = ex.filter(e => e.figure).length, r = s.rodzinaJakRobic, gdzie = `${lang}/${s.wartosc}: ${s.tytul} | ${s.opis}`;
    assert.deepEqual([r.n, r.c, r.f], [n, c, f], gdzie);
    /* c niezależnie od maTechnike: sekcje strony ćwiczenia */
    assert.equal(c, ex.filter(e => wlasne(e) && e.cues.setup?.length && e.cues.move?.length && e.cues.mistakes?.length).length);
    assert.ok(s.tytul.startsWith(POCZATEK[lang]), gdzie);
    assert.ok(dl(s.tytul) <= LIMITY.tytul.max, gdzie);
    if (!r.tytulKrotki) assert.ok(s.tytul.endsWith(`${n} ${plural(lang, t.odmian, n)}`), gdzie);
    assert.ok(dl(s.opis) <= LIMITY.opis.max && szer(s.opis) >= LIMITY.opis.min, `${gdzie} (${dl(s.opis)})`);
    /* początek opisu: etykieta (pl; en bez obietnicy) albo en „Technique for {rodzina}” (RN pkt 3) */
    const wT = t.rodzinaWTytule?.[s.wartosc], mala = ui.families[s.wartosc][0].toLocaleLowerCase(lang) + ui.families[s.wartosc].slice(1);
    assert.ok(s.opis.startsWith(lang === 'en' && c > 0 ? `Technique for ${wT ?? mala}: ` : ui.families[s.wartosc]), gdzie);
    /* tytuł: {rodzina} małą literą albo fraza z rodzinaWTytule (RN pkt 2, 4) */
    assert.ok(s.tytul.startsWith(`${POCZATEK[lang]}${wT ?? mala}`), gdzie);
    /* prawdziwość: obietnica tylko przy c > 0; c < n → „c z n”; rysunek tylko przy f > 0 */
    assert.equal(s.opis.includes(OBIETNICA[lang]), c > 0, gdzie);
    if (c > 0 && c < n) assert.ok(s.opis.includes(CZESC[lang](c, n)), gdzie);
    if (f === 0) assert.ok(!s.opis.includes(RYSUNEK[lang](0)) && !r.rysunek, gdzie);
    assert.equal(s.opis.includes(RYSUNEK[lang](f)), r.rysunek, gdzie);
    /* „Zacznij od” (RN pkt 1): najpierw ćwiczenia z kompletem sekcji, potem pozostałe indeksowane (S6), A–Z; nigdy noindex; nazwa jak w h1 (lokalna, gdy jest) */
    const nazwa = e => nz[e.id] && nz[e.id].toLocaleLowerCase(lang) !== e.name.toLocaleLowerCase(lang) ? nz[e.id] : e.name, ab = (a, b) => col.compare(nazwa(a), nazwa(b));
    const kolejEx = [...ex.filter(maTechnike).sort(ab), ...ex.filter(e => wlasne(e) && !maTechnike(e)).sort(ab)], kolej = kolejEx.map(nazwa);
    const wzięte = kolejEx.slice(0, r.przyklady);
    assert.ok(wzięte.every(wlasne), `${gdzie}: przykład noindex`);
    if (c >= r.przyklady) assert.ok(wzięte.every(maTechnike), `${gdzie}: przykład bez kompletu sekcji`);
    /* dopełnienie zdaniem o tabeli tylko, gdy bez niego opis jest krótszy niż minimum */
    assert.equal(s.opis.endsWith(t.opisRodzinyLista.trim()), r.lista, gdzie);
    if (r.lista) assert.ok(szer(s.opis.slice(0, -t.opisRodzinyLista.length)) < LIMITY.opis.min, gdzie);
    const bezListy = r.lista ? s.opis.slice(0, -t.opisRodzinyLista.length) : s.opis;
    if (r.przyklady) assert.ok(bezListy.endsWith(`${ZACZNIJ[lang]}${kolej.slice(0, r.przyklady).join(', ')}.`), gdzie); else assert.ok(!s.opis.includes(ZACZNIJ[lang]), gdzie);
    /* skracanie wg wzorca: mniej niż 2 przykłady albo brak rysunku tylko, gdy dłuższa wersja przekracza limit */
    if (r.przyklady < Math.min(2, kolej.length)) assert.ok(dl(r.przyklady ? `${bezListy.replace(/\.$/, '')}, ${kolej[r.przyklady]}.` : `${bezListy}${ZACZNIJ[lang]}${kolej[0]}.`) > LIMITY.opis.max, `${gdzie}: zbędne skrócenie`);
  }
  for (const k of ['tytul', 'opis']) { const v = strony.map(s => s[k]); assert.equal(new Set(v).size, v.length, `${lang}: ${k} nieunikalny`); }
});

test('przykład z danych Search Console: en overhead-press', () => {
  const s = stronyJezyka('en').find(x => x.rodzaj === 'family' && x.wartosc === 'overhead_press');
  assert.equal(s.tytul, 'How to do overhead press: 23 variations');
  assert.match(s.opis, /^Technique for overhead press: setup, movement and common mistakes for 6 of 23 variations, 21 with a movement drawing\./);
});

/* RN pkt 5 (14.12.2026): zabezpieczenie przekładu — komplet tekstów obejmuje formy przypadków, których używają szablony języka; częściowy komplet → stare brzmienie */
test('każdy język z kompletem tekstów rodzin ma klucze form {odmian…} używanych w jego szablonach', () => {
  for (const lang of JEZYKI) {
    const t = readJson(`src/szablony/${lang}.json`);
    if (!maTekstyRodziny(t)) continue;
    for (const [k, v] of Object.entries(t)) if (typeof v === 'string') for (const [, x] of v.matchAll(/\{(odmian\w*)\}/g)) assert.ok(t[x], `${lang}: ${k} używa {${x}}, brak klucza`);
  }
});

test('częściowy komplet tekstów rodzin → szablonRodziny zwraca null (stare brzmienie)', () => {
  const t = readJson('src/szablony/pl.json'), d = readJson('.cache/dane/atlas-pl.json'), col = new Intl.Collator('pl');
  const ex = d.exercises.filter(e => e.family === 'squat');
  assert.ok(szablonRodziny('pl', t, col, 'Przysiady', ex));
  for (const k of ['tytulRodziny', 'opisRodziny', 'zacznijOd', 'opisRodzinyLista', 'odmianDop', 'odmianMiejsc']) {
    const { [k]: _, ...bez } = t;
    assert.equal(szablonRodziny('pl', bez, col, 'Przysiady', ex), null, `bez ${k}`);
  }
});

/* Recenzja lokalizacji KO-202 (15.12.2026): w ja i zh-Hant wyliczenie przykładów „Zacznij od” oddziela 「、」, nie łaciński przecinek (t.separatorListy) */
test('ja, zh-Hant: przykłady na stronach rodzin rozdzielone 「、」', () => {
  for (const lang of ['ja', 'zh-Hant']) {
    const t = readJson(`src/szablony/${lang}.json`);
    assert.equal(t.separatorListy, '、', lang);
    const opisy = stronyJezyka(lang).filter(s => s.rodzaj === 'family').map(s => s.opis);
    assert.ok(opisy.some(o => o.includes('、')), `${lang}: żaden opis nie ma dwóch przykładów`);
    for (const o of opisy) assert.ok(!o.includes(', '), `${lang}: łaciński przecinek w „${o}”`);
  }
  for (const lang of JEZYKI.filter(l => !['ja', 'zh-Hant'].includes(l))) assert.equal(readJson(`src/szablony/${lang}.json`).separatorListy, undefined, lang);
});

/* Recenzja lokalizacji KO-202 (15.12.2026): sk/sl „pri + miejscownik” w opisie, gdy wszystkie odmiany mają sekcje techniki (szablon dziś uśpiony — wywołanie wprost) */
test('sk, sl: opis „wszystkie odmiany” w miejscowniku (odmianMiejsc)', () => {
  const wzor = { sk: n => `pri všetkých ${n} `, sl: n => `pri vseh ${n} ` };
  for (const lang of ['sk', 'sl']) {
    const t = readJson(`src/szablony/${lang}.json`), d = readJson(`.cache/dane/atlas-${lang}.json`), col = new Intl.Collator(lang);
    const ex = d.exercises.filter(e => e.family === 'squat' && maTechnike(e));
    assert.ok(ex.length >= 2, `${lang}: za mało przysiadów z kompletem sekcji`);
    const { opis, dane } = szablonRodziny(lang, t, col, 'X', ex);
    assert.equal(dane.c, dane.n);
    assert.ok(opis.includes(wzor[lang](ex.length) + plural(lang, t.odmianMiejsc, ex.length)), `${lang}: ${opis}`);
  }
});
