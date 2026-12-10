// Dibujante del Rincón del Abuelo: convierte los datos del plano (en cm) en un SVG de planta con
// muros, huecos, puertas con su giro, cotas, estancias con superficie, muebles, notas, leyenda y cajetín.
// Lo usan el rincón y el panel. Sin dependencias.

const C = {
  fondo: '#fbfaf7', estancia: '#f3efe6', tinta: '#2b2824', suave: '#6f675c',
  existente: '#3d3a36', nuevo: '#c2571a', derribar: '#c0392b', derribarFondo: '#f6d6d0',
  ventana: '#3f78b0', cota: '#1f4e79', supuesta: '#b86e00', mueble: '#8a8378', electrico: '#7a5cc2', agua: '#2f8fa3',
};
const FUENTE = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const metros = (cm) => (Math.round(cm) / 100).toFixed(2).replace('.', ',');
const r1 = (v) => Math.round(v * 10) / 10;

function unit(m) { const dx = m.x2 - m.x1, dy = m.y2 - m.y1, L = Math.hypot(dx, dy) || 1; return { ux: dx / L, uy: dy / L, L }; }
// normal «a la izquierda» yendo de 1 a 2, con y hacia abajo
const izquierda = (ux, uy) => ({ nx: uy, ny: -ux });

function distSeg(px, py, m) {
  const vx = m.x2 - m.x1, vy = m.y2 - m.y1, L2 = vx * vx + vy * vy;
  const t = L2 ? Math.max(0, Math.min(1, ((px - m.x1) * vx + (py - m.y1) * vy) / L2)) : 0;
  return Math.hypot(px - (m.x1 + t * vx), py - (m.y1 + t * vy));
}
function area(pts) { let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p.x * q.y - q.x * p.y; } return Math.abs(a) / 2; }
function caja(pts) { const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y); return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }; }
function centroide(pts) {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length], f = p.x * q.y - q.x * p.y; a += f; cx += (p.x + q.x) * f; cy += (p.y + q.y) * f; }
  if (Math.abs(a) < 1e-6) { const b = caja(pts); return { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 }; }
  return { x: cx / (3 * a), y: cy / (3 * a) };
}

// geometría de una cota en cm: puntos desplazados y lado del texto
function geoCota(c) {
  const { ux, uy, L } = unit(c); const { nx, ny } = izquierda(ux, uy); const s = c.separacion || 0;
  return { L, ux, uy, nx, ny, s, q1: { x: c.x1 + nx * s, y: c.y1 + ny * s }, q2: { x: c.x2 + nx * s, y: c.y2 + ny * s } };
}

