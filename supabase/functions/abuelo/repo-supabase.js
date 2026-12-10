// Acceso a la base de datos y a los archivos de Supabase (con la clave de servidor).
// Mismas funciones que el «repo» de mentira de tools/test-abuelo.js.

const CUBO = 'abuelo';

export function crearRepo(sb) {
  const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
  const una = async (q) => ok(await q);

  return {
    async ajustes() { return una(sb.from('abuelo_ajustes').select('*').eq('id', 1).single()); },
    async guardarAjustes(c) { await una(sb.from('abuelo_ajustes').update(c).eq('id', 1)); },

    async intentosRecientes(tipo, desde) {
      const { count, error } = await sb.from('abuelo_intentos').select('id', { count: 'exact', head: true }).eq('tipo', tipo).gte('creado', desde);
      if (error) throw new Error(error.message); return count || 0;
    },
    async apuntarIntento(tipo) { await una(sb.from('abuelo_intentos').insert({ tipo })); },
    async borrarIntentos(tipo) { await una(sb.from('abuelo_intentos').delete().eq('tipo', tipo)); },

    async crearSesion(token_hash, tipo, caduca) { await una(sb.from('abuelo_sesiones').insert({ token_hash, tipo, caduca })); },
    async sesionValida(token_hash, tipo, ahora) {
      const d = await una(sb.from('abuelo_sesiones').select('tipo').eq('token_hash', token_hash).eq('tipo', tipo).gt('caduca', ahora).maybeSingle());
      return !!d;
    },
    async borrarSesiones(tipo) { await una(sb.from('abuelo_sesiones').delete().eq('tipo', tipo)); },
    async borrarSesion(token_hash) { await una(sb.from('abuelo_sesiones').delete().eq('token_hash', token_hash)); },

    async consulta(id) { return una(sb.from('abuelo_consultas').select('*').eq('id', id).maybeSingle()); },
    async crearConsulta(c) { return una(sb.from('abuelo_consultas').insert(c).select('*').single()); },
    // con siEstado solo cambia si la consulta sigue en ese estado (dos pasos a la vez no se pisan)
    async actualizarConsulta(id, cambios, { siEstado } = {}) {
      let q = sb.from('abuelo_consultas').update(cambios).eq('id', id);
      if (siEstado) q = q.eq('estado', siEstado);
      const d = await una(q.select('id'));
      return d.length > 0;
    },
    async consultas({ limite = 40 } = {}) {
      return una(sb.from('abuelo_consultas').select('id, creada, actualizada, titulo, estado, valoracion, version_prompts, intentos_dibujo, revision, plano').order('creada', { ascending: false }).limit(limite));
    },
    async consultasAtascadas(estados, antes) {
      return una(sb.from('abuelo_consultas').select('*').in('estado', estados).lt('actualizada', antes));
    },
    async cerrarAbiertas(exceptoId) {
      await una(sb.from('abuelo_consultas').update({ estado: 'cerrada' }).in('estado', ['hablando', 'ficha']).neq('id', exceptoId));
    },

    async mensajes(consultaId) { return una(sb.from('abuelo_mensajes').select('*').eq('consulta_id', consultaId).order('id')); },
    async crearMensaje(m) { return una(sb.from('abuelo_mensajes').insert(m).select('*').single()); },
    async mensajesConAudioAntesDe(antes) { return una(sb.from('abuelo_mensajes').select('id, audio_path').not('audio_path', 'is', null).lt('creado', antes).limit(200)); },
    async quitarAudio(id) { await una(sb.from('abuelo_mensajes').update({ audio_path: null }).eq('id', id)); },

    async cuaderno() { return una(sb.from('abuelo_cuaderno').select('*').order('clave')); },
    async guardarCuaderno({ clave, valor, origen }) {
      const todos = await una(sb.from('abuelo_cuaderno').select('id, clave'));
      const ya = todos.find((c) => c.clave.toLowerCase() === clave.toLowerCase());
      if (ya) await una(sb.from('abuelo_cuaderno').update({ valor, origen, actualizado: new Date().toISOString() }).eq('id', ya.id));
      else await una(sb.from('abuelo_cuaderno').insert({ clave, valor, origen }));
    },
    async editarCuaderno(id, c) { await una(sb.from('abuelo_cuaderno').update({ ...c, actualizado: new Date().toISOString() }).eq('id', id)); },
    async borrarCuaderno(id) { await una(sb.from('abuelo_cuaderno').delete().eq('id', id)); },

    async apuntarCoste(c) { await una(sb.from('abuelo_costes').insert(c)); },
    async costesDe(consultaId) { return una(sb.from('abuelo_costes').select('*').eq('consulta_id', consultaId).order('id')); },
    async costesPorConsulta(ids) {
      if (!ids.length) return {};
      const filas = await una(sb.from('abuelo_costes').select('consulta_id, usd').in('consulta_id', ids));
      const s = {}; for (const f of filas) s[f.consulta_id] = (s[f.consulta_id] || 0) + Number(f.usd); return s;
    },
    async cuentas() { return una(sb.rpc('abuelo_cuentas')); },

    async mejoras({ consultaId, pendientes } = {}) {
      let q = sb.from('abuelo_mejoras').select('*').order('creado', { ascending: false });
      if (consultaId) q = q.eq('consulta_id', consultaId);
      if (pendientes) q = q.eq('hecha', false);
      return una(q);
    },
    async crearMejora(m) { await una(sb.from('abuelo_mejoras').insert(m)); },
    async marcarMejora(id, hecha) { await una(sb.from('abuelo_mejoras').update({ hecha }).eq('id', id)); },
  };
}

export function crearArchivos(sb) {
  const st = () => sb.storage.from(CUBO);
  return {
    async subir(path, blob, tipo) { const { error } = await st().upload(path, blob, { contentType: tipo, upsert: false }); if (error) throw new Error(error.message); },
    async bajar(path) {
      const { data, error } = await st().download(path); if (error) throw new Error(error.message);
      return { bytes: new Uint8Array(await data.arrayBuffer()), tipo: data.type };
    },
    async urlFirmada(path, segundos) { const { data, error } = await st().createSignedUrl(path, segundos); if (error) throw new Error(error.message); return data.signedUrl; },
    async borrar(paths) { if (paths.length) { const { error } = await st().remove(paths); if (error) throw new Error(error.message); } },
  };
}
