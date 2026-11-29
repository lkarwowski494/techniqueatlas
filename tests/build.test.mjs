// Generator (docs/54): przypięcie do commitu, indeksowanie (noindex do startu z 1.1; D1 własna treść; D3 języki), hreflang i canonical, mapy witryny, struktura stron, figura, budżety, linki wewnętrzne.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, posix } from 'node:path';
import { checkPin, build } from '../src/build.mjs';
import { exercisePage } from '../src/pages.mjs';
import { readJson, CACHE } from '../src/lib.mjs';
import { buildOnce, requireData, distFiles, tmpDist, BEZ_STARTU } from './pomoc.mjs';
import { GROUP_ID, EQUIPMENT_ID, familyId, hreflangCodes } from '../src/taksonomia.mjs';
import { effectiveSlugs } from '../src/slugi.mjs';
import { nazwyLokalne, nazwaLokalna } from './strona-html.mjs';

requireData();
/* adresy jak w buildzie: surowy slug z eksportu + nadpisania ze slug-overrides.json (zamrożone adresy; od 27.11.2026, tag 1.1.1, 14 nadpisań) */
const surowe = l => JSON.parse(readFileSync(join(CACHE, `dane/atlas-${l}.json`), 'utf8')), NADPISANIA = readJson('slug-overrides.json').nadpisania, EFF = effectiveSlugs(surowe('en').exercises, NADPISANIA).slugs;
const MAP = new Map(surowe('en').exercises.map(e => [e.slug, EFF.get(e.id) ?? e.slug])), m = s => MAP.get(s) ?? s, rekey = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [m(k), v]));
const atlas = l => { const d = surowe(l); return { ...d, exercises: d.exercises.map(e => ({ ...e, slug: m(e.slug), alternatives: e.alternatives.map(m) })) }; };
const EN = atlas('en'), PL = atlas('pl');
const read = (out, f) => readFileSync(join(out, f), 'utf8');
const robots = html => html.match(/<meta name="robots" content="([^"]*)">/)?.[1] ?? null;
const htmlFiles = out => distFiles(out).filter(p => p.endsWith('.html')).map(p => p.slice(out.length + 1));
const INDEXING = { indeksowanie: true };

test('config: indeksowanie włączone od 2026-11-29 (Z-60; zmiana tej wartości to decyzja właściciela — zmień ten test w tym samym commicie)', () => { /* KO-161 (28.11.2026): „Pilnują nowego stanu (Rekomendowane)” */ const c = readJson('config.json'); assert.equal(c.indeksowanie, true); assert.equal(c.indeksowanieOd, '2026-11-29'); });
test('przypięcie: dane z .cache pochodzą z commitu z PIN.json; rozjazd commitu w manifeście, figurach lub silniku przerywa budowanie', () => {
  const pin = checkPin(); assert.match(pin.commit, /^[0-9a-f]{40}$/);
  const a = 'a'.repeat(40), b = 'b'.repeat(40), ok = { pin: { commit: a }, manifest: { app: { commit: a } }, figury: { app: { commit: a } }, silnik: { app: { commit: a } } };
  assert.doesNotThrow(() => checkPin(ok));
  for (const k of ['manifest', 'figury', 'silnik']) assert.throws(() => checkPin({ ...ok, [k]: { app: { commit: b } } }), new RegExp(k));
});
test('język bez tekstów stałych (src/ui/<język>.json) nie jest budowany — błąd zamiast tekstu zastępczego (S10)', async () => {
  await assert.rejects(build({ out: tmpDist(), cfg: { jezyki: ['pl', 'xx'] } }), /brak src\/ui\/xx\.json|nie został wyeksportowany/);
});

test('noindex do startu: każda strona ma robots noindex,nofollow, robots.txt NIE zabrania (Allow, bez Disallow i Sitemap — inaczej Google nie zobaczy noindex), brak map witryny', async () => {
  const { out } = await buildOnce();
  for (const f of htmlFiles(out)) assert.equal(robots(read(out, f)), 'noindex,nofollow', f);
  assert.equal(read(out, 'robots.txt'), 'User-agent: *\nAllow: /\n'); assert.doesNotMatch(read(out, 'robots.txt'), /Disallow|Sitemap/i);
  assert.deepEqual(readdirSync(out).filter(f => /^sitemap/.test(f)), []);
});

