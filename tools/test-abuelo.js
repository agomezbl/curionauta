// Pruebas del Rincón del Abuelo.
//  1) La lógica del servidor (supabase/functions/abuelo/logica.js) entera, con base de datos, archivos e IA de mentira:
//     código y bloqueo, panel, voz + foto → preguntas → ficha → plano → revisión, rehacer, fallos, atascos, límites,
//     limpieza de audios. 2) El comprobador de planos. 3) La web (site/abuelo/ y el panel) en un Chromium real,
//     en modo de prueba (?demo=1), en PC y móvil.
// Uso: node tools/test-abuelo.js            (solo la parte 1 y 2: SOLO=logica)
const path = require('path'), fs = require('fs'), http = require('http');
const { crearRepoFalso, crearArchivosFalsos } = require('./abuelo-falso.js');
const RAIZ = path.join(__dirname, '..');
let oks = 0, fails = 0; const check = (c, m) => { if (c) { oks++; console.log('  ✓', m); } else { fails++; console.log('  ✗', m); } };
const imp = (p) => import(path.join(RAIZ, p));

(async () => {
  const L = await imp('supabase/functions/abuelo/logica.js');
  const { comprobar } = await imp('supabase/functions/abuelo/comprobar.js');
  const { costeUsd } = await imp('supabase/functions/abuelo/costes.js');
  const S = await imp('supabase/functions/abuelo/esquemas.js');
  const { EJEMPLOS } = await imp('site/abuelo/ejemplos.js');
  const clon = (o) => JSON.parse(JSON.stringify(o));

  // ── banco de pruebas ──────────────────────────────────────────────────────
  function banco(op = {}) {
    let t = new Date('2026-12-10T10:00:00Z');
    const reloj = () => new Date(t);
    const repo = crearRepoFalso(reloj), archivos = crearArchivosFalsos();
    const llamadas = [], pendientes = [];
    const conf = { preguntasSiempre: false, revisorRechaza: 0, delineanteFalla: 0, interno: true, ...op };
    const usage = { input_tokens: 1000, output_tokens: 500, cache_read_input_tokens: 2000, cache_creation_input_tokens: 0 };
    const ia = {
      async claude(p) {
        llamadas.push(p);
        if (p.modelo === 'claude-haiku-5-5') {
          const nUser = p.messages.filter((m) => m.role === 'user').length;
          const ficha = clon(EJEMPLOS.vestidor.ficha);
          if (conf.preguntasSiempre || nUser === 1) return { json: { tipo: 'preguntas', decir: 'Vale. Dime un par de cosas.', preguntas: [
            { texto: '¿Cuánto mide de largo?', respuestas_rapidas: ['3,80', 'No lo sé'] }, { texto: '¿Dónde va la puerta?', respuestas_rapidas: ['Junto al pasillo'] },
            { texto: '¿Pladur o ladrillo?', respuestas_rapidas: ['Pladur', 'Ladrillo'] }, { texto: 'Sobra', respuestas_rapidas: [] }], ficha, cuaderno: [] }, usage, segundos: 2 };
          return { json: { tipo: 'ficha', decir: 'Te lo resumo. ¿Lo he entendido bien?', preguntas: [], ficha, cuaderno: [{ clave: 'Dormitorio fachada: medidas', valor: '3,80 × 3,20 m' }] }, usage, segundos: 2 };
        }
        if (p.modelo === 'claude-opus-5-5') {
          if (conf.delineanteFalla > 0) { conf.delineanteFalla--; const e = new Error('API saturada'); e.detalle = { usage: { input_tokens: 500, output_tokens: 0 }, segundos: 3 }; throw e; }
          return { json: { plano: clon(EJEMPLOS.vestidor.plano), informe: clon(EJEMPLOS.vestidor.informe) }, usage: { input_tokens: 2000, output_tokens: 7000, cache_read_input_tokens: 3000, cache_creation_input_tokens: 0 }, segundos: 70 };
        }
        if (p.modelo === 'claude-sonnet-5-5') {
          if (conf.revisorRechaza > 0) { conf.revisorRechaza--; return { json: { aprobado: false, problemas: [{ gravedad: 'grave', texto: 'Faltan 2 placas' }], notas_para_delineante: 'Recalcula las placas.' }, usage, segundos: 10 }; }
          return { json: { aprobado: true, problemas: [], notas_para_delineante: '' }, usage, segundos: 10 };
        }
        throw new Error('modelo raro ' + p.modelo);
      },
      async transcribir({ archivo }) { return { texto: archivo.size > 5 ? 'Quiero hacer un vestidor en el dormitorio con un tabique de pladur' : '', segundos: 1.2 }; },
    };
    const secretos = { clavePanel: 'clave-larga-de-prueba', servicio: 'servicio-secreto' };
    let app;
    const deps = {
      repo, archivos, ia, secretos, ahora: reloj,
      enSegundoPlano: (p) => { pendientes.push(p); return p; },
      llamarInterno: async (accion, id) => { if (!conf.interno) return; const k = await L.claveInterna('servicio-secreto'); pendientes.push(app.atender(accion, { consulta_id: id }, { interno: k })); },
    };
    app = L.crearApp(deps);
    const esperar = async () => { while (pendientes.length) await pendientes.shift(); };
    return { app, repo, archivos, llamadas, conf, esperar, avanza: (s) => { t = new Date(t.getTime() + s * 1000); } };
  }
  const audio = (txt = 'audio-falso-de-prueba') => new Blob([txt], { type: 'audio/webm' });
  const foto = () => new Blob([new Uint8Array([0xff, 0xd8, 0xff, 1, 2, 3])], { type: 'image/jpeg' });

  console.log('Código, panel y sesiones');
  {
    const B = banco(); const A = B.app;
    let r = await A.atender('entrar', { pin: '1234' });
    check(r.status === 409 && r.body.error === 'sin_codigo', 'sin código puesto, el rincón avisa de que lo ponga Alejandro');
    r = await A.atender('panel_entrar', { clave: 'mala' }); check(r.status === 401, 'panel: clave mala rechazada');
    r = await A.atender('panel_entrar', { clave: 'clave-larga-de-prueba' }); const tp = r.body.token;
    check(r.status === 200 && /^[0-9a-f]{64}$/.test(tp), 'panel: con la clave buena da una sesión');
    r = await A.atender('panel_ajustes', { pin: '12a4' }, { token: tp }); check(r.status === 400, 'panel: código que no es de 4 cifras, rechazado');
    r = await A.atender('panel_ajustes', { pin: '4821', max_dia: 5 }, { token: tp });
    check(r.status === 200 && r.body.ajustes.tiene_codigo && r.body.ajustes.max_dia === 5, 'panel: pone el código y 5 planos al día');
    check(!JSON.stringify(B.repo.T.ajustes).includes('4821'), 'el código no se guarda tal cual (solo su huella PBKDF2)');
    r = await A.atender('estado', {}, {}); check(r.status === 401, 'sin sesión no se ve nada');
    r = await A.atender('estado', {}, { token: tp }); check(r.status === 401, 'la sesión del panel no vale para el rincón');
    for (let i = 0; i < 4; i++) r = await A.atender('entrar', { pin: '0000' });
    check(r.status === 401 && r.body.quedan === 1, 'código malo: avisa de los intentos que quedan');
    r = await A.atender('entrar', { pin: '0000' }); r = await A.atender('entrar', { pin: '4821' });
    check(r.status === 429 && r.body.error === 'bloqueado', 'tras 5 fallos se bloquea 15 minutos, aunque luego acierte');
    r = await A.atender('panel_resumen', {}, { token: tp }); check(r.body.intentos_fallidos_24h === 5, 'el panel ve los intentos fallidos');
    B.avanza(16 * 60); r = await A.atender('entrar', { pin: '4821' });
    check(r.status === 200 && r.body.token, 'pasados 15 minutos, con el código bueno entra');
    const ta = r.body.token;
    r = await A.atender('estado', {}, { token: ta }); check(r.status === 200 && r.body.en_curso === null, 'el rincón empieza vacío');
    await A.atender('panel_ajustes', { pin: '9999' }, { token: tp });
    r = await A.atender('estado', {}, { token: ta }); check(r.status === 401, 'al cambiar el código, el abuelo tiene que volver a entrar');
    r = await A.atender('panel_salir', {}, { token: tp }); r = await A.atender('panel_resumen', {}, { token: tp });
    check(r.status === 401, 'panel: salir cierra la sesión');
    r = await A.atender('_dibujar', { consulta_id: 'x' }, { interno: 'falsa' }); check(r.status === 403, 'las acciones internas no se pueden llamar desde fuera');
    r = await A.atender('rara', {}); check(r.status === 404, 'acción desconocida: 404');
  }

  async function entrarAbuelo(B) {
    const tp = (await B.app.atender('panel_entrar', { clave: 'clave-larga-de-prueba' })).body.token;
    await B.app.atender('panel_ajustes', { pin: '4821' }, { token: tp });
    return { ta: (await B.app.atender('entrar', { pin: '4821' })).body.token, tp };
  }

  console.log('Una obra entera: voz y foto → preguntas → ficha → plano revisado');
  {
    const B = banco(); const A = B.app; const { ta, tp } = await entrarAbuelo(B);
    let r = await A.atender('mensaje', { audio: audio(), fotos: [foto()] }, { token: ta });
    check(r.status === 200 && r.body.estado === 'hablando', 'el primer audio abre una consulta');
    const c = r.body;
    check(c.mensajes.length === 2 && /vestidor/.test(c.mensajes[0].texto), 'lo que dijo queda transcrito');
    check(c.mensajes[1].preguntas.length === 3, 'el Aparejador hace como mucho 3 preguntas a la vez');
    check(c.mensajes[0].fotos.length === 1 && /^https:/.test(c.mensajes[0].fotos[0]), 'la foto se guarda y vuelve con enlace firmado');
    const h = B.llamadas[0];
    check(h.modelo === 'claude-haiku-5-5' && h.esfuerzo === 'medium', 'el Capataz es Haiku 5.5');
    check(h.messages[0].content.some((b) => b.type === 'image') && h.messages[0].content.some((b) => b.type === 'text' && /Quedan 2/.test(b.text)), 'al Capataz le llegan la foto y la nota de rondas');
    check(h.system[1].cache_control && /CUADERNO/.test(h.system[1].text), 'el cuaderno del piso va en el prompt, con caché');
    check(B.repo.T.costes.some((x) => x.agente === 'transcripcion' && x.usd === 0), 'la transcripción se apunta (gratis)');
    r = await A.atender('mensaje', { consulta_id: c.id, texto: '3,80 de largo, la puerta junto al pasillo, pladur' }, { token: ta });
    check(r.body.estado === 'ficha' && r.body.ficha.titulo === 'Vestidor en el dormitorio', 'con las respuestas, la ficha queda lista para confirmar');
    check(B.llamadas[1].messages.map((m) => m.role).join(',') === 'user,assistant,user', 'el historial alterna abuelo y Aparejador');
    check(B.repo.T.cuaderno.length === 1, 'lo confirmado del piso pasa al cuaderno');
    r = await A.atender('estado', {}, { token: ta }); check(r.body.en_curso && r.body.en_curso.id === c.id, 'si cierra la app, al volver sigue donde lo dejó');
    r = await A.atender('confirmar', { consulta_id: c.id }, { token: ta });
    check(r.body.estado === 'dibujando', '«Sí, dibújalo» pone a dibujar');
    await B.esperar();
    r = await A.atender('abrir', { consulta_id: c.id }, { token: ta });
    check(r.body.estado === 'lista' && r.body.plano && r.body.informe && !r.body.dudas, 'dibujado, revisado y listo, sin dudas');
    const op = B.llamadas.find((x) => x.modelo === 'claude-opus-5-5');
    check(op && op.maxTokens >= 16000 && op.messages[0].content.some((b) => b.type === 'image') && /FICHA CONFIRMADA/.test(op.messages[0].content.at(-1).text), 'el Delineante (Opus 5.5) recibe la ficha y la foto');
    check(B.llamadas.filter((x) => x.modelo === 'claude-opus-5-5').length === 1, 'Opus solo trabaja una vez, tras el «sí»');
    check(B.repo.T.costes.filter((x) => x.consulta_id === c.id).map((x) => x.agente).join(',') === 'transcripcion,capataz,capataz,delineante,revisor', 'cada llamada queda apuntada con su coste');
    r = await A.atender('valorar', { consulta_id: c.id, valor: 'si' }, { token: ta }); check(r.status === 200, 'puede decir si le ha servido');
    r = await A.atender('mensaje', { consulta_id: c.id, texto: 'otra cosa' }, { token: ta }); check(r.status === 409, 'una consulta con plano ya no admite mensajes');
    r = await A.atender('panel_consulta', { id: c.id }, { token: tp });
    check(r.body.costes.length === 5 && r.body.mensajes[0].audio && r.body.revision.aprobado, 'el panel ve la consulta entera: audio, costes y revisión');
    r = await A.atender('panel_mejora', { consulta_id: c.id, texto: 'Que pregunte la altura del techo' }, { token: tp });
    check(r.body.mejoras.length === 1, 'el panel apunta una mejora');
    r = await A.atender('panel_resumen', {}, { token: tp });
    check(r.body.consultas[0].coste_usd > 0.1 && r.body.mejoras_pendientes === 1, 'el resumen suma el coste de la consulta y las mejoras pendientes');
    const otra = await A.atender('mensaje', { texto: 'Ahora el baño' }, { token: ta });
    const nueva = await A.atender('mensaje', { texto: 'Mejor otra cosa: la cocina' }, { token: ta });
    check(B.repo.T.consultas.find((x) => x.id === otra.body.id).estado === 'cerrada' && nueva.body.estado === 'hablando', 'empezar otra obra cierra la que estaba a medias');
  }

  console.log('Rondas, rehacer, fallos y atascos');
  {
    const B = banco({ preguntasSiempre: true }); const A = B.app; const { ta } = await entrarAbuelo(B);
    let r = await A.atender('mensaje', { texto: 'Un tabique' }, { token: ta });
    r = await A.atender('mensaje', { consulta_id: r.body.id, texto: 'No lo sé' }, { token: ta });
    check(r.body.estado === 'hablando' && r.body.rondas === 2, 'segunda ronda de preguntas');
    r = await A.atender('mensaje', { consulta_id: r.body.id, texto: 'Tampoco lo sé' }, { token: ta });
    check(r.body.estado === 'ficha' && /ya no quedan rondas/.test(B.llamadas.at(-1).messages.at(-1).content.at(-1).text), 'tras dos rondas, ficha sí o sí (con supuestos)');
  }
  {
    const B = banco({ revisorRechaza: 1 }); const A = B.app; const { ta } = await entrarAbuelo(B);
    let r = await A.atender('mensaje', { texto: 'x' }, { token: ta }); r = await A.atender('mensaje', { consulta_id: r.body.id, texto: 'y' }, { token: ta });
    await A.atender('confirmar', { consulta_id: r.body.id }, { token: ta }); await B.esperar();
    const ops = B.llamadas.filter((x) => x.modelo === 'claude-opus-5-5');
    r = await A.atender('abrir', { consulta_id: r.body.id }, { token: ta });
    check(ops.length === 2 && /CORRIGE ESTO:[\s\S]*Faltan 2 placas/.test(ops[1].messages[0].content.at(-1).text), 'si el Revisor ve algo grave, el Delineante lo rehace con sus notas');
    check(r.body.estado === 'lista' && !r.body.dudas, 'la segunda versión aprobada se entrega limpia');
  }
  {
    const B = banco({ revisorRechaza: 2 }); const A = B.app; const { ta, tp } = await entrarAbuelo(B);
    let r = await A.atender('mensaje', { texto: 'x' }, { token: ta }); r = await A.atender('mensaje', { consulta_id: r.body.id, texto: 'y' }, { token: ta });
    await A.atender('confirmar', { consulta_id: r.body.id }, { token: ta }); await B.esperar();
    r = await A.atender('abrir', { consulta_id: r.body.id }, { token: ta });
    check(r.body.estado === 'lista' && r.body.dudas && r.body.dudas.includes('Faltan 2 placas'), 'si tampoco convence a la segunda, se entrega avisando de las dudas');
    check(B.llamadas.filter((x) => x.modelo === 'claude-opus-5-5').length === 2, 'nunca más de dos dibujos por consulta');
    r = await A.atender('panel_resumen', {}, { token: tp }); check(r.body.consultas[0].dudas, 'el panel marca la consulta con dudas');
  }
  {
    const B = banco({ delineanteFalla: 2 }); const A = B.app; const { ta } = await entrarAbuelo(B);
    let r = await A.atender('mensaje', { texto: 'x' }, { token: ta }); r = await A.atender('mensaje', { consulta_id: r.body.id, texto: 'y' }, { token: ta });
    await A.atender('confirmar', { consulta_id: r.body.id }, { token: ta }); await B.esperar();
    r = await A.atender('abrir', { consulta_id: r.body.id }, { token: ta });
    check(r.body.estado === 'fallo', 'si el Delineante falla dos veces, la consulta queda en fallo (y se puede ver en el panel)');
    check(B.repo.T.costes.filter((x) => x.agente === 'delineante').length === 2, 'los intentos fallidos también se apuntan si costaron algo');
  }
  {
    const B = banco({ interno: false }); const A = B.app; const { ta } = await entrarAbuelo(B);
    let r = await A.atender('mensaje', { texto: 'x' }, { token: ta }); const id = r.body.id; r = await A.atender('mensaje', { consulta_id: id, texto: 'y' }, { token: ta });
    await A.atender('confirmar', { consulta_id: id }, { token: ta });
    B.avanza(100); r = await A.atender('abrir', { consulta_id: id }, { token: ta }); check(r.body.estado === 'dibujando', 'a los 100 s sin noticias sigue esperando');
    B.avanza(120); r = await A.atender('abrir', { consulta_id: id }, { token: ta });
    check(r.body.estado === 'dibujando' && B.repo.T.consultas[0].intentos_dibujo === 2, 'atascado más de 200 s: se vuelve a lanzar el dibujo');
    B.avanza(220); r = await A.atender('estado', {}, { token: ta });
    check(B.repo.T.consultas[0].estado === 'fallo', 'atascado otra vez: se da por fallido, sin bucles');
  }
  {
    const B = banco(); const A = B.app; const { ta } = await entrarAbuelo(B);
    let r = await A.atender('mensaje', { texto: 'x' }, { token: ta }); r = await A.atender('mensaje', { consulta_id: r.body.id, texto: 'y' }, { token: ta });
    const id = r.body.id; await A.atender('confirmar', { consulta_id: id }, { token: ta });
    B.repo.T.consultas[0].estado = 'revisando'; B.repo.T.consultas[0].plano = { plano: EJEMPLOS.vestidor.plano, informe: EJEMPLOS.vestidor.informe }; B.repo.T.consultas[0].comprobacion = { ok: true, errores: [] };
    B.conf.interno = false; B.avanza(250); await A.atender('estado', {}, { token: ta });
    check(B.repo.T.consultas[0].estado === 'revisando' && B.repo.T.consultas[0].revision.reintento_revisor, 'revisión atascada: se repite solo la revisión (no se vuelve a pagar el dibujo)');
    B.avanza(250); await A.atender('estado', {}, { token: ta });
    check(B.repo.T.consultas[0].estado === 'lista' && B.repo.T.consultas[0].revision.sin_revisor, 'atascada otra vez: se entrega sin revisión, marcado en el panel');
  }

  console.log('Límites, pausa, cuaderno y limpieza');
  {
    const B = banco(); const A = B.app; const { ta, tp } = await entrarAbuelo(B);
    await A.atender('panel_ajustes', { max_dia: 1 }, { token: tp });
    const ficha = async () => { let r = await A.atender('mensaje', { texto: 'x' }, { token: ta }); return (await A.atender('mensaje', { consulta_id: r.body.id, texto: 'y' }, { token: ta })).body.id; };
    let id = await ficha(); await A.atender('confirmar', { consulta_id: id }, { token: ta }); await B.esperar();
    id = await ficha(); let r = await A.atender('confirmar', { consulta_id: id }, { token: ta });
    check(r.status === 429 && r.body.error === 'limite_dia', 'con 1 plano al día, el segundo espera a mañana');
    await A.atender('panel_ajustes', { max_dia: 10, presupuesto_usd: 0.01 }, { token: tp });
    r = await A.atender('confirmar', { consulta_id: id }, { token: ta });
    check(r.status === 429 && r.body.error === 'presupuesto', 'gastado el presupuesto del mes, no dibuja más');
    await A.atender('panel_ajustes', { pausado: true }, { token: tp });
    r = await A.atender('mensaje', { texto: 'hola' }, { token: ta }); check(r.status === 423 && r.body.error === 'pausado', 'con el rincón en pausa, avisa con calma');
    r = await A.atender('estado', {}, { token: ta }); check(r.body.pausado === true, 'el rincón sabe que está en pausa');
    await A.atender('panel_ajustes', { pausado: false, presupuesto_usd: 600 }, { token: tp }).then((x) => check(x.status === 400, 'presupuesto por encima de 500 $, rechazado'));
    check(B.repo.T.ajustes.pausado === true, 'un ajuste rechazado no cambia nada');
    await A.atender('panel_ajustes', { pausado: false, presupuesto_usd: 15 }, { token: tp });
    await A.atender('mensaje', { audio: audio() }, { token: ta });
    r = await A.atender('mensaje', { audio: audio('x') }, { token: ta });
    check(r.status === 400 && r.body.error === 'no_te_oi', 'si el audio llega vacío, pide repetirlo');
    check(![...B.archivos.A.keys()].some((k) => k.startsWith('audios/') && !B.repo.T.mensajes.some((m) => m.audio_path === k)), 'y no deja el audio vacío guardado sin dueño');
    r = await A.atender('panel_cuaderno_guardar', { clave: 'Altura de techos', valor: '2,52 m' }, { token: tp });
    r = await A.atender('panel_cuaderno_guardar', { clave: 'altura de TECHOS', valor: '2,55 m' }, { token: tp });
    check(r.body.cuaderno.filter((x) => /techos/i.test(x.clave)).length === 1 && r.body.cuaderno.some((x) => x.valor === '2,55 m'), 'el cuaderno no repite datos: corrige el que ya estaba');
    const nAud = [...B.archivos.A.keys()].filter((k) => k.startsWith('audios/')).length;
    B.avanza(31 * 86400); await A.atender('estado', {}, { token: ta }); await B.esperar();
    check(nAud > 0 && [...B.archivos.A.keys()].filter((k) => k.startsWith('audios/')).length === 0 && B.repo.T.mensajes.every((m) => !m.audio_path), 'a los 30 días se borran los audios (el texto se queda)');
  }

  console.log('Comprobador de planos y costes');
  {
    for (const k of Object.keys(EJEMPLOS)) check(comprobar(EJEMPLOS[k].plano, EJEMPLOS[k].informe).ok, `el ejemplo «${k}» pasa la comprobación`);
    const v = clon(EJEMPLOS.vestidor);
    v.plano.huecos[2].desde = 300; check(comprobar(v.plano, v.informe).errores.some((e) => /no cabe/.test(e)), 'detecta un hueco que no cabe en su muro');
    v.plano.huecos[2].desde = 210; v.plano.huecos[2].ancho = 30; check(comprobar(v.plano, v.informe).errores.some((e) => /ancho raro/.test(e)), 'detecta una puerta de 30 cm');
    const b = clon(EJEMPLOS.bano); b.plano.muros[4].posible_carga = true;
    check(comprobar(b.plano, b.informe).errores.some((e) => /carga/.test(e)), 'derribar un muro que puede ser de carga exige el aviso «importante»');
    b.informe.avisos.unshift({ nivel: 'importante', texto: 'Antes de derribar, que lo vea un aparejador: puede ser de carga.' });
    check(comprobar(b.plano, b.informe).ok, 'con el aviso, pasa');
    const b2 = clon(EJEMPLOS.bano); b2.informe.avisos = []; b2.informe.supuestos = [];
    check(comprobar(b2.plano, b2.informe).errores.some((e) => /supuestas/.test(e)), 'medidas supuestas sin aviso de comprobarlas: rechazado');
    const v2 = clon(EJEMPLOS.vestidor); v2.plano.huecos.push({ muro_id: 'm9', tipo: 'paso', desde: 0, ancho: 80, bisagra: 'ninguna', hacia: 'un_lado', nuevo: true });
    check(comprobar(v2.plano, v2.informe).errores.some((e) => /no existe/.test(e)), 'hueco en un muro que no existe: rechazado');
    check(Math.abs(costeUsd('claude-opus-5-5', { input_tokens: 2000, output_tokens: 7000, cache_read_input_tokens: 3000 }) - 0.1486) < 1e-6, 'coste de un dibujo de Opus: 0,1486 $');
    check(costeUsd('claude-haiku-5-5', { input_tokens: 4000, output_tokens: 600 }) < 0.001, 'una pregunta del Capataz cuesta menos de una décima de céntimo');
    // los esquemas cumplen las reglas de las salidas estructuradas
    const revisa = (s, ruta) => { if (s.type === 'object') { if (s.additionalProperties !== false) return ruta; for (const k of Object.keys(s.properties)) { if (!s.required.includes(k)) return ruta + '.' + k; const r = revisa(s.properties[k], ruta + '.' + k); if (r) return r; } }
      if (s.type === 'array') return revisa(s.items, ruta + '[]'); if (s.anyOf) for (const x of s.anyOf) { const r = revisa(x, ruta); if (r) return r; } if (s.oneOf) return ruta + ' oneOf'; return null; };
    for (const k of ['CAPATAZ', 'DELINEANTE', 'REVISOR']) check(revisa(S[k], k) === null, `el esquema ${k} cumple las reglas de la API (todo obligatorio, sin propiedades sueltas)`);
  }

  if (process.env.SOLO === 'logica') return fin();
  await require('./test-abuelo-web.js')({ check });
  fin();
  function fin() { console.log(`\n${oks} bien, ${fails} mal`); process.exit(fails ? 1 : 0); }
})().catch((e) => { console.error(e); process.exit(1); });
