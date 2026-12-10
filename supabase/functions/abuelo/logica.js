// Lógica del Rincón del Abuelo, sin nada propio de Deno ni de Supabase: todo lo de fuera llega en «deps»
// (base de datos, archivos, IA, transcripción, reloj). Así se prueba entera en Node con piezas de mentira
// (tools/test-abuelo.js) y index.ts solo la conecta.

import * as P from './prompts.js';
import * as S from './esquemas.js';
import { comprobar } from './comprobar.js';
import { MODELOS, costeUsd } from './costes.js';
import { contenido } from './claude.js';

export const LIMITES = {
  rondas: 2,                 // rondas de preguntas antes de la ficha
  intentosDibujo: 2,         // el Delineante puede rehacer el plano una vez
  atascoSeg: 200,            // un dibujo sin novedad en 200 s se da por muerto (la función vive 150 s como mucho)
  fallosCodigo: 5,           // intentos de código antes del bloqueo
  bloqueoMin: 15,
  mensajesPorConsulta: 30,
  fotosPorMensaje: 4,
  fotosAlDelineante: 4,
  bytesAudio: 10 * 1024 * 1024,
  bytesFoto: 4 * 1024 * 1024,
  diasAudio: 30,
  sesionAbueloDias: 365,
  sesionPanelDias: 30,
};

const ABIERTOS = ['hablando', 'ficha'];
const EN_MARCHA = ['dibujando', 'revisando'];

// ── utilidades de cifrado (WebCrypto: igual en Deno y en Node) ───────────────
const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
export async function sha256(texto) { return hex(await crypto.subtle.digest('SHA-256', enc.encode(texto))); }
export async function pbkdf2(pin, salHex) {
  const k = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits']);
  const sal = new Uint8Array(salHex.match(/../g).map((h) => parseInt(h, 16)));
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: 120000 }, k, 256));
}
export function aleatorio(bytes = 32) { const a = new Uint8Array(bytes); crypto.getRandomValues(a); return hex(a); }
export function igual(a, b) { // comparación en tiempo constante de dos textos hex del mismo largo
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0;
}

class Fallo extends Error { constructor(codigo, mensaje, status = 400, extra = {}) { super(mensaje); this.codigo = codigo; this.status = status; this.extra = extra; } }