export function dibujarPlano(plano, op = {}) {
  const ancho = op.ancho || 1000, maxAlto = op.maxAlto || 1200;
  const muros = plano.muros || [], huecos = plano.huecos || [], estancias = plano.estancias || [];
  const elementos = plano.elementos || [], notas = plano.notas || [];
  const cotas = (plano.cotas || []).map((c) => ({ ...c }));
  if (!muros.length) return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} 200"><text x="20" y="40" font-family="${FUENTE}">Plano vacío</text></svg>`;

  // caja de los muros por sus caras
  const pm = muros.flatMap((m) => { const t = m.grosor / 2; return [{ x: Math.min(m.x1, m.x2) - t, y: Math.min(m.y1, m.y2) - t }, { x: Math.max(m.x1, m.x2) + t, y: Math.max(m.y1, m.y2) + t }]; });
  const cm = caja(pm);

  // primero se calcula la escala sin las cotas totales; luego se añaden fuera de todo y se recalcula
  const cajon = 120, margen = 40;
  const extra = (s) => {
    const pts = [...pm];
    for (const c of cotas) { const g = geoCota(c); const o = (g.s >= 0 ? 1 : -1) * 22 / s; pts.push(g.q1, g.q2, { x: g.q1.x + g.nx * o, y: g.q1.y + g.ny * o }, { x: g.q2.x + g.nx * o, y: g.q2.y + g.ny * o }); }
    for (const n of notas) { pts.push({ x: n.x - (n.texto.length * 3.6) / s, y: n.y - 14 / s }, { x: n.x + (n.texto.length * 3.6) / s, y: n.y + 6 / s }); }
    for (const e of elementos) pts.push({ x: e.x, y: e.y }, { x: e.x + e.ancho, y: e.y + e.fondo });
    for (const h of huecos) { // el giro de las puertas también tiene que caber
      const m = muros.find((w) => w.id === h.muro_id); if (!m || h.tipo !== 'puerta') continue;
      const { ux, uy } = unit(m); const { nx, ny } = izquierda(ux, uy); const lado = h.hacia === 'otro_lado' ? -1 : 1;
      for (const d of [h.desde, h.desde + h.ancho]) pts.push({ x: m.x1 + ux * d + nx * lado * h.ancho, y: m.y1 + uy * d + ny * lado * h.ancho });
    }
    return caja(pts);
  };
  let s = Math.min((ancho - 2 * margen) / (cm.x1 - cm.x0), (maxAlto - cajon - 2 * margen) / (cm.y1 - cm.y0));
  let b = extra(s);
  const totales = () => [
    { x1: cm.x0, y1: b.y0 - 34 / s, x2: cm.x1, y2: b.y0 - 34 / s, separacion: 0, total: true, ref: [cm.x0, cm.x1, 'h'] },
    { x1: b.x0 - 34 / s, y1: cm.y1, x2: b.x0 - 34 / s, y2: cm.y0, separacion: 0, total: true, ref: [cm.y0, cm.y1, 'v'] },
  ];
  for (let i = 0; i < 2; i++) {
    const t = totales(); const todo = caja([...[b.x0, b.x1].flatMap((x) => [b.y0, b.y1].map((y) => ({ x, y }))), ...t.flatMap((c) => [{ x: c.x1 - 26 / s, y: c.y1 - 26 / s }, { x: c.x2, y: c.y2 }])]);
    s = Math.min((ancho - 2 * margen) / (todo.x1 - todo.x0), (maxAlto - cajon - 2 * margen) / (todo.y1 - todo.y0));
    if (i === 0) b = extra(s);
  }
  const tot = totales();
  const todo = caja([{ x: b.x0, y: b.y0 }, { x: b.x1, y: b.y1 }, ...tot.flatMap((c) => [{ x: c.x1 - 26 / s, y: c.y1 - 26 / s }, { x: c.x2, y: c.y2 }])]);
  const ox = margen + ((ancho - 2 * margen) - (todo.x1 - todo.x0) * s) / 2 - todo.x0 * s;
  const oy = margen - todo.y0 * s;
  const X = (x) => r1(ox + x * s), Y = (y) => r1(oy + y * s);
  const altoPlano = (todo.y1 - todo.y0) * s + 2 * margen;
  const alto = Math.round(altoPlano + cajon);

  const o = [];
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${alto}" width="${ancho}" height="${alto}" font-family="${FUENTE}" role="img" aria-label="${esc('Plano: ' + (plano.titulo || ''))}">`);
  o.push(`<defs><pattern id="rayado" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)"><rect width="7" height="7" fill="${C.nuevo}"/><line x1="0" y1="0" x2="0" y2="7" stroke="#f3c7a8" stroke-width="2.4"/></pattern></defs>`);
  o.push(`<rect width="${ancho}" height="${alto}" fill="${C.fondo}"/>`);

  // estancias
  for (const e of estancias) if (e.puntos && e.puntos.length >= 3)
    o.push(`<polygon points="${e.puntos.map((p) => `${X(p.x)},${Y(p.y)}`).join(' ')}" fill="${C.estancia}"/>`);

  // elementos: la forma debajo de los muros; los nombres y los símbolos de luz y agua, encima (más abajo)
  const encima = [];
  for (const e of elementos) { const [forma, rotulo] = dibujaElemento(e, X, Y, s); o.push(forma); encima.push(rotulo); }

  // muros: cada extremo se alarga la mitad del grosor del muro con el que se junta, para que las esquinas cierren
  const prolonga = (m, x, y) => {
    let e = 0;
    for (const o of muros) if (o !== m && o.tipo !== 'derribar' && distSeg(x, y, o) <= Math.max(o.grosor, m.grosor) / 2 + 1) e = Math.max(e, o.grosor / 2);
    return e;
  };
  for (const m of muros) {
    const w = Math.max(2, m.grosor * s);
    const { ux, uy } = unit(m), e1 = m.tipo === 'derribar' ? 0 : prolonga(m, m.x1, m.y1), e2 = m.tipo === 'derribar' ? 0 : prolonga(m, m.x2, m.y2);
    const ax = m.x1 - ux * e1, ay = m.y1 - uy * e1, bx2 = m.x2 + ux * e2, by2 = m.y2 + uy * e2;
    if (m.tipo === 'derribar') {
      const { ux, uy } = unit(m); const { nx, ny } = izquierda(ux, uy); const t = m.grosor / 2;
      const pts = [[m.x1 + nx * t, m.y1 + ny * t], [m.x2 + nx * t, m.y2 + ny * t], [m.x2 - nx * t, m.y2 - ny * t], [m.x1 - nx * t, m.y1 - ny * t]];
      o.push(`<polygon points="${pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')}" fill="${C.derribarFondo}" stroke="${C.derribar}" stroke-width="1.6" stroke-dasharray="6 4"/>`);
    } else {
      o.push(`<line x1="${X(ax)}" y1="${Y(ay)}" x2="${X(bx2)}" y2="${Y(by2)}" stroke="${m.tipo === 'nuevo' ? 'url(#rayado)' : C.existente}" stroke-width="${r1(w)}" stroke-linecap="butt"/>`);
    }
  }

  // huecos
  const porId = new Map(muros.map((m) => [m.id, m]));
  for (const h of huecos) {
    const m = porId.get(h.muro_id); if (!m) continue;
    const { ux, uy, L } = unit(m); const { nx, ny } = izquierda(ux, uy);
    const d0 = Math.max(0, Math.min(h.desde, L)), d1 = Math.max(0, Math.min(h.desde + h.ancho, L));
    const a = { x: m.x1 + ux * d0, y: m.y1 + uy * d0 }, z = { x: m.x1 + ux * d1, y: m.y1 + uy * d1 };
    const w = m.grosor * s;
    o.push(`<line x1="${X(a.x)}" y1="${Y(a.y)}" x2="${X(z.x)}" y2="${Y(z.y)}" stroke="${C.fondo}" stroke-width="${r1(w + 3)}" stroke-linecap="butt"/>`);
    // jambas
    for (const p of [a, z]) o.push(`<line x1="${X(p.x + nx * m.grosor / 2)}" y1="${Y(p.y + ny * m.grosor / 2)}" x2="${X(p.x - nx * m.grosor / 2)}" y2="${Y(p.y - ny * m.grosor / 2)}" stroke="${m.tipo === 'nuevo' ? C.nuevo : C.existente}" stroke-width="2"/>`);
    const lado = h.hacia === 'otro_lado' ? -1 : 1;
    if (h.tipo === 'puerta') {
      const H = h.bisagra === 'fin' ? z : a, J = h.bisagra === 'fin' ? a : z, r = Math.hypot(J.x - H.x, J.y - H.y);
      const T = { x: H.x + nx * lado * r, y: H.y + ny * lado * r };
      const cruz = (T.x - H.x) * (J.y - H.y) - (T.y - H.y) * (J.x - H.x);
      o.push(`<path d="M${X(T.x)} ${Y(T.y)} A${r1(r * s)} ${r1(r * s)} 0 0 ${cruz > 0 ? 1 : 0} ${X(J.x)} ${Y(J.y)}" fill="none" stroke="${C.suave}" stroke-width="1.2" stroke-dasharray="4 3"/>`);
      o.push(`<line x1="${X(H.x)}" y1="${Y(H.y)}" x2="${X(T.x)}" y2="${Y(T.y)}" stroke="${C.tinta}" stroke-width="3" stroke-linecap="round"/>`);
    } else if (h.tipo === 'ventana') {
      const t = m.grosor / 2;
      for (const f of [1, -1]) o.push(`<line x1="${X(a.x + nx * t * f)}" y1="${Y(a.y + ny * t * f)}" x2="${X(z.x + nx * t * f)}" y2="${Y(z.y + ny * t * f)}" stroke="${C.ventana}" stroke-width="1.6"/>`);
      o.push(`<line x1="${X(a.x)}" y1="${Y(a.y)}" x2="${X(z.x)}" y2="${Y(z.y)}" stroke="${C.ventana}" stroke-width="2.6"/>`);
    }
    // ancho del hueco, al lado contrario al giro de la puerta
    const mx = (a.x + z.x) / 2, my = (a.y + z.y) / 2, off = m.grosor / 2 + 13 / s, sl = h.tipo === 'puerta' ? -lado : 1;
    const tx = mx + nx * off * sl, ty = my + ny * off * sl;
    o.push(textoGirado(`${h.tipo === 'ventana' ? 'V ' : ''}${Math.round(h.ancho)}${h.nuevo ? ' nuevo' : ''}`, X(tx), Y(ty) + 4, Math.atan2(uy, ux), { size: 12, color: h.nuevo ? C.nuevo : C.suave, weight: h.nuevo ? 600 : 400 }));
  }

  o.push(...encima);

  // estancias: nombre, medidas interiores y superficie, en el hueco más libre
  const ocupado = elementos.map((e) => ({ x0: X(e.x), y0: Y(e.y), x1: X(e.x + e.ancho), y1: Y(e.y + e.fondo) }));
  for (const e of estancias) {
    if (!e.puntos || e.puntos.length < 3) continue;
    const bx = caja(e.puntos), c = centroide(e.puntos);
    const l1 = e.nombre || '', l2 = `${metros(bx.x1 - bx.x0)} × ${metros(bx.y1 - bx.y0)} · ${(area(e.puntos) / 10000).toFixed(1).replace('.', ',')} m²`;
    const w = Math.max(l1.length * 9.5, l2.length * 6.6) + 10, hgt = 38;
    let mejor = null;
    for (let i = 1; i < 8; i++) for (let j = 1; j < 8; j++) {
      const px = X(bx.x0 + (bx.x1 - bx.x0) * i / 8), py = Y(bx.y0 + (bx.y1 - bx.y0) * j / 8);
      const r = { x0: px - w / 2, y0: py - hgt / 2, x1: px + w / 2, y1: py + hgt / 2 };
      const pis = ocupado.reduce((acc, q) => acc + Math.max(0, Math.min(r.x1, q.x1) - Math.max(r.x0, q.x0)) * Math.max(0, Math.min(r.y1, q.y1) - Math.max(r.y0, q.y0)), 0);
      const dentro = r.x0 >= X(bx.x0) - 2 && r.x1 <= X(bx.x1) + 2 ? 0 : 5000;
      const coste = pis * 10 + dentro + Math.hypot(px - X(c.x), py - Y(c.y));
      if (!mejor || coste < mejor.coste) mejor = { coste, px, py };
    }
    const small = (bx.x1 - bx.x0) * s < w;
    o.push(`<g text-anchor="middle" paint-order="stroke" stroke="${C.estancia}" stroke-width="4" stroke-linejoin="round">`);
    o.push(`<text x="${r1(mejor.px)}" y="${r1(mejor.py - 3)}" font-size="${small ? 14 : 17}" font-weight="700" fill="${C.tinta}">${esc(l1)}</text>`);
    o.push(`<text x="${r1(mejor.px)}" y="${r1(mejor.py + 14)}" font-size="${small ? 10.5 : 12}" fill="${C.suave}">${esc(l2)}</text></g>`);
  }

  // cotas
  for (const c of [...cotas, ...tot]) o.push(dibujaCota(c, X, Y, s));

  // notas
  for (const n of notas) o.push(`<text x="${X(n.x)}" y="${Y(n.y)}" font-size="13" font-style="italic" fill="${C.suave}" text-anchor="middle" paint-order="stroke" stroke="${C.fondo}" stroke-width="4" stroke-linejoin="round">${esc(n.texto)}</text>`);

  // leyenda, escala y cajetín
  const y0 = Math.round(altoPlano) + 8;
  o.push(`<line x1="${margen}" y1="${y0}" x2="${ancho - margen}" y2="${y0}" stroke="#d9d3c7"/>`);
  const ley = [
    ['ex', 'Existente'], ['nu', 'Nuevo'], ['de', 'Derribar'], ['ve', 'Ventana'],
  ];
  let lx = margen;
  for (const [k, t] of ley) {
    const sw = k === 'ex' ? `<rect x="${lx}" y="${y0 + 18}" width="26" height="10" fill="${C.existente}"/>`
      : k === 'nu' ? `<rect x="${lx}" y="${y0 + 18}" width="26" height="10" fill="url(#rayado)"/>`
        : k === 'de' ? `<rect x="${lx}" y="${y0 + 18}" width="26" height="10" fill="${C.derribarFondo}" stroke="${C.derribar}" stroke-dasharray="4 3"/>`
          : `<g stroke="${C.ventana}"><line x1="${lx}" y1="${y0 + 19}" x2="${lx + 26}" y2="${y0 + 19}" stroke-width="1.4"/><line x1="${lx}" y1="${y0 + 23}" x2="${lx + 26}" y2="${y0 + 23}" stroke-width="2.4"/><line x1="${lx}" y1="${y0 + 27}" x2="${lx + 26}" y2="${y0 + 27}" stroke-width="1.4"/></g>`;
    o.push(sw + `<text x="${lx + 32}" y="${y0 + 27}" font-size="13" fill="${C.tinta}">${t}</text>`);
    lx += 32 + t.length * 7.6 + 22;
  }
  o.push(`<text x="${lx}" y="${y0 + 27}" font-size="13" fill="${C.cota}">2,60 = cota en metros</text>`);
  o.push(`<text x="${lx + 162}" y="${y0 + 27}" font-size="13" fill="${C.supuesta}" font-weight="600">≈ medida supuesta</text>`);
  // escala gráfica de 1 m
  const e1 = 100 * s, ex0 = ancho - margen - e1, ey = y0 + 54;
  o.push(`<g fill="${C.tinta}" font-size="12"><rect x="${r1(ex0)}" y="${ey}" width="${r1(e1 / 2)}" height="6"/><rect x="${r1(ex0 + e1 / 2)}" y="${ey}" width="${r1(e1 / 2)}" height="6" fill="none" stroke="${C.tinta}"/><text x="${r1(ex0)}" y="${ey + 22}" text-anchor="middle">0</text><text x="${r1(ex0 + e1)}" y="${ey + 22}" text-anchor="middle">1 m</text></g>`);
  const fecha = op.fecha || new Date().toLocaleDateString('es-ES');
  o.push(`<text x="${margen}" y="${y0 + 66}" font-size="19" font-weight="700" fill="${C.tinta}">${esc(plano.titulo || 'Plano')}</text>`);
  o.push(`<text x="${margen}" y="${y0 + 88}" font-size="12.5" fill="${C.suave}">${esc(fecha)} · El Aparejador · Plano orientativo: comprueba las medidas en obra antes de cortar o comprar material.</text>`);
  o.push('</svg>');
  return o.join('\n');
}

