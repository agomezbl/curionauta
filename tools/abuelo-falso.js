// Piezas de mentira para probar la lógica del Rincón del Abuelo sin Supabase ni IA de verdad:
// una base de datos en memoria con las mismas funciones que repo-supabase.js, archivos en memoria
// y un Capataz / Delineante / Revisor con respuestas fijas. Lo usa tools/test-abuelo.js.

const clon = (o) => (o === undefined ? o : JSON.parse(JSON.stringify(o)));
let sec = 0; const uuid = () => `c0000000-0000-4000-8000-${String(++sec).padStart(12, '0')}`;

function crearRepoFalso(reloj) {
  const T = { ajustes: { id: 1, pin_hash: null, pin_sal: null, max_dia: 10, presupuesto_usd: 15, esfuerzo: 'medium', pausado: false, limpieza_audios: null },
    sesiones: [], intentos: [], consultas: [], mensajes: [], cuaderno: [], costes: [], mejoras: [] };
  let idm = 0;
  const now = () => reloj().toISOString();
  return {
    T,
    async ajustes() { return clon(T.ajustes); },
    async guardarAjustes(c) { Object.assign(T.ajustes, clon(c)); },
    async intentosRecientes(tipo, desde) { return T.intentos.filter((i) => i.tipo === tipo && i.creado >= desde).length; },
    async apuntarIntento(tipo) { T.intentos.push({ tipo, creado: now() }); },
    async borrarIntentos(tipo) { T.intentos = T.intentos.filter((i) => i.tipo !== tipo); },
    async crearSesion(token_hash, tipo, caduca) { T.sesiones.push({ token_hash, tipo, caduca }); },
    async sesionValida(h, tipo, ahora) { return T.sesiones.some((s) => s.token_hash === h && s.tipo === tipo && s.caduca > ahora); },
    async borrarSesiones(tipo) { T.sesiones = T.sesiones.filter((s) => s.tipo !== tipo); },
    async borrarSesion(h) { T.sesiones = T.sesiones.filter((s) => s.token_hash !== h); },
    async consulta(id) { return clon(T.consultas.find((c) => c.id === id) || null); },
    async crearConsulta(c) { const f = { id: uuid(), creada: now(), actualizada: now(), estado: 'hablando', titulo: null, rondas: 0, ficha: null, plano: null, comprobacion: null, revision: null, notas_rehacer: null, intentos_dibujo: 0, dibujo_empezado: null, valoracion: null, version_prompts: null, ...clon(c) }; T.consultas.push(f); return clon(f); },
    async actualizarConsulta(id, cambios, { siEstado } = {}) {
      const c = T.consultas.find((x) => x.id === id); if (!c || (siEstado && c.estado !== siEstado)) return false;
      Object.assign(c, clon(cambios)); return true;
    },
    async consultas({ limite = 40 } = {}) { return clon([...T.consultas].sort((a, b) => (a.creada < b.creada ? 1 : -1)).slice(0, limite)); },
    async consultasAtascadas(estados, antes) { return clon(T.consultas.filter((c) => estados.includes(c.estado) && c.actualizada < antes)); },
    async cerrarAbiertas(excepto) { for (const c of T.consultas) if (c.id !== excepto && ['hablando', 'ficha'].includes(c.estado)) c.estado = 'cerrada'; },
    async mensajes(cid) { return clon(T.mensajes.filter((m) => m.consulta_id === cid)); },
    async crearMensaje(m) { const f = { id: ++idm, creado: now(), datos: null, audio_path: null, fotos: [], ...clon(m) }; T.mensajes.push(f); return clon(f); },
    async mensajesConAudioAntesDe(antes) { return clon(T.mensajes.filter((m) => m.audio_path && m.creado < antes)); },
    async quitarAudio(id) { T.mensajes.find((m) => m.id === id).audio_path = null; },
    async cuaderno() { return clon([...T.cuaderno].sort((a, b) => a.clave.localeCompare(b.clave))); },
    async guardarCuaderno({ clave, valor, origen }) { const ya = T.cuaderno.find((c) => c.clave.toLowerCase() === clave.toLowerCase()); if (ya) Object.assign(ya, { valor, origen }); else T.cuaderno.push({ id: T.cuaderno.length + 1, clave, valor, origen }); },
    async editarCuaderno(id, c) { Object.assign(T.cuaderno.find((x) => x.id === id), c); },
    async borrarCuaderno(id) { T.cuaderno = T.cuaderno.filter((c) => c.id !== id); },
    async apuntarCoste(c) { T.costes.push({ ...clon(c), creado: now() }); },
    async costesDe(id) { return clon(T.costes.filter((c) => c.consulta_id === id)); },
    async costesPorConsulta(ids) { const s = {}; for (const c of T.costes) if (ids.includes(c.consulta_id)) s[c.consulta_id] = (s[c.consulta_id] || 0) + c.usd; return s; },
    async cuentas() {
      const hoy = now().slice(0, 10), mes = now().slice(0, 7);
      return { gasto_mes: T.costes.filter((c) => c.creado.slice(0, 7) === mes).reduce((a, c) => a + c.usd, 0),
        planos_hoy: new Set(T.costes.filter((c) => c.agente === 'delineante' && c.creado.slice(0, 10) === hoy).map((c) => c.consulta_id)).size,
        por_agente: {}, consultas_mes: T.consultas.length, planos_mes: T.consultas.filter((c) => c.plano).length, valoraciones: {}, alertas: 0 };
    },
    async mejoras({ consultaId, pendientes } = {}) { return clon(T.mejoras.filter((m) => (!consultaId || m.consulta_id === consultaId) && (!pendientes || !m.hecha))); },
    async crearMejora(m) { T.mejoras.push({ id: T.mejoras.length + 1, hecha: false, creado: now(), ...clon(m) }); },
    async marcarMejora(id, hecha) { T.mejoras.find((m) => m.id === id).hecha = hecha; },
  };
}

function crearArchivosFalsos() {
  const A = new Map();
  return {
    A,
    async subir(p, blob, tipo) { if (A.has(p)) throw new Error('ya existe ' + p); A.set(p, { bytes: new Uint8Array(await blob.arrayBuffer()), tipo }); },
    async bajar(p) { const f = A.get(p); if (!f) throw new Error('no existe ' + p); return f; },
    async urlFirmada(p) { return `https://falso.test/${p}?firma=1`; },
    async borrar(ps) { for (const p of ps) A.delete(p); },
  };
}

module.exports = { crearRepoFalso, crearArchivosFalsos };
