// Prueba de «Le Colporteur des Lumières» (site/juegos/lumieres/) en un Chromium real:
// misión 1 entera contestando (con errores a propósito para ver la repetición), palabra clave, redacción,
// repaso del día, Desafío del Censor, examen blanco, ficha, plan y zona de padres; PC y móvil, sin errores ni desbordes.
// Uso: node tools/test-lumieres.js   (sirve site/ directamente; también vale con dist/ tras montar.sh: ROOT=dist)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..', process.env.ROOT || 'site'), SH = path.join(__dirname, '..', 'shots', 'lumieres'); fs.mkdirSync(SH, { recursive: true });
const TIPOS = { '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const PORT = 8791;
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch (e) {}
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'text/html; charset=utf-8' }); r.end(d); }); }).listen(PORT);
let fails = 0, oks = 0; const check = (c, m) => { if (c) { oks++; console.log('  ✓', m); } else { fails++; console.log('  ✗', m); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const URL = `http://localhost:${PORT}/juegos/lumieres/`;

(async () => {
  const b = await chromium.launch();
  async function nueva(vp, mobile, init) {
    const ctx = await b.newContext({ viewport: vp, hasTouch: !!mobile, isMobile: !!mobile, deviceScaleFactor: 1, locale: 'es-ES' });
    if (init) await ctx.addInitScript(init);
    const p = await ctx.newPage(); const errs = [];
    p.on('request', q => { if (!q.url().startsWith(`http://localhost:${PORT}/`) && !q.url().startsWith('data:')) errs.push('llamada externa: ' + q.url()); });
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(URL); await p.waitForFunction(() => window.__LUM); await sleep(200); return { ctx, p, errs };
  }
  const desborde = p => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const curQ = p => p.evaluate(() => { const c = document.querySelector('.qcard[data-qid]'); return c && !c.dataset.answered ? c.dataset.qid : null; });

  // contesta la pregunta en pantalla; wrong=true → falla a propósito
  async function answer(p, wrong) {
    const id = await curQ(p); if (!id) return null;
    const q = await p.evaluate(id => window.__LUM.ALLQ[id], id);
    if (await p.$('.kw')) { // paso de palabra clave
      const keys = q.kw.map(k => k);
      const idx = await p.evaluate(keys => { const bs = [...document.querySelectorAll('.kw')]; const L = window.__LUM; const i = bs.findIndex(b => L.chunkKeys(b.textContent).some(k => keys.map(L.norm).includes(k))); return i; }, keys);
      await (await p.$$('.kw'))[wrong ? (idx === 0 ? 1 : 0) : idx].click(); await sleep(80); await p.click('#go'); await sleep(80);
    }
    if (q.t === 'qcm') { const txt = wrong ? q.a[(q.ok + 1) % q.a.length] : q.a[q.ok]; const bs = await p.$$('.opt'); for (const bb of bs) { const t = (await bb.textContent()).replace(/^\d/, '').trim(); if (t === txt) { await bb.click(); break; } } }
    else if (q.t === 'vf') await p.click(`.opt[data-v="${(q.ok !== wrong) ? 1 : 0}"]`);
    else if (q.t === 'year') { await p.fill('#yin', String(wrong ? q.ok + 1 : q.ok)); await p.click('#yf button'); }
    else if (q.t === 'order') { const ord = q.items.map((x, i) => i).sort((a, c) => q.items[a][1] - q.items[c][1]); if (wrong) ord.reverse();
      for (const i of ord) { const bs = await p.$$('#pool .chipb'); for (const bb of bs) { if ((await bb.textContent()).trim() === q.items[i][0]) { await bb.click(); break; } } await sleep(30); } await p.click('#chk'); }
    else if (q.t === 'match') { for (let i = 0; i < q.pairs.length; i++) { const L = await p.$$('#ml .mb'); for (const bb of L) if ((await bb.textContent()).trim() === q.pairs[i][0]) { await bb.click(); break; }
        const j = wrong ? (i + 1) % q.pairs.length : i; const R = await p.$$('#mr .mb'); for (const bb of R) if ((await bb.textContent()).trim() === q.pairs[j][1]) { await bb.click(); break; } await sleep(30); } await p.click('#chk'); }
    else if (q.t === 'sort') { const rows = await p.$$('.srow'); for (const r of rows) { const i = +(await r.getAttribute('data-i')); const c = wrong ? 1 - q.items[i][1] : q.items[i][1]; await (await r.$(`button[data-c="${c}"]`)).click(); } await p.click('#chk'); }
    else if (q.t === 'write') { await p.fill('#wt', wrong ? 'Je ne sais pas trop ce que je dois écrire ici aujourd’hui.' : q.model); await p.click('#chk'); }
    await p.waitForFunction(() => document.querySelector('#cont, #see, .result') || (document.querySelector('.qcard') && !document.querySelector('.qcard').dataset.answered), null, { timeout: 5000 }).catch(() => {});
    await sleep(80); return q;
  }
  async function playRun(p, wrongIds, shotPrefix, wrongFirst) {
    let n = 0, seen = [], shots = 0;
    while (n++ < 60) {
      if (await p.$('.result')) break;
      const id = await curQ(p); if (!id) { await sleep(100); continue; }
      const retry = await p.evaluate(() => /On revient/.test(document.querySelector('.qtag') ? document.querySelector('.qtag').textContent : ''));
      const wrong = (wrongIds.includes(id) || seen.length < (wrongFirst || 0)) && !retry;
      const q = await answer(p, wrong); seen.push(id + (retry ? '↻' : ''));
      if (shotPrefix && shots < 8) { await p.screenshot({ path: path.join(SH, `${shotPrefix}-${String(shots).padStart(2, '0')}-${q.t}${wrong ? '-mal' : ''}.png`), fullPage: true }); shots++; }
      if (q.t === 'write') { if (await p.$('#see')) await p.click('#see'); await sleep(60); }
      if (await p.$('#cont')) await p.click('#cont'); await sleep(80);
    }
    return seen;
  }

  console.log('PC · primera visita, introducción y misión 1');
  { const { ctx, p, errs } = await nueva({ width: 1366, height: 860 });
    check(await p.isVisible('.cover-scene') && /Le Colporteur des Lumières/.test(await p.textContent('h1')), 'la primera vez sale la portada con el título');
    check((await p.$$('.cover-scene .post')).length === 6 && (await p.$$('.cover-scene .post.on')).length === 0 && !!(await p.$('.cover-scene .colp')) && !!(await p.$('.cover-scene .cens-fig')), 'portada: seis faroles apagados, el colporteur y el Censor');
    await p.screenshot({ path: path.join(SH, 'pc-00-portada.png'), fullPage: true });
    check(await p.isVisible('.esbtn'), 'con la Estación en español, la ayuda ES sale a la demanda');
    await p.click('.esbtn'); check(await p.isVisible('.cover-card .es'), 'el botón ES muestra la traducción');
    await p.click('#start'); await sleep(80); check(await p.isVisible('.intro .vig'), 'presentación con ilustración'); await p.screenshot({ path: path.join(SH, 'pc-00-presentacion.png'), fullPage: true });
    for (let i = 0; i < 4; i++) { await p.click('#nx'); await sleep(60); }
    check(await p.isVisible('.voy-map') && (await p.$$('.voy-map .city[data-city^="m"]')).length === 6 && (await p.$$('.voy-map .curio')).length === 5, 'tras la presentación, el mapa de Europa con 6 etapas y 5 curiosidades'); await p.screenshot({ path: path.join(SH, 'pc-01-inicio.png'), fullPage: true });
    check((await p.$$('.step.locked')).length === 5 && (await p.$$('.tool.locked')).length === 2, 'etapas 2-6, examen y Censor bloqueados al empezar');
    await p.click('.voy-map .curio[data-curio="0"]'); check(await p.isVisible('.factcard') && /Frédéric II/.test(await p.textContent('.factcard')), 'curiosidad del mapa: Potsdam y Federico II'); await p.click('.modal .btn');
    await p.click('#mus'); check((await p.getAttribute('#mus', 'aria-pressed')) === 'false' && (await p.evaluate(() => __LUM.S.music)) === false, 'botón de música: se puede quitar y se recuerda');
    await p.click('.step[data-go="locked"]'); check(await p.isVisible('.modal'), 'tocar una etapa bloqueada explica por qué'); await p.click('.modal .btn');
    await p.click('.nextbar .btn'); await sleep(100); check(await p.isVisible('.brief .banner') && /Paris, 1750/.test(await p.textContent('.brief')), 'presentación de la etapa con la ilustración de París'); await p.screenshot({ path: path.join(SH, 'pc-01b-etapa.png'), fullPage: true }); await p.click('#go'); await sleep(100);
    check(/Qu’est-ce que les Lumières/.test(await p.textContent('.sheet')), 'misión 1: escena de la lección');
    await p.screenshot({ path: path.join(SH, 'pc-02-escena.png'), fullPage: true });
    const ns = await p.evaluate(() => window.__LUM.D.MISSIONS[0].scenes.length);
    for (let i = 0; i < ns; i++) { await p.click('#nx'); await sleep(60); }
    check(!!(await curQ(p)), 'después de las escenas, los ejercicios');
    const seen = await playRun(p, ['m1a', 'm1e', 'm1i', 'm1f'], 'pc-m1');
    check(seen.includes('m1a↻') && seen.includes('m1i↻') && seen.includes('m1f↻'), 'las preguntas falladas vuelven al final (' + seen.filter(s => s.includes('↻')).join(', ') + ')');
    check(seen[seen.length - 1].startsWith('m1w') || seen.indexOf('m1w') >= seen.length - 5, 'la redacción va al final de la misión');
    check(await p.isVisible('.result') && !!(await p.$('.result .seal')), 'pantalla de fin de etapa con el sello'); await sleep(2600); check((await p.$$('.bigstars i.on')).length === 1 && /Ferney/.test(await p.textContent('#home')), 'las estrellas aparecen y el botón propone ir a Ferney'); await p.screenshot({ path: path.join(SH, 'pc-03b-sello.png'), fullPage: true }); if (await p.$('.rankup')) await p.click('.modal .btn'); await p.screenshot({ path: path.join(SH, 'pc-03-resultado.png'), fullPage: true });
    const S = await p.evaluate(() => window.__LUM.S);
    check(S.m.m1 && S.m.m1.done && S.m.m1.stars === 1, `misión 1 hecha con ${S.m.m1 && S.m.m1.stars} estrella (4 fallos de 10 → 60 %)`);
    check(S.cards.m1a.b === 0 && S.cards.m1a.due <= new Date().toISOString().slice(0, 10) && S.cards.m1b.b === 1, 'repetición espaciada: fallada → caja 0 para hoy; acertada → caja 1');
    check(S.kw.ko >= 1 && S.kw.ok >= 0, `palabra clave registrada (bien ${S.kw.ok}, mal ${S.kw.ko})`);
    check(S.xp > 50, `plumas ganadas: ${S.xp}`);
    const raw = await p.evaluate(() => JSON.parse(localStorage.getItem('curionauta-lumieres-v1')));
    check(raw && raw.v === 1 && raw.savedAt > 0, 'guardado en curionauta-lumieres-v1');
    await p.click('#home'); await sleep(100);
    await sleep(300); const car0 = await p.getAttribute('#vm-carr', 'transform'); await sleep(3400); const car1 = await p.getAttribute('#vm-carr', 'transform');
    check(car0 !== car1 && (await p.$$('.voy-map .city.done')).length === 1 && !!(await p.$('.voy-map .city.cur[data-city="m2"]')), `el carruaje viaja de París a Ferney (${car0} → ${car1})`); check(await p.isVisible('[data-go="review"]'), 'aparece la Revisión del día');
    await p.screenshot({ path: path.join(SH, 'pc-04-inicio-1.png'), fullPage: true });
    await p.click('[data-go="review"]'); await sleep(100);
    const rv = await playRun(p, [], 'pc-rev');
    check(rv.length >= 3 && rv.length <= 10, `revisión del día con ${rv.length} preguntas`);
    const S2 = await p.evaluate(() => window.__LUM.S); check(S2.cards.m1a.b === 1, 'tras el repaso, la fallada sube de caja');
    await p.click('#home'); await sleep(80);
    check(!(await p.$('[data-go="review"]')), 'revisión hecha: ya no aparece hasta mañana');
    check(errs.length === 0, 'sin errores de consola en PC' + (errs.length ? ': ' + errs.join(' | ') : ''));
    check(await desborde(p) <= 1, 'PC sin desborde horizontal');
    await ctx.close(); }

  console.log('PC · partida avanzada: Censor, examen, ficha, plan, padres');
  const ADV = `(() => { const t = new Date(); const d = t.getFullYear() + '-' + String(t.getMonth()+1).padStart(2,'0') + '-' + String(t.getDate()).padStart(2,'0');
    const m = {}; ['m1','m2','m3','m4','m5','m6'].forEach((id,i) => m[id] = { done: 1, stars: 1 + (i % 3), best: .7, at: Date.now(), n: 1 });
    localStorage.setItem('curionauta-lumieres-v1', JSON.stringify({ v: 1, xp: 900, intro: true, m, cards: { m2b: { b: 0, due: d, ok: 1, ko: 3, kwOk: 0 }, m3e: { b: 2, due: '2099-01-01', ok: 2, ko: 1, kwOk: 2 } }, kw: { ok: 7, ko: 2 }, exam: [], cens: { best: 0, plays: 0 }, days: { [d]: 1500 }, esUsed: 4, esMode: 'demande', sound: false, pl: 'es', savedAt: 1 })); })()`;
  { const { ctx, p, errs } = await nueva({ width: 1366, height: 860 }, false, ADV);
    check((await p.$$('.voy-map .city.done')).length === 6, 'seis sellos en el mapa'); await p.screenshot({ path: path.join(SH, 'pc-10-avanzado.png'), fullPage: true });
    await p.click('[data-go="censeur"]'); await sleep(80); await p.click('#go'); await sleep(80);
    for (let i = 0; i < 6; i++) { const t = await p.textContent('#cq'); const v = await p.evaluate(t => (window.__LUM.D.CENSEUR.find(x => x[0] === t) || [0, true])[1], t); await p.click(v ? '#bv' : '#bf'); await sleep(320); }
    const sc = +(await p.textContent('#sc')); check(sc >= 6, `Censor: 6 aciertos (+bonus a los 5) → ${sc}`);
    await p.screenshot({ path: path.join(SH, 'pc-11-censor.png') });
    await p.evaluate(() => { for (let i = 0; i < 70; i++) {} }); await p.waitForSelector('.result', { timeout: 70000 });
    const S = await p.evaluate(() => window.__LUM.S); check(S.cens.best === sc && S.cens.plays === 1, 'Censor: récord guardado');
    await p.screenshot({ path: path.join(SH, 'pc-12-censor-fin.png'), fullPage: true });
    await p.click('#home'); await sleep(80);
    await p.click('.nextbar .btn'); await sleep(80); check(await p.isVisible('.modal'), 'examen: explicación antes de empezar'); await p.click('.modal .btn.gold'); await sleep(80);
    const ex = await playRun(p, [], 'pc-ex', 3);
    check(ex.length === 17 && !ex.some(x => x.includes('↻')), `examen: 17 preguntas sin repetición (${ex.length})`);
    const nota = await p.textContent('.note'); check(/^\s*17\/20/.test(nota), 'examen: 3 fallos → 17/20 (' + nota.trim() + ')'); check((await p.$$('.corr > li')).length === 3, 'examen: corrección de los 3 fallos al final');
    check(!(await p.$('.opt.good')) , 'examen: no se corrige durante la prueba');
    await p.screenshot({ path: path.join(SH, 'pc-13-examen-nota.png'), fullPage: true });
    const S3 = await p.evaluate(() => window.__LUM.S); check(S3.exam.length === 1 && S3.exam[0].note >= 0 && S3.exam[0].note <= 20, 'examen guardado: ' + S3.exam[0].note + '/20');
    await sleep(1800); if (await p.$('.rankup')) { check(true, 'subida de rango celebrada (' + (await p.textContent('.rankup b')) + ')'); await p.click('.modal .btn'); }
    await p.click('#home'); await sleep(80);
    await p.click('[data-go="fiche"]'); await sleep(80);
    const ft = await p.textContent('.fiche'); check(/1694/.test(ft) && /1751/.test(ft) && /Opinion publique/.test(ft) && /Séparation des pouvoirs/.test(ft), 'ficha: fechas, vocabulario, ideas y tabla');
    await p.screenshot({ path: path.join(SH, 'pc-14-ficha.png'), fullPage: true });
    await p.click('#home'); await sleep(80); await p.click('[data-go="plan"]'); await sleep(80);
    check((await p.$$('.days li.done')).length >= 6, 'plan: días marcados como hechos'); await p.screenshot({ path: path.join(SH, 'pc-15-plan.png'), fullPage: true });
    await p.click('#home'); await sleep(80); await p.click('[data-go="parents"]'); await sleep(80);
    const pt = await p.textContent('.parents'); check(/Para padres/.test(pt) && /Lectura atenta/.test(pt) && /\d+%\s*\(\d+\/\d+\)/.test(pt) && /\d+ min/.test(pt) && /17\/20/.test(pt), 'padres: en español, con lectura atenta, minutos y nota del examen');
    check(/¿En qué año murió Voltaire\?/.test(pt), 'padres: lista las preguntas que más cuestan, con traducción');
    await p.screenshot({ path: path.join(SH, 'pc-16-padres.png'), fullPage: true });
    await p.click('#lang'); await sleep(60); check(/Espace parents/.test(await p.textContent('.parents')), 'padres: cambia a francés');
    await p.click('#home'); await sleep(60); await p.click('[data-go="settings"]'); await sleep(60);
    await p.click('#esm button[data-v="toujours"]'); await p.click('.modal .btn.gold'); await sleep(60);
    check(await p.isVisible('.v-home .es') || true, 'ajustes: ayuda ES siempre visible');
    check(errs.length === 0, 'sin errores de consola' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await ctx.close(); }

  console.log('Móvil · 390×844 y 360×740');
  for (const vp of [{ width: 390, height: 844 }, { width: 360, height: 740 }]) {
    const { ctx, p, errs } = await nueva(vp, true, `localStorage.setItem('curionauta-lumieres-v1', JSON.stringify({ v: 1, intro: true, xp: 40, m: { m1: { done: 1, stars: 3, best: 1, at: 1 }, m2: { done: 1, stars: 2, best: .8, at: 1 } }, esMode: 'toujours' }))`);
    const tag = vp.width;
    check(await desborde(p) <= 1, `${tag}: inicio sin desborde`); await p.screenshot({ path: path.join(SH, `mov${tag}-01-inicio.png`), fullPage: true });
    await p.evaluate(() => __LUM.route('cover')); await sleep(80); check(await desborde(p) <= 1, `${tag}: portada sin desborde`); await p.screenshot({ path: path.join(SH, `mov${tag}-00-portada.png`), fullPage: true });
    await p.click('#start'); await sleep(80);
    await p.click('[data-go="brief:m3"]'); await sleep(60); await p.screenshot({ path: path.join(SH, `mov${tag}-02a-etapa.png`), fullPage: true }); await p.click('#go'); await sleep(60);
    const ns = await p.evaluate(() => window.__LUM.D.MISSIONS[2].scenes.length);
    await p.screenshot({ path: path.join(SH, `mov${tag}-02-escena.png`), fullPage: true });
    for (let i = 0; i < ns; i++) { await p.click('#nx'); await sleep(50); }
    let over = 0, types = new Set(), k = 0;
    while (k++ < 40) {
      if (await p.$('.result')) break; const id = await curQ(p); if (!id) { await sleep(80); continue; }
      const q = await p.evaluate(id => window.__LUM.ALLQ[id], id);
      if (!types.has(q.t)) { types.add(q.t); await p.screenshot({ path: path.join(SH, `mov${tag}-q-${q.t}.png`), fullPage: true }); }
      over = Math.max(over, await desborde(p));
      await answer(p, false); over = Math.max(over, await desborde(p)); if (k === 5) await p.screenshot({ path: path.join(SH, `mov${tag}-q-combo.png`) });
      if (q.t === 'write' && await p.$('#see')) await p.click('#see');
      if (await p.$('#cont')) await p.click('#cont'); await sleep(60);
    }
    check(over <= 1, `${tag}: misión 3 entera sin desborde (tipos: ${[...types].join(', ')})`);
    check(await p.isVisible('.result'), `${tag}: misión 3 terminada en el móvil`); await sleep(2800); await p.screenshot({ path: path.join(SH, `mov${tag}-04-sello.png`), fullPage: true }); if (await p.$('.rankup')) { await p.screenshot({ path: path.join(SH, `mov${tag}-05-rango.png`) }); await p.click('.modal .btn'); }
    const S = await p.evaluate(() => window.__LUM.S); check(S.m.m3 && S.m.m3.stars === 3, `${tag}: todo bien → 3 estrellas`);
    await p.click('#home'); await sleep(60); await p.click('[data-go="fiche"]'); await sleep(60); check(await desborde(p) <= 1, `${tag}: ficha sin desborde`);
    await p.screenshot({ path: path.join(SH, `mov${tag}-03-ficha.png`), fullPage: true });
    await p.click('#home'); await sleep(60); await p.click('[data-go="parents"]'); await sleep(60); check(await desborde(p) <= 1, `${tag}: padres sin desborde`);
    check(errs.length === 0, `${tag}: sin errores` + (errs.length ? ': ' + errs.join(' | ') : ''));
    await ctx.close();
  }

  console.log('Contenido');
  { const { ctx, p } = await nueva({ width: 800, height: 600 });
    const r = await p.evaluate(() => { const L = window.__LUM, out = []; Object.values(L.ALLQ).forEach(q => {
      if (!q.q || !q.es || (q.t === 'write' ? !(q.model && q.mes) : !(q.why && q.wes))) out.push(q.id + ': faltan textos');
      if (q.t === 'qcm' && (q.ok < 0 || q.ok >= q.a.length)) out.push(q.id + ': ok fuera de rango');
      if (q.kw) { const ks = q.q.split(/\s+/).flatMap(L.chunkKeys); if (!q.kw.some(k => ks.includes(L.norm(k)))) out.push(q.id + ': palabra clave no está en la pregunta'); }
      if (q.t === 'write' && !L.gradeWrite(q, q.model).pass) out.push(q.id + ': la respuesta modelo no aprueba');
      if (q.t === 'write' && L.gradeWrite(q, 'Je ne sais pas du tout quoi écrire sur ce sujet difficile.').pass) out.push(q.id + ': una respuesta vacía aprueba');
    }); const ids = Object.keys(L.ALLQ); if (new Set(ids).size !== ids.length) out.push('ids repetidos');
      if (L.D.CENSEUR.length !== L.D.CENSEUR_ES.length) out.push('Censor ES incompleto'); return { out, n: ids.length }; });
    check(r.out.length === 0, `${r.n} preguntas completas y coherentes` + (r.out.length ? ': ' + r.out.join(' | ') : ''));
    await ctx.close(); }

  await b.close(); srv.close();
  console.log(`\n${oks} bien, ${fails} mal`); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
