// Odcisk tytułów i opisów stron ćwiczeń (wynik src/szablony.mjs bez pełnego buildu) — niezmiennik eksperymentu opisów (KO-179, 02.12.2026, docs/54).
// Plik tests/dane/odcisk-opisow-main.json zapisano z main @ 34b4944 (dane: PIN.json commit d9382db) przed zmianą kodu: `node tests/odcisk-opisow.mjs --zapisz`.
// 07.12.2026 (KO-184/KO-201, decyzja właściciela „Przepiąć i zapisać”): dane przepięte na v1.1.1-ko184 @ 53973c7, odcisk odświeżony
// (`--zapisz --przesuniecie 2026-12-07 KO-184/KO-201`); zmienione strony i wykluczenia z oceny: docs/54 „Przesunięcie danych 07.12.2026”.
// Dwa tryby: `build` — z nazwami lokalnymi docs/nazwy/<kod>.json jak src/build.mjs (to widzi wyszukiwarka), `bez-nazw` — jak testy szablonów.
// Na język: sha256 całości (rozstrzyga) i 4 znaki hex na ćwiczenie w kolejności slugów A–Z (tylko do listy różnic; plik mały zamiast pełnych tekstów).
import { createHash } from 'node:crypto';
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readJson, ROOT } from '../src/lib.mjs';
import { JEZYKI, szablonyCwiczen } from '../src/szablony.mjs';

export const PLIK = 'tests/dane/odcisk-opisow-main.json';
const h = s => createHash('sha256').update(s).digest('hex');
const wpis = (slug, s) => `${slug}\n${s.tytul}\n${s.opis}`;

/** Wyniki szablonów (slug → { tytul, opis }) dla języka i trybu. */
export function wyniki(lang, tryb) {
  const d = readJson(`.cache/dane/atlas-${lang}.json`), ui = readJson(`src/ui/${lang}.json`);
  const nz = tryb === 'build' && existsSync(join(ROOT, `docs/nazwy/${lang}.json`)) ? readJson(`docs/nazwy/${lang}.json`) : {};
  const m = szablonyCwiczen(d, ui, lang, tryb === 'build' ? Object.fromEntries(d.exercises.map(e => [e.slug, { nazwaLokalna: nz[e.id] }])) : {});
  return new Map([...m].map(([slug, s]) => [slug, { tytul: s.tytul, opis: s.opis }]));
}

/** Odcisk języka bez wskazanych slugów (grupa ZMIANA eksperymentu). */
export function odcisk(lang, tryb, pomin = []) {
  const w = wyniki(lang, tryb), slugi = [...w.keys()].filter(s => !pomin.includes(s)).sort();
  return { calosc: h(slugi.map(s => wpis(s, w.get(s))).join('\n\n')), slugi: slugi.length, krotkie: slugi.map(s => h(wpis(s, w.get(s))).slice(0, 4)).join('') };
}

/** Lista slugów, których krótki odcisk różni się od zapisanego (kolejność A–Z jak przy zapisie). */
export function roznice(lang, tryb, zapisany, pomin = []) {
  const w = wyniki(lang, tryb), slugi = [...w.keys()].filter(s => !pomin.includes(s)).sort();
  return slugi.filter((s, i) => zapisany.krotkie.slice(i * 4, i * 4 + 4) !== h(wpis(s, w.get(s))).slice(0, 4)).map(s => `${lang}/${tryb} ${s}: ${w.get(s).tytul} | ${w.get(s).opis}`);
}

/** Tytuł i źródła zdań grupy ZMIANA bez eksperymentu (= kod main @ 34b4944 na bieżących danych) — wzorzec testu „tytuł i zbiór zdań jak na main”. */
export function zmianaMain(lang, tryb, zmiana) {
  const d = readJson(`.cache/dane/atlas-${lang}.json`), ui = readJson(`src/ui/${lang}.json`);
  const nz = tryb === 'build' && existsSync(join(ROOT, `docs/nazwy/${lang}.json`)) ? readJson(`docs/nazwy/${lang}.json`) : {};
  const m = szablonyCwiczen(d, ui, lang, tryb === 'build' ? Object.fromEntries(d.exercises.map(e => [e.slug, { nazwaLokalna: nz[e.id] }])) : {}, { bezEksperymentu: true });
  return Object.fromEntries(zmiana.map(s => [s, { tytul: m.get(s).tytul, zrodla: m.get(s).czesciOpisu.map(x => x.zrodlo) }]));
}

/* Zapis: `node tests/odcisk-opisow.mjs --zapisz [--przesuniecie <data> <KO>]`. Przy przepięciu danych w trakcie eksperymentu (`--przesuniecie`) wpisy grupy ZMIANA,
   których tytuł lub zbiór zdań zmienił się przez dane, trafiają do `przesuniecia` (data, KO, commit danych, lista język/tryb slug) — test wymaga, by lista była dokładnie nazwana. */
if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv.includes('--zapisz')) {
  const pin = readJson('PIN.json'), eks = readJson('src/eksperymenty.json').opisy, a = process.argv, i = a.indexOf('--przesuniecie');
  const stary = existsSync(join(ROOT, PLIK)) ? readJson(PLIK) : null;
  const out = { _opis: 'Odcisk tytułów i opisów stron ćwiczeń z main @ 34b4944 (przed eksperymentem opisów KO-179), bez slugów grupy ZMIANA; dane: commit z PIN.json (przepięcia w trakcie eksperymentu: `przesuniecia`, docs/54). Generator: tests/odcisk-opisow.mjs.', commitKodu: '34b4944', commit: pin.commit, pominiete: eks.zmiana, jezyki: {}, zmianaMain: {}, przesuniecia: stary?.przesuniecia ?? [] };
  const wpisy = [];
  for (const l of JEZYKI) {
    out.jezyki[l] = { build: odcisk(l, 'build', eks.zmiana), 'bez-nazw': odcisk(l, 'bez-nazw', eks.zmiana) };
    out.zmianaMain[l] = {};
    for (const t of ['build', 'bez-nazw']) {
      out.zmianaMain[l][t] = zmianaMain(l, t, eks.zmiana);
      for (const s of eks.zmiana) if (stary?.zmianaMain && JSON.stringify(stary.zmianaMain[l]?.[t]?.[s]) !== JSON.stringify(out.zmianaMain[l][t][s])) wpisy.push(`${l}/${t} ${s}`);
    }
  }
  if (wpisy.length && i < 0) { console.error(`zmiana wzorca grupy ZMIANA (${wpisy.length}: ${wpisy.join(', ')}) — wymaga decyzji i --przesuniecie <data> <KO>; nic nie zapisano`); process.exit(1); }
  if (i >= 0) out.przesuniecia.push({ data: a[i + 1], ko: a[i + 2], commit: pin.commit, ref: pin.ref, wpisy: wpisy.sort() });
  writeFileSync(join(ROOT, PLIK), JSON.stringify(out, null, 1) + '\n');
  console.log(`zapisano ${PLIK}: ${JEZYKI.length} języków; zmienione wzorce ZMIANA: ${wpisy.length}${wpisy.length ? ' — ' + wpisy.join(', ') : ''}`);
}
