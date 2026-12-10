// Rincón del Abuelo: hablar con el Aparejador, contestar sus preguntas, confirmar la hoja de obra
// y recibir el plano con el informe. Todo en una pantalla, letra grande, y el Aparejador lo lee en voz alta.
import { crearApi, ErrorApi } from './api.js';
import { dibujarPlano, metros } from './plano.js';

const CFG = window.ABUELO || {};
const params = new URLSearchParams(location.search);
const DEMO = params.has('demo');
const $app = document.getElementById('app'), $vivo = document.getElementById('vivo');

const ICO = {
  micro: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>',
  parar: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>',
  foto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  lapiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/></svg>',
  altavoz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  mudo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
  casa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z"/></svg>',
  lupa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6"/></svg>',
  compartir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v7h14v-7"/></svg>',
};
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fecha = (iso) => { try { return new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' }); } catch { return ''; } };
const avisar = (t) => { $vivo.textContent = ''; setTimeout(() => { $vivo.textContent = t; }, 30); };

let demo = null;
if (DEMO) demo = (await import('./demo.js')).crearDemo({ rapido: params.has('rapido') });
const api = crearApi({ url: CFG.url, clavePublica: CFG.clavePublica, demo, guardaToken: DEMO ? 'abuelo.demo.token' : 'abuelo.token' });

const E = {
  pantalla: api.conSesion ? 'cargando' : 'entrar',
  pin: '', errorPin: '',
  consulta: null, historial: [], pausado: false,
  error: '', ocupado: '',        // texto de lo que se está haciendo («Escuchando…»)
  grabando: false, segundos: 0,
  escribir: false, borrador: '',
  fotos: [],                      // fotos preparadas para mandar: { blob, url }
  respuestas: {},                 // respuestas rápidas marcadas: índice de pregunta → texto
  voz: (() => { try { return localStorage.getItem('abuelo.voz') !== 'no'; } catch { return true; } })(),
  leido: new Set(),               // mensajes ya leídos en voz alta
  gracias: false,
};

// ── voz del Aparejador ──────────────────────────────────────────────────────
function hablar(texto) {
  if (!E.voz || !('speechSynthesis' in window) || !texto) return;
  const s = window.speechSynthesis; s.cancel();
  const u = new SpeechSynthesisUtterance(texto.replace(/(\d+),(\d+)/g, '$1 coma $2').replace(/×/g, ' por '));
  u.lang = 'es-ES'; u.rate = 0.95;
  const v = s.getVoices().find((x) => /^es(-|_)ES/i.test(x.lang)) || s.getVoices().find((x) => /^es/i.test(x.lang));
  if (v) u.voice = v;
  s.speak(u);
}
function textoParaLeer(m) {
  return [m.texto, ...(m.preguntas || []).map((p, i) => `${(m.preguntas.length > 1 ? ['Primera', 'Segunda', 'Tercera'][i] + ': ' : '')}${p.texto}`)].join('. ');
}

// ── pantalla ────────────────────────────────────────────────────────────────
function cabecera() {
  const enObra = E.pantalla === 'consulta';
  return `<header class="cab"><h1>El Aparejador</h1>
    ${E.pantalla !== 'entrar' ? `<button data-a="voz" aria-pressed="${E.voz}" aria-label="${E.voz ? 'Voz encendida. Pulsa para que no hable' : 'Voz apagada. Pulsa para que hable'}">${E.voz ? ICO.altavoz : ICO.mudo}<span>${E.voz ? 'Voz' : 'Sin voz'}</span></button>` : ''}
    ${enObra ? `<button data-a="inicio" aria-label="Volver a mis obras">${ICO.casa}<span>Obras</span></button>` : ''}</header>`;
}

function pintar() {
  let h = cabecera() + '<main>';
  if (E.pantalla === 'entrar') h += pEntrar();
  else if (E.pantalla === 'cargando') h += '<p class="saludo">Un momento…</p>';
  else if (E.pantalla === 'inicio') h += pInicio();
  else if (E.pantalla === 'consulta') h += pConsulta();
  h += '</main>';
  if (E.pantalla === 'consulta' && E.consulta && ['hablando', 'ficha'].includes(E.consulta.estado)) h += dock();
  $app.innerHTML = h;
  const ta = $app.querySelector('textarea'); if (ta && E.escribir) ta.focus();
}

function pEntrar() {
  const cas = [0, 1, 2, 3].map((i) => `<span>${E.pin[i] ? '•' : ''}</span>`).join('');
  const teclas = ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => `<button data-a="tecla" data-v="${n}">${n}</button>`).join('');
  return `<section class="entrar"><p class="saludo">Hola. Escribe tu código</p><p class="sub">Son 4 números. Te lo ha dado Alejandro.</p>
    <div class="casillas" role="status" aria-label="Llevas ${E.pin.length} de 4 números">${cas}</div>
    ${E.errorPin ? `<p class="error" role="alert">${esc(E.errorPin)}</p>` : ''}
    <div class="teclado">${teclas}<button class="ancha" data-a="borrar">Borrar</button><button data-a="tecla" data-v="0">0</button><span></span></div>
    ${DEMO ? '<p class="sub">Modo de prueba: el código es 1234.</p>' : ''}</section>`;
}

function botonHablar(extra = '') {
  const lbl = E.grabando ? 'Terminar y mandar' : 'Hablar con el Aparejador';
  return `<button class="hablar${E.grabando ? ' grabando' : ''}" data-a="hablar" aria-label="${lbl}" ${E.ocupado && !E.grabando ? 'disabled' : ''} ${extra}>${E.grabando ? '<span class="nivel"></span>' + ICO.parar : ICO.micro}</button>`;
}
function reloj() { const s = E.segundos; return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }

function pInicio() {
  const lista = E.historial.length ? `<section class="tarjeta"><h2>Tus obras</h2><ul class="obras">${E.historial.map((c) => {
    const [cls, txt] = c.estado === 'lista' ? ['lista', 'Plano listo'] : ['dibujando', 'revisando'].includes(c.estado) ? ['dibujo', 'Dibujando'] : c.estado === 'fallo' ? ['fallo', 'Sin terminar'] : c.estado === 'cerrada' ? ['', 'Guardada'] : ['dibujo', 'A medias'];
    return `<li><button data-a="abrir" data-id="${esc(c.id)}"><span class="t">${esc(c.titulo)}<span class="f">${fecha(c.creada)}</span></span><span class="marca ${cls}">${txt}</span></button></li>`;
  }).join('')}</ul></section>` : '';
  return `${E.pausado ? '<p class="banda">El Aparejador está descansando unos días. Puedes ver tus planos.</p>' : ''}
    <p class="saludo">Hola. ¿Qué obra tienes en mente?</p>
    ${botonHablar(E.pausado ? 'disabled' : '')}
    <p class="pie-hablar" aria-live="polite">${E.grabando ? `Te escucho… <b>${reloj()}</b><br>Pulsa otra vez cuando acabes.` : E.ocupado ? esc(E.ocupado) : 'Pulsa y cuéntamelo. Vuelve a pulsar cuando acabes.'}</p>
    ${E.error ? `<p class="error" role="alert">${esc(E.error)}</p>` : ''}
    ${pendientes()}
    ${E.escribir ? escribir() : `<div class="fila"><button class="btn" data-a="foto" ${E.pausado ? 'disabled' : ''}>${ICO.foto}Foto o croquis</button><button class="btn" data-a="escribir" ${E.pausado ? 'disabled' : ''}>${ICO.lapiz}Escribir</button></div>`}
    ${lista}`;
}

function pendientes() {
  if (!E.fotos.length) return '';
  return `<p class="sub">Fotos para mandar con lo próximo que digas o escribas:</p><div class="pendientes">${E.fotos.map((f, i) => `<span><img src="${f.url}" alt="Foto ${i + 1} preparada"><button data-a="quitar-foto" data-i="${i}" aria-label="Quitar la foto ${i + 1}">×</button></span>`).join('')}</div>
    ${!E.grabando && !E.escribir ? '<button class="btn" data-a="mandar-fotos">Mandar solo las fotos</button>' : ''}`;
}
function escribir() {
  return `<div class="escribir tarjeta"><label for="txt"><b>Escríbelo aquí</b></label><textarea id="txt" data-campo="borrador">${esc(E.borrador)}</textarea>
    <div class="fila" style="margin-top:10px"><button class="btn" data-a="cancelar-escribir">Cancelar</button><button class="btn plano" data-a="mandar-texto">Mandar</button></div></div>`;
}

function pConsulta() {
  const c = E.consulta; if (!c) return '';
  let h = `<p class="saludo">${esc(c.titulo || 'Obra nueva')}</p>`;
  const ult = [...c.mensajes].reverse().find((m) => m.autor === 'aparejador');
  for (const m of c.mensajes) {
    if (m.autor === 'abuelo') h += `<div class="msg yo"><div class="quien">Tú</div>${esc(m.texto).replace(/\n/g, '<br>')}${m.fotos && m.fotos.length ? `<div class="fotos">${m.fotos.filter(Boolean).map((u) => `<img src="${esc(u)}" alt="Foto que mandaste">`).join('')}</div>` : ''}</div>`;
    else {
      const activa = m === ult && c.estado === 'hablando';
      h += `<div class="msg el"><div class="quien">El Aparejador<button data-a="leer" data-id="${m.id}" aria-label="Volver a oírlo">${ICO.altavoz}</button></div><div>${esc(m.texto)}</div>
        ${(m.preguntas || []).map((p, i) => `<p class="preg">${esc(p.texto)}</p>${activa && p.respuestas_rapidas.length ? `<div class="chips" role="group" aria-label="Respuestas rápidas">${p.respuestas_rapidas.map((r) => `<button class="chip" data-a="chip" data-i="${i}" data-v="${esc(r)}" aria-pressed="${E.respuestas[i] === r}">${esc(r)}</button>`).join('')}</div>` : ''}`).join('')}
        ${activa && Object.keys(E.respuestas).length ? '<p style="margin:14px 0 0"><button class="btn plano grande" data-a="mandar-respuestas">Mandar estas respuestas</button></p>' : ''}</div>`;
    }
  }
  if (c.estado === 'ficha') h += hojaDeObra(c);
  if (['dibujando', 'revisando'].includes(c.estado)) {
    const paso = c.estado === 'dibujando' ? 0 : 1;
    h += `<section class="tarjeta" aria-live="polite"><h2>Estoy dibujando tu plano</h2><p class="sub">Tardo uno o dos minutos. Puedes dejar el móvil: el plano se queda guardado.</p>
      <ol class="pasos-dibujo"><li class="${paso === 0 ? 'ahora' : 'hecho'}">Dibujo el plano y hago las cuentas</li><li class="${paso === 1 ? 'ahora' : ''}">Repaso las medidas y los avisos</li><li>Te lo enseño</li></ol></section>`;
  }
  if (c.estado === 'lista' && c.plano) h += planoEInforme(c);
  if (c.estado === 'fallo') h += `<section class="error"><h2>No he podido terminar este plano</h2><p>Alejandro lo verá en su panel. Si quieres, empieza la obra otra vez desde el principio.</p><button class="btn" data-a="inicio">Volver a mis obras</button></section>`;
  if (c.estado === 'cerrada' && !c.plano) h += '<p class="banda">Esta obra se quedó a medias. Para seguir, empieza una nueva desde el inicio.</p>';
  if (E.error) h += `<p class="error" role="alert">${esc(E.error)}</p>`;
  if (E.escribir) h += escribir();
  return h + pendientes();
}

function hojaDeObra(c) {
  const f = c.ficha || {};
  const fila = (t, v) => (v && String(v).trim() ? `<dt>${t}</dt><dd>${esc(v)}</dd>` : '');
  const med = (f.medidas || []).map((m) => `<li><span>${esc(m.que)}</span><span class="v${m.segura ? '' : ' sup'}">${m.valor_cm == null ? 'sin saber' : (m.segura ? '' : '≈ ') + metros(m.valor_cm) + ' m'}</span></li>`).join('');
  return `<section class="tarjeta ficha" aria-labelledby="t-ficha"><h2 id="t-ficha">Esto es lo que he entendido</h2><dl>
    ${fila('Dónde', f.estancia)}${fila('Qué quieres', f.lo_que_quiere || f.objetivo)}${fila('Cómo está ahora', f.estado_actual)}${fila('Materiales', f.materiales)}${fila('A tener en cuenta', f.restricciones)}</dl>
    ${med ? `<h3>Medidas</h3><ul class="medidas">${med}</ul>${(f.medidas || []).some((m) => !m.segura) ? '<p class="sub">Las que llevan ≈ las he supuesto yo.</p>' : ''}` : ''}
    <div class="botones-ficha"><button class="btn si grande" data-a="confirmar">Sí, dibújalo</button><button class="btn grande" data-a="corregir">Corregir algo</button></div></section>`;
}

function planoEInforme(c) {
  const inf = c.informe || {};
  const avisos = (inf.avisos || []).map((a) => `<p class="aviso ${esc(a.nivel)}">${a.nivel === 'importante' ? '<b>Importante: </b>' : ''}${esc(a.texto)}</p>`).join('');
  const mats = (inf.materiales || []).map((m) => `<li><b>${esc(String(m.cantidad).replace('.', ','))} ${esc(m.unidad)}</b> ${esc(m.material)}${m.nota ? `<small>${esc(m.nota)}</small>` : ''}</li>`).join('');
  const pasos = (inf.pasos || []).map((p) => `<li><b>${esc(p.titulo)}</b>${esc(p.detalle)}</li>`).join('');
  const lista = (xs) => `<ul>${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  return `<section class="tarjeta"><h2>Tu plano</h2>
    ${c.dudas ? `<p class="aviso atencion"><b>Ojo:</b> al repasarlo me han quedado dudas. Compruébalo bien: ${esc(c.dudas.join(' · '))}</p>` : ''}
    <div class="lamina" id="lamina" data-a="ampliar" role="button" tabindex="0" aria-label="Plano. Tócalo para verlo en grande">${dibujarPlano(c.plano, { fecha: fecha(c.creada) })}</div>
    <div class="fila" style="margin-top:12px"><button class="btn" data-a="ampliar">${ICO.lupa}Ver en grande</button><button class="btn" data-a="compartir">${ICO.compartir}Compartir</button></div></section>
    <section class="tarjeta"><h2>Cómo hacerlo</h2><p>${esc(inf.resumen)}</p>${avisos}
    ${mats ? `<h3>Material</h3><ul class="mat">${mats}</ul>` : ''}
    ${(inf.herramientas || []).length ? `<h3>Herramientas</h3>${lista(inf.herramientas)}` : ''}
    ${pasos ? `<h3>Pasos</h3><ol class="pasos">${pasos}</ol>` : ''}
    ${inf.tiempo_estimado ? `<h3>Tiempo</h3><p>${esc(inf.tiempo_estimado)}</p>` : ''}
    ${(inf.profesional || []).length ? `<h3>Para un profesional</h3>${lista(inf.profesional)}` : ''}
    ${(inf.supuestos || []).length ? `<h3>Lo que he supuesto</h3>${lista(inf.supuestos)}` : ''}
    <p class="orientativo">Plano y cuentas orientativos. Comprueba las medidas en obra antes de cortar o comprar material.</p></section>
    <section class="tarjeta"><h2>¿Te ha servido?</h2>${c.valoracion || E.gracias ? '<p>Gracias. Así el Aparejador aprende.</p>' : `<div class="fila"><button class="btn" data-a="valorar" data-v="si">Sí</button><button class="btn" data-a="valorar" data-v="regular">Regular</button><button class="btn" data-a="valorar" data-v="no">No</button></div>`}
    <p style="margin-top:14px"><button class="btn grande" data-a="inicio">Nueva obra</button></p></section>`;
}

function dock() {
  const c = E.consulta;
  const txt = E.grabando ? `Te escucho… <b>${reloj()}</b><br>Pulsa el botón cuando acabes.` : E.ocupado ? esc(E.ocupado) : c.estado === 'ficha' ? 'Si algo no está bien, pulsa y dime qué cambio.' : 'Pulsa y contéstale de palabra.';
  return `<div class="dock"><div class="in">${botonHablar()}<p class="estado" aria-live="polite">${txt}</p>
    <button class="mini" data-a="foto" aria-label="Mandar una foto o un croquis" ${E.grabando ? 'disabled' : ''}>${ICO.foto}</button>
    <button class="mini" data-a="escribir" aria-label="Escribir en vez de hablar" ${E.grabando ? 'disabled' : ''}>${ICO.lapiz}</button></div></div>`;
}

// ── grabar ──────────────────────────────────────────────────────────────────
let rec = null, trozos = [], flujo = null, crono = null, analizador = null, raf = 0;
const TIPOS = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
async function empezarGrabacion() {
  if (!navigator.mediaDevices || !window.MediaRecorder) { E.error = 'Este móvil no deja grabar desde aquí. Usa «Escribir».'; return pintar(); }
  try { flujo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
  catch { E.error = 'Para hablar, el móvil tiene que dejar usar el micrófono. Cuando lo pregunte, pulsa «Permitir».'; return pintar(); }
  window.speechSynthesis && window.speechSynthesis.cancel();
  const tipo = TIPOS.find((t) => MediaRecorder.isTypeSupported(t)) || '';
  rec = new MediaRecorder(flujo, tipo ? { mimeType: tipo } : undefined);
  trozos = []; rec.ondataavailable = (e) => e.data.size && trozos.push(e.data);
  rec.start(1000);
  E.grabando = true; E.segundos = 0; E.error = ''; pintar();
  crono = setInterval(() => { E.segundos++; const b = document.querySelector('.pie-hablar b, .dock .estado b'); if (b) b.textContent = reloj(); if (E.segundos >= 180) terminarGrabacion(); }, 1000);
  try { // aro que se mueve con la voz: así sabe que le oye
    const ctx = new (window.AudioContext || window.webkitAudioContext)(); const src = ctx.createMediaStreamSource(flujo);
    analizador = ctx.createAnalyser(); analizador.fftSize = 512; src.connect(analizador);
    const buf = new Uint8Array(analizador.fftSize);
    const bucle = () => { analizador.getByteTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v - 128)); const el = document.querySelector('.hablar.grabando'); if (el) el.style.setProperty('--nivel', (1 + Math.min(m / 128, 1) * 0.35).toFixed(3)); raf = requestAnimationFrame(bucle); };
    bucle(); rec.addEventListener('stop', () => { cancelAnimationFrame(raf); ctx.close(); });
  } catch { /* sin aro, no pasa nada */ }
  avisar('Grabando. Pulsa otra vez para terminar.');
}
function terminarGrabacion() {
  if (!rec) return;
  clearInterval(crono);
  rec.onstop = () => {
    flujo.getTracks().forEach((t) => t.stop());
    const tipo = rec.mimeType || 'audio/webm';
    const blob = new Blob(trozos, { type: tipo.split(';')[0] });
    const ext = /mp4/.test(tipo) ? 'm4a' : /ogg/.test(tipo) ? 'ogg' : 'webm';
    rec = null; E.grabando = false;
    if (E.segundos < 1 || blob.size < 800) { E.error = 'No me ha llegado nada. Pulsa, habla, y vuelve a pulsar al acabar.'; return pintar(); }
    enviar({ audio: new File([blob], `voz.${ext}`, { type: blob.type }) });
  };
  rec.stop();
}

// ── fotos (se achican antes de mandarlas) ───────────────────────────────────
async function achicar(file) {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
    cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
    const blob = await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.85));
    return new File([blob], 'foto.jpg', { type: 'image/jpeg' });
  } catch { return file; }
}
function elegirFoto() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true;
  inp.onchange = async () => {
    for (const f of [...inp.files].slice(0, 4 - E.fotos.length)) { const a = await achicar(f); E.fotos.push({ blob: a, url: URL.createObjectURL(a) }); }
    pintar(); avisar(`${E.fotos.length} foto(s) preparada(s). Ahora dime o escribe qué es.`);
  };
  inp.click();
}

// ── hablar con el servidor ──────────────────────────────────────────────────
function mostrarError(e) {
  E.error = e instanceof ErrorApi ? e.message : 'Algo ha fallado. Vuelve a intentarlo.';
  if (e instanceof ErrorApi && e.error === 'sesion') { E.pantalla = 'entrar'; E.pin = ''; E.errorPin = 'Vuelve a escribir tu código.'; }
  if (e instanceof ErrorApi && e.error === 'pausado') E.pausado = true;
}
async function enviar({ texto = '', audio = null }) {
  const c = E.consulta && ['hablando', 'ficha'].includes(E.consulta.estado) ? E.consulta : null;
  const fotos = E.fotos.map((f) => f.blob);
  E.ocupado = audio ? 'Te estoy escuchando y pensando…' : 'Pensando…'; E.error = ''; E.escribir = false; pintar();
  try {
    const r = await api.mensaje({ consultaId: c && c.id, texto, audio, fotos });
    E.fotos.forEach((f) => URL.revokeObjectURL(f.url)); E.fotos = []; E.respuestas = {}; E.borrador = '';
    E.consulta = r; E.pantalla = 'consulta';
  } catch (e) { mostrarError(e); }
  E.ocupado = ''; pintar(); leerNuevo(); scrollFinal();
}
function leerNuevo() {
  const c = E.consulta; if (!c) return;
  const m = [...c.mensajes].reverse().find((x) => x.autor === 'aparejador');
  if (m && !E.leido.has(c.id + ':' + m.id)) {
    E.leido.add(c.id + ':' + m.id);
    hablar(c.estado === 'ficha' ? m.texto + '. Si está bien, pulsa el botón verde: Sí, dibújalo.' : textoParaLeer(m));
  }
}
function scrollFinal() { requestAnimationFrame(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })); }

let sondeo = 0;
function vigilarDibujo() {
  clearTimeout(sondeo);
  const c = E.consulta;
  if (!c || !['dibujando', 'revisando'].includes(c.estado)) return;
  sondeo = setTimeout(async () => {
    try {
      const r = await api.abrir(c.id);
      if (!E.consulta || E.consulta.id !== r.id) return;
      const antes = E.consulta.estado; E.consulta = r;
      if (r.estado !== antes) {
        pintar();
        if (r.estado === 'lista') { hablar('Ya tienes el plano. ' + ((r.informe && r.informe.resumen) || '')); avisar('El plano está listo.'); document.getElementById('lamina')?.scrollIntoView({ behavior: 'smooth' }); }
      }
    } catch (e) { if (e instanceof ErrorApi && e.error === 'sesion') { mostrarError(e); return pintar(); } }
    vigilarDibujo();
  }, DEMO && params.has('rapido') ? 300 : 4000);
}

// al abrir la app se sigue con la obra a medias; desde el botón «Obras» se va siempre al inicio
async function cargarInicio({ seguir = true } = {}) {
  try {
    const r = await api.estado();
    E.historial = r.historial; E.pausado = r.pausado;
    if (r.en_curso && seguir) { E.consulta = r.en_curso; E.pantalla = 'consulta'; } else { E.consulta = null; E.pantalla = 'inicio'; }
  } catch (e) { mostrarError(e); if (E.pantalla === 'cargando') E.pantalla = 'inicio'; }
  pintar(); vigilarDibujo();
}

// ── el visor grande y compartir ─────────────────────────────────────────────
function ampliar() {
  const c = E.consulta; if (!c || !c.plano) return;
  const v = document.createElement('div'); v.className = 'visor'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'Plano en grande');
  let z = 2;
  v.innerHTML = `<div class="barra"><button class="btn" data-z="-">Menos</button><button class="btn" data-z="+">Más</button><span style="flex:1"></span><button class="btn" data-z="x">Cerrar</button></div><div class="area">${dibujarPlano(c.plano, { fecha: fecha(c.creada) })}</div>`;
  const svg = v.querySelector('svg'), ancho = () => { svg.style.width = Math.round(Math.min(window.innerWidth, 1000) * z) + 'px'; };
  ancho();
  v.addEventListener('click', (e) => { const b = e.target.closest('[data-z]'); if (!b) return; if (b.dataset.z === 'x') { v.remove(); document.querySelector('[data-a="ampliar"]')?.focus(); return; } z = Math.max(1, Math.min(5, z + (b.dataset.z === '+' ? 0.75 : -0.75))); ancho(); });
  document.body.appendChild(v); v.querySelector('[data-z="x"]').focus();
}
async function compartir() {
  const c = E.consulta; if (!c || !c.plano) return;
  const svg = dibujarPlano(c.plano, { fecha: fecha(c.creada) });
  const m = svg.match(/viewBox="0 0 (\d+) (\d+)"/); const w = +m[1] * 2, h = +m[2] * 2;
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(img, 0, 0, w, h);
  const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
  const nombre = (c.titulo || 'plano').replace(/[^\p{L}\p{N} _-]/gu, '').trim().replace(/\s+/g, '-') + '.png';
  const file = new File([blob], nombre, { type: 'image/png' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: c.titulo || 'Plano' }); return; } } catch { return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
  avisar('Plano guardado en el móvil.');
}

// ── botones ─────────────────────────────────────────────────────────────────
$app.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"][data-a]')) { e.preventDefault(); e.target.click(); } });
$app.addEventListener('input', (e) => { if (e.target.dataset.campo === 'borrador') E.borrador = e.target.value; });
$app.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const a = b.dataset.a;
  if (a === 'tecla' && E.pin.length < 4) {
    E.pin += b.dataset.v; E.errorPin = ''; pintar();
    if (E.pin.length === 4) {
      try { await api.entrar(E.pin); E.pin = ''; E.pantalla = 'cargando'; pintar(); hablar('Hola. Pulsa el botón amarillo y cuéntame tu obra.'); return cargarInicio(); }
      catch (err) { E.pin = ''; E.errorPin = err.error === 'codigo' ? `Ese código no es.${err.quedan ? ` Te quedan ${err.quedan} intentos.` : ''}` : err.message; pintar(); }
    }
  }
  else if (a === 'borrar') { E.pin = E.pin.slice(0, -1); pintar(); }
  else if (a === 'voz') { E.voz = !E.voz; try { localStorage.setItem('abuelo.voz', E.voz ? 'si' : 'no'); } catch { /* */ } if (!E.voz) window.speechSynthesis?.cancel(); pintar(); }
  else if (a === 'inicio') { window.speechSynthesis?.cancel(); clearTimeout(sondeo); E.consulta = null; E.error = ''; E.escribir = false; E.gracias = false; E.pantalla = 'cargando'; pintar(); await cargarInicio({ seguir: false }); window.scrollTo(0, 0); }
  else if (a === 'abrir') { E.pantalla = 'cargando'; pintar(); try { E.consulta = await api.abrir(b.dataset.id); E.pantalla = 'consulta'; E.gracias = false; } catch (err) { mostrarError(err); E.pantalla = 'inicio'; } pintar(); vigilarDibujo(); }
  else if (a === 'hablar') { if (E.grabando) terminarGrabacion(); else empezarGrabacion(); }
  else if (a === 'foto') elegirFoto();
  else if (a === 'quitar-foto') { const f = E.fotos.splice(+b.dataset.i, 1)[0]; if (f) URL.revokeObjectURL(f.url); pintar(); }
  else if (a === 'mandar-fotos') enviar({ texto: '' });
  else if (a === 'escribir') { E.escribir = true; pintar(); }
  else if (a === 'cancelar-escribir') { E.escribir = false; pintar(); }
  else if (a === 'mandar-texto') { const t = E.borrador.trim(); if (!t && !E.fotos.length) return; enviar({ texto: t }); }
  else if (a === 'chip') { const i = b.dataset.i; E.respuestas[i] = E.respuestas[i] === b.dataset.v ? undefined : b.dataset.v; if (E.respuestas[i] === undefined) delete E.respuestas[i]; pintar(); }
  else if (a === 'mandar-respuestas') {
    const ult = [...E.consulta.mensajes].reverse().find((m) => m.autor === 'aparejador');
    const t = Object.entries(E.respuestas).map(([i, v]) => `${ult.preguntas[i].texto} ${v}`).join('\n');
    enviar({ texto: t });
  }
  else if (a === 'leer') { const m = E.consulta.mensajes.find((x) => String(x.id) === b.dataset.id); if (m) { const v = E.voz; E.voz = true; hablar(textoParaLeer(m)); E.voz = v; } }
  else if (a === 'confirmar') {
    b.disabled = true;
    try { E.consulta = await api.confirmar(E.consulta.id); hablar('Perfecto. Me pongo a dibujarlo. Tardo un minuto o dos.'); }
    catch (err) { mostrarError(err); }
    pintar(); scrollFinal(); vigilarDibujo();
  }
  else if (a === 'corregir') { hablar('Dime qué cambio. Pulsa el botón amarillo y cuéntamelo.'); document.querySelector('.dock .hablar')?.focus(); }
  else if (a === 'ampliar') ampliar();
  else if (a === 'compartir') compartir().catch(() => { E.error = 'No he podido preparar la imagen del plano.'; pintar(); });
  else if (a === 'valorar') { try { await api.valorar(E.consulta.id, b.dataset.v); E.gracias = true; } catch (err) { mostrarError(err); } pintar(); }
});

pintar();
if (E.pantalla === 'cargando') cargarInicio();
window.__ABUELO = { E, api, DEMO };
