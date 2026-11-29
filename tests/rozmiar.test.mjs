// S14 (docs/56 krok 1, 29.11.2026): strażnik rozmiaru dist — budżet z docs/54 pkt 10 („Cała opublikowana strona ≤ 700 MB, build przerywany przy 800 MB”).
// Sprawdza progi czystej funkcji, liczenie rozmiaru katalogu, zgodność progów z dokumentem i to, że build przerywa się przy przekroczeniu (budżet testowy, mały build pl, en).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { requireData, read, tmpDir, tmpDist } from './pomoc.mjs';
import { checkRozmiar, rozmiarKatalogu, BUDZET_ROZMIARU } from '../src/straznicy.mjs';
import { build } from '../src/build.mjs';

test('S14: progi — do 700 MB nic, powyżej ostrzeżenie, od 800 MB błąd', () => {
  assert.deepEqual(checkRozmiar({ bajty: 583_100_000 }), { errors: [], warnings: [] });
  assert.deepEqual(checkRozmiar({ bajty: 700e6 }), { errors: [], warnings: [] });
  const w = checkRozmiar({ bajty: 700e6 + 1 }); assert.equal(w.errors.length, 0); assert.match(w.warnings[0], /S14 rozmiar: dist ma 700\.0 MB — powyżej budżetu 700\.0 MB/);
  const e = checkRozmiar({ bajty: 800e6 }); assert.equal(e.warnings.length, 0); assert.match(e.errors[0], /S14 rozmiar: dist ma 800\.0 MB — próg przerwania 800\.0 MB/);
});

test('S14: progi w kodzie = budżet z docs/54 pkt 10', () => {
  assert.ok(read('docs/54-strona-biblioteki.md').includes('Cała opublikowana strona ≤ 700 MB, build przerywany przy 800 MB (limit Pages 1 GB)'));
  assert.deepEqual(BUDZET_ROZMIARU, { ostrzezenie: 700e6, przerwanie: 800e6 });
});

test('S14: rozmiar katalogu — suma bajtów plików, rekurencyjnie', () => {
  const d = tmpDir('atlas-rozmiar-'); mkdirSync(join(d, 'a/b'), { recursive: true });
  writeFileSync(join(d, 'x.txt'), 'abc'); writeFileSync(join(d, 'a/y.txt'), 'ąę'); writeFileSync(join(d, 'a/b/z.bin'), Buffer.alloc(1000));
  assert.equal(rozmiarKatalogu(d), 3 + 4 + 1000);
});

test('S14: build zwraca rozmiar dist i przerywa się, gdy przekracza próg (budżet testowy)', async () => {
  requireData();
  const r = await build({ out: tmpDist(), cfg: { jezyki: ['pl', 'en'] } });
  assert.equal(r.rozmiar, rozmiarKatalogu(r.out)); assert.ok(r.rozmiar > 0);
  assert.ok(!r.warnings.some(w => w.startsWith('S14')), 'build pl, en mieści się w budżecie');
  await assert.rejects(build({ out: tmpDist(), cfg: { jezyki: ['pl', 'en'] }, budzetRozmiaru: { ostrzezenie: 1000, przerwanie: 2000 } }), /S14 rozmiar: dist ma .* — próg przerwania 0\.0 MB/);
  const w = await build({ out: tmpDist(), cfg: { jezyki: ['pl', 'en'] }, budzetRozmiaru: { ostrzezenie: 1000, przerwanie: 1e12 } });
  assert.ok(w.warnings.some(x => /^S14 rozmiar: dist ma .* — powyżej budżetu/.test(x)));
});
