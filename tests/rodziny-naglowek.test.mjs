// KO-202 (decyzja właściciela 14.12.2026), poprawka SEO z 16.12.2026 (docs/seo-geo-analiza-2026-12-16.md, znalezisko 1): strona rodziny ruchu ma <h1> zgodny z tytułem „Jak robić”
// (tytulRodzinyKrotki) i pod nim wstęp o treści opisu meta, z ćwiczeniami z „Zacznij od” jako linkami do ich stron. Zero nowych tekstów do tłumaczenia; reszta strony bajt w bajt jak na main @ 5b3af1d.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildOnce, requireData, BEZ_STARTU } from './pomoc.mjs';
import { readJson } from '../src/lib.mjs';
import { JEZYKI, szablonyKategorii } from '../src/szablony.mjs';
import { esc } from '../src/lib.mjs';
import { wstepRodziny } from '../src/pages.mjs';
import { czytaj, element, elementy, meta, tekst, dekoduj, h1, hrefy, rozwiaz, istnieje } from './strona-html.mjs';
import { odciskiStron, PLIK_STRON } from './odcisk-stron.mjs';

requireData();
const { out, pages, ctx } = await buildOnce('naglowek', { indeksowanie: true }, BEZ_STARTU); /* indeksowanie włączone jak w produkcji: strony ćwiczeń bez wskazówek mają noindex */
const rodziny = l => pages.filter(p => p.lang === l && p.kind === 'movement');
const wstep = html => { const m = html.match(/<\/h1>\n<p>([\s\S]*?)<\/p>/); return m ? m[1] : null; };
const tabela = html => hrefy(element(html, 'table', 'wykaz').wnetrze).filter(a => a.href.includes('/exercises/'));
const KROTKI = { en: 'How to do ', pl: 'Jak robić ' };

test('KO-202 h1: każda strona rodziny w każdym z 35 języków ma <h1> = tytulRodzinyKrotki (nigdy wzór „Exercises: …”), dokładnie jeden h1', () => {
  assert.equal(JEZYKI.length, 35);
  let ile = 0;
  for (const l of JEZYKI) {
    const t = readJson(`src/szablony/${l}.json`), ui = ctx.ui[l], d = ctx.data[l], sz = szablonyKategorii(d, ui, l).filter(s => s.rodzaj === 'family');
    const wzor = new RegExp('^' + t.tytulRodzinyKrotki.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{rodzina\}|\{Rodzina\}/g, '(.+)').replace(/\{\w+\}/g, '(.+)') + '$', 'u');
    const strony = rodziny(l); assert.equal(strony.length, sz.length, `${l}: liczba stron rodzin`);
    for (const p of strony) {
      const html = p.html, gdzie = `${l} ${p.file}`;
      assert.equal(elementy(html, 'h1').length, 1, `${gdzie}: liczba h1`);
      const w = h1(html), tytul = meta(html, 'og:title') ?? tekst(element(html, 'title').wnetrze);
      assert.match(w, wzor, `${gdzie}: h1 „${w}” nie jest tytulRodzinyKrotki`);
      assert.ok(!/^(Exercises|Ćwiczenia)\b[:：]/.test(w) && !w.includes(ui.exercisesIn.split('{')[0].trim() + ':'), `${gdzie}: stary wzór ${w}`);
      assert.ok(tytul.startsWith(w) || tytul === w, `${gdzie}: h1 „${w}” nie jest początkiem tytułu „${tytul}”`);
      ile++;
    }
  }
  assert.ok(ile >= 35 * 10, `sprawdzono ${ile} stron rodzin`);
});

test('KO-202 h1: przykłady en „How to do squats”, pl „Jak robić przysiady”', () => {
  const w = (l, a) => h1(rodziny(l).find(p => p.file.endsWith(`/movements/${a}/index.html`)).html);
  assert.equal(w('en', 'squat'), 'How to do squats');
  assert.equal(w('pl', 'squat'), 'Jak robić przysiady');
  for (const l of ['en', 'pl']) for (const p of rodziny(l)) assert.ok(h1(p.html).startsWith(KROTKI[l]) || l === 'en', `${l} ${p.file}: ${h1(p.html)}`);
});

test('KO-202 wstęp: akapit tuż pod h1 ma tekst opisu meta (bez tagów), w każdym języku na każdej stronie rodziny', () => {
  for (const l of JEZYKI) for (const p of rodziny(l)) {
    const w = wstep(p.html); assert.ok(w, `${l} ${p.file}: brak wstępu pod h1`);
    assert.equal(dekoduj(w.replace(/<[^>]+>/g, '')), meta(p.html, 'description'), `${l} ${p.file}: wstęp ≠ opis meta`);
  }
});

