// Servidor de mentira para el modo de prueba (?demo=1): mismas respuestas que la Edge Function,
// sin IA ni red. Código del abuelo: 1234 · clave del panel: demo.
import { EJEMPLOS } from './ejemplos.js';

const clon = (o) => JSON.parse(JSON.stringify(o));
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

export function crearDemo({ rapido = false, semilla = false } = {}) {
  const T = { ajustes: { pin: '1234', max_dia: 10, presupuesto_usd: 15, esfuerzo: 'medium', pausado: false }, consultas: [], mejoras: [], intentos: 0,
    cuaderno: [{ id: 1, clave: 'Altura de techos', valor: '2,50 m (sin medir)', origen: 'panel' }] };
  let n = 0;
  const ms = (x) => (rapido ? Math.min(x, 60) : x);
  const tiempoDibujo = rapido ? 900 : 6000;

  const vista = (c, panel) => {
    const dur = Date.now() - (c.empezado || 0);
    if (c.estado === 'dibujando' && dur > tiempoDibujo / 2) c.estado = 'revisando';
    if (c.estado === 'revisando' && dur > tiempoDibujo) { c.estado = 'lista'; const e = EJEMPLOS[c.ejemplo]; c.plano = clon(e.plano); c.informe = clon(e.informe); }
    const v = { id: c.id, creada: c.creada, estado: c.estado, titulo: c.titulo, ficha: c.ficha, plano: c.plano || null, informe: c.informe || null,
      dudas: null, valoracion: c.valoracion || null, rondas: c.rondas, mensajes: clon(c.mensajes) };
    if (panel) Object.assign(v, { costes: c.costes, mejoras: T.mejoras.filter((m) => m.consulta_id === c.id), revision: c.plano ? { aprobado: true, problemas: [] } : null, comprobacion: c.plano ? { ok: true, errores: [], avisos: [] } : null, intentos_dibujo: c.plano ? 1 : 0, version_prompts: 'demo' });
    return v;
  };
  if (semilla) { // una obra ya terminada, para enseñar el panel
    const e = EJEMPLOS.vestidor, hace = (h) => new Date(Date.now() - h * 3600e3).toISOString();
    T.consultas.push({ id: 'demo-0', creada: hace(26), estado: 'lista', titulo: e.ficha.titulo, ficha: clon(e.ficha), rondas: 1, ejemplo: 'vestidor', valoracion: 'si',
      plano: clon(e.plano), informe: clon(e.informe), empezado: Date.now() - 864e5,
      mensajes: [
        { id: 1, creado: hace(26), autor: 'abuelo', texto: 'Quiero hacer un vestidor al fondo del dormitorio con un tabique de pladur y una puerta.', preguntas: null, fotos: [] },
        { id: 2, creado: hace(26), autor: 'aparejador', texto: 'Muy bien. Antes de dibujarlo, dime un par de cosas.', preguntas: [{ texto: '¿Cuánto mide el dormitorio?', respuestas_rapidas: ['3,80 × 3,20', 'No lo sé'] }], fotos: [] },
        { id: 3, creado: hace(26), autor: 'abuelo', texto: '3,80 por 3,20, y el tabique a 2,60 de la pared de la izquierda.', preguntas: null, fotos: [] },
        { id: 4, creado: hace(26), autor: 'aparejador', texto: 'Ya lo tengo. Te lo resumo y me dices si lo he entendido bien.', preguntas: null, fotos: [] }],
      costes: [{ agente: 'transcripcion', modelo: 'groq/whisper-large-v3', entrada: 0, cache_leida: 0, salida: 0, usd: 0, segundos: 1.1 }, { agente: 'capataz', modelo: 'claude-haiku-5-5', entrada: 4100, cache_leida: 1800, salida: 620, usd: 0.0008, segundos: 2.1 },
        { agente: 'capataz', modelo: 'claude-haiku-5-5', entrada: 4600, cache_leida: 1800, salida: 900, usd: 0.0009, segundos: 2.6 }, { agente: 'delineante', modelo: 'claude-opus-5-5', entrada: 2100, cache_leida: 3000, salida: 7200, usd: 0.1530, segundos: 74 },
        { agente: 'revisor', modelo: 'claude-sonnet-5-5', entrada: 9000, cache_leida: 0, salida: 900, usd: 0.027, segundos: 12 }] });
  }
  const respuesta = (status, body) => ({ status, body });
  const fallo = (status, error, mensaje, extra = {}) => respuesta(status, { error, mensaje, ...extra });

  async function atender(accion, d, { token } = {}) {
    await espera(ms(350));
    const abuelo = token === 'demo-abuelo', panel = token === 'demo-panel';
    switch (accion) {
      case 'entrar':
        if (T.intentos >= 5) return fallo(429, 'bloqueado', 'Demasiados intentos. Espera 15 minutos.');
        if (String(d.pin) !== T.ajustes.pin) { T.intentos++; return fallo(401, 'codigo', 'Ese código no es.', { quedan: 5 - T.intentos }); }
        T.intentos = 0; return respuesta(200, { token: 'demo-abuelo' });
      case 'panel_entrar':
        return d.clave === 'demo' ? respuesta(200, { token: 'demo-panel' }) : fallo(401, 'clave', 'Esa clave no es.');
    }
    if (accion.startsWith('panel_') ? !panel : !abuelo) return fallo(401, 'sesion', 'Hace falta entrar otra vez.');
    switch (accion) {
      case 'estado': {
        const enCurso = T.consultas.find((c) => ['hablando', 'ficha', 'dibujando', 'revisando'].includes(c.estado));
        return respuesta(200, { pausado: T.ajustes.pausado, en_curso: enCurso ? vista(enCurso) : null,
          historial: [...T.consultas].reverse().map((c) => { vista(c); return { id: c.id, titulo: c.titulo || 'Obra sin nombre', estado: c.estado, creada: c.creada, tiene_plano: !!c.plano }; }) });
      }
      case 'abrir': { const c = T.consultas.find((x) => x.id === d.consulta_id); return c ? respuesta(200, vista(c)) : fallo(404, 'no_existe', 'Esa consulta no existe.'); }
      case 'mensaje': {
        if (T.ajustes.pausado) return fallo(423, 'pausado', 'El Aparejador está descansando. Alejandro lo vuelve a encender desde su panel.');
        let c = d.consulta_id && T.consultas.find((x) => x.id === d.consulta_id);
        if (!c) {
          for (const x of T.consultas) if (['hablando', 'ficha'].includes(x.estado)) x.estado = 'cerrada';
          c = { id: 'demo-' + (++n), creada: new Date().toISOString(), estado: 'hablando', titulo: null, ficha: null, rondas: 0, mensajes: [], costes: [], ejemplo: 'vestidor' };
          T.consultas.push(c);
        }
        await espera(ms(900));
        let texto = String(d.texto || '').trim();
        if (d.audio) texto = [texto, c.mensajes.length ? 'Pues mira, eso, como te he dicho.' : 'Quiero hacer un vestidor al fondo del dormitorio con un tabique de pladur y una puerta.'].filter(Boolean).join('\n');
        if (/baño|bañera|ducha/i.test(texto) && !c.mensajes.length) c.ejemplo = 'bano';
        const fotos = (d.fotos || []).map((f) => URL.createObjectURL(f));
        c.mensajes.push({ id: c.mensajes.length + 1, creado: new Date().toISOString(), autor: 'abuelo', texto: texto || '(foto)', preguntas: null, fotos });
        const e = EJEMPLOS[c.ejemplo];
        if (c.rondas === 0 && c.estado === 'hablando') {
          c.rondas = 1; c.ficha = { ...clon(e.ficha), medidas: [] };
          const preguntas = c.ejemplo === 'bano'
            ? [{ texto: '¿Cuánto mide el baño de largo y de fondo?', respuestas_rapidas: ['2,40 × 1,70', 'No lo sé'] }, { texto: '¿Qué plato quieres poner?', respuestas_rapidas: ['120 × 80', '100 × 80', 'No lo sé'] }]
            : [{ texto: '¿Cuánto mide el dormitorio de largo y de fondo?', respuestas_rapidas: ['3,80 × 3,20', 'No lo sé'] },
              { texto: '¿A qué distancia de la pared izquierda va el tabique?', respuestas_rapidas: ['2,60 m', 'No lo sé'] },
              { texto: '¿La puerta del vestidor, junto a qué pared?', respuestas_rapidas: ['Pasillo', 'Ventana', 'Me da igual'] }];
          c.mensajes.push({ id: c.mensajes.length + 1, creado: new Date().toISOString(), autor: 'aparejador', texto: 'Muy bien. Antes de dibujarlo, dime un par de cosas.', preguntas, fotos: [] });
        } else {
          c.estado = 'ficha'; c.ficha = clon(e.ficha); c.titulo = c.ficha.titulo;
          c.mensajes.push({ id: c.mensajes.length + 1, creado: new Date().toISOString(), autor: 'aparejador', texto: 'Ya lo tengo. Te lo resumo y me dices si lo he entendido bien.', preguntas: null, fotos: [] });
        }
        c.costes.push({ agente: 'capataz', modelo: 'claude-haiku-5-5', usd: 0.0008, segundos: 2.1 });
        return respuesta(200, vista(c));
      }
      case 'confirmar': {
        const c = T.consultas.find((x) => x.id === d.consulta_id);
        if (!c || c.estado !== 'ficha') return fallo(409, 'sin_ficha', 'Aún no tengo la obra clara para dibujarla.');
        c.estado = 'dibujando'; c.empezado = Date.now();
        c.costes.push({ agente: 'delineante', modelo: 'claude-opus-5-5', usd: 0.17, segundos: 70 }, { agente: 'revisor', modelo: 'claude-sonnet-5-5', usd: 0.03, segundos: 12 });
        return respuesta(200, vista(c));
      }
      case 'valorar': { const c = T.consultas.find((x) => x.id === d.consulta_id); c.valoracion = d.valor; return respuesta(200, { ok: true }); }
      // ── panel ──
      case 'panel_resumen': return respuesta(200, resumen());
      case 'panel_consulta': { const c = T.consultas.find((x) => x.id === d.id); return c ? respuesta(200, vista(c, true)) : fallo(404, 'no_existe', 'Esa consulta no existe.'); }
      case 'panel_mejora': T.mejoras.unshift({ id: T.mejoras.length + 1, consulta_id: d.consulta_id || null, texto: d.texto, hecha: false, creado: new Date().toISOString() }); return respuesta(200, { mejoras: T.mejoras });
      case 'panel_mejoras': return respuesta(200, { mejoras: T.mejoras });
      case 'panel_mejora_hecha': { const m = T.mejoras.find((x) => x.id === d.id); if (m) m.hecha = !!d.hecha; return respuesta(200, { mejoras: T.mejoras }); }
      case 'panel_cuaderno': return respuesta(200, { cuaderno: T.cuaderno });
      case 'panel_cuaderno_guardar': {
        if (d.id) Object.assign(T.cuaderno.find((x) => x.id === d.id), { clave: d.clave, valor: d.valor });
        else T.cuaderno.push({ id: Date.now(), clave: d.clave, valor: d.valor, origen: 'panel' });
        return respuesta(200, { cuaderno: T.cuaderno });
      }
      case 'panel_cuaderno_borrar': T.cuaderno = T.cuaderno.filter((x) => x.id !== d.id); return respuesta(200, { cuaderno: T.cuaderno });
      case 'panel_ajustes': {
        if (d.pin && !/^\d{4}$/.test(d.pin)) return fallo(400, 'pin', 'El código tiene que ser de 4 cifras.');
        if (d.pin) T.ajustes.pin = d.pin;
        for (const k of ['max_dia', 'presupuesto_usd', 'esfuerzo', 'pausado']) if (d[k] !== undefined) T.ajustes[k] = d[k];
        return respuesta(200, resumen());
      }
      case 'panel_salir': return respuesta(200, { ok: true });
    }
    return fallo(404, 'accion', 'Acción desconocida.');
  }

  function resumen() {
    const todas = T.consultas.map((c) => { vista(c); return c; });
    const gasto = todas.reduce((a, c) => a + c.costes.reduce((x, y) => x + y.usd, 0), 0);
    return {
      ajustes: { tiene_codigo: true, max_dia: T.ajustes.max_dia, presupuesto_usd: T.ajustes.presupuesto_usd, esfuerzo: T.ajustes.esfuerzo, pausado: T.ajustes.pausado },
      cuentas: { gasto_mes: gasto, gasto_hoy: gasto, planos_hoy: todas.filter((c) => c.plano).length, consultas_mes: todas.length, planos_mes: todas.filter((c) => c.plano).length,
        por_agente: { capataz: 0.002, delineante: 0.17 * todas.filter((c) => c.empezado).length, revisor: 0.03 * todas.filter((c) => c.empezado).length },
        valoraciones: todas.reduce((a, c) => { if (c.valoracion) a[c.valoracion] = (a[c.valoracion] || 0) + 1; return a; }, {}), alertas: 0 },
      intentos_fallidos_24h: T.intentos, mejoras_pendientes: T.mejoras.filter((m) => !m.hecha).length, version_prompts: 'demo',
      consultas: [...todas].reverse().map((c) => ({ id: c.id, creada: c.creada, titulo: c.titulo, estado: c.estado, valoracion: c.valoracion || null,
        coste_usd: c.costes.reduce((x, y) => x + y.usd, 0), version_prompts: 'demo', dudas: false, intentos_dibujo: c.empezado ? 1 : 0 })),
    };
  }

  return { atender, T };
}
