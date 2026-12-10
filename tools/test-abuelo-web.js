// Parte web de tools/test-abuelo.js: el Rincón del Abuelo y el panel en un Chromium real, en modo de prueba,
// en móvil y PC, con micrófono de mentira y la voz espiada. Más una pasada contra un servidor simulado
// (sin ?demo) para comprobar que la web habla bien con la Edge Function.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..', process.env.ROOT || 'site'), SH = path.join(__dirname, '..', 'shots', 'abuelo'); fs.mkdirSync(SH, { recursive: true });
const TIPOS = { '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const PORT = 8796;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FUNC = 'https://rkunylxrbnndijyvisfj.supabase.co/functions/v1/abuelo';

// la misma política de seguridad (CSP) que pondrá Cloudflare según site/_headers: así una violación rompe la prueba
const CSP = (() => { const t = fs.readFileSync(path.join(__dirname, '..', 'site', '_headers'), 'utf8'); const m = t.match(/\/abuelo\/\*[\s\S]*?Content-Security-Policy: ([^\n]+)/); return m ? m[1].trim() : null; })();

// accesibilidad (WCAG 2.1 AA) con axe-core, si está: AXE=/ruta/axe.min.js
const AXE = (() => { try { return fs.readFileSync(process.env.AXE || require.resolve('axe-core/axe.min.js'), 'utf8'); } catch { return null; } })();

module.exports = async function ({ check }) {
  async function auditar(p, nombre) {
    if (!AXE) return;
    await p.evaluate(AXE);   // por CDP: la CSP de la página no deja meter scripts
    const r = await p.evaluate(() => axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] } }));
    const v = r.violations.filter((x) => ['serious', 'critical', 'moderate'].includes(x.impact));
    check(!v.length, `accesibilidad (${nombre}): ${v.length ? v.map((x) => `${x.id} → ${x.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`).join('; ') : 'sin problemas'}`);
  }
  if (!AXE) console.log('  (sin axe-core: se salta la auditoría de accesibilidad; AXE=/ruta/axe.min.js para hacerla)');
  check(!!CSP, 'site/_headers trae la política de seguridad de /abuelo/');
  const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch (e) {}
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'text/html; charset=utf-8', ...(q.url.startsWith('/abuelo') && CSP ? { 'Content-Security-Policy': CSP.replace(/connect-src 'self'/, `connect-src 'self' http://localhost:${PORT}`) } : {}) }); r.end(d); }); }).listen(PORT);
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const espiaVoz = () => { window.__dicho = []; const s = window.speechSynthesis; if (s) { s.speak = (u) => window.__dicho.push(u.text); s.cancel = () => {}; } };

  async function nueva(vp, movil, url) {
    const ctx = await b.newContext({ viewport: vp, isMobile: !!movil, hasTouch: !!movil, deviceScaleFactor: 1, locale: 'es-ES', permissions: ['microphone'], acceptDownloads: true });
    await ctx.addInitScript(espiaVoz);
    const p = await ctx.newPage(); const errs = [];
    p.on('request', (q) => { const u = q.url(); if (!u.startsWith(`http://localhost:${PORT}/`) && !u.startsWith('data:') && !u.startsWith('blob:') && !u.startsWith(FUNC)) errs.push('llamada externa: ' + u); });
    p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    if (url) await p.goto(url);
    return { ctx, p, errs };
  }
  const desborde = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const sinNombre = (p) => p.evaluate(() => [...document.querySelectorAll('button,[role="button"]')].filter((x) => !(x.getAttribute('aria-label') || x.textContent.trim())).length);
  const dicho = (p) => p.evaluate(() => window.__dicho.join(' | '));

  console.log('Web: el rincón en un móvil (modo de prueba)');
  {
    const { ctx, p, errs } = await nueva({ width: 390, height: 844 }, true, `http://localhost:${PORT}/abuelo/?demo=1&rapido=1`);
    await p.waitForSelector('.teclado'); check(await desborde(p) <= 0, 'entrar: sin desborde lateral');
    await auditar(p, 'rincón: entrar');
    for (const n of '0000') await p.click(`[data-a="tecla"][data-v="${n}"]`);
    await p.waitForSelector('.entrar .error'); check(/Te quedan 4 intentos/.test(await p.textContent('.entrar .error')), 'código malo: dice cuántos intentos quedan');
    await p.click('[data-a="tecla"][data-v="1"]'); await p.click('[data-a="borrar"]');
    check((await p.$$eval('.casillas span', (s) => s.filter((x) => x.textContent).length)) === 0, '«Borrar» quita el último número');
    for (const n of '1234') await p.click(`[data-a="tecla"][data-v="${n}"]`);
    await p.waitForSelector('.hablar'); await p.screenshot({ path: path.join(SH, 'web-movil-inicio.png') });
    await auditar(p, 'rincón: inicio');
    check(/Hola\. ¿Qué obra tienes en mente\?/.test(await p.textContent('main')), 'con el código bueno, saluda y pregunta por la obra');
    check(/botón amarillo/.test(await dicho(p)), 'al entrar, el Aparejador le dice en voz alta qué pulsar');
    check(await sinNombre(p) === 0 && await desborde(p) <= 0, 'inicio: todos los botones tienen nombre y nada se sale');
    const box = await p.$eval('.hablar', (x) => { const r = x.getBoundingClientRect(); return [r.width, r.height]; });
    check(box[0] >= 180 && box[1] >= 180, 'el botón de hablar es grande (más de 180 px)');

    await p.click('.hablar'); await sleep(1600);
    check(await p.$('.hablar.grabando') !== null && /Te escucho/.test(await p.textContent('.pie-hablar')), 'al pulsar, graba y lo dice («Te escucho…» con el tiempo)');
    await p.click('.hablar');
    await p.waitForSelector('.msg.el .chip'); await p.screenshot({ path: path.join(SH, 'web-movil-preguntas.png'), fullPage: true });
    await auditar(p, 'rincón: preguntas');
    const npreg = await p.$$eval('.msg.el .preg', (x) => x.length);
    check(npreg >= 2 && npreg <= 3, 'llegan 2 o 3 preguntas a la vez');
    check(/Primera: ¿Cuánto mide/.test(await dicho(p)), 'las preguntas se leen en voz alta');
    check(/vestidor/.test(await p.textContent('.msg.yo')), 'lo que dijo aparece escrito');
    check(await p.$('.dock .hablar') !== null, 'abajo queda el botón para contestar de palabra');
    await p.click('.chip >> nth=0'); check((await p.getAttribute('.chip >> nth=0', 'aria-pressed')) === 'true', 'una respuesta rápida se marca');
    await p.click('.chip >> nth=2');
    await p.click('[data-a="mandar-respuestas"]');
    await p.waitForSelector('.ficha'); await p.screenshot({ path: path.join(SH, 'web-movil-ficha.png'), fullPage: true });
    check(/Esto es lo que he entendido/.test(await p.textContent('.ficha')) && await p.$('[data-a="confirmar"]') !== null, 'luego enseña la hoja de obra con «Sí, dibújalo»');
    check(/≈ 2,50 m/.test(await p.textContent('.medidas')), 'las medidas supuestas llevan ≈');
    await auditar(p, 'rincón: hoja de obra');
    check(/Sí, dibújalo/.test(await dicho(p)), 'y le dice en voz alta que pulse el botón verde si está bien');

    // una foto y una corrección escrita
    const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.dock [data-a="foto"]')]);
    await fc.setFiles(path.join(ROOT, 'abuelo', 'icono-192.png')); await p.waitForSelector('.pendientes img');
    check(await p.$$eval('.pendientes img', (x) => x.length) === 1, 'la foto queda preparada con su miniatura');
    await p.click('.dock [data-a="escribir"]'); await p.fill('textarea', 'La puerta mejor de 82'); await p.click('[data-a="mandar-texto"]');
    await p.waitForFunction(() => document.querySelectorAll('.msg.yo').length === 3);
    check(await p.$$eval('.msg.yo .fotos img', (x) => x.length) === 1 && await p.$('.pendientes') === null, 'la corrección va con la foto, y la foto deja de estar pendiente');

    await p.click('[data-a="confirmar"]');
    await p.waitForSelector('.pasos-dibujo'); await p.screenshot({ path: path.join(SH, 'web-movil-dibujando.png') });
    check(/Estoy dibujando/.test(await p.textContent('main')) && await p.$('.dock') === null, 'mientras dibuja: lo dice y quita el botón de hablar');
    await p.waitForSelector('#lamina svg', { timeout: 8000 });
    await p.screenshot({ path: path.join(SH, 'web-movil-plano.png'), fullPage: true });
    check(await p.$$eval('#lamina svg line', (x) => x.length) > 20, 'aparece el plano dibujado');
    await auditar(p, 'rincón: plano e informe');
    check(/Ya tienes el plano/.test(await dicho(p)), 'y le avisa en voz alta');
    const inf = await p.textContent('main');
    check(/Material/.test(inf) && /6 placas/.test(inf) && /Pasos/.test(inf) && /Para un profesional/.test(inf) && /orientativos/.test(inf), 'debajo, el informe: material, pasos, profesional y aviso de que es orientativo');
    check(await desborde(p) <= 0, 'plano e informe: nada se sale de la pantalla');
    await p.click('[data-a="ampliar"] >> nth=1'); await p.waitForSelector('.visor svg');
    const w1 = await p.$eval('.visor svg', (s) => s.getBoundingClientRect().width); await p.click('.visor [data-z="+"]');
    const w2 = await p.$eval('.visor svg', (s) => s.getBoundingClientRect().width);
    check(w1 > 390 && w2 > w1, '«Ver en grande» abre el plano a pantalla completa y se puede agrandar más');
    await p.click('.visor [data-z="x"]'); check(await p.$('.visor') === null, 'y se cierra');
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }).catch(() => null), p.click('[data-a="compartir"]')]);
    check(dl && /\.png$/.test(dl.suggestedFilename()), 'sin «compartir» del sistema, el plano se guarda como imagen PNG');
    await p.click('[data-a="valorar"][data-v="si"]'); await p.waitForSelector('text=Gracias');
    check(true, 'puede decir si le ha servido');
    await p.click('[data-a="inicio"] >> nth=-1'); await p.waitForSelector('.obras');
    check(/Plano listo/.test(await p.textContent('.obras')), '«Nueva obra» vuelve al inicio con la obra en «Tus obras»');
    await p.click('.obras button'); await p.waitForSelector('#lamina svg'); check(true, 'desde «Tus obras» se vuelve a abrir el plano');
    await p.click('.cab [data-a="voz"]'); check((await p.getAttribute('.cab [data-a="voz"]', 'aria-pressed')) === 'false', 'la voz se puede apagar');
    await p.reload(); await p.waitForSelector('.cab [data-a="voz"]');
    check((await p.getAttribute('.cab [data-a="voz"]', 'aria-pressed')) === 'false' && await p.$('.teclado') === null, 'al volver, sigue dentro y recuerda la voz apagada');
    check(errs.length === 0, 'sin errores ni llamadas fuera: ' + errs.join(' / '));
    await ctx.close();
  }

  console.log('Web: el rincón en PC');
  {
    const { ctx, p, errs } = await nueva({ width: 1280, height: 860 }, false, `http://localhost:${PORT}/abuelo/?demo=1&rapido=1`);
    for (const n of '1234') await p.click(`[data-a="tecla"][data-v="${n}"]`);
    await p.waitForSelector('.hablar');
    await p.click('[data-a="escribir"]'); await p.fill('textarea', 'Quiero cambiar la bañera por un plato de ducha'); await p.click('[data-a="mandar-texto"]');
    await p.waitForSelector('.msg.el .preg');
    check(/baño/.test(await p.textContent('.msg.el')), 'escribiendo en vez de hablando también funciona');
    await p.click('.dock [data-a="escribir"]'); await p.fill('textarea', '2,40 por 1,70 y plato de 120'); await p.click('[data-a="mandar-texto"]');
    await p.waitForSelector('.ficha'); await p.click('[data-a="confirmar"]'); await p.waitForSelector('#lamina svg', { timeout: 8000 });
    await p.screenshot({ path: path.join(SH, 'web-pc-plano.png'), fullPage: true });
    check(/Derribar/.test(await p.textContent('#lamina')) && await desborde(p) <= 0, 'el plano del baño sale con su leyenda, sin desbordes');
    check(errs.length === 0, 'PC: sin errores: ' + errs.join(' / '));
    await ctx.close();
  }

  console.log('Web: contra la Edge Function (simulada)');
  {
    const { ctx, p, errs } = await nueva({ width: 390, height: 844 }, true);
    const vistas = [];
    await p.route(FUNC, async (route) => {
      const q = route.request(); const h = q.headers(); const ct = h['content-type'] || '';
      if (q.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
      const cuerpo = ct.includes('json') ? q.postDataJSON() : null;
      vistas.push({ ct, h, cuerpo, crudo: q.postDataBuffer() });
      const res = (o, st = 200) => route.fulfill({ status: st, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(o) });
      if (cuerpo && cuerpo.accion === 'entrar') return cuerpo.pin === '4821' ? res({ token: 'tok-123' }) : res({ error: 'codigo', mensaje: 'Ese código no es.', quedan: 3 }, 401);
      if (cuerpo && cuerpo.accion === 'estado') return h['x-abuelo-token'] === 'tok-123' ? res({ pausado: false, en_curso: null, historial: [] }) : res({ error: 'sesion', mensaje: 'Hace falta entrar otra vez.' }, 401);
      if (ct.includes('multipart')) return res({ error: 'pausado', mensaje: 'El Aparejador está descansando.' }, 423);
      return res({ error: 'accion' }, 404);
    });
    await p.goto(`http://localhost:${PORT}/abuelo/`); await p.waitForSelector('.teclado');
    for (const n of '1111') await p.click(`[data-a="tecla"][data-v="${n}"]`);
    await p.waitForSelector('.entrar .error'); check(/Te quedan 3/.test(await p.textContent('.entrar .error')), 'el error del servidor llega tal cual al abuelo');
    for (const n of '4821') await p.click(`[data-a="tecla"][data-v="${n}"]`);
    await p.waitForSelector('.hablar');
    const est = vistas.find((v) => v.cuerpo && v.cuerpo.accion === 'estado');
    check(est && est.h['x-abuelo-token'] === 'tok-123' && est.h.apikey && est.h.apikey.startsWith('sb_publishable_'), 'tras entrar, cada llamada lleva su sesión y la clave pública');
    check(!vistas.some((v) => v.h.authorization), 'nunca manda cabecera Authorization (la función no usa JWT)');
    await p.click('.hablar'); await sleep(1500); await p.click('.hablar');
    await p.waitForSelector('main .error');
    const mp = vistas.find((v) => v.ct.includes('multipart'));
    check(mp && /name="accion"\r\n\r\nmensaje/.test(mp.crudo.toString('latin1')) && /name="audio"; filename="voz\.(webm|ogg|m4a)"/.test(mp.crudo.toString('latin1')), 'la voz viaja como archivo de audio en un formulario, con la acción «mensaje»');
    check(/descansando/.test(await p.textContent('main .error')), 'si el servidor dice que está en pausa, se lo dice con calma');
    check(errs.filter((e) => !/Failed to load resource/.test(e)).length === 0, 'sin errores de la página (las respuestas 401 y 423 son a propósito): ' + errs.filter((e) => !/Failed to load resource/.test(e)).join(' / '));
    await ctx.close();
  }

  console.log('Web: el panel de Alejandro');
  for (const [vp, movil, nom] of [[{ width: 1280, height: 900 }, false, 'pc'], [{ width: 390, height: 844 }, true, 'movil']]) {
    const { ctx, p, errs } = await nueva(vp, movil, `http://localhost:${PORT}/abuelo/panel/?demo=1`);
    await p.waitForSelector('#clave'); await p.fill('#clave', 'mala'); await p.click('form button');
    await p.waitForSelector('.error'); check(/no es/.test(await p.textContent('.error')), `panel (${nom}): clave mala, rechazada`);
    await p.fill('#clave', 'demo'); await p.click('form button'); await p.waitForSelector('.cifras');
    await p.screenshot({ path: path.join(SH, `panel-${nom}-resumen.png`), fullPage: true });
    check(/gastado este mes/.test(await p.textContent('.cifras')) && await desborde(p) <= 0, `panel (${nom}): resumen con el gasto del mes, sin desbordes`);
    await auditar(p, `panel ${nom}: resumen`);
    await p.click('[data-a="ir"][data-p="consultas"]'); await p.waitForSelector('.tabla .enlace');
    await p.click('.tabla .enlace'); await p.waitForSelector('.lamina svg');
    await p.screenshot({ path: path.join(SH, `panel-${nom}-consulta.png`), fullPage: true });
    const t = await p.textContent('main');
    check(/Conversación/.test(t) && /delineante/.test(t) && /Aprobado por el Revisor/.test(t), `panel (${nom}): la consulta entera, con costes por agente y revisión`);
    await auditar(p, `panel ${nom}: consulta`);
    await p.fill('#mejora', 'Que pregunte la altura del techo'); await p.click('form[data-f="mejora"] button');
    await p.waitForSelector('.banda'); check(/Que pregunte la altura/.test(await p.textContent('main')) && /1/.test(await p.textContent('.pest .n')), `panel (${nom}): apunta una mejora y la cuenta en la pestaña`);
    await p.click('[data-a="ir"][data-p="mejoras"]'); await p.waitForSelector('.mejora input');
    await p.click('.mejora input'); await p.waitForFunction(() => !document.querySelector('.pest .n'));
    check(true, `panel (${nom}): marcar la mejora como hecha la quita de pendientes`);
    await p.click('[data-a="ir"][data-p="cuaderno"]'); await p.waitForSelector('#cc');
    await p.fill('#cc', 'Bajante del baño'); await p.fill('#cv', 'En la esquina de la ducha'); await p.click('form[data-f="cuaderno"] button');
    await p.waitForSelector('text=Bajante del baño'); check(true, `panel (${nom}): añade un dato al cuaderno del piso`);
    await p.click('[data-a="ir"][data-p="ajustes"]'); await p.waitForSelector('#pin');
    await p.fill('#pin', '4321'); await p.fill('#max', '6'); await p.click('#pausa'); await p.click('form[data-f="ajustes"] button');
    await p.waitForSelector('.banda'); check(/código nuevo/.test(await p.textContent('.banda')), `panel (${nom}): cambia el código del abuelo`);
    await p.click('[data-a="ir"][data-p="resumen"]'); await p.waitForSelector('.cifras');
    check(/en pausa/.test(await p.textContent('main')) && /\/ 6/.test(await p.textContent('.cifras')), `panel (${nom}): la pausa y el límite nuevo se ven en el resumen`);
    check(await sinNombre(p) === 0, `panel (${nom}): todos los botones tienen nombre`);
    check(errs.length === 0, `panel (${nom}): sin errores ni llamadas fuera: ` + errs.join(' / '));
    await ctx.close();
  }
  await b.close(); srv.close();
};