test('KO-202 wstęp: każdy przykład „Zacznij od” jest linkiem do istniejącej strony ćwiczenia z tabeli tej strony; linki mają tekst; indeksowane', () => {
  let linki = 0, strony = 0;
  for (const l of JEZYKI) {
    for (const p of rodziny(l)) {
      const w = wstep(p.html), a = hrefy(w), z = tabela(p.html).map(x => rozwiaz(p.file, x.href));
      for (const x of a) {
        assert.ok(x.tekst.length > 0, `${l} ${p.file}: link bez tekstu`);
        const f = rozwiaz(p.file, x.href); assert.ok(f && istnieje(out, f), `${l} ${p.file}: ${x.href} nie istnieje`);
        assert.ok(z.includes(f), `${l} ${p.file}: ${x.href} nie ma w tabeli`);
        assert.ok(!/noindex/.test(meta(czytaj(out, f), 'robots') ?? ''), `${l} ${p.file}: ${x.href} noindex`);
        linki++;
      }
      if (a.length) strony++;
    }
  }
  assert.ok(linki >= 35 * 10 && strony >= 35 * 5, `linków ${linki}, stron z przykładami ${strony}`);
});

const rodzinaStrony = (l, p) => ctx.data[l].exercises.find(e => e.slug === tabela(p.html)[0].href.split('/exercises/')[1].split('/')[0]).family;
test('KO-202 wstęp: liczba linków = liczba przykładów szablonu, kolejność i separator t.separatorListy (ja, zh-Hant „、”)', () => {
  for (const l of JEZYKI) {
    const t = readJson(`src/szablony/${l}.json`), sep = t.separatorListy ?? ', ', sz = szablonyKategorii(ctx.data[l], ctx.ui[l], l).filter(s => s.rodzaj === 'family');
    for (const p of rodziny(l)) {
      const w = wstep(p.html), a = hrefy(w), rodzina = rodzinaStrony(l, p), r = sz.find(s => s.wartosc === rodzina).rodzinaJakRobic;
      assert.equal(a.length, r.przyklady, `${l} ${p.file}: linków ${a.length}, przykładów ${r.przyklady}`);
      if (a.length > 1) { const mid = tekst(w); const nazwy = a.map(x => x.tekst); assert.ok(mid.includes(nazwy.join(sep)), `${l} ${p.file}: separator`); }
    }
  }
  for (const l of ['ja', 'zh-Hant']) assert.ok(rodziny(l).some(p => tekst(wstep(p.html)).includes('、')), `${l}: brak „、” w żadnym wstępie`);
});

test('KO-202 wstępRodziny: escapowanie HTML i separator (czysta funkcja)', () => {
  const dane = { listaNazw: 'A & B<i>、C "x"', separator: '、', przykladyEx: ['A & B<i>', 'C "x"'] };
  const opis = 'Ucz się <techniki> & ruchu. Start: A & B<i>、C "x"';
  const w = wstepRodziny(opis, dane, n => `<a href="/x">${esc(n)}</a>`);
  assert.equal(w, 'Ucz się &lt;techniki&gt; &amp; ruchu. Start: <a href="/x">A &amp; B&lt;i&gt;</a>、<a href="/x">C &quot;x&quot;</a>');
  assert.equal(wstepRodziny('Bez przykładów <b>.', { listaNazw: '', separator: ', ', przykladyEx: [] }, n => n), 'Bez przykładów &lt;b&gt;.');
});

test('KO-202 reszta: strony poza rodzinami bajt w bajt jak na main @ 5b3af1d; strony rodzin różnią się tylko h1 i wstępem', () => {
  const z = readJson(PLIK_STRON), o = odciskiStron(out);
  assert.deepEqual(Object.keys(o).sort(), Object.keys(z.jezyki).sort());
  for (const l of JEZYKI) {
    assert.equal(o[l.toLowerCase()].inne, z.jezyki[l.toLowerCase()].inne, `${l}: zmieniły się strony poza rodzinami (mięśnie, sprzęt, główna, lista, ćwiczenia…)`);
    assert.equal(o[l.toLowerCase()].rodziny, z.jezyki[l.toLowerCase()].rodziny, `${l}: strony rodzin różnią się czymś więcej niż h1 i wstępem`);
  }
});

test('KO-202 dostępność: wstęp jest zwykłym akapitem między h1 a licznikiem wyniku, bez nowych klas ani stylu w atrybucie', () => {
  for (const p of rodziny('en')) {
    assert.ok(p.html.includes('</h1>\n<p>'), p.file);
    assert.ok(p.html.indexOf('</h1>\n<p>') < p.html.indexOf('class="wynik"'), `${p.file}: kolejność`);
    assert.ok(!/<p[^>]* style=/.test(wstep(p.html) ?? ''), p.file);
  }
});
