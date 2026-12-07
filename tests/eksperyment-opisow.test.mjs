// Eksperyment opisów (KO-179, decyzja właściciela 02.12.2026: „1 i 2 zgodnie z rekomendacja”; docs/54 „Eksperyment opisów (02.12.2026, KO-179)”).
// Grupa ZMIANA (src/eksperymenty.json): opis meta zaczyna się od wskazówki (ruch, ustawienie, wskazówki) zamiast od listy mięśni — bez nowego tekstu, tylko kolejność.
// Niezmiennik: tytuły i opisy wszystkich pozostałych ćwiczeń (w tym grupy KONTROLA) we wszystkich językach identyczne jak na main @ 34b4944 (tests/dane/odcisk-opisow-main.json).
// 07.12.2026 (KO-184/KO-201): dane przepięte na v1.1.1-ko184 @ 53973c7 decyzją właściciela („Przepiąć i zapisać”) — odcisk i wzorzec ZMIANA (kod main na nowych danych) odświeżone;
// wpisy ZMIANA zmienione przez dane są nazwane dokładnie w PRZESUNIECIA (wyjątek z datą i powodem: przegląd wskazówek i tłumaczeń, nie eksperyment) i wypadają z oceny od 07.12.2026 (docs/54).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { requireData } from './pomoc.mjs';
import { readJson } from '../src/lib.mjs';
import { JEZYKI, LIMITY, szer } from '../src/szablony.mjs';
import { PLIK, wyniki, odcisk, roznice } from './odcisk-opisow.mjs';
import { szablonyCwiczen } from '../src/szablony.mjs';
import { existsSync } from 'node:fs';

requireData();
const eks = readJson('src/eksperymenty.json').opisy, zapisany = readJson(PLIK), pin = readJson('PIN.json');
const dl = s => [...s].length;
/* kolizje przestawienia (wyjątek nazwany w src/szablony.mjs i docs/54) — lista dokładna; nowa kolizja albo zniknięcie starej wymaga przeglądu */
const KOLIZJE = ['es-419/build clean-and-jerk ↔ split-jerk', 'es/build clean-and-jerk ↔ split-jerk', 'id/bez-nazw clean-and-jerk ↔ split-jerk', 'id/build clean-and-jerk ↔ split-jerk', 'it/build clean-and-jerk ↔ split-jerk', 'nl/bez-nazw clean-and-jerk ↔ split-jerk', 'nl/build clean-and-jerk ↔ split-jerk'];
const kolizje = [];

test('plik eksperymentu: 6 + 6 rozłącznych slugów, pary zmiana↔kontrola, slugi istnieją we wszystkich językach', () => {
  assert.equal(eks.zmiana.length, 6); assert.equal(eks.kontrola.length, 6);
  assert.equal(new Set([...eks.zmiana, ...eks.kontrola]).size, 12, 'grupy nierozłączne albo powtórzony slug');
  assert.equal(eks.start, '2026-12-02'); assert.match(eks.decyzja, /KO-179/); assert.equal(eks.seed, 20261202);
  assert.equal(eks.pary.length, 6);
  assert.deepEqual(eks.pary.map(p => p[0]).sort(), [...eks.zmiana].sort()); assert.deepEqual(eks.pary.map(p => p[1]).sort(), [...eks.kontrola].sort());
  for (const l of JEZYKI) { const s = new Set(readJson(`.cache/dane/atlas-${l}.json`).exercises.map(e => e.slug)); for (const x of [...eks.zmiana, ...eks.kontrola]) assert.ok(s.has(x), `${l}: brak ${x}`); }
});

test('odcisk main zgodny z danymi (ten sam commit eksportu i ta sama grupa ZMIANA)', () => {
  assert.equal(zapisany.commit, pin.commit, 'dane zmienione (PIN.json) — odcisk opisów z main nieaktualny; zmiana danych w trakcie eksperymentu wymaga decyzji (docs/54)');
  assert.deepEqual(zapisany.pominiete, eks.zmiana);
  assert.deepEqual(Object.keys(zapisany.jezyki), JEZYKI);
});