export function crearApp(deps) {
  const { repo, archivos, ia, secretos } = deps;
  const ahora = deps.ahora || (() => new Date());
  const iso = (d) => d.toISOString();
  const haceSeg = (s) => new Date(ahora().getTime() - s * 1000);
  const enSegundoPlano = deps.enSegundoPlano || ((p) => p.catch(() => {}));
  const log = deps.log || (() => {});

  // ── sesiones y códigos ────────────────────────────────────────────────────
  async function bloqueado(tipo) {
    const n = await repo.intentosRecientes(tipo, iso(haceSeg(LIMITES.bloqueoMin * 60)));
    return n >= LIMITES.fallosCodigo;
  }
  async function nuevaSesion(tipo, dias) {
    const token = aleatorio(32);
    await repo.crearSesion(await sha256(token), tipo, iso(new Date(ahora().getTime() + dias * 86400000)));
    return token;
  }
  async function exigeSesion(token, tipo) {
    if (!token || !(await repo.sesionValida(await sha256(token), tipo, iso(ahora())))) throw new Fallo('sesion', 'Hace falta entrar otra vez.', 401);
  }

  async function entrar({ pin }) {
    if (await bloqueado('abuelo')) throw new Fallo('bloqueado', `Demasiados intentos. Espera ${LIMITES.bloqueoMin} minutos.`, 429);
    const aj = await repo.ajustes();
    if (!aj.pin_hash) throw new Fallo('sin_codigo', 'Aún no hay código. Alejandro lo pone desde su panel.', 409);
    if (!/^\d{4}$/.test(String(pin || '')) || !igual(await pbkdf2(String(pin), aj.pin_sal), aj.pin_hash)) {
      await repo.apuntarIntento('abuelo');
      const usados = await repo.intentosRecientes('abuelo', iso(haceSeg(LIMITES.bloqueoMin * 60)));
      throw new Fallo('codigo', 'Ese código no es.', 401, { quedan: Math.max(0, LIMITES.fallosCodigo - usados) });
    }
    await repo.borrarIntentos('abuelo');
    return { token: await nuevaSesion('abuelo', LIMITES.sesionAbueloDias) };
  }

  async function panelEntrar({ clave }) {
    if (!secretos.clavePanel) throw new Fallo('sin_panel', 'Falta el secreto ABUELO_CLAVE_PANEL en Supabase.', 409);
    if (await bloqueado('panel')) throw new Fallo('bloqueado', `Demasiados intentos. Espera ${LIMITES.bloqueoMin} minutos.`, 429);
    if (!igual(await sha256(String(clave || '')), await sha256(secretos.clavePanel))) {
      await repo.apuntarIntento('panel');
      throw new Fallo('clave', 'Esa clave no es.', 401);
    }
    await repo.borrarIntentos('panel');
    return { token: await nuevaSesion('panel', LIMITES.sesionPanelDias) };
  }

  // ── consultas ─────────────────────────────────────────────────────────────
  async function consultaCompleta(id, { paraPanel = false } = {}) {
    const c = await repo.consulta(id);
    if (!c) throw new Fallo('no_existe', 'Esa consulta no existe.', 404);
    const mensajes = await repo.mensajes(id);
    const firmar = async (p) => (p ? await archivos.urlFirmada(p, 3600).catch(() => null) : null);
    const ms = [];
    for (const m of mensajes) {
      ms.push({
        id: m.id, creado: m.creado, autor: m.autor, texto: m.texto,
        preguntas: m.datos && m.datos.tipo === 'preguntas' ? m.datos.preguntas : null,
        fotos: await Promise.all((m.fotos || []).map(firmar)),
        ...(paraPanel ? { datos: m.datos, audio: await firmar(m.audio_path) } : {}),
      });
    }
    const base = {
      id: c.id, creada: c.creada, estado: c.estado, titulo: c.titulo, ficha: c.ficha,
      plano: c.plano ? c.plano.plano : null, informe: c.plano ? c.plano.informe : null,
      dudas: c.revision && c.revision.dudas ? c.revision.dudas : null,
      valoracion: c.valoracion, mensajes: ms, rondas: c.rondas,
    };
    if (!paraPanel) return base;
    return { ...base, comprobacion: c.comprobacion, revision: c.revision, intentos_dibujo: c.intentos_dibujo,
      version_prompts: c.version_prompts, costes: await repo.costesDe(id), mejoras: await repo.mejoras({ consultaId: id }) };
  }

  async function apuntarCoste(consultaId, agente, modelo, usage, segundos) {
    await repo.apuntarCoste({
      consulta_id: consultaId, agente, modelo,
      entrada: usage.input_tokens || 0, cache_leida: usage.cache_read_input_tokens || 0,
      cache_escrita: usage.cache_creation_input_tokens || 0, salida: usage.output_tokens || 0,
      segundos: Math.round((segundos || 0) * 100) / 100, usd: costeUsd(modelo, usage),
    });
  }
  // un fallo de la IA también se paga: se apunta lo que se sepa
  async function apuntarFallo(consultaId, agente, modelo, e) {
    if (e && e.detalle && e.detalle.usage) await apuntarCoste(consultaId, agente, modelo, e.detalle.usage, e.detalle.segundos);
  }

  async function imagen(path) {
    const { bytes, tipo } = await archivos.bajar(path);
    return { tipo: tipo || 'image/jpeg', base64: aBase64(bytes) };
  }

  // historial de la consulta en formato de la API: el abuelo es «user», el Aparejador «assistant» (su JSON)
  async function historialCapataz(consultaId, rondas) {
    const ms = await repo.mensajes(consultaId);
    const turnos = [];
    for (const m of ms) {
      const rol = m.autor === 'abuelo' ? 'user' : 'assistant';
      let bloques;
      if (rol === 'user') bloques = contenido(m.texto, await Promise.all((m.fotos || []).map(imagen)));
      else bloques = [{ type: 'text', text: JSON.stringify(m.datos || { decir: m.texto }) }];
      const ult = turnos[turnos.length - 1];
      if (ult && ult.role === rol) ult.content.push(...bloques); else turnos.push({ role: rol, content: bloques });
    }
    while (turnos.length && turnos[0].role !== 'user') turnos.shift();
    const ultimo = turnos[turnos.length - 1];
    if (ultimo && ultimo.role === 'user') ultimo.content.push({ type: 'text', text: P.notaRonda(rondas, LIMITES.rondas) });
    return turnos;
  }

  async function mensaje({ consulta_id, texto, audio, fotos = [] }) {
    const aj = await repo.ajustes();
    if (aj.pausado) throw new Fallo('pausado', 'El Aparejador está descansando. Alejandro lo vuelve a encender desde su panel.', 423);
    fotos = (fotos || []).filter(Boolean);
    if (fotos.length > LIMITES.fotosPorMensaje) throw new Fallo('fotos', `Como mucho ${LIMITES.fotosPorMensaje} fotos de cada vez.`);
    if (audio && audio.size > LIMITES.bytesAudio) throw new Fallo('audio', 'El audio es demasiado largo.');
    for (const f of fotos) if (f.size > LIMITES.bytesFoto) throw new Fallo('fotos', 'Una foto es demasiado grande.');
    texto = String(texto || '').trim().slice(0, 4000);
    if (!texto && !audio && !fotos.length) throw new Fallo('vacio', 'No ha llegado nada. Vuelve a intentarlo.');

    let c = consulta_id ? await repo.consulta(consulta_id) : null;
    if (consulta_id && !c) throw new Fallo('no_existe', 'Esa consulta no existe.', 404);
    if (c && !ABIERTOS.includes(c.estado)) throw new Fallo('cerrada', 'Esta consulta ya tiene plano. Empieza una nueva.', 409);
    if (!c) {
      c = await repo.crearConsulta({ estado: 'hablando', version_prompts: P.VERSION });
      await repo.cerrarAbiertas(c.id);
    }
    if ((await repo.mensajes(c.id)).length >= LIMITES.mensajesPorConsulta) throw new Fallo('larga', 'Esta consulta ya es muy larga. Empieza una nueva.', 409);

    const marca = ahora().getTime();
    let audioPath = null;
    if (audio) {
      const ext = /mp4|m4a|aac/.test(audio.type || '') ? 'm4a' : /ogg/.test(audio.type || '') ? 'ogg' : 'webm';
      audioPath = `audios/${c.id}/${marca}.${ext}`;
      const [, tr] = await Promise.all([
        archivos.subir(audioPath, audio, audio.type || 'audio/webm'),
        ia.transcribir({ archivo: audio }).catch((e) => { log('transcripción', e.message); return null; }),
      ]);
      const tirar = () => archivos.borrar([audioPath]).catch(() => {});
      if (!tr) { await tirar(); throw new Fallo('transcripcion', 'No he podido escuchar el audio. Prueba otra vez o escríbelo.', 502); }
      await repo.apuntarCoste({ consulta_id: c.id, agente: 'transcripcion', modelo: 'groq/whisper-large-v3', entrada: 0, cache_leida: 0, cache_escrita: 0, salida: 0, segundos: Math.round(tr.segundos * 100) / 100, usd: 0 });
      if (!tr.texto && !texto && !fotos.length) { await tirar(); throw new Fallo('no_te_oi', 'No te he oído bien. ¿Lo repites un poco más cerca del móvil?'); }
      texto = [texto, tr.texto].filter(Boolean).join('\n');
    }
    const rutasFotos = [];
    for (let i = 0; i < fotos.length; i++) {
      const p = `fotos/${c.id}/${marca}-${i}.jpg`;
      await archivos.subir(p, fotos[i], fotos[i].type || 'image/jpeg');
      rutasFotos.push(p);
    }
    await repo.crearMensaje({ consulta_id: c.id, autor: 'abuelo', texto: texto || '(foto)', audio_path: audioPath, fotos: rutasFotos });

    // el Capataz
    const cuaderno = await repo.cuaderno();
    const system = [{ type: 'text', text: P.CAPATAZ }, { type: 'text', text: P.textoCuaderno(cuaderno), cache_control: { type: 'ephemeral' } }];
    let r;
    try {
      r = await ia.claude({ modelo: MODELOS.capataz, system, messages: await historialCapataz(c.id, c.rondas), schema: S.CAPATAZ, esfuerzo: 'medium', maxTokens: 8000 });
    } catch (e) {
      await apuntarFallo(c.id, 'capataz', MODELOS.capataz, e);
      log('capataz', e.message);
      throw new Fallo('ia', 'Me he liado un momento. ¿Me lo repites?', 502);
    }
    await apuntarCoste(c.id, 'capataz', MODELOS.capataz, r.usage, r.segundos);
    const d = r.json;
    if (d.tipo === 'preguntas') d.preguntas = (d.preguntas || []).slice(0, 3);
    else d.preguntas = [];
    const yaNoPregunta = c.rondas >= LIMITES.rondas;
    const tipo = d.tipo === 'ficha' || yaNoPregunta ? 'ficha' : 'preguntas';
    d.tipo = tipo;
    if (tipo === 'ficha') d.preguntas = [];
    await repo.crearMensaje({ consulta_id: c.id, autor: 'aparejador', texto: d.decir || '', datos: d, fotos: [] });
    for (const it of (d.cuaderno || []).slice(0, 10)) {
      if (it.clave && it.valor) await repo.guardarCuaderno({ clave: it.clave.slice(0, 120), valor: it.valor.slice(0, 600), origen: 'abuelo' });
    }
    await repo.actualizarConsulta(c.id, {
      estado: tipo === 'ficha' ? 'ficha' : 'hablando',
      rondas: c.rondas + (tipo === 'preguntas' ? 1 : 0),
      ficha: d.ficha, titulo: (d.ficha && d.ficha.titulo) || c.titulo, actualizada: iso(ahora()),
    });
    return consultaCompleta(c.id);
  }

  async function confirmar({ consulta_id }) {
    const aj = await repo.ajustes();
    if (aj.pausado) throw new Fallo('pausado', 'El Aparejador está descansando. Alejandro lo vuelve a encender desde su panel.', 423);
    const c = await repo.consulta(consulta_id);
    if (!c) throw new Fallo('no_existe', 'Esa consulta no existe.', 404);
    if (EN_MARCHA.includes(c.estado)) return consultaCompleta(c.id);
    if (c.estado !== 'ficha' || !c.ficha) throw new Fallo('sin_ficha', 'Aún no tengo la obra clara para dibujarla.', 409);
    const cu = await repo.cuentas();
    if (cu.planos_hoy >= aj.max_dia) throw new Fallo('limite_dia', `Hoy ya he dibujado ${cu.planos_hoy} planos. Mañana seguimos.`, 429);
    if (Number(cu.gasto_mes) >= Number(aj.presupuesto_usd)) throw new Fallo('presupuesto', 'Este mes ya no me quedan planos. Avísale a Alejandro.', 429);
    const ok = await repo.actualizarConsulta(c.id, {
      estado: 'dibujando', dibujo_empezado: iso(ahora()), actualizada: iso(ahora()), intentos_dibujo: 1,
      notas_rehacer: null, plano: null, revision: null, comprobacion: null,
    }, { siEstado: 'ficha' });
    if (ok) enSegundoPlano(deps.llamarInterno('_dibujar', c.id));
    return consultaCompleta(c.id);
  }

  // ── el dibujo, en segundo plano (cada paso en su propia llamada a la función) ─────────────
  async function dibujar({ consulta_id }) {
    const c = await repo.consulta(consulta_id);
    if (!c || c.estado !== 'dibujando') return { nada: true };
    const aj = await repo.ajustes();
    const ms = await repo.mensajes(c.id);
    const fotos = ms.flatMap((m) => m.fotos || []).slice(-LIMITES.fotosAlDelineante);
    const charla = ms.filter((m) => m.autor === 'abuelo').map((m) => `- ${m.texto}`).join('\n');
    const partes = [
      'FICHA CONFIRMADA:\n' + JSON.stringify(c.ficha, null, 1),
      P.textoCuaderno(await repo.cuaderno()),
      'LO QUE HA DICHO ÉL (transcrito):\n' + charla,
    ];
    if (fotos.length) partes.push(`Van ${fotos.length} foto(s) o croquis que ha mandado él.`);
    if (c.notas_rehacer && c.plano) partes.push('TU VERSIÓN ANTERIOR:\n' + JSON.stringify(c.plano) + '\n\nCORRIGE ESTO:\n' + c.notas_rehacer);
    let r;
    try {
      r = await ia.claude({
        modelo: MODELOS.delineante,
        system: [{ type: 'text', text: P.DELINEANTE, cache_control: { type: 'ephemeral' } }],
        messages: [{ role: 'user', content: contenido(partes.join('\n\n'), await Promise.all(fotos.map(imagen))) }],
        schema: S.DELINEANTE, esfuerzo: aj.esfuerzo || 'medium', maxTokens: 32000,
      });
    } catch (e) {
      await apuntarFallo(c.id, 'delineante', MODELOS.delineante, e);
      log('delineante', e.message);
      return reintentarOFallar(c, 'El dibujante falló: ' + e.message);
    }
    await apuntarCoste(c.id, 'delineante', MODELOS.delineante, r.usage, r.segundos);
    const comp = comprobar(r.json.plano, r.json.informe);
    const ok = await repo.actualizarConsulta(c.id, { plano: r.json, comprobacion: comp, estado: 'revisando', actualizada: iso(ahora()) }, { siEstado: 'dibujando' });
    if (ok) enSegundoPlano(deps.llamarInterno('_revisar', c.id));
    return { ok: true };
  }

  async function revisar({ consulta_id }) {
    const c = await repo.consulta(consulta_id);
    if (!c || c.estado !== 'revisando' || !c.plano) return { nada: true };
    const comp = c.comprobacion || comprobar(c.plano.plano, c.plano.informe);
    let rev;
    try {
      const r = await ia.claude({
        modelo: MODELOS.revisor,
        system: [{ type: 'text', text: P.REVISOR, cache_control: { type: 'ephemeral' } }],
        messages: [{ role: 'user', content: [{ type: 'text', text:
          'FICHA:\n' + JSON.stringify(c.ficha) + '\n\nPLANO E INFORME:\n' + JSON.stringify(c.plano) +
          '\n\nCOMPROBACIÓN AUTOMÁTICA:\n' + JSON.stringify(comp) }] }],
        schema: S.REVISOR, esfuerzo: 'medium', maxTokens: 12000,
      });
      await apuntarCoste(c.id, 'revisor', MODELOS.revisor, r.usage, r.segundos);
      rev = r.json;
    } catch (e) {
      await apuntarFallo(c.id, 'revisor', MODELOS.revisor, e);
      log('revisor', e.message);
      rev = { aprobado: comp.ok, problemas: [], notas_para_delineante: '', sin_revisor: true };
    }
    const graves = (rev.problemas || []).filter((p) => p.gravedad === 'grave').map((p) => p.texto);
    const bien = comp.ok && rev.aprobado && !graves.length;
    if (bien) {
      await repo.actualizarConsulta(c.id, { estado: 'lista', revision: rev, actualizada: iso(ahora()) }, { siEstado: 'revisando' });
      return { ok: true };
    }
    const notas = [...comp.errores, ...graves, rev.notas_para_delineante].filter(Boolean).join('\n');
    if (c.intentos_dibujo < LIMITES.intentosDibujo) {
      const ok = await repo.actualizarConsulta(c.id, {
        estado: 'dibujando', revision: rev, notas_rehacer: notas, intentos_dibujo: c.intentos_dibujo + 1,
        dibujo_empezado: iso(ahora()), actualizada: iso(ahora()),
      }, { siEstado: 'revisando' });
      if (ok) enSegundoPlano(deps.llamarInterno('_dibujar', c.id));
      return { rehacer: true };
    }
    // segunda vez con dudas: se entrega, avisando
    await repo.actualizarConsulta(c.id, { estado: 'lista', revision: { ...rev, dudas: [...comp.errores, ...graves] }, actualizada: iso(ahora()) }, { siEstado: 'revisando' });
    return { ok: true, dudas: true };
  }

  async function reintentarOFallar(c, motivo) {
    if (c.intentos_dibujo < LIMITES.intentosDibujo) {
      const ok = await repo.actualizarConsulta(c.id, { estado: 'dibujando', intentos_dibujo: c.intentos_dibujo + 1, dibujo_empezado: iso(ahora()), actualizada: iso(ahora()) }, { siEstado: c.estado });
      if (ok) enSegundoPlano(deps.llamarInterno('_dibujar', c.id));
      return { reintento: true };
    }
    await repo.actualizarConsulta(c.id, { estado: 'fallo', revision: { error: motivo }, actualizada: iso(ahora()) }, { siEstado: c.estado });
    return { fallo: true };
  }

  // si una llamada en segundo plano murió (límite de tiempo de la función), se reintenta o se da por fallida
  async function vigilar() {
    const atascadas = await repo.consultasAtascadas(EN_MARCHA, iso(haceSeg(LIMITES.atascoSeg)));
    for (const c of atascadas) {
      if (c.estado === 'revisando' && c.plano) {
        // el plano ya está: se repite solo la revisión, y si vuelve a atascarse se entrega sin ella
        if (!(c.revision && c.revision.reintento_revisor)) {
          const ok = await repo.actualizarConsulta(c.id, { revision: { reintento_revisor: true }, actualizada: iso(ahora()) }, { siEstado: 'revisando' });
          if (ok) enSegundoPlano(deps.llamarInterno('_revisar', c.id));
        } else {
          const comp = c.comprobacion || { ok: true, errores: [] };
          await repo.actualizarConsulta(c.id, { estado: 'lista', revision: { sin_revisor: true, ...(comp.ok ? {} : { dudas: comp.errores }) }, actualizada: iso(ahora()) }, { siEstado: 'revisando' });
        }
      } else await reintentarOFallar(c, 'El dibujo se quedó a medias.');
    }
  }

  async function limpiarAudios() {
    const aj = await repo.ajustes();
    const hoy = iso(ahora()).slice(0, 10);
    if (aj.limpieza_audios === hoy) return;
    await repo.guardarAjustes({ limpieza_audios: hoy });
    const viejos = await repo.mensajesConAudioAntesDe(iso(haceSeg(LIMITES.diasAudio * 86400)));
    if (!viejos.length) return;
    await archivos.borrar(viejos.map((m) => m.audio_path));
    for (const m of viejos) await repo.quitarAudio(m.id);
  }

  async function estado() {
    await vigilar();
    enSegundoPlano(limpiarAudios());
    const aj = await repo.ajustes();
    const lista = await repo.consultas({ limite: 40 });
    const enCurso = lista.find((c) => [...ABIERTOS, ...EN_MARCHA].includes(c.estado));
    return {
      pausado: !!aj.pausado,
      en_curso: enCurso ? await consultaCompleta(enCurso.id) : null,
      historial: lista.filter((c) => c.estado !== 'cerrada' || c.plano).map((c) => ({ id: c.id, titulo: c.titulo || 'Obra sin nombre', estado: c.estado, creada: c.creada, tiene_plano: !!c.plano })),
    };
  }

  async function abrir({ consulta_id }) { await vigilar(); return consultaCompleta(consulta_id); }

  async function valorar({ consulta_id, valor }) {
    if (!['si', 'regular', 'no'].includes(valor)) throw new Fallo('valor', 'Valoración no válida.');
    const c = await repo.consulta(consulta_id);
    if (!c || c.estado !== 'lista') throw new Fallo('no_lista', 'Ese plano aún no está.', 409);
    await repo.actualizarConsulta(c.id, { valoracion: valor });
    return { ok: true };
  }

  // ── panel de Alejandro ────────────────────────────────────────────────────
  async function panelResumen() {
    await vigilar();
    const aj = await repo.ajustes();
    const cu = await repo.cuentas();
    const lista = await repo.consultas({ limite: 60 });
    const costes = await repo.costesPorConsulta(lista.map((c) => c.id));
    return {
      ajustes: { tiene_codigo: !!aj.pin_hash, max_dia: aj.max_dia, presupuesto_usd: Number(aj.presupuesto_usd), esfuerzo: aj.esfuerzo, pausado: aj.pausado },
      cuentas: cu,
      intentos_fallidos_24h: await repo.intentosRecientes('abuelo', iso(haceSeg(86400))),
      mejoras_pendientes: (await repo.mejoras({ pendientes: true })).length,
      version_prompts: P.VERSION,
      consultas: lista.map((c) => ({
        id: c.id, creada: c.creada, titulo: c.titulo, estado: c.estado, valoracion: c.valoracion,
        coste_usd: costes[c.id] || 0, version_prompts: c.version_prompts,
        dudas: !!(c.revision && c.revision.dudas), intentos_dibujo: c.intentos_dibujo,
      })),
    };
  }

  async function panelAjustes(d) {
    const cambios = {};
    if (d.pin !== undefined && d.pin !== null && d.pin !== '') {
      if (!/^\d{4}$/.test(String(d.pin))) throw new Fallo('pin', 'El código tiene que ser de 4 cifras.');
      cambios.pin_sal = aleatorio(16);
      cambios.pin_hash = await pbkdf2(String(d.pin), cambios.pin_sal);
    }
    if (d.max_dia !== undefined) { const n = Math.round(Number(d.max_dia)); if (!(n >= 0 && n <= 50)) throw new Fallo('max_dia', 'Planos al día: de 0 a 50.'); cambios.max_dia = n; }
    if (d.presupuesto_usd !== undefined) { const n = Number(d.presupuesto_usd); if (!(n >= 0 && n <= 500)) throw new Fallo('presupuesto', 'Presupuesto: de 0 a 500 $.'); cambios.presupuesto_usd = n; }
    if (d.esfuerzo !== undefined) { if (!['low', 'medium', 'high'].includes(d.esfuerzo)) throw new Fallo('esfuerzo', 'Esfuerzo no válido.'); cambios.esfuerzo = d.esfuerzo; }
    if (d.pausado !== undefined) cambios.pausado = !!d.pausado;
    cambios.actualizado = iso(ahora());
    await repo.guardarAjustes(cambios);
    if (cambios.pin_hash) { await repo.borrarSesiones('abuelo'); await repo.borrarIntentos('abuelo'); }
    return panelResumen();
  }

  const ACCIONES = {
    entrar: { publica: true, f: entrar },
    estado: { tipo: 'abuelo', f: estado },
    abrir: { tipo: 'abuelo', f: abrir },
    mensaje: { tipo: 'abuelo', f: mensaje },
    confirmar: { tipo: 'abuelo', f: confirmar },
    valorar: { tipo: 'abuelo', f: valorar },
    panel_entrar: { publica: true, f: panelEntrar },
    panel_resumen: { tipo: 'panel', f: panelResumen },
    panel_consulta: { tipo: 'panel', f: (d) => consultaCompleta(d.id, { paraPanel: true }) },
    panel_mejora: { tipo: 'panel', f: async (d) => { const t = String(d.texto || '').trim(); if (!t) throw new Fallo('vacio', 'Escribe la mejora.'); await repo.crearMejora({ consulta_id: d.consulta_id || null, texto: t.slice(0, 2000) }); return { mejoras: await repo.mejoras({}) }; } },
    panel_mejoras: { tipo: 'panel', f: async () => ({ mejoras: await repo.mejoras({}) }) },
    panel_mejora_hecha: { tipo: 'panel', f: async (d) => { await repo.marcarMejora(d.id, !!d.hecha); return { mejoras: await repo.mejoras({}) }; } },
    panel_cuaderno: { tipo: 'panel', f: async () => ({ cuaderno: await repo.cuaderno() }) },
    panel_cuaderno_guardar: { tipo: 'panel', f: async (d) => {
      const clave = String(d.clave || '').trim().slice(0, 120), valor = String(d.valor || '').trim().slice(0, 600);
      if (!clave || !valor) throw new Fallo('vacio', 'Pon el dato y su valor.');
      if (d.id) await repo.editarCuaderno(d.id, { clave, valor, origen: 'panel' }); else await repo.guardarCuaderno({ clave, valor, origen: 'panel' });
      return { cuaderno: await repo.cuaderno() };
    } },
    panel_cuaderno_borrar: { tipo: 'panel', f: async (d) => { await repo.borrarCuaderno(d.id); return { cuaderno: await repo.cuaderno() }; } },
    panel_ajustes: { tipo: 'panel', f: panelAjustes },
    panel_salir: { tipo: 'panel', f: async (_d, token) => { await repo.borrarSesion(await sha256(token)); return { ok: true }; } },
    _dibujar: { interna: true, f: (d) => dibujar(d) },
    _revisar: { interna: true, f: (d) => revisar(d) },
  };

  // Punto de entrada: devuelve { status, body }
  async function atender(accion, datos, { token, interno } = {}) {
    const a = ACCIONES[accion];
    if (!a) return { status: 404, body: { error: 'accion', mensaje: 'Acción desconocida.' } };
    try {
      if (a.interna) {
        if (!interno || !igual(interno, await sha256((secretos.servicio || '') + ':abuelo-interno'))) throw new Fallo('interno', 'No autorizado.', 403);
      } else if (!a.publica) await exigeSesion(token, a.tipo);
      return { status: 200, body: await a.f(datos || {}, token) };
    } catch (e) {
      if (e instanceof Fallo) return { status: e.status, body: { error: e.codigo, mensaje: e.message, ...e.extra } };
      log('error', accion, e && e.stack || e);
      return { status: 500, body: { error: 'interno', mensaje: 'Algo ha fallado. Vuelve a intentarlo en un momento.' } };
    }
  }

  return { atender, _: { dibujar, revisar, vigilar } };
}

export async function claveInterna(servicio) { return sha256((servicio || '') + ':abuelo-interno'); }

function aBase64(bytes) {
  const u = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = '';
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
}
