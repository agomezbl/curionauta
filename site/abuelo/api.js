// Cómo habla la web con el servidor (la Edge Function «abuelo»). Con ?demo=1 no sale nada de la página:
// contesta demo.js con dos obras de ejemplo, para enseñarlo y para las pruebas.

export class ErrorApi extends Error {
  constructor(cuerpo, status) { super(cuerpo.mensaje || 'Algo ha fallado.'); Object.assign(this, cuerpo); this.status = status; }
}

export function crearApi({ url, clavePublica, demo, guardaToken = 'abuelo.token' }) {
  const leer = () => { try { return localStorage.getItem(guardaToken); } catch { return null; } };
  const guardar = (t) => { try { t ? localStorage.setItem(guardaToken, t) : localStorage.removeItem(guardaToken); } catch { /* sin almacenamiento */ } };
  let token = leer();

  async function llamar(accion, datos = {}, archivos = null) {
    let res;
    if (demo) res = await demo.atender(accion, { ...datos, ...(archivos || {}) }, { token });
    else {
      const headers = {};
      if (clavePublica) headers.apikey = clavePublica;
      if (token) headers['x-abuelo-token'] = token;
      let body;
      if (archivos) {
        body = new FormData();
        body.append('accion', accion);
        for (const [k, v] of Object.entries(datos)) if (v !== undefined && v !== null) body.append(k, v);
        if (archivos.audio) body.append('audio', archivos.audio, archivos.audio.name || 'voz');
        for (const f of archivos.fotos || []) body.append('fotos', f, f.name || 'foto.jpg');
      } else { headers['content-type'] = 'application/json'; body = JSON.stringify({ accion, ...datos }); }
      let r;
      try { r = await fetch(url, { method: 'POST', headers, body }); }
      catch { throw new ErrorApi({ error: 'red', mensaje: 'No hay conexión. Mira si el móvil tiene internet y vuelve a probar.' }, 0); }
      let cuerpo = {};
      try { cuerpo = await r.json(); } catch { /* respuesta vacía */ }
      res = { status: r.status, body: cuerpo };
    }
    if (res.status === 401 && res.body.error === 'sesion') { token = null; guardar(null); }
    if (res.status >= 400) throw new ErrorApi(res.body, res.status);
    if (res.body && res.body.token) { token = res.body.token; guardar(token); }
    return res.body;
  }

  return {
    get conSesion() { return !!token; },
    salir() { token = null; guardar(null); },
    llamar,
    entrar: (pin) => llamar('entrar', { pin }),
    estado: () => llamar('estado'),
    abrir: (id) => llamar('abrir', { consulta_id: id }),
    mensaje: ({ consultaId, texto, audio, fotos }) => llamar('mensaje', { consulta_id: consultaId, texto: texto || '' }, { audio, fotos: fotos || [] }),
    confirmar: (id) => llamar('confirmar', { consulta_id: id }),
    valorar: (id, valor) => llamar('valorar', { consulta_id: id, valor }),
  };
}