test('indeksowanie włączone: S6/ZM-08 (27.11.2026, P-1) — indeksowane tylko ćwiczenia z własnymi wskazówkami kompletnymi w języku (pełna karta nie jest wymagana), reszta noindex,follow; strony list i filtrów indeksowane; D3 — tylko języki z indeksujJezyki', async () => {
  const { out } = await buildOnce('idx', INDEXING, BEZ_STARTU);
  for (const [l, d] of [['pl', PL], ['en', EN]]) for (const e of d.exercises) {
    const r = robots(read(out, `${l}/exercises/${e.slug}/index.html`)); const ok = e.cues.scope === 'own' && !e.cues.missing;
    assert.equal(r, ok ? null : 'noindex,follow', `${l} ${e.id} (${e.cues.scope}, pelna=${e.pelna})`);
  }
  /* P-1: 310 stron ćwiczeń na język bez blokady (pomiar planu 27.11.2026, dane z tagu 1.1.1) — niezależnie od pola pelna */
  for (const [l, d] of [['pl', PL], ['en', EN]]) assert.equal(d.exercises.filter(e => !robots(read(out, `${l}/exercises/${e.slug}/index.html`))).length, d.exercises.filter(e => e.cues.scope === 'own' && !e.cues.missing).length, l);
  for (const f of ['pl/index.html', 'pl/exercises/index.html', 'en/muscles/chest/index.html', 'index.html']) assert.equal(robots(read(out, f)), null, f);
  assert.equal(robots(read(out, '404.html')), 'noindex,nofollow');
  const only = await build({ out: tmpDist(), cfg: { ...INDEXING, indeksujJezyki: ['pl'] }, ...BEZ_STARTU });
  const plOk = PL.exercises.find(e => e.slug === 'back-squat'); assert.equal(robots(read(only.out, 'en/exercises/back-squat/index.html')), 'noindex,follow');
  assert.equal(robots(read(only.out, 'pl/exercises/back-squat/index.html')), plOk.cues.scope === 'own' && !plOk.cues.missing ? null : 'noindex,follow');
  assert.ok(!existsSync(join(only.out, 'sitemap-en.xml')) && existsSync(join(only.out, 'sitemap-pl.xml')));
});
test('S6/ZM-08 (27.11.2026, P-1): reguła sama zdejmuje noindex, gdy ćwiczenie ma własne wskazówki kompletne w języku — pole „pelna” (brak, false, dowolna wartość) nie ma znaczenia; bez własnych wskazówek pełna karta nie wystarcza', async () => {
  const { ctx } = await buildOnce('idx', INDEXING, BEZ_STARTU);
  const own = ctx.data.en.exercises.find(e => e.cues.scope === 'own' && !e.cues.missing), general = ctx.data.en.exercises.find(e => e.cues.scope !== 'own' || e.cues.missing); assert.ok(own && general);
  const page = ex => exercisePage(ctx, 'en', ex), bez = { ...own }; delete bez.pelna;
  for (const [ex, want] of [[bez, true], [{ ...own, pelna: false }, true], [{ ...own, pelna: 'true' }, true], [{ ...own, pelna: 1 }, true], [{ ...own, pelna: true }, true], [{ ...general, pelna: true }, false], [{ ...own, cues: { ...own.cues, missing: 1 } }, false]]) {
    const p = page(ex); assert.equal(p.indexable, want, `pelna=${JSON.stringify(ex.pelna)} scope=${ex.cues.scope}`); assert.equal(robots(p.html), want ? null : 'noindex,follow');
  }
  const off = await buildOnce(); assert.equal(robots(exercisePage(off.ctx, 'en', { ...own, pelna: true }).html), 'noindex,nofollow'); /* globalny wyłącznik ma pierwszeństwo */
});

