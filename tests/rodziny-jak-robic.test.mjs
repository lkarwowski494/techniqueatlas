// KO-202 (decyzja właściciela 14.12.2026): tytuły i opisy stron rodzin ruchu (/{lang}/movements/{rodzina}/) w brzmieniu „Jak robić” — tylko strony rodzin, tylko języki z kompletem
// nowych tekstów w src/szablony/<kod>.json (dziś en i pl; pozostałe 33 po przekładzie API). Strony mięśni, sprzętu, główna, lista i strony ćwiczeń bez zmian (porównanie z main @ 3085c9e).
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { requireData } from './pomoc.mjs';
import { readJson, plural } from '../src/lib.mjs';
import { JEZYKI, LIMITY, szer, maTechnike } from '../src/szablony.mjs';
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

for (const lang of JEZYKI) test(`${lang}: główna, lista, mięśnie i sprzęt jak na main @ 3085c9e; rodziny ${NOWE.includes(lang) ? 'zmienione' : 'jak na main (do przekładu)'}`, () => {
  const o = odciskKategorii(lang), z = zapisany.jezyki[lang];
  assert.equal(o.inne, z.inne, `${lang}: zmienione strony poza rodzinami`);
  if (NOWE.includes(lang)) assert.notEqual(o.rodziny, z.rodziny); else assert.equal(o.rodziny, z.rodziny, `${lang}: rodziny zmienione bez przekładu`);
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
    assert.ok(s.opis.startsWith(ui.families[s.wartosc]), gdzie);
    /* prawdziwość: obietnica tylko przy c > 0; c < n → „c z n”; rysunek tylko przy f > 0 */
    assert.equal(s.opis.includes(OBIETNICA[lang]), c > 0, gdzie);
    if (c > 0 && c < n) assert.ok(s.opis.includes(CZESC[lang](c, n)), gdzie);
    if (f === 0) assert.ok(!s.opis.includes(RYSUNEK[lang](0)) && !r.rysunek, gdzie);
    assert.equal(s.opis.includes(RYSUNEK[lang](f)), r.rysunek, gdzie);
    /* „Zacznij od”: najpierw indeksowane (własne wskazówki, S6), potem reszta, A–Z; nazwa jak w h1 (lokalna, gdy jest) */
    const nazwa = e => nz[e.id] && nz[e.id].toLocaleLowerCase(lang) !== e.name.toLocaleLowerCase(lang) ? nz[e.id] : e.name, ab = (a, b) => col.compare(nazwa(a), nazwa(b));
    const kolej = [...ex.filter(wlasne).sort(ab), ...ex.filter(e => !wlasne(e)).sort(ab)].map(nazwa);
    if (r.przyklady) assert.ok(s.opis.endsWith(`${ZACZNIJ[lang]}${kolej.slice(0, r.przyklady).join(', ')}.`), gdzie); else assert.ok(!s.opis.includes(ZACZNIJ[lang]), gdzie);
    /* skracanie wg wzorca: mniej niż 2 przykłady albo brak rysunku tylko, gdy dłuższa wersja przekracza limit */
    if (r.przyklady < Math.min(2, n)) assert.ok(dl(r.przyklady ? `${s.opis.replace(/\.$/, '')}, ${kolej[r.przyklady]}.` : `${s.opis}${ZACZNIJ[lang]}${kolej[0]}.`) > LIMITY.opis.max, `${gdzie}: zbędne skrócenie`);
  }
  for (const k of ['tytul', 'opis']) { const v = strony.map(s => s[k]); assert.equal(new Set(v).size, v.length, `${lang}: ${k} nieunikalny`); }
});

test('przykład z danych Search Console: en overhead-press', () => {
  const s = stronyJezyka('en').find(x => x.rodzaj === 'family' && x.wartosc === 'overhead_press');
  assert.equal(s.tytul, 'How to do Overhead press: 23 variations');
  assert.match(s.opis, /^Overhead press technique: setup, movement and common mistakes for 6 of 23 variations, 21 with a movement drawing\./);
});
