// Comprobación automática del plano antes de que lo vea nadie: geometría, huecos, cotas y avisos obligatorios.
// errores = hay que rehacer; avisos = se le pasan al Revisor como pista.

const largo = (m) => Math.hypot(m.x2 - m.x1, m.y2 - m.y1);

function areaPoligono(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    a += p.x * q.y - q.x * p.y;
  }
  return Math.abs(a) / 2;
}

export function comprobar(plano, informe) {
  const errores = [], avisos = [];
  const E = (t) => errores.push(t), A = (t) => avisos.push(t);
  if (!plano || !Array.isArray(plano.muros)) return { ok: false, errores: ['No hay plano'], avisos };

  const muros = plano.muros, porId = new Map();
  if (!muros.length) E('El plano no tiene muros.');
  const enRango = (v) => Number.isFinite(v) && v > -200 && v < 5000;

  for (const m of muros) {
    if (porId.has(m.id)) E(`Hay dos muros con el mismo id «${m.id}».`);
    porId.set(m.id, m);
    if (![m.x1, m.y1, m.x2, m.y2].every(enRango)) { E(`El muro ${m.id} tiene coordenadas fuera de lo razonable.`); continue; }
    const L = largo(m);
    if (L < 10) E(`El muro ${m.id} mide menos de 10 cm.`);
    if (L > 3000) E(`El muro ${m.id} mide más de 30 m.`);
    if (!(m.grosor >= 3 && m.grosor <= 80)) E(`El muro ${m.id} tiene un grosor raro (${m.grosor} cm).`);
    const dx = Math.abs(m.x2 - m.x1), dy = Math.abs(m.y2 - m.y1);
    if (dx > 1 && dy > 1 && Math.min(dx, dy) / Math.max(dx, dy) < 0.05) A(`El muro ${m.id} está casi recto pero un poco torcido.`);
  }

  // extremos sueltos: una esquina que no toca ningún otro muro suele ser un plano que no cierra
  const extremos = muros.flatMap((m) => [[m.x1, m.y1, m], [m.x2, m.y2, m]]);
  for (const [x, y, m] of extremos) {
    const toca = muros.some((o) => o !== m && distanciaASegmento(x, y, o) <= Math.max(o.grosor, m.grosor) / 2 + 2);
    if (!toca && m.tipo !== 'nuevo') A(`El extremo (${Math.round(x)}, ${Math.round(y)}) del muro ${m.id} no toca otro muro.`);
  }

  const porMuro = new Map();
  for (const h of plano.huecos || []) {
    const m = porId.get(h.muro_id);
    if (!m) { E(`Un hueco (${h.tipo}) está en un muro que no existe: «${h.muro_id}».`); continue; }
    const L = largo(m);
    if (h.desde < 0 || h.desde + h.ancho > L + 1) E(`El hueco de ${h.tipo} del muro ${m.id} no cabe (desde ${h.desde} + ancho ${h.ancho} > ${Math.round(L)} cm).`);
    if (h.tipo === 'puerta' && !(h.ancho >= 55 && h.ancho <= 250)) E(`La puerta del muro ${m.id} tiene un ancho raro (${h.ancho} cm).`);
    if (h.tipo === 'ventana' && !(h.ancho >= 30 && h.ancho <= 400)) E(`La ventana del muro ${m.id} tiene un ancho raro (${h.ancho} cm).`);
    if (m.tipo === 'derribar') A(`Hay un hueco (${h.tipo}) en un muro que se derriba (${m.id}).`);
    if (!porMuro.has(m.id)) porMuro.set(m.id, []);
    porMuro.get(m.id).push(h);
  }
  for (const [id, hs] of porMuro) {
    hs.sort((a, b) => a.desde - b.desde);
    for (let i = 1; i < hs.length; i++) if (hs[i].desde < hs[i - 1].desde + hs[i - 1].ancho) E(`Dos huecos se pisan en el muro ${id}.`);
  }

  // caja total del plano
  const xs = muros.flatMap((m) => [m.x1, m.x2]), ys = muros.flatMap((m) => [m.y1, m.y2]);
  const caja = { x0: Math.min(...xs) - 30, y0: Math.min(...ys) - 30, x1: Math.max(...xs) + 30, y1: Math.max(...ys) + 30 };

  for (const e of plano.estancias || []) {
    if (!e.puntos || e.puntos.length < 3) { E(`La estancia «${e.nombre}» no tiene forma (menos de 3 puntos).`); continue; }
    const a = areaPoligono(e.puntos) / 10000;
    if (a < 0.5) E(`La estancia «${e.nombre}» mide menos de 0,5 m².`);
    if (a > 200) E(`La estancia «${e.nombre}» mide más de 200 m².`);
  }
  for (const el of plano.elementos || []) {
    if (!(el.ancho > 0 && el.fondo > 0)) { E(`«${el.nombre}» no tiene medidas.`); continue; }
    if (el.x < caja.x0 || el.y < caja.y0 || el.x > caja.x1 || el.y > caja.y1) E(`«${el.nombre}» está fuera del plano.`);
  }
  for (const c of plano.cotas || []) {
    if (Math.hypot(c.x2 - c.x1, c.y2 - c.y1) < 1) E('Hay una cota de largo cero.');
  }

  // informe: lo mínimo y los avisos que no pueden faltar
  if (!informe) E('Falta el informe.');
  else {
    if (!informe.resumen || !informe.resumen.trim()) E('El informe no tiene resumen.');
    if (!informe.materiales || !informe.materiales.length) E('El informe no tiene materiales.');
    if (!informe.pasos || !informe.pasos.length) E('El informe no tiene pasos.');
    const textoAvisos = (informe.avisos || []).map((a) => a.texto).join(' ').toLowerCase();
    const importante = (informe.avisos || []).some((a) => a.nivel === 'importante' && /carga|estructur/i.test(a.texto));
    if (muros.some((m) => m.tipo === 'derribar' && m.posible_carga) && !importante)
      E('Se derriba un muro que puede ser de carga y falta el aviso «importante» de consultar a un aparejador o arquitecto.');
    const hayHuecoEnCarga = (plano.huecos || []).some((h) => { const m = porId.get(h.muro_id); return h.nuevo && m && m.tipo === 'existente' && m.posible_carga; });
    if (hayHuecoEnCarga && !/carga|estructur/i.test(textoAvisos))
      E('Se abre un hueco en un muro que puede ser de carga y no hay aviso.');
    const hayElectrico = (plano.elementos || []).some((e) => e.tipo === 'electrico');
    const todo = JSON.stringify(informe).toLowerCase();
    if ((hayElectrico || /\bgas\b|cuadro el[eé]ctrico/.test(todo)) && !(informe.profesional || []).length)
      A('Hay electricidad o gas y la lista de trabajos para profesional está vacía.');
    const supuestas = muros.some((m) => m.medida_supuesta) || (plano.cotas || []).some((c) => c.supuesta);
    if (supuestas && !/supuest|comprob|confirm/i.test(textoAvisos + ' ' + (informe.supuestos || []).join(' ')))
      E('Hay medidas supuestas y el informe no avisa de comprobarlas.');
  }
  return { ok: errores.length === 0, errores, avisos };
}

function distanciaASegmento(px, py, m) {
  const vx = m.x2 - m.x1, vy = m.y2 - m.y1, L2 = vx * vx + vy * vy;
  const t = L2 ? Math.max(0, Math.min(1, ((px - m.x1) * vx + (py - m.y1) * vy) / L2)) : 0;
  return Math.hypot(px - (m.x1 + t * vx), py - (m.y1 + t * vy));
}

export const _interno = { largo, areaPoligono, distanciaASegmento };