test('robots.txt i mapy witryny przy włączonym indeksowaniu: Allow + indeks map; mapa na język tylko ze stronami indeksowanymi, ≤ 50 000 adresów i ≤ 50 MB; strony noindex nie są w mapach', async () => {
  const { out, pages } = await buildOnce('idx', INDEXING, BEZ_STARTU);
  /* Z-34 (KO-130, wariant B): grupy uczenia modeli i jawny Google-Extended; szczegóły grup pilnuje z34-zasieg.test.mjs */
  assert.equal(read(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nUser-agent: ClaudeBot\nUser-agent: CCBot\nUser-agent: Applebot-Extended\nUser-agent: __usage_ai-training\nDisallow: /\n\nUser-agent: Google-Extended\nAllow: /\n\nSitemap: ${readJson('config.json').domena}/sitemap.xml\n`);
  const index = read(out, 'sitemap.xml'); for (const l of ['pl', 'en', 'glowna']) assert.match(index, new RegExp(`sitemap-${l}\\.xml`));
  const noindex = new Set(pages.filter(p => !p.indexable).map(p => p.file.replace(/index\.html$/, '')));
  for (const l of ['pl', 'en']) {
    const xml = read(out, `sitemap-${l}.xml`); const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
    assert.ok(locs.length > 0 && locs.length <= 50000 && Buffer.byteLength(xml) <= 50 * 1024 * 1024);
    assert.equal(locs.length, pages.filter(p => p.lang === l && p.indexable).length);
    for (const loc of locs) { const path = loc.replace(/^https:\/\/[^/]+\//, ''); assert.ok(!noindex.has(path), `${loc} jest noindex`); assert.ok(existsSync(join(out, path, 'index.html')), loc); }
    assert.ok(!/<priority>|<changefreq>/.test(xml));
  }
});
test('mapa witryny: alternatywy językowe (xhtml:link) są wzajemne i dotyczą tylko wersji indeksowanych', async () => {
  const { out } = await buildOnce('idx', INDEXING, BEZ_STARTU);
  const parse = l => new Map([...read(out, `sitemap-${l}.xml`).matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>[^<]*<\/lastmod>)?((?:<xhtml:link[^>]*\/>)*)(?:<image:image>.*?<\/image:image>)?<\/url>/g)].map(m => [m[1], [...m[2].matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map(x => [x[1], x[2]])]));
  const pl = parse('pl'), en = parse('en');
  for (const [loc, alts] of pl) { const mine = alts.find(a => a[0] === 'pl'); assert.equal(mine[1], loc); for (const [lg, href] of alts.filter(a => a[0] === 'en')) assert.ok((en.get(href) ?? []).some(a => a[1] === loc), `${loc} ↔ ${href}`); }
});

test('hreflang i canonical (S7): każda strona wymienia wszystkie języki wzajemnie i x-default, canonical wskazuje ją samą i nigdy inny język', async () => {
  const { out } = await buildOnce(); const dom = readJson('config.json').domena, HREFLANG_IDX = ['x-default', ...readJson('config.json').indeksujJezyki.flatMap(l => hreflangCodes(l))].sort();
  for (const f of htmlFiles(out).filter(f => /^(pl|en)\//.test(f))) {
    const h = read(out, f), lang = f.split('/')[0], dir = f.replace(/index\.html$/, '');
    if (/http-equiv="refresh"/.test(h)) continue; /* strona przekierowania starego adresu (slug-overrides.json): canonical na adres docelowy, bez hreflang */
    assert.equal(h.match(/<link rel="canonical" href="([^"]+)">/)?.[1], `${dom}/${dir}`, f);
    const alts = Object.fromEntries([...h.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map(m => [m[1], m[2]]));
    assert.deepEqual(Object.keys(alts).sort(), HREFLANG_IDX, f); /* KO-172 (29.11.2026): „Sprawdza pełną listę 35 języków (Rekomendowane)” — „Test dalej porównuje dokładnie, ale z listą języków z ustawień strony.” Stan z config.json → indeksujJezyki (KO-160), kody z hreflangCodes */ assert.equal(alts[lang], `${dom}/${dir}`); assert.equal(alts['x-default'], /^(pl|en)\/index\.html$/.test(f) ? `${dom}/` : `${dom}/${dir.replace(/^[^/]+/, readJson('config.json').jezykDomyslny)}`, 'x-default: strona główna → /, reszta → ta sama strona w języku domyślnym');
    const other = lang === 'pl' ? 'en' : 'pl'; assert.ok(existsSync(join(out, alts[other].slice(dom.length + 1), 'index.html')), `${f} → ${alts[other]}`);
    assert.ok(read(out, alts[other].slice(dom.length + 1) + 'index.html').includes(`hreflang="${lang}" href="${dom}/${dir}"`), `wzajemność ${f}`);
  }
});
test('strona wyboru języka: linki do wszystkich budowanych języków we własnym zapisie, bez przekierowania (D9), x-default = ta strona', async () => {
  const { out } = await buildOnce(); const h = read(out, 'index.html');
  assert.match(h, /<a href="pl\/" hreflang="pl" lang="pl">Polski<\/a>/); assert.match(h, /<a href="en\/" hreflang="en" lang="en">English<\/a>/);
  assert.doesNotMatch(h, /http-equiv="refresh"|location\.(replace|href)/i); assert.doesNotMatch(h, /<script(?![^>]*type="application\/ld\+json")/);
  assert.ok(existsSync(join(out, '404.html')));
});

test('strona ćwiczenia: nazwa jak w aplikacji, h1 z lang=en dla języków poza pl, sekcje w kolejności, mięśnie, sprzęt, zamienniki jako działające linki, bez sekcji bez tekstu', async () => {
  const { out } = await buildOnce(); const h = read(out, 'en/exercises/back-squat/index.html'); const e = EN.exercises.find(x => x.slug === 'back-squat');
  assert.match(h, /<h1 class="nazwa" lang="en">Back Squat<\/h1>/); assert.match(read(out, 'pl/exercises/back-squat/index.html'), /<h1 class="nazwa"><span class="nazwa-pl">Przysiad ze sztangą na plecach<\/span> <span class="nazwa-en" lang="en">Back Squat<\/span><\/h1>/); /* Z-32: pl pokazuje nazwę polską i angielską (wcześniej sama angielska) */
  const hasFig = !!e.figure, order = ['<h1', ...(hasFig ? ['data-figure'] : []), '>How do you set up?<', '>How do you perform the movement?<', '>What helps your technique?<', '>Which mistakes should you avoid?<', '>What equipment do you need?<', '>What can you do instead?<', /* Z-34 (Z-22 2.4): nagłówki-pytania w en */ '<p>Main muscles', 'medical advice']; let at = -1;
  for (const m of order) { const i = h.indexOf(m); assert.ok(i > at, `kolejność: ${m}`); at = i; }
  for (const s of e.alternatives) assert.match(h, new RegExp(`<a href="\\.\\./${s}/"><span class="nazwa-pl" lang="en">`));
  const none = EN.exercises.find(x => x.cues.scope === 'none'); const hn = read(out, `en/exercises/${none.slug}/index.html`); assert.doesNotMatch(hn, />Setup<|>Tips<|>What to avoid<|General tips/);
  const gen = EN.exercises.find(x => x.cues.scope === 'general' && x.cues.ok?.length); if (gen) assert.match(read(out, `en/exercises/${gen.slug}/index.html`), /General tips for this movement/); /* zakres „general” zniknął z eksportu (od fba531d) */
  else assert.ok(EN.exercises.every(x => x.cues.scope !== 'general'), 'brak ćwiczeń z zakresem general — nie ma czego sprawdzać');
  if (!hasFig) assert.doesNotMatch(h, /data-figure|figura-strona|data-poses/); /* brak figury w eksporcie → strona bez figury */
});
test('wszystkie linki wewnętrzne (href i src, względne) we wszystkich zbudowanych stronach prowadzą do istniejących plików (S7)', async () => {
  const { out } = await buildOnce(); const bad = [];
  for (const f of htmlFiles(out)) {
    const h = read(out, f); const dir = posix.dirname(f);
    for (const m of h.matchAll(/\b(?:href|src)="([^"#]+)"/g)) { const u = m[1]; if (/^(https?:|\/\/|mailto:|data:)/.test(u)) continue; const t = posix.normalize(posix.join(dir === '.' ? '' : dir, u)); const p = join(out, t); if (!(existsSync(p) && (statSync(p).isFile() || existsSync(join(p, 'index.html'))))) bad.push(`${f} → ${u}`); }
    for (const m of h.matchAll(/<(?:a|link)[^>]*?\bhref="(https?:\/\/[^"]+)"/g)) { const u = m[1]; if (!/^https:\/\/(www\.techniqueatlas\.com|apps4brew\.com|apps\.apple\.com)\//.test(u)) bad.push(`${f} → ${u}`); }
  }
  assert.deepEqual(bad.slice(0, 5), []);
});
test('figura: ćwiczenia z figurą mają dwie pozycje statyczne z podpisami (wyjściowa, skrajna; figura statyczna — tylko skrajna, bez podpisu) z arkusza assets/poz/, ukryte animowane widoki, przyciski, moduł danych i skrypt; bez figury — brak figury; budżety', async () => {
  const { out } = await buildOnce(); const withFig = EN.exercises.filter(e => e.figure); const figs = rekey(JSON.parse(readFileSync(join(CACHE, 'dane/figury.json'), 'utf8')).figures);
  const dirN = d => existsSync(join(out, d)) ? readdirSync(join(out, d)).length : 0; /* eksport bez gotowych figur (rodziny czekają na recenzję) → brak katalogów */
  assert.equal(withFig.length, Object.keys(figs).filter(s => EN.exercises.some(e => e.slug === s)).length); assert.equal(withFig.length, dirN('assets/fig')); assert.equal(withFig.length, dirN('assets/poz'));
  let single = 0;
  for (const e of withFig) {
    const h = read(out, `en/exercises/${e.slug}/index.html`), fig = figs[e.slug], poses = h.match(/<div class="pozycje" data-poses>(.*?)<\/div><\/div>\n/s)[1];
    const uses = [...poses.matchAll(/<use href="\.\.\/\.\.\/\.\.\/assets\/poz\/([^"#]+)\.svg#(start|end)"\/>/g)].map(m => [m[1], m[2]]);
    assert.deepEqual(uses, fig.static ? [[e.slug, 'end']] : [[e.slug, 'start'], [e.slug, 'end']], e.slug);
    if (fig.static) { single++; assert.doesNotMatch(poses, /<p class="podpis">/); } else assert.deepEqual([...poses.matchAll(/<p class="podpis">([^<]*)<\/p>/g)].map(m => m[1]), ['Starting position', 'End position'], e.slug);
    assert.match(poses, /<svg role="img" aria-label="Movement drawing: [^"]*"/); assert.doesNotMatch(h.replace(/<svg class="znak".*?<\/svg>/s, ''), /<path|<circle/); /* geometria poza HTML (budżet, wspólna dla języków) */
    assert.match(h, /<div class="widoki" data-views hidden>(<svg role="img"[^>]*data-view="[a-z]+"><g [^>]*data-g><\/g><\/svg>)+<\/div>/); assert.match(h, /data-pause/); assert.match(h, /assets\/figura-strona\.js/);
    const sheet = read(out, `assets/poz/${e.slug}.svg`); assert.equal([...sheet.matchAll(/<g id="(start|end)"/g)].map(m => m[1]).join(), fig.static ? 'end' : 'start,end'); assert.match(sheet, /var\(--f-skin/); assert.doesNotMatch(sheet, /#[0-9a-f]{6}/i);
    assert.ok(gzipSync(readFileSync(join(out, `assets/fig/${e.slug}.js`))).length <= 30 * 1024, `${e.slug}: moduł figury > 30 KB gz`); assert.ok(gzipSync(sheet).length <= 30 * 1024, `${e.slug}: arkusz pozycji > 30 KB gz`);
  }
  if (withFig.some(e => e.slug === 'back-squat')) { const pl = read(out, 'pl/exercises/back-squat/index.html'); assert.match(pl, />Pozycja wyjściowa<\/p>/); assert.match(pl, />Pozycja końcowa<\/p>/); }
  for (const e of EN.exercises.filter(x => !x.figure).slice(0, 50)) { const h = read(out, `en/exercises/${e.slug}/index.html`); assert.doesNotMatch(h, /data-figure|figura-strona|data-poses/); }
  /* KO-171 (29.11.2026, decyzja właściciela): „Dwa limity: treść 20 KB + języki 9 KB (Rekomendowane)” — „Treść strony pilnowana jak dziś (20 KB), a lista wersji językowych
     dostaje własny limit 9 KB. Widać, skąd bierze się wzrost, i test sprawdza obie rzeczy osobno.” Blok hreflang = znaczniki <link rel="alternate" hreflang> w <head> (35 języków, es-419 rozpisany na regiony). */
  const HREFLANG = /<link rel="alternate" hreflang="[^"]+" href="[^"]+">\n?/g, bajty = s => Buffer.byteLength(s);
  const strony = htmlFiles(out).filter(f => /exercises\/[^/]+\/index\.html$/.test(f)).map(f => { const h = read(out, f), hl = (h.match(HREFLANG) ?? []).join(''); return { f, tresc: bajty(h) - bajty(hl), hreflang: bajty(hl) }; });
  assert.ok(strony.length > 700, `stron ćwiczeń: ${strony.length}`); assert.ok(strony.some(x => x.hreflang > 0), 'blok hreflang znaleziony (wzorzec działa)');
  assert.deepEqual(strony.filter(x => x.tresc > 20 * 1024).map(x => `${x.f}: ${x.tresc} B`), [], 'treść strony ćwiczenia (bez hreflang) ≤ 20 KB');
  assert.deepEqual(strony.filter(x => x.hreflang > 9 * 1024).map(x => `${x.f}: ${x.hreflang} B`), [], 'blok hreflang ≤ 9 KB');
});
test('sylwetka mięśni: arkusz assets/sylwetka.svg + klasy stopni partii (bez inline style — CSP), przód i tył z podpisami, dekoracyjna (aria-hidden); zgodna z danymi eksportu; arkusz klas CSS dla wszystkich partii i stopni', async () => {
  const { out } = await buildOnce(); const sil0 = JSON.parse(readFileSync(join(CACHE, 'dane/sylwetka.json'), 'utf8')), sil = { ...sil0, levels: rekey(sil0.levels) };
  assert.equal(read(out, 'assets/sylwetka.svg'), sil.sprite);
  const css = read(out, 'assets/sylwetka.css'); for (let i = 0; i < sil.muscles.length; i++) for (const l of [1, 2, 3, 4]) assert.ok(css.includes(`.sylwetki.s${i}-${l}{--mm-${i}:var(--mm-l${l})}`), `${i}-${l}`);
  for (const [l, d] of [['pl', PL], ['en', EN]]) for (const e of d.exercises) {
    const h = read(out, `${l}/exercises/${e.slug}/index.html`), lv = sil.levels[e.slug], m = h.match(/<div class="sylwetki ([^"]*)" aria-hidden="true">(.*?)<\/div><\/div>/s);
    if (!lv.some(v => v > 0)) { assert.equal(m, null, e.id); assert.doesNotMatch(h, /sylwetka\.css/); continue; }
    assert.deepEqual(m[1].split(' ').sort(), lv.map((v, i) => v ? `s${i}-${v}` : '').filter(Boolean).sort(), e.id);
    assert.match(m[2], /<use href="\.\.\/\.\.\/\.\.\/assets\/sylwetka\.svg#front"\/>.*>(Front|Przód)<\/p>.*<use href="\.\.\/\.\.\/\.\.\/assets\/sylwetka\.svg#back"\/>.*>(Back|Tył)<\/p>/s);
    assert.match(h, /<link rel="stylesheet" href="\.\.\/\.\.\/\.\.\/assets\/sylwetka\.css">/); assert.doesNotMatch(h, /\sstyle="/);
    if (l === 'en' && h.includes('Main muscles')) assert.ok(h.indexOf('class="sylwetki') < h.indexOf('<p>Main muscles'), e.id); /* sylwetka przed listą mięśni */
  }
  const sq = read(out, 'en/exercises/back-squat/index.html'); assert.match(sq, /class="sylwetki s5-4 s7-2 s11-2"/);
});
test('role mięśni: sekcja pokazuje zdania o roli mięśnia dopiero, gdy eksport je zawiera (ex.roles, etykieta regionu + zdanie, z ucieczką HTML); bez danych — tylko listy główne / pomocnicze, bez pustej listy', async () => {
  const { exercisePage } = await import('../src/pages.mjs'); const { out, ctx } = await buildOnce();
  assert.match(read(out, 'en/exercises/back-squat/index.html'), /<ul class="role"><li><strong>quads<\/strong> — Straightens your knee as you stand up\.<\/li><li><strong>glutes<\/strong>/); /* eksport aplikacji 1.1 (kontrakt.json): roles = [{ id, text }], id jak regions[].id */
  assert.doesNotMatch(read(out, 'en/exercises/back-squat/index.html'), /<strong>undefined</);
  const ex = ctx.data.en.exercises.find(e => e.slug === 'back-squat');
  const withRoles = exercisePage(ctx, 'en', { ...ex, roles: [{ id: 'quads', text: 'Straightens the knee <when> you stand up.' }, { id: 'glutes', text: 'Helps extend the hip.' }] }).html;
  assert.match(withRoles, /<ul class="role"><li><strong>quads<\/strong> — Straightens the knee &lt;when&gt; you stand up\.<\/li><li><strong>glutes<\/strong> — Helps extend the hip\.<\/li><\/ul>/);
  /* kolejność w sekcji mięśni: główne, potem pomocnicze, dopiero potem zdania o roli (przywrócone po Z-31, recenzja Z-31: kontrola względem mięśni pomocniczych; etykieta „Secondary muscles”, nie „Supporting”) */
  const i = k => withRoles.indexOf(k), aux = `<p>${ctx.data.en.labels.ui.musclesAux.split(':')[0]}`; /* etykieta z danych: „Secondary muscles” (eksport 1.1.1) */ assert.ok(i(aux) > 0, 'back-squat ma mięśnie pomocnicze');
  assert.ok(i('>Tips<') < i('<p>Main muscles') && i('<p>Main muscles') < i(aux) && i(aux) < i('class="role"'));
  for (const none of [undefined, []]) assert.doesNotMatch(exercisePage(ctx, 'en', { ...ex, roles: none }).html, /class="role"/);
});
test('lokalna wyszukiwarka (D11): indeks nazw per język ≤ 25 KB gz, działa z pliku modułu; lista A–Z działa bez JS (pełna lista w HTML, filtry ukryte do uruchomienia skryptu)', async () => {
  const { out } = await buildOnce();
  for (const l of ['pl', 'en']) { const raw = read(out, `assets/idx/${l}.js`); assert.ok(gzipSync(raw).length <= 25 * 1024); assert.equal(JSON.parse(raw.replace(/^export default /, '').replace(/;\s*$/, '')).length, EN.exercises.length); }
  const h = read(out, 'en/exercises/index.html'); assert.equal((h.match(/<tr data-muscle=/g) ?? []).length, EN.exercises.length); assert.match(h, /data-filtry hidden/); assert.match(h, /<div class="pusto" data-pusto hidden><h2>No exercises match these filters<\/h2>/);
});
test('lista A–Z posortowana collatorem języka; strony filtrów zawierają dokładnie ćwiczenia o tej wartości; identyfikatory adresów pokrywają wszystkie wartości z danych', async () => {
  const { out } = await buildOnce();
  for (const [l, d] of [['pl', PL], ['en', EN]]) {
    /* Z-32: w pl wiersz ma nazwę polską (span.nazwa-pl) i angielską (span.nazwa-en); kolejność wg nazwy w języku strony */
    const N = nazwyLokalne(l), wyswietlana = e => nazwaLokalna(l, N, e) ?? e.name;
    const names = [...read(out, `${l}/exercises/index.html`).matchAll(/<tr data-muscle="[^"]*"[^>]*><th scope="row"><a href="[^"]*"[^>]*>([\s\S]*?)<\/a>/g)].map(m => (/<span class="nazwa-pl">([^<]*)<\/span>/.exec(m[1])?.[1] ?? m[1]).replace(/&amp;/g, '&').replace(/&#39;/g, "'"));
    const c = new Intl.Collator(l); assert.deepEqual(names, [...d.exercises.map(wyswietlana)].sort((a, b) => c.compare(a, b)));
    for (const g of new Set(d.exercises.map(e => e.group))) { assert.ok(g in GROUP_ID, g); const h = read(out, `${l}/muscles/${GROUP_ID[g]}/index.html`); assert.equal((h.match(/<th scope="row">/g) ?? []).length, d.exercises.filter(e => e.group === g).length); }
    for (const q of new Set(d.exercises.map(e => e.equipment))) { assert.ok(q in EQUIPMENT_ID, q); assert.equal((read(out, `${l}/equipment/${EQUIPMENT_ID[q]}/index.html`).match(/<th scope="row">/g) ?? []).length, d.exercises.filter(e => e.equipment === q).length); }
  }
  for (const f of new Set(EN.exercises.map(e => e.family))) assert.equal((read(out, `en/movements/${familyId(f)}/index.html`).match(/<th scope="row">/g) ?? []).length, EN.exercises.filter(e => e.family === f).length);
});
test('strona główna języka: liczba ćwiczeń z danych, wyszukiwarka, linki do wszystkich wartości filtrów, lista podstawowych = ćwiczenia nie-niszowe z eksportu; WebSite w JSON-LD', async () => {
  const { out } = await buildOnce(); const h = read(out, 'en/index.html');
  assert.match(h, new RegExp(`${EN.exercises.length} exercises — browse by muscle group`)); assert.match(h, /data-szukaj data-lang="en"/);
  const basics = [...h.slice(h.indexOf('Basic exercises')).matchAll(/<li><a href="exercises\/([^/]+)\/"/g)].map(m => m[1]).sort();
  assert.deepEqual(basics, EN.exercises.filter(e => !e.niche).map(e => e.slug).sort());
  for (const g of new Set(EN.exercises.map(e => e.group))) assert.ok(h.includes(`href="muscles/${GROUP_ID[g]}/"`));
  assert.match(h, /"@type":"WebSite"/);
});
test('JSON-LD: tylko BreadcrumbList, WebSite i WebPage (Z-34), poprawny JSON; meta generator z wersją i skrótem aplikacji; CSP bez zasobów zewnętrznych (D4: bez analityki)', async () => {
  const { out } = await buildOnce(); const man = JSON.parse(readFileSync(join(CACHE, 'dane/manifest.json'), 'utf8'));
  for (const f of htmlFiles(out)) {
    const h = read(out, f); for (const m of h.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)) assert.ok(['BreadcrumbList', 'WebSite', 'WebPage'].includes(JSON.parse(m[1])['@type']), f);
    assert.match(h, /<meta http-equiv="Content-Security-Policy" content="default-src 'self'/); assert.ok(h.includes(`<meta name="generator" content="techniqueatlas app ${man.app.version} ${man.app.commit.slice(0, 7)}">`), f);
    assert.match(h, /<link rel="icon" type="image\/png" sizes="96x96" href="[^"]*assets\/favicon-96\.png">/, f); assert.doesNotMatch(h, /href="data:,"/, f); /* Z-34 (A7): ikona PNG o stałym adresie zamiast data:, (bez żądania /favicon.ico) */
    assert.doesNotMatch(h, /data-(origin|key|id|source)=/); /* D10 B: bez znaczników pochodzenia */
  }
});
test('Smart App Banner i wezwanie do App Store (D8): bez appStoreId brak obu; z appStoreId meta bez app-argument i link z tokenem kampanii per język', async () => {
  /* założenie «puste do publikacji» zastąpione przy publikacji — zgoda właściciela 28.11.2026 (KO-154); config.json pilnuje tests/bv-przed-publikacja.test.mjs */ const { out } = await buildOnce('bez-appstore', { appStoreId: '' }); assert.doesNotMatch(read(out, 'en/index.html'), /apple-itunes-app|apps\.apple\.com/);
  const r = await build({ out: tmpDist(), cfg: { appStoreId: '123456789' } }); const h = read(r.out, 'pl/exercises/back-squat/index.html');
  assert.match(h, /<meta name="apple-itunes-app" content="app-id=123456789">/); assert.doesNotMatch(h, /app-argument/); assert.match(h, /https:\/\/apps\.apple\.com\/app\/id123456789\?ct=techniqueatlas-pl/);
});
test('liczby w szablonach pochodzą z danych (S5): w src/pages.mjs i src/ui nie ma liczby ćwiczeń wpisanej na sztywno', () => {
  for (const f of ['src/pages.mjs', 'src/ui/pl.json', 'src/ui/en.json']) assert.doesNotMatch(readFileSync(join(import.meta.dirname, '..', f), 'utf8'), /\b709\b|\b87\b/);
});

test('countLine: forma liczby wg Intl.PluralRules (pl, cs, lt, ro) dla 1, 2, 5, 21 i 709', async () => {
  const { plural, fill } = await import('../src/lib.mjs');
  const { readFileSync } = await import('node:fs');
  const ui = l => JSON.parse(readFileSync(new URL(`../src/ui/${l}.json`, import.meta.url), 'utf8')).countLine;
  const line = (l, n) => fill(plural(l, ui(l), n), { n });
  const want = {
    pl: { 1: '1 ćwiczenie', 2: '2 ćwiczenia', 5: '5 ćwiczeń', 21: '21 ćwiczeń', 709: '709 ćwiczeń' },
    cs: { 1: '1 cvik', 2: '2 cviky', 5: '5 cviků', 21: '21 cviků', 709: '709 cviků' },
    lt: { 1: '1 pratimas', 2: '2 pratimai', 5: '5 pratimai', 21: '21 pratimas', 709: '709 pratimai' },
    ro: { 1: '1 exercițiu', 2: '2 exerciții', 5: '5 exerciții', 21: '21 de exerciții', 709: '709 exerciții' },
  };
  for (const [l, o] of Object.entries(want)) for (const [n, start] of Object.entries(o)) assert.ok(line(l, +n).startsWith(start + ' '), `${l} ${n}: ${line(l, +n)}`);
  assert.equal(plural('en', 'tekst', 3), 'tekst');
});
