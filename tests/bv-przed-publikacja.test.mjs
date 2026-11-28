// BV (28.11.2026): drobiazgi przed publikacją ukrytą (Z-50). a) licencja OFL obok czcionek w dist (BU N2); b) „Warunki”: bez zdania o prawie do baz danych,
// którego nie ma w tekście zatwierdzonym przez właściciela (pl; BU N1, KO-143/145) w żadnym języku; d) plan startu: Z-35, Z-40, Z-41, Z-50 „zrobione”.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildOnce, requireData, read, ROOT } from './pomoc.mjs';
import { parsePlan } from '../src/plan-startu.mjs';

requireData();
const WARUNKI = 'pl/terms/index.html';

test('BV a) każdy plik .woff2 w dist/assets/fonty ma obok pełny tekst SIL OFL 1.1 z notą IBM (IBM Plex Sans Condensed)', async () => {
  const { out } = await buildOnce('bv', { jezyki: ['pl', 'en'] });
  const dir = join(out, 'assets/fonty'), pliki = readdirSync(dir), woff = pliki.filter(f => f.endsWith('.woff2'));
  assert.ok(woff.length >= 4, 'czcionki w dist');
  const lic = pliki.filter(f => /^OFL.*\.txt$/.test(f));
  assert.ok(lic.length >= 1, `brak pliku licencji OFL w ${dir}`);
  for (const f of woff) { const rodzina = f.replace(/-latin(-ext)?-\d+-normal\.woff2$/, ''); assert.ok(existsSync(join(dir, `OFL-${rodzina}.txt`)), `${f}: brak OFL-${rodzina}.txt obok`); }
  const t = read('assets/fonty/OFL-ibm-plex-sans-condensed.txt');
  assert.match(t, /Copyright 2019 IBM Corp/); assert.match(t, /SIL OPEN FONT LICENSE Version 1\.1 - 26 February 2007/); assert.match(t, /PERMISSION & CONDITIONS/); assert.match(t, /DISCLAIMER/);
  assert.equal(t, read('docs/design/makiety-2026-11-27/zasoby/fonty/OFL-ibm-plex-sans-condensed.txt'), 'kopia identyczna z plikiem z makiet');
});

const DIR = 'docs/teksty/prawne';
const jezyki = readdirSync(join(ROOT, DIR)).map(f => f.match(/^warunki\.(.+)\.md$/)?.[1]).filter(Boolean);
/** Pierwszy akapit sekcji „baza ćwiczeń” = trzecia sekcja ## (po „Treść” i „Rysunki”, ostatnia; identyczna kolejność w każdym języku, sprawdza ją test niżej). */
const bazaAkapity = l => { const sekcje = read(`${DIR}/warunki.${l}.md`).split(/^## /m).slice(1); assert.equal(sekcje.length, 3, `${l}: 3 sekcje ##`); return sekcje[2].split('\n').slice(1).map(s => s.trim()).filter(Boolean); };
const zdania = s => s.split(/(?<=[.!?。])\s+|(?<=。)/u).filter(Boolean).length;

test('BV b) Warunki: w żadnym z 35 języków sekcja o bazie ćwiczeń nie wspomina o prawie do baz danych w UE (zdania nie ma w pl)', () => {
  assert.equal(jezyki.length, 35);
  assert.doesNotMatch(read(`${DIR}/warunki.en.md`), /database right|applies in the EU/i);
  for (const l of jezyki) assert.doesNotMatch(bazaAkapity(l).join('\n'), /database right|applies in the EU|sui generis|\b96\/9\b/i, l);
});

test('BV b) Warunki: sekcja „baza ćwiczeń” ma w en tyle akapitów i zdań co w pl, a w każdym języku dokładnie 2 akapity (zdania + wyjątek robots.txt)', () => {
  const pl = bazaAkapity('pl'), en = bazaAkapity('en');
  assert.equal(pl.length, 2); assert.equal(en.length, pl.length);
  assert.equal(zdania(pl[0]), 2); assert.equal(zdania(en[0]), zdania(pl[0]), 'en: tyle zdań w pierwszym akapicie co pl');
  for (const l of jezyki) assert.equal(bazaAkapity(l).length, pl.length, `${l}: liczba akapitów`);
});

test('BV d) plan startu: Z-35, Z-40, Z-41, Z-50 „zrobione” 2026-11-28 z dowodem', () => {
  const r = parsePlan(read('docs/55-plan-startu.md')); assert.deepEqual(r.errors, []);
  const dowod = { 'Z-35': /BS.*BT.*3787b15.*46169855092/, 'Z-40': /strona\/z40-poprawki.*3787b15/, 'Z-41': /BU.*3787b15.*0 KRYT\/WYS/, 'Z-50': /28\.11\.2026 ~18:50 UTC.*Tak, publikuj ukrytą \(Rekomendowane\)/ };
  for (const [id, re] of Object.entries(dowod)) { const w = r.rows.find(x => x.id === id); assert.equal(w.stan, 'zrobione', id); assert.equal(w.data, '2026-11-28', id); assert.match(w.dowod, re, id); }
});

test('BV c) config.json po włączeniu Google (KO-154→Z-60, KO-158): appStoreId, data obowiązywania, indeksowanie włączone od 2026-11-29; build z config.json ma meta apple-itunes-app, link do App Store i datę w stronach prawnych', async () => {
  const cfg = JSON.parse(read('config.json'));
  assert.equal(cfg.appStoreId, '6819977165'); assert.equal(cfg.dataObowiazywania, '2026-11-28'); assert.equal(cfg.indeksowanie, true); assert.equal(cfg.indeksowanieOd, '2026-11-29'); /* KO-158 (28.11.2026): „Test sprawdza nowy stan (Rekomendowane)” — Google włączone od 29.11.2026; łapie przypadkowe przestawienie */
  const { out } = await buildOnce('bv-config', { jezyki: ['pl', 'en'] }), h = readFileSync(join(out, 'pl/exercises/back-squat/index.html'), 'utf8');
  assert.match(h, /<meta name="apple-itunes-app" content="app-id=6819977165">/); assert.match(h, /https:\/\/apps\.apple\.com\/app\/id6819977165/);
  const w = readFileSync(join(out, WARUNKI), 'utf8').replace(/<[^>]+>/g, ' ');
  assert.match(w, /2026-11-28/); assert.doesNotMatch(w, /\(data publikacji\)|\{\{/);
});