function textoGirado(t, x, y, ang, { size = 13, color = C.cota, weight = 400 } = {}) {
  let g = ang * 180 / Math.PI; if (g > 90.5) g -= 180; if (g <= -89.5) g += 180;
  return `<text x="${r1(x)}" y="${r1(y)}" transform="rotate(${r1(g)} ${r1(x)} ${r1(y - size / 3)})" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="middle" paint-order="stroke" stroke="${C.fondo}" stroke-width="3.5" stroke-linejoin="round">${esc(t)}</text>`;
}

function dibujaCota(c, X, Y, s) {
  const g = geoCota(c); if (g.L < 1) return '';
  const col = c.supuesta ? C.supuesta : C.cota;
  const lado = g.s >= 0 ? 1 : -1, ext = 6 / s;
  const out = [];
  if (!c.total) for (const [p, q] of [[{ x: c.x1, y: c.y1 }, g.q1], [{ x: c.x2, y: c.y2 }, g.q2]]) {
    const gap = 4 / s;
    out.push(`<line x1="${X(p.x + g.nx * gap * lado)}" y1="${Y(p.y + g.ny * gap * lado)}" x2="${X(q.x + g.nx * ext * lado)}" y2="${Y(q.y + g.ny * ext * lado)}" stroke="${col}" stroke-width="0.8" opacity="0.7"/>`);
  }
  out.push(`<line x1="${X(g.q1.x)}" y1="${Y(g.q1.y)}" x2="${X(g.q2.x)}" y2="${Y(g.q2.y)}" stroke="${col}" stroke-width="1.1"/>`);
  for (const q of [g.q1, g.q2]) { // trazo inclinado de cota
    const d = 5; const ax = (g.ux + g.nx) * d / Math.SQRT2, ay = (g.uy + g.ny) * d / Math.SQRT2;
    out.push(`<line x1="${r1(X(q.x) - ax)}" y1="${r1(Y(q.y) - ay)}" x2="${r1(X(q.x) + ax)}" y2="${r1(Y(q.y) + ay)}" stroke="${col}" stroke-width="2"/>`);
  }
  const mx = (g.q1.x + g.q2.x) / 2, my = (g.q1.y + g.q2.y) / 2;
  // el texto va por fuera de la línea de cota (del lado contrario al objeto)
  const off = (c.total ? -1 : lado) * 9 / s;
  let tx = mx + g.nx * off, ty = my + g.ny * off;
  if (c.total) { // cotas totales: arriba (horizontal) o a la izquierda (vertical)
    if (Math.abs(g.uy) < 0.5) { tx = mx; ty = my - 7 / s; } else { tx = mx - 9 / s; ty = my; }
  }
  const t = (c.supuesta ? '≈' : '') + metros(g.L);
  return out.join('') + textoGirado(t, X(tx), Y(ty) + 4.5, Math.atan2(g.uy, g.ux), { size: c.total ? 14 : 13.5, color: col, weight: c.total ? 700 : 600 });
}

