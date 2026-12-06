// Prueba de L'Atlas des Nombres (site/juegos/atlas/, se monta con bash tools/atlas-montar.sh).
//   node tools/test-atlas.js     → resultados en consola y capturas en shots/atlas-*.png
// 1) Los generadores: miles de preguntas de cada tipo, todas con enunciado, respuesta, pistas y corrección.
// 2) El juego en un navegador real, en PC y en móvil: nombre, historia, carta, una misión entera
//    (con un fallo a propósito), los seis ejercicios del carnet, el guardado y la pestaña «Volver».
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), http = require('http');
const ROOT = path.join(__dirname, '..', 'site'), SH = path.join(__dirname, '..', 'shots'); fs.mkdirSync(SH, { recursive: true });
const res = []; const check = (ok, msg) => res.push(`${ok ? '✓' : '✗'} ${msg}`);

/* ---------- 1. generadores ---------- */
const { REGIONS, CARNET } = require('../juegos-src/atlas/gen.js');
{
  let n = 0, bad = [];
  const txt = q => q.q + (q.ctx || '') + (q.sol || '') + (q.hints || []).join('') + (q.choices || []).join('') + JSON.stringify(q.fields || []);
  const ok = q => {
    if (!q.q || !q.sol || !q.hints || q.hints.length < 2) return 'faltan textos';
    if (/undefined|NaN|\[object/.test(txt(q))) return 'texto roto';
    if (q.type === 'num') return isFinite(q.ans) ? '' : 'respuesta';
    if (q.type === 'frac') return isFinite(q.ans.n) && q.ans.d > 0 ? '' : 'fracción';
    if (q.type === 'multi') return q.fields.every(f => isFinite(f.ans) && f.label) ? '' : 'casillas';
    if (q.type === 'choice') return q.choices.length >= 2 && new Set(q.choices).size === q.choices.length && q.choices[q.ans] ? '' : 'opciones';
    return 'tipo';
  };
  REGIONS.forEach(r => [1, 2, 3].forEach(l => r.g[l].forEach(g => { for (let i = 0; i < 300; i++) { const q = g(), e = ok(q); n++; if (e) bad.push(`${r.id}${l} ${g.name}: ${e}`); } })));
  CARNET.forEach(c => c.qs.forEach((q, i) => { const e = ok(q); n++; if (e) bad.push(`${c.id}#${i}: ${e}`); }));
  check(!bad.length, `generadores: ${n} preguntas sin fallos${bad.length ? ' — ' + bad.slice(0, 5).join(' | ') : ''}`);
  check(REGIONS.length === 8 && REGIONS.every(r => [1, 2, 3].every(l => r.g[l].length)), '8 islas con preguntas en los 3 niveles');
  /* respuestas de la fiche (comprobadas a mano) */
  const Q = id => CARNET.find(c => c.id === id).qs;
  check(Q('ex21')[0].fields.map(f => f.ans).join() === '55,128.5', 'ejercicio 21: 55 € y 128,50 €');
  check(Q('ex35')[0].ans === 14 && Q('ex35')[1].ans === 35 && Q('ex35')[2].ans === 0, 'ejercicio 35: 14, 35 y «oui, 3,5 × x»');
  check(Q('ex75')[0].fields.map(f => f.ans).join() === '312.5,156.25,87.5,2.5,6.25' && Q('ex75')[1].ans === 56.25, 'ejercicio 75: receta para 8 → 10 y 3 personas');
  check(Q('exg')[2].fields.map(f => f.ans).join() === '0,13.9,25,36.1', 'gráfico: tabla 0 ; 13,9 ; 25 ; 36,1');
  check(Q('exc').map(q => q.ans).join() === '2500000,212.5,18', 'mapa: 1/2 500 000, 212,5 km y 18 cm');
}

/* ---------- 2. en el navegador ---------- */
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png' };
const srv = http.createServer((q, r) => {
  let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch (e) {}
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end('404'); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/html; charset=utf-8' }); r.end(d); });
}).listen(8778);
const URL_ = 'http://localhost:8778/juegos/atlas/';
const responder = async (p, mal) => p.evaluate(mal => {
  const G = window.__ATLAS.G, q = G.q;
  if (q.type === 'choice') { [...document.querySelectorAll('.ch')].find(b => (+b.dataset.i === q.ans) !== mal).click(); return; }
  const fmt = x => String(x).replace('.', ',');
  if (q.type === 'multi') q.fields.forEach((f, i) => (document.querySelector('#in' + i).value = mal ? '999' : fmt(f.ans)));
  else document.querySelector('#in0').value = mal ? '999' : q.type === 'frac' ? q.ans.n + '/' + q.ans.d : fmt(q.ans);
  document.querySelector('#ans .btn').click();
}, mal);

(async () => {
  const b = await chromium.launch();
  for (const [w, h, tag] of [[1280, 860, 'pc'], [390, 844, 'movil']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    p.on('requestfailed', r => errs.push('falla ' + r.url()));
    await p.goto(URL_); await p.waitForTimeout(500);
    const ext = await p.evaluate(() => [...document.querySelectorAll('link[href^="http"],script[src^="http"]')].length);
    check(ext === 0, `${tag}: no carga nada de fuera (sin Google Fonts ni rastreadores)`);
    await p.screenshot({ path: path.join(SH, `atlas-${tag}-titulo.png`) });
    await p.fill('#nameIn', 'Nil'); await p.click('#startBtn'); await p.waitForTimeout(200);
    check(await p.isVisible('#s-intro'), `${tag}: la historia empieza tras escribir el nombre`);
    for (let i = 0; i < 5; i++) { await p.click('#introNext'); await p.click('#introNext'); }
    check(await p.isVisible('#s-map'), `${tag}: la historia lleva a la carta`);
    check(await p.evaluate(() => document.fonts.check('16px Lexend') && document.fonts.check('30px "Lilita One"')), `${tag}: tipos de letra propios cargados`);
    const volver = await p.evaluate(() => { const h = document.querySelector('[data-curionauta="volver"]'); return !!(h && h.shadowRoot && h.shadowRoot.querySelector('a[href="/estacion/"]')); });
    check(volver, `${tag}: pestaña «Volver a la Estación»`);
    await p.screenshot({ path: path.join(SH, `atlas-${tag}-carta.png`), fullPage: true });
    // una misión entera de Proportia, con un fallo a propósito en la 2.ª pregunta
    await p.evaluate(() => openRegion('prop')); await p.click('.lvl[data-l="1"]');
    for (let i = 0; i < 8; i++) {
      if (i === 1) { await responder(p, true); await p.waitForTimeout(150); check(await p.isVisible('#qcard.show-keys'), `${tag}: al fallar se marcan los datos clave y sale una pista (o la corrección si solo había dos opciones)`); await p.screenshot({ path: path.join(SH, `atlas-${tag}-pista.png`), fullPage: true }); }
      await responder(p, false); await p.waitForTimeout(80); await p.click('#nextBtn');
    }
    await p.waitForTimeout(500);
    const st = await p.evaluate(() => JSON.parse(localStorage.getItem('atlas-nombres-4e-v1')));
    check(st && st.stars.prop1 >= 2 && st.xp > 100 && st.at > 0 && st.name === 'Nil', `${tag}: misión guardada (${st && st.stars.prop1} estrellas con un fallo, ${st && st.xp} XP, fecha)`);
    await p.screenshot({ path: path.join(SH, `atlas-${tag}-bilan.png`) });
    // los seis ejercicios del carnet
    for (const c of CARNET) {
      await p.evaluate(id => startCarnet(id), c.id);
      for (let i = 0; i < c.qs.length; i++) { await responder(p, false); await p.waitForTimeout(60); await p.click('#nextBtn'); }
      if (c.id === 'ex75') await p.screenshot({ path: path.join(SH, `atlas-${tag}-bilan-carnet.png`) });
    }
    const st2 = await p.evaluate(() => JSON.parse(localStorage.getItem('atlas-nombres-4e-v1')));
    check(CARNET.every(c => st2.carnet[c.id] === 2) && st2.badges.carnet, `${tag}: los 6 ejercicios del carnet hechos y trofeo «Devoirs bouclés»`);
    // las ocho islas, nivel 3: el guardián quita corazones
    await p.evaluate(() => startMission('pyth', 3)); await p.click('#bKeys');
    await p.screenshot({ path: path.join(SH, `atlas-${tag}-pythagore.png`), fullPage: true });
    for (let k = 0; k < 3; k++) { for (let j = 0; j < 3 && !(await p.isVisible('#nextBtn')); j++) { await responder(p, true); await p.waitForTimeout(60); } if (k < 2) await p.click('#nextBtn'); }
    check(await p.evaluate(() => window.__ATLAS.G.hearts === 0), `${tag}: nivel Gardien: tres preguntas falladas = tres corazones perdidos`);
    for (const r of REGIONS) { await p.evaluate(id => startMission(id, 1), r.id); await p.waitForTimeout(80); }
    const anchoDe = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check(anchoDe <= 1, `${tag}: nada se sale por los lados (${anchoDe}px)`);
    check(!errs.length, `${tag}: sin errores en la consola${errs.length ? ' — ' + errs.slice(0, 3).join(' | ') : ''}`);
    await ctx.close();
  }
  await b.close(); srv.close();
  console.log(res.join('\n')); const ko = res.filter(x => x.startsWith('✗')).length;
  console.log(`\n${res.length - ko}/${res.length} comprobaciones correctas`); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
