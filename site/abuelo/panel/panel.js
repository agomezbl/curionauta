// Panel de Alejandro: gasto, consultas completas, mejoras, cuaderno del piso y ajustes del Rincón del Abuelo.
import { crearApi, ErrorApi } from '../api.js';
import { dibujarPlano, metros } from '../plano.js';

const CFG = window.ABUELO || {};
const params = new URLSearchParams(location.search);
const DEMO = params.has('demo');
let demo = null;
if (DEMO) demo = (await import('../demo.js')).crearDemo({ rapido: true, semilla: true });
const api = crearApi({ url: CFG.url, clavePublica: CFG.clavePublica, demo, guardaToken: DEMO ? 'abuelo.panel.demo' : 'abuelo.panel.token' });
const $app = document.getElementById('app');
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const usd = (v) => (Number(v) || 0).toLocaleString('es-ES', { style: 'currency', currency: 'USD', minimumFractionDigits: Number(v) < 1 ? 3 : 2 });
const cuando = (iso) => { try { return new Date(iso).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch { return ''; } };
const ESTADOS = { hablando: 'Preguntando', ficha: 'Esperando su «sí»', dibujando: 'Dibujando', revisando: 'Revisando', lista: 'Plano listo', fallo: 'Fallo', cerrada: 'A medias (cerrada)' };
const VAL = { si: 'Sí', regular: 'Regular', no: 'No' };

const E = { pantalla: api.conSesion ? 'resumen' : 'entrar', datos: null, consulta: null, mejoras: [], cuaderno: [], error: '', aviso: '', editando: null };

function cab() {
  return `<header class="cab"><h1>Panel del Aparejador</h1>${E.pantalla !== 'entrar' ? '<button data-a="salir">Salir</button>' : ''}</header>`;
}
function pestanas() {
  const d = E.datos;
  const p = [['resumen', 'Resumen'], ['consultas', 'Consultas'], ['mejoras', 'Mejoras', d && d.mejoras_pendientes], ['cuaderno', 'Cuaderno del piso'], ['ajustes', 'Ajustes']];
  return `<nav class="pest" role="tablist">${p.map(([k, t, n]) => `<button role="tab" data-a="ir" data-p="${k}" aria-selected="${E.pantalla === k || (k === 'consultas' && E.pantalla === 'consulta')}">${t}${n ? `<span class="n">${n}</span>` : ''}</button>`).join('')}</nav>`;
}

function pintar() {
  let h = cab() + '<main class="panel">';
  if (E.pantalla === 'entrar') h += `<section class="tarjeta" style="max-width:460px;margin:30px auto"><h2>Entrar</h2><p class="sub">La clave del panel es el secreto ABUELO_CLAVE_PANEL que pusiste en Supabase.</p>
    <form data-f="entrar"><div class="campo"><label for="clave">Clave</label><input id="clave" type="password" autocomplete="current-password" required></div>
    <button class="btn plano grande">Entrar</button></form>${DEMO ? '<p class="sub">Modo de prueba: la clave es «demo».</p>' : ''}</section>`;
  else {
    h += pestanas();
    if (E.aviso) h += `<p class="banda" role="status">${esc(E.aviso)}</p>`;
    if (!E.datos) h += '<p>Cargando…</p>';
    else if (E.pantalla === 'resumen') h += pResumen();
    else if (E.pantalla === 'consultas') h += pConsultas();
    else if (E.pantalla === 'consulta') h += pConsulta();
    else if (E.pantalla === 'mejoras') h += pMejoras();
    else if (E.pantalla === 'cuaderno') h += pCuaderno();
    else if (E.pantalla === 'ajustes') h += pAjustes();
  }
  if (E.error) h += `<p class="error" role="alert">${esc(E.error)}</p>`;
  $app.innerHTML = h + '</main>';
}

function pResumen() {
  const { cuentas: c, ajustes: a } = E.datos;
  const pct = Math.min(100, (Number(c.gasto_mes) / (Number(a.presupuesto_usd) || 1)) * 100);
  const v = c.valoraciones || {};
  const ag = c.por_agente || {};
  return `${!a.tiene_codigo ? '<p class="banda">Aún no hay código para tu padre. Ponlo en <b>Ajustes</b>.</p>' : ''}${a.pausado ? '<p class="banda">El rincón está en pausa: tu padre no puede pedir planos.</p>' : ''}
    <div class="cifras">
      <div class="cifra"><div class="v">${usd(c.gasto_mes)}</div><div class="l">gastado este mes, de ${usd(a.presupuesto_usd)}</div><div class="barra-gasto${pct > 80 ? ' alta' : ''}"><span style="width:${pct.toFixed(1)}%"></span></div></div>
      <div class="cifra"><div class="v">${c.planos_hoy} / ${a.max_dia}</div><div class="l">planos hoy</div></div>
      <div class="cifra"><div class="v">${c.planos_mes}</div><div class="l">planos este mes (${c.consultas_mes} consultas)</div></div>
      <div class="cifra"><div class="v">${v.si || 0} · ${v.regular || 0} · ${v.no || 0}</div><div class="l">le ha servido: sí · regular · no</div></div>
      <div class="cifra"><div class="v ${c.alertas ? 'mal' : ''}">${c.alertas}</div><div class="l">consultas con dudas o fallo</div></div>
      <div class="cifra"><div class="v ${E.datos.intentos_fallidos_24h >= 3 ? 'mal' : ''}">${E.datos.intentos_fallidos_24h}</div><div class="l">códigos fallidos en 24 h</div></div>
    </div>
    <section class="tarjeta"><h2>Gasto del mes por agente</h2><table class="tabla"><tr><th>Agente</th><th>Modelo</th><th class="n">Gasto</th></tr>
      <tr><td>Capataz (pregunta)</td><td>Claude Haiku 5.5</td><td class="n">${usd(ag.capataz)}</td></tr>
      <tr><td>Delineante (dibuja)</td><td>Claude Opus 5.5</td><td class="n">${usd(ag.delineante)}</td></tr>
      <tr><td>Revisor</td><td>Claude Sonnet 5.5</td><td class="n">${usd(ag.revisor)}</td></tr>
      <tr><td>Transcripción</td><td>Whisper en Groq</td><td class="n">${usd(ag.transcripcion)}</td></tr></table>
      <p class="sub">Versión de las instrucciones: ${esc(E.datos.version_prompts)}. Precios de lista de la API; la factura real está en la consola de Anthropic.</p></section>
    <section class="tarjeta"><h2>Últimas consultas</h2>${tablaConsultas(E.datos.consultas.slice(0, 5))}</section>`;
}
function tablaConsultas(lista) {
  if (!lista.length) return '<p class="sub">Todavía no hay consultas.</p>';
  return `<div class="tabla-caja"><table class="tabla"><tr><th>Cuándo</th><th>Obra</th><th>Estado</th><th class="opc">Le sirvió</th><th class="n">Coste</th></tr>${lista.map((c) => `
    <tr class="clic" data-a="consulta" data-id="${esc(c.id)}"><td>${cuando(c.creada)}</td><td><button class="enlace" data-a="consulta" data-id="${esc(c.id)}">${esc(c.titulo || 'Sin nombre')}</button>${c.dudas ? ' <span class="mal">· con dudas</span>' : ''}${c.intentos_dibujo > 1 ? ` <span class="sub">· ${c.intentos_dibujo} dibujos</span>` : ''}</td>
    <td class="${c.estado === 'fallo' ? 'mal' : c.estado === 'lista' ? 'ok' : ''}">${ESTADOS[c.estado] || c.estado}</td><td class="opc">${VAL[c.valoracion] || '—'}</td><td class="n">${usd(c.coste_usd)}</td></tr>`).join('')}</table></div>`;
}
function pConsultas() { return tablaConsultas(E.datos.consultas); }

function pConsulta() {
  const c = E.consulta; if (!c) return '<p>Cargando…</p>';
  const total = (c.costes || []).reduce((a, x) => a + Number(x.usd), 0);
  const charla = c.mensajes.map((m) => `<div class="msg ${m.autor === 'abuelo' ? 'yo' : 'el'}"><div class="quien">${m.autor === 'abuelo' ? 'Él' : 'El Aparejador'} · ${cuando(m.creado)}</div>${esc(m.texto).replace(/\n/g, '<br>')}
    ${(m.preguntas || []).map((p) => `<p class="preg">${esc(p.texto)} <span class="sub">(${p.respuestas_rapidas.map(esc).join(' / ')})</span></p>`).join('')}
    ${m.audio ? `<audio controls preload="none" src="${esc(m.audio)}"></audio>` : ''}${(m.fotos || []).filter(Boolean).length ? `<div class="fotos">${m.fotos.filter(Boolean).map((u) => `<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="Foto"></a>`).join('')}</div>` : ''}</div>`).join('');
  const f = c.ficha;
  return `<p><button class="btn peq" data-a="ir" data-p="consultas">Volver a las consultas</button></p>
    <h2>${esc(c.titulo || 'Sin nombre')}</h2><p class="sub">${cuando(c.creada)} · ${ESTADOS[c.estado] || c.estado} · ${usd(total)} · instrucciones ${esc(c.version_prompts || '—')}${c.valoracion ? ` · le sirvió: ${VAL[c.valoracion]}` : ''}</p>
    <div class="dos"><section class="tarjeta charla"><h2>Conversación</h2>${charla || '<p class="sub">Sin mensajes.</p>'}</section>
    <div><section class="tarjeta"><h2>Pedir una mejora</h2><p class="sub">Qué debería haber hecho distinto el Aparejador en esta consulta.</p>
      <form data-f="mejora"><div class="campo"><label class="oculto" for="mejora">Mejora para esta consulta</label><textarea id="mejora" rows="3" required></textarea></div><button class="btn plano">Apuntar mejora</button></form>
      ${(c.mejoras || []).map((m) => `<p class="mejora${m.hecha ? ' hecha' : ''}"><span>${esc(m.texto)}</span></p>`).join('')}</section>
    ${f ? `<section class="tarjeta"><h2>Ficha</h2><p><b>${esc(f.objetivo)}</b></p><p>${esc(f.lo_que_quiere)}</p>
      <ul class="medidas">${(f.medidas || []).map((m) => `<li><span>${esc(m.que)}</span><span class="v${m.segura ? '' : ' sup'}">${m.valor_cm == null ? '—' : (m.segura ? '' : '≈ ') + metros(m.valor_cm) + ' m'}</span></li>`).join('')}</ul>
      ${(f.supuestos || []).length ? `<p class="sub">Supuestos: ${f.supuestos.map(esc).join(' · ')}</p>` : ''}</section>` : ''}
    <section class="tarjeta"><h2>Coste</h2><table class="tabla"><tr><th>Agente</th><th class="n">Entrada</th><th class="n">Caché</th><th class="n">Salida</th><th class="n">Seg.</th><th class="n">$</th></tr>
      ${(c.costes || []).map((x) => `<tr><td>${esc(x.agente)}</td><td class="n">${x.entrada ?? '—'}</td><td class="n">${x.cache_leida ?? '—'}</td><td class="n">${x.salida ?? '—'}</td><td class="n">${x.segundos ?? '—'}</td><td class="n">${usd(x.usd)}</td></tr>`).join('')}</table></section></div></div>
    ${c.plano ? `<section class="tarjeta"><h2>Plano</h2><div class="lamina">${dibujarPlano(c.plano, { fecha: cuando(c.creada) })}</div></section>
      <section class="tarjeta"><h2>Informe</h2><p>${esc(c.informe.resumen)}</p>${(c.informe.avisos || []).map((a) => `<p class="aviso ${esc(a.nivel)}">${esc(a.texto)}</p>`).join('')}
      <ul class="mat">${(c.informe.materiales || []).map((m) => `<li><b>${esc(m.cantidad)} ${esc(m.unidad)}</b> ${esc(m.material)}${m.nota ? `<small>${esc(m.nota)}</small>` : ''}</li>`).join('')}</ul></section>` : ''}
    <section class="tarjeta"><h2>Revisión</h2>
      ${c.revision ? `<p>${c.revision.aprobado ? '<span class="ok">Aprobado por el Revisor</span>' : c.revision.sin_revisor ? 'Entregado sin Revisor (se atascó)' : c.revision.error ? `<span class="mal">${esc(c.revision.error)}</span>` : '<span class="mal">No aprobado</span>'}${c.intentos_dibujo ? ` · ${c.intentos_dibujo} dibujo(s)` : ''}</p>` : '<p class="sub">Sin revisión todavía.</p>'}
      ${c.dudas ? `<p class="aviso atencion">Dudas que se le enseñaron: ${c.dudas.map(esc).join(' · ')}</p>` : ''}
      ${c.revision && (c.revision.problemas || []).length ? `<ul>${c.revision.problemas.map((p) => `<li>${p.gravedad === 'grave' ? '<b>Grave:</b> ' : ''}${esc(p.texto)}</li>`).join('')}</ul>` : ''}
      ${c.comprobacion ? `<p>Comprobación automática: ${c.comprobacion.ok ? '<span class="ok">bien</span>' : '<span class="mal">con errores</span>'}</p>${[...(c.comprobacion.errores || []), ...(c.comprobacion.avisos || [])].map((t) => `<p class="sub">· ${esc(t)}</p>`).join('')}` : ''}
      <details><summary>Datos completos</summary><pre class="json">${esc(JSON.stringify({ ficha: c.ficha, plano: c.plano, informe: c.informe, revision: c.revision }, null, 2))}</pre></details></section>`;
}

function pMejoras() {
  return `<section class="tarjeta"><h2>Mejoras pedidas</h2><p class="sub">En una sesión de trabajo con Claude se leen las pendientes y se ajustan las instrucciones del agente que toque (sube la versión).</p>
    <form data-f="mejora-general"><div class="campo"><label for="mg">Mejora general</label><textarea id="mg" rows="2" required></textarea></div><button class="btn plano">Apuntar</button></form>
    ${E.mejoras.length ? E.mejoras.map((m) => `<label class="mejora${m.hecha ? ' hecha' : ''}"><input type="checkbox" data-a="hecha" data-id="${m.id}" ${m.hecha ? 'checked' : ''}><span>${esc(m.texto)}<br><small class="sub">${cuando(m.creado)}${m.consulta_id ? ' · de una consulta' : ''}</small></span></label>`).join('') : '<p class="sub">No hay mejoras apuntadas.</p>'}</section>`;
}

function pCuaderno() {
  return `<section class="tarjeta"><h2>Cuaderno del piso</h2><p class="sub">Lo que el Aparejador ya sabe y no vuelve a preguntar. Lo apunta él cuando tu padre lo confirma; aquí lo puedes corregir.</p>
    ${E.cuaderno.map((c) => E.editando === c.id
      ? `<form class="cuad-fila" data-f="cuaderno" data-id="${c.id}"><input aria-label="Dato" id="cc" value="${esc(c.clave)}"><input aria-label="Valor" id="cv" value="${esc(c.valor)}"><span><button class="btn peq plano">Guardar</button></span></form>`
      : `<div class="cuad-fila"><b>${esc(c.clave)}</b><span>${esc(c.valor)} <small class="sub">(${c.origen === 'panel' ? 'tú' : 'él'})</small></span><span><button class="btn peq" data-a="editar" data-id="${c.id}">Cambiar</button> <button class="btn peq" data-a="borrar-cuad" data-id="${c.id}">Borrar</button></span></div>`).join('') || '<p class="sub">Aún vacío.</p>'}
    <h3>Añadir un dato</h3><form class="cuad-fila" data-f="cuaderno"><input aria-label="Dato" id="cc" placeholder="p. ej. Altura de techos"><input aria-label="Valor" id="cv" placeholder="p. ej. 2,52 m"><span><button class="btn peq plano">Añadir</button></span></form></section>`;
}

function pAjustes() {
  const a = E.datos.ajustes;
  return `<form class="tarjeta" data-f="ajustes" style="max-width:640px"><h2>Ajustes</h2>
    <div class="campo"><label for="pin">Código de tu padre (4 cifras)</label><input id="pin" inputmode="numeric" pattern="\\d{4}" maxlength="4" placeholder="${a.tiene_codigo ? 'Déjalo vacío para no cambiarlo' : 'Aún no hay código'}"><small>Al cambiarlo, tendrá que escribir el nuevo en su móvil.</small></div>
    <div class="campo"><label for="max">Planos al día como mucho</label><input id="max" type="number" min="0" max="50" value="${a.max_dia}"></div>
    <div class="campo"><label for="pres">Presupuesto del mes (USD)</label><input id="pres" type="number" min="0" max="500" step="1" value="${a.presupuesto_usd}"><small>Al llegar, no dibuja más hasta el mes siguiente. Pon también un límite en la consola de Anthropic.</small></div>
    <div class="campo"><label for="esf">Cuánto piensa el Delineante (Opus 5.5)</label><select id="esf">
      <option value="low" ${a.esfuerzo === 'low' ? 'selected' : ''}>Poco: más rápido y barato</option>
      <option value="medium" ${a.esfuerzo === 'medium' ? 'selected' : ''}>Normal (recomendado)</option>
      <option value="high" ${a.esfuerzo === 'high' ? 'selected' : ''}>Mucho: más cuidadoso, más caro y lento</option></select>
      <small>En el plan gratuito de Supabase cada dibujo tiene 150 s; con «Mucho» puede no darle tiempo.</small></div>
    <label class="interruptor"><input id="pausa" type="checkbox" ${a.pausado ? 'checked' : ''}> Pausar el rincón (no pide planos nuevos)</label>
    <button class="btn plano grande">Guardar ajustes</button></form>`;
}

async function cargar(p) {
  E.error = '';
  try {
    if (!E.datos || p === 'resumen' || p === 'consultas') E.datos = await api.llamar('panel_resumen');
    if (p === 'mejoras') E.mejoras = (await api.llamar('panel_mejoras')).mejoras;
    if (p === 'cuaderno') E.cuaderno = (await api.llamar('panel_cuaderno')).cuaderno;
  } catch (e) { fallo(e); }
  pintar();
}
function fallo(e) {
  E.error = e instanceof ErrorApi ? e.message : 'Algo ha fallado.';
  if (e instanceof ErrorApi && e.error === 'sesion') { E.pantalla = 'entrar'; E.error = 'La sesión ha caducado. Vuelve a entrar.'; }
}

$app.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a; E.aviso = '';
  if (a === 'ir') { E.pantalla = b.dataset.p; E.consulta = null; pintar(); return cargar(E.pantalla); }
  if (a === 'consulta') { E.pantalla = 'consulta'; E.consulta = null; pintar(); try { E.consulta = await api.llamar('panel_consulta', { id: b.dataset.id }); } catch (err) { fallo(err); } pintar(); window.scrollTo(0, 0); }
  if (a === 'salir') { try { await api.llamar('panel_salir'); } catch { /* */ } api.salir(); E.pantalla = 'entrar'; E.datos = null; pintar(); }
  if (a === 'hecha') { try { E.mejoras = (await api.llamar('panel_mejora_hecha', { id: +b.dataset.id, hecha: b.checked })).mejoras; E.datos = await api.llamar('panel_resumen'); } catch (err) { fallo(err); } pintar(); }
  if (a === 'editar') { E.editando = +b.dataset.id; pintar(); }
  if (a === 'borrar-cuad') { if (!confirm('¿Borrar este dato del cuaderno?')) return; try { E.cuaderno = (await api.llamar('panel_cuaderno_borrar', { id: +b.dataset.id })).cuaderno; } catch (err) { fallo(err); } pintar(); }
});
$app.addEventListener('submit', async (e) => {
  e.preventDefault(); const f = e.target, k = f.dataset.f, v = (id) => f.querySelector('#' + id);
  E.error = ''; E.aviso = '';
  try {
    if (k === 'entrar') { await api.llamar('panel_entrar', { clave: v('clave').value }); E.pantalla = 'resumen'; return cargar('resumen'); }
    if (k === 'mejora') { await api.llamar('panel_mejora', { consulta_id: E.consulta.id, texto: v('mejora').value }); E.consulta = await api.llamar('panel_consulta', { id: E.consulta.id }); E.datos = await api.llamar('panel_resumen'); E.aviso = 'Mejora apuntada.'; }
    if (k === 'mejora-general') { E.mejoras = (await api.llamar('panel_mejora', { texto: v('mg').value })).mejoras; E.datos = await api.llamar('panel_resumen'); }
    if (k === 'cuaderno') { E.cuaderno = (await api.llamar('panel_cuaderno_guardar', { id: f.dataset.id ? +f.dataset.id : undefined, clave: v('cc').value, valor: v('cv').value })).cuaderno; E.editando = null; }
    if (k === 'ajustes') {
      E.datos = await api.llamar('panel_ajustes', { pin: v('pin').value.trim() || undefined, max_dia: +v('max').value, presupuesto_usd: +v('pres').value, esfuerzo: v('esf').value, pausado: v('pausa').checked });
      E.aviso = v('pin').value.trim() ? 'Guardado. El código nuevo ya vale; tu padre tendrá que escribirlo.' : 'Ajustes guardados.';
    }
  } catch (err) { fallo(err); }
  pintar();
});

pintar();
if (E.pantalla !== 'entrar') cargar('resumen');
window.__PANEL = { E, api };
