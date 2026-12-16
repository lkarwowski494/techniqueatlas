// Odcisk zbudowanych stron (KO-202, nagłówek rodzin, 16.12.2026): sha256 całego HTML każdej strony poza rodzinami ruchu (główna, lista, mięśnie, sprzęt, ćwiczenia, prawne…) oraz stron rodzin
// z wyciętym nagłówkiem h1 i wstępem pod nim — dowód, że zmiana dotknęła tylko tych dwóch elementów stron rodzin. Plik tests/dane/odcisk-stron-main.json zapisano z main @ 5b3af1d:
// `node tests/odcisk-stron.mjs <katalog dist z main> --zapisz`; dist zbudowany z cfg { indeksowanie: true, indeksowanieOd: '' } i pominStraznikowStartu (jak buildOnce w teście). Na język: jeden skrót stron „inne” (nazwy plików i treść, kolejność A–Z) i jeden stron rodzin bez h1 i wstępu.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PLIK_STRON = 'tests/dane/odcisk-stron-main.json';
const h = s => createHash('sha256').update(s).digest('hex');
const html = (d, rel = '') => readdirSync(join(d, rel), { withFileTypes: true }).flatMap(e => e.isDirectory() ? html(d, join(rel, e.name)) : e.name.endsWith('.html') ? [join(rel, e.name)] : []);
const RODZINA = /^[^/]+\/movements\/[^/]+\/index\.html$/;
/** Nagłówek h1 i (jeśli jest) bezpośrednio po nim akapit wstępu → stała wartość: strona rodziny „bez nagłówka i wstępu”. */
export const bezNaglowka = s => s.replace(/<h1>[\s\S]*?<\/h1>(\n<p>[\s\S]*?<\/p>)?/, '<h1></h1>');
/** Odciski języków z katalogu dist: { [lang]: { inne, rodziny } }. */
export function odciskiStron(dist) {
  const pliki = html(dist).sort(), wynik = {};
  for (const f of pliki) {
    const l = f.split('/')[0]; if (!/^[a-z]{2,3}(-[A-Za-z0-9]+)?$/.test(l)) continue;
    const w = (wynik[l] ??= { inne: createHash('sha256'), rodziny: createHash('sha256') }), tresc = readFileSync(join(dist, f), 'utf8');
    if (RODZINA.test(f)) w.rodziny.update(`${f}\n${bezNaglowka(tresc)}\n`); else w.inne.update(`${f}\n${tresc}\n`);
  }
  return Object.fromEntries(Object.entries(wynik).map(([l, w]) => [l, { inne: w.inne.digest('hex'), rodziny: w.rodziny.digest('hex') }]));
}

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv.includes('--zapisz')) {
  const dist = process.argv[2], o = odciskiStron(dist);
  writeFileSync(PLIK_STRON, JSON.stringify({ _opis: 'Odcisk zbudowanych stron z main @ 5b3af1d (przed nagłówkiem rodzin KO-202). Generator: tests/odcisk-stron.mjs.', commitKodu: '5b3af1d', jezyki: o }, null, 1) + '\n');
}