function dibujaElemento(e, X, Y, s) {
  const x0 = X(e.x), y0 = Y(e.y), w = r1(e.ancho * s), h = r1(e.fondo * s);
  const n = (e.nombre || '').toLowerCase();
  const col = e.tipo === 'electrico' ? C.electrico : e.tipo === 'fontaneria' ? C.agua : C.mueble;
  const out = [];
  if (e.tipo === 'electrico' || e.tipo === 'fontaneria') {
    const cx = x0 + w / 2, cy = y0 + h / 2, r = Math.max(5, Math.min(w, h) / 2);
    return ['', `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="#fff" stroke="${col}" stroke-width="1.8"/><text x="${r1(cx)}" y="${r1(cy - r - 5)}" font-size="11.5" font-weight="600" fill="${col}" text-anchor="middle" paint-order="stroke" stroke="${C.fondo}" stroke-width="3.5" stroke-linejoin="round">${esc(e.nombre)}</text>`];
  }
  out.push(`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="${/inodoro|wc|lavabo/.test(n) ? 4 : 2}" fill="#fff" stroke="${col}" stroke-width="1.3"/>`);
  // un detalle según lo que sea, hacia donde mira su frente
  const f = e.frente || 'abajo';
  const fr = { abajo: [0, 1], arriba: [0, -1], izquierda: [-1, 0], derecha: [1, 0] }[f] || [0, 1];
  const cx = x0 + w / 2, cy = y0 + h / 2;
  if (/cama/.test(n)) { // almohadas en el lado contrario al frente
    const pw = fr[0] ? Math.min(w * 0.2, 30) : w, ph = fr[1] ? Math.min(h * 0.18, 30) : h;
    const px = fr[0] > 0 ? x0 : fr[0] < 0 ? x0 + w - pw : x0, py = fr[1] > 0 ? y0 : fr[1] < 0 ? y0 + h - ph : y0;
    out.push(`<rect x="${r1(px + 3)}" y="${r1(py + 3)}" width="${r1(pw - 6)}" height="${r1(ph - 6)}" rx="3" fill="none" stroke="${col}" stroke-width="1"/>`);
  } else if (/inodoro|wc|váter|vater/.test(n)) {
    const rx = (fr[0] ? w : w) * (fr[0] ? 0.32 : 0.36), ry = (fr[1] ? h : h) * (fr[1] ? 0.32 : 0.36);
    out.push(`<ellipse cx="${r1(cx + fr[0] * w * 0.12)}" cy="${r1(cy + fr[1] * h * 0.12)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="none" stroke="${col}" stroke-width="1.2"/>`);
  } else if (/lavabo|fregadero|pila/.test(n)) {
    out.push(`<ellipse cx="${r1(cx + fr[0] * w * 0.08)}" cy="${r1(cy + fr[1] * h * 0.08)}" rx="${r1(w * 0.32)}" ry="${r1(h * 0.3)}" fill="none" stroke="${col}" stroke-width="1.2"/>`);
  } else if (/plato|ducha|bañera|banera/.test(n)) {
    out.push(`<line x1="${x0}" y1="${y0}" x2="${r1(x0 + w)}" y2="${r1(y0 + h)}" stroke="${col}" stroke-width="0.8"/><line x1="${r1(x0 + w)}" y1="${y0}" x2="${x0}" y2="${r1(y0 + h)}" stroke="${col}" stroke-width="0.8"/><circle cx="${r1(cx)}" cy="${r1(cy)}" r="4" fill="#fff" stroke="${col}"/>`);
  }
  // nombre dentro si cabe; si no, encima
  const fs = 11.5, tw = (e.nombre || '').length * 6.3, forma = out.join(''); out.length = 0;
  if (tw + 6 < w && h > 16) out.push(`<text x="${r1(cx)}" y="${r1(/cama|plato|ducha|bañera/.test(n) ? cy + 18 : cy + 4)}" font-size="${fs}" fill="${C.suave}" text-anchor="middle" paint-order="stroke" stroke="#fff" stroke-width="3">${esc(e.nombre)}</text>`);
  else if (h > tw + 6 && w > 14) out.push(`<text x="${r1(cx + 4)}" y="${r1(cy)}" transform="rotate(-90 ${r1(cx)} ${r1(cy)})" font-size="${fs}" fill="${C.suave}" text-anchor="middle" paint-order="stroke" stroke="#fff" stroke-width="3">${esc(e.nombre)}</text>`);
  else out.push(`<text x="${r1(cx)}" y="${r1(y0 - 4)}" font-size="${fs}" fill="${C.suave}" text-anchor="middle" paint-order="stroke" stroke="${C.fondo}" stroke-width="3">${esc(e.nombre)}</text>`);
  return [forma, out.join('')];
}
