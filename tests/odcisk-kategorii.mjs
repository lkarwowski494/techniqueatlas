// KO-202 (14.12.2026): odcisk tytułów i opisów stron głównej, listy A–Z i kategorii (mięśnie, sprzęt, rodzaj ruchu) z main @ 2e4246d — przed zmianą tytułów i opisów stron rodzin.
// Plik tests/dane/odcisk-kategorii-main.json zapisano z main @ 2e4246d: `node tests/odcisk-kategorii.mjs --zapisz`. Nazwy lokalne jak w buildzie (docs/nazwy/<kod>.json).
// Na język: sha256 stron niebędących rodziną (główna, lista, mięśnie, sprzęt) i osobno stron rodzin (języki bez nowych tekstów KO-202 muszą mieć je bez zmian).
import { createHash } from 'node:crypto';
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readJson, ROOT } from '../src/lib.mjs';
import { JEZYKI, szablonyGlownej, szablonyListy, szablonyKategorii } from '../src/szablony.mjs';

export const PLIK_KAT = 'tests/dane/odcisk-kategorii-main.json';
const h = s => createHash('sha256').update(s).digest('hex');
const wpis = s => `${s.rodzaj ?? ''}/${s.wartosc ?? ''}\n${s.tytul}\n${s.opis}`;

/** Strony języka z nazwami lokalnymi jak w buildzie. */
export function stronyJezyka(lang) {
  const d0 = readJson(`.cache/dane/atlas-${lang}.json`), ui = readJson(`src/ui/${lang}.json`);
  const nz = existsSync(join(ROOT, `docs/nazwy/${lang}.json`)) ? readJson(`docs/nazwy/${lang}.json`) : {};
  const d = { ...d0, exercises: d0.exercises.map(e => nz[e.id] && nz[e.id].toLocaleLowerCase(lang) !== e.name.toLocaleLowerCase(lang) ? { ...e, nazwaLokalna: nz[e.id] } : e) };
  return [szablonyGlownej(d, ui, lang), szablonyListy(d, ui, lang), ...szablonyKategorii(d, ui, lang)];
}
export function odciskKategorii(lang) {
  const s = stronyJezyka(lang);
  return { inne: h(s.filter(x => x.rodzaj !== 'family').map(wpis).join('\n\n')), rodziny: h(s.filter(x => x.rodzaj === 'family').map(wpis).join('\n\n')) };
}

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv.includes('--zapisz')) {
  const out = { _opis: 'Odcisk tytułów i opisów stron głównej, listy i kategorii z main @ 2e4246d (przed KO-202). Generator: tests/odcisk-kategorii.mjs.', commitKodu: '2e4246d', commit: readJson('PIN.json').commit, jezyki: {} };
  for (const l of JEZYKI) out.jezyki[l] = odciskKategorii(l);
  writeFileSync(join(ROOT, PLIK_KAT), JSON.stringify(out, null, 1) + '\n');
}