for (const lang of JEZYKI) {
  test(`${lang}: grupa ZMIANA — opis zaczyna się od wskazówki, w limitach`, () => {
    const d = readJson(`.cache/dane/atlas-${lang}.json`), ui = readJson(`src/ui/${lang}.json`);
    const nz = existsSync(`docs/nazwy/${lang}.json`) ? readJson(`docs/nazwy/${lang}.json`) : {};
    for (const [tryb, opcje] of [['bez-nazw', {}], ['build', Object.fromEntries(d.exercises.map(e => [e.slug, { nazwaLokalna: nz[e.id] }]))]]) {
      const m = szablonyCwiczen(d, ui, lang, opcje), bez = szablonyCwiczen(d, ui, lang, opcje, { bezEksperymentu: true });
      for (const slug of eks.zmiana) {
        const s = m.get(slug), z = zapisany.zmianaMain[lang][tryb][slug], gdzie = `${lang}/${tryb} ${slug}: ${s.opis} (${s.czesciOpisu.map(x => x.zrodlo)})`;
        /* tytuł i zbiór zdań jak na main @ 34b4944 — eksperyment zmienia tylko kolejność (KO-179, recenzja W-1, N-1) */
        assert.equal(s.tytul, z.tytul, `${gdzie}: tytuł inny niż na main`);
        if (s.kolizjaEksperymentu) {
          /* wyjątek KO-180 (03.12.2026, wariant A): przestawienie zdań z main zrównałoby opis z innym ćwiczeniem — opis zostaje jak na main (zbiór i kolejność źródeł),
             strona poza grupą pomiaru; sprawdzamy, że kolizja jest prawdziwa */
          const b = bez.get(slug).czesciOpisu, przest = [...b].sort((x, y) => !x.zrodlo.startsWith('cues.') - !y.zrodlo.startsWith('cues.')).map(x => x.tekst).join(' ');
          assert.ok(s.kolizjaEksperymentu.length && s.kolizjaEksperymentu.every(x => m.get(x).opis === przest), `${gdzie}: kolizja nieprawdziwa`);
          assert.deepEqual(s.czesciOpisu.map(x => x.zrodlo), z.zrodla, `${gdzie}: opis kolizji inny niż na main`);
          assert.equal(s.opis, bez.get(slug).opis, `${gdzie}: opis kolizji inny niż bez eksperymentu`);
          kolizje.push(`${lang}/${tryb} ${slug} ↔ ${s.kolizjaEksperymentu.join(', ')}`);
          continue;
        }
        assert.deepEqual(s.czesciOpisu.map(x => x.zrodlo).sort(), [...z.zrodla].sort(), `${gdzie}: zbiór zdań inny niż na main`);
        if (s.czesciOpisu.some(x => x.zrodlo.startsWith('cues.'))) assert.match(s.czesciOpisu[0].zrodlo, /^cues\./, `${gdzie}: nie zaczyna się od wskazówki`);
        assert.ok(dl(s.opis) <= LIMITY.opis.max && szer(s.opis) >= LIMITY.opis.min, `${gdzie}: długość ${dl(s.opis)}`);
      }
    }
  });

  test(`${lang}: niezmiennik — tytuły i opisy pozostałych ćwiczeń (w tym KONTROLA) jak na main @ 34b4944`, () => {
    for (const tryb of ['build', 'bez-nazw']) {
      const teraz = odcisk(lang, tryb, eks.zmiana), z = zapisany.jezyki[lang][tryb];
      assert.equal(teraz.slugi, z.slugi, `${lang}/${tryb}: liczba ćwiczeń`);
      if (teraz.calosc !== z.calosc) assert.fail(`${lang}/${tryb}: zmienione poza grupą ZMIANA:\n${roznice(lang, tryb, z, eks.zmiana).join('\n') || '(różnica poza krótkim odciskiem)'}`);
    }
  });
}

test('kolizje przestawienia: dokładnie lista nazwana (KOLIZJE)', () => { assert.deepEqual(kolizje.sort(), KOLIZJE); });

/* przesunięcia danych w trakcie eksperymentu — lista dokładna; każde kolejne przepięcie danych wymaga decyzji, wpisu tutaj i w docs/54 */
const PRZESUNIECIA = [
  { data: '2026-12-07', ko: 'KO-184/KO-201', commit: '53973c7', ref: 'v1.1.1-ko184', wpisy: ['id/bez-nazw preacher-curl', 'id/build preacher-curl', 'ms/bez-nazw preacher-curl', 'ms/build preacher-curl', 'nb/bez-nazw preacher-curl', 'nb/build preacher-curl', 'ro/bez-nazw preacher-curl', 'sv/build preacher-curl', 'tr/bez-nazw preacher-curl', 'tr/build preacher-curl'] }
];
test('przesunięcia danych: dokładnie lista nazwana (PRZESUNIECIA), ostatnie = bieżący PIN', () => {
  /* commit skrócony do 7 znaków (pełny skrót 40 hex łapie strażnik sekretów); pełny w pliku odcisku */
  assert.deepEqual(zapisany.przesuniecia.map(p => ({ ...p, commit: p.commit.slice(0, 7) })), PRZESUNIECIA);
  assert.equal(zapisany.przesuniecia.at(-1).commit, pin.commit);
  for (const p of zapisany.przesuniecia) for (const w of p.wpisy) assert.ok(eks.zmiana.includes(w.split(' ')[1]), `${w}: poza grupą ZMIANA`);
});
