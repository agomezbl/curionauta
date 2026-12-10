// Auditoría de accesibilidad (WCAG 2.1 AA) con axe-core sobre dist/: web pública ES/FR,
// privacidad, la Estación (inicio, mentor con pregunta, zona de padres, cuaderno, juegos, monedero, pasaporte,
// avatar y fondos) y El Refugio en español y francés.
//   AXE=/ruta/a/axe.min.js node tools/test-accesibilidad.js
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), http = require('http');
const AXE = fs.readFileSync(process.env.AXE || require.resolve('axe-core/axe.min.js'), 'utf8');
const ROOT = path.join(__dirname, '..', 'dist');
const T = { '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch (e) {}
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'text/html; charset=utf-8' }); r.end(d); }); }).listen(8779);
const B = 'http://localhost:8779';
async function audit(p, nombre) {
  await p.addScriptTag({ content: AXE });
  const r = await p.evaluate(() => axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] } }));
  const v = r.violations.filter(x => ['serious', 'critical', 'moderate'].includes(x.impact));
  console.log(`${v.length ? '✗' : '✓'} ${nombre}: ${v.length} problemas`);
  v.forEach(x => console.log(`   [${x.impact}] ${x.id}: ${x.help} → ${x.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`));
  return v.length;
}
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let total = 0;   // WebGL por software para El Refugio
  for (const vp of [{ w: 390, h: 844, n: 'móvil' }, { w: 1440, h: 900, n: 'pc' }]) {
    const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h } });
    await ctx.route('**/umd/supabase.js', r => r.fulfill({ contentType: 'text/javascript', body: '' }));
    await ctx.route('**/estacion/config.js', r => r.fulfill({ contentType: 'text/javascript', body: 'window.ESTACION={}' }));
    const p = await ctx.newPage();
    for (const u of ['/', '/fr/', '/legal/privacidad.html', '/fr/confidentialite.html']) { await p.goto(B + u); await p.waitForTimeout(400); total += await audit(p, `${vp.n} ${u}`); }
    await p.goto(B + '/estacion/'); await p.waitForTimeout(500); total += await audit(p, `${vp.n} estación: primera vez`);
    await p.click('#mChoose'); await p.waitForTimeout(200); total += await audit(p, `${vp.n} estación: elegir mentor`);
    await p.click('[data-m="brujula"]');
    await p.evaluate(() => { localStorage.setItem('chrono-ohm-v1', JSON.stringify({ xp: 100, introSeen: true, ch: { c1: { done: 1, stars: { a: 3 } } } })); __EST.S.seen['chrono-ohm'] = { xp: 0, ch: {}, ty: 0 }; document.dispatchEvent(new Event('visibilitychange')); });
    await p.waitForTimeout(300); total += await audit(p, `${vp.n} estación: pregunta del mentor`);
    await p.click('#mAnswer'); await p.waitForTimeout(150); total += await audit(p, `${vp.n} estación: escribiendo`);
    await p.fill('#mAns', 'Porque el amperímetro tiene que medir la corriente que pasa por el mismo camino.'); await p.click('#mSend'); await p.waitForTimeout(200);
    await p.click('#btnSet'); await p.waitForTimeout(150); total += await audit(p, `${vp.n} estación: ajustes`);
    await p.click('#stPar'); await p.fill('#pgIn', 'abcd'); await p.click('#pgOk'); await p.waitForTimeout(200); total += await audit(p, `${vp.n} estación: zona de padres`);
    await p.click('[data-tab="inf"]'); await p.waitForTimeout(150); total += await audit(p, `${vp.n} estación: informe`);
    await p.click('#pClose'); await p.waitForTimeout(150);
    // pantallas nuevas (v3): juegos, monedero con hucha abierta, compra, pasaporte y avatar con los fondos
    const ir = async v => { await p.click(`[data-go="${v}"] >> visible=true`); await p.waitForTimeout(250); };
    await p.evaluate(() => { __EST.S.led.push({ k: 'regalo:prueba', e: 400, c: 3, g: '', at: Date.now() }, { k: 'hucha:lista:in', e: -50, c: 0, g: '', at: Date.now() - 4 * 864e5, x: { d: 3 } }); __EST.save(); });
    await ir('juegos'); total += await audit(p, `${vp.n} estación: juegos y oferta del día`);
    await ir('monedero'); await p.fill('#huIn', '100'); await p.click('#huGo'); await p.waitForTimeout(200); await p.click('.how summary'); total += await audit(p, `${vp.n} estación: monedero, mercado y hucha`);
    await p.click('#mkBuy'); await p.waitForTimeout(150); total += await audit(p, `${vp.n} estación: confirmar un cambio`); await p.click('#cfNo');
    await ir('pasaporte'); await p.click('#pasBox details.pend summary'); await p.waitForTimeout(100); total += await audit(p, `${vp.n} estación: pasaporte y títulos`);
    await ir('yo'); total += await audit(p, `${vp.n} estación: avatar y fondos`);
    await p.click('[data-grp="casco"]'); await p.click('[data-slot="casco"][data-id="visor"]'); await p.waitForTimeout(150); total += await audit(p, `${vp.n} estación: comprar una pieza`); await p.click('#cfNo');
    for (const f of ['amanecer', 'nieve', 'oceano']) { await p.evaluate(f => { __EST.S.fondo = f; document.querySelector('#fondo').className = 'fx f-' + f; }, f); await ir('inicio'); total += await audit(p, `${vp.n} estación: inicio con el fondo «${f}»`); }
    await p.evaluate(() => __EST.setLang('fr')); await ir('monedero'); total += await audit(p, `${vp.n} estación: monedero en francés`);
    await ctx.close();
    for (const loc of ['es-ES', 'fr-FR']) {
      const c2 = await b.newContext({ viewport: { width: vp.w, height: vp.h }, locale: loc }); const p2 = await c2.newPage();
      await p2.goto(B + '/refugio/'); await p2.waitForFunction(() => window.__REFUGIO && !document.getElementById('loading'), null, { timeout: 20000 }); await p2.waitForTimeout(400);
      total += await audit(p2, `${vp.n} refugio ${loc}: reto`);
      await p2.click('.tool[data-tool="medir"]'); await p2.waitForTimeout(150); total += await audit(p2, `${vp.n} refugio ${loc}: multímetro`);
      await p2.click('#btnReset'); await p2.waitForTimeout(150); total += await audit(p2, `${vp.n} refugio ${loc}: ventana`);
      await c2.close();
    }
    // Le Colporteur des Lumières: introducción, inicio, lección, palabra clave, ejercicios con corrección, ficha, padres y Censor
    { const c3 = await b.newContext({ viewport: { width: vp.w, height: vp.h }, locale: 'es-ES' }); const p3 = await c3.newPage(); const L = `${vp.n} lumières`;
      await p3.goto(B + '/juegos/lumieres/'); await p3.waitForTimeout(300); total += await audit(p3, `${L}: introducción`);
      await p3.evaluate(() => { const S = __LUM.S; S.intro = true; S.m = { m1: { done: 1, stars: 2, best: .8, at: 1 }, m2: { done: 1, stars: 3, best: 1, at: 1 } }; S.xp = 300; S.cards = { m1a: { b: 0, due: '2000-01-01', ok: 0, ko: 1, kwOk: 0 } }; __LUM.save(); __LUM.home(); });
      await p3.waitForTimeout(150); total += await audit(p3, `${L}: inicio`);
      total += await audit(p3, `${L}: mapa y etapas`); await p3.click('.voy-map .curio >> nth=0'); await p3.waitForTimeout(100); total += await audit(p3, `${L}: curiosidad del mapa`); await p3.click('.modal .btn');
      await p3.click('[data-go="brief:m2"]'); await p3.waitForTimeout(100); total += await audit(p3, `${L}: presentación de etapa`); await p3.click('#go'); await p3.click('.esbtn'); await p3.waitForTimeout(100); total += await audit(p3, `${L}: lección con ayuda ES`);
      for (let i = 0; i < 8; i++) { await p3.click('#nx'); await p3.waitForTimeout(30); }
      for (let k = 0; k < 14 && !(await p3.$('.kw')); k++) { if (await p3.$('.opt')) await p3.click('.opt >> nth=0'); else if (await p3.$('#yin')) { await p3.fill('#yin', '1700'); await p3.click('#yf button'); } else if (await p3.$('#pool')) { while (await p3.$('#pool .chipb')) await p3.click('#pool .chipb >> nth=0'); await p3.click('#chk'); } else break; await p3.waitForTimeout(60); if (await p3.$('#cont')) { if (k === 0) total += await audit(p3, `${L}: corrección`); await p3.click('#cont'); } await p3.waitForTimeout(60); }
      if (await p3.$('.kw')) { total += await audit(p3, `${L}: palabra clave`); await p3.click('.kw >> nth=0'); await p3.waitForTimeout(80); total += await audit(p3, `${L}: palabra clave corregida`); }
      await p3.evaluate(() => __LUM.route('fiche')); await p3.waitForTimeout(100); total += await audit(p3, `${L}: ficha`);
      await p3.evaluate(() => __LUM.route('parents')); await p3.waitForTimeout(100); total += await audit(p3, `${L}: padres`);
      await p3.evaluate(() => __LUM.route('censeur')); await p3.waitForTimeout(100); await p3.click('#go'); await p3.waitForTimeout(100); total += await audit(p3, `${L}: Censor`);
      await p3.evaluate(() => __LUM.route('settings')); await p3.waitForTimeout(100); total += await audit(p3, `${L}: ajustes`);
      await c3.close(); }
  }
  console.log(`\n${total ? '✗' : '✓'} total: ${total} problemas`); srv.close(); await b.close(); process.exit(total ? 1 : 0);
})();
