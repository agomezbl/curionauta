// Llamada a la API de mensajes de Claude con salida estructurada (JSON Schema) y esfuerzo.
// Devuelve { json, usage, segundos }. Reintenta una vez si la API está saturada.

const API = 'https://api.anthropic.com/v1/messages';
const VERSION_API = '2026-10-21';

export class ErrorIA extends Error {
  constructor(mensaje, detalle) { super(mensaje); this.detalle = detalle; }
}

export async function llamarClaude({ clave, modelo, system, messages, schema, esfuerzo, maxTokens, fetchFn = fetch }) {
  if (!clave) throw new ErrorIA('Falta la clave de la API de Claude (secreto ANTHROPIC_API_KEY).');
  const cuerpo = {
    model: modelo,
    max_tokens: maxTokens,
    system,
    messages,
    output_config: { format: { type: 'json_schema', schema }, ...(esfuerzo ? { effort: esfuerzo } : {}) },
  };
  const t0 = Date.now();
  let ultimo;
  for (let intento = 0; intento < 2; intento++) {
    const r = await fetchFn(API, {
      method: 'POST',
      headers: { 'x-api-key': clave, 'anthropic-version': VERSION_API, 'content-type': 'application/json' },
      body: JSON.stringify(cuerpo),
    });
    if (r.ok) {
      const d = await r.json();
      const segundos = (Date.now() - t0) / 1000;
      if (d.stop_reason === 'max_tokens') throw new ErrorIA('La respuesta se cortó por largo.', { usage: d.usage, segundos });
      if (d.stop_reason === 'refusal') throw new ErrorIA('El modelo no quiso responder.', { usage: d.usage, segundos });
      const bloque = (d.content || []).find((b) => b.type === 'text');
      if (!bloque) throw new ErrorIA('La respuesta no trae texto.', { usage: d.usage, segundos });
      let json;
      try { json = JSON.parse(bloque.text); } catch { throw new ErrorIA('La respuesta no es JSON válido.', { usage: d.usage, segundos }); }
      return { json, usage: d.usage || {}, segundos };
    }
    ultimo = { status: r.status, texto: (await r.text()).slice(0, 500) };
    if (![429, 500, 502, 503, 529].includes(r.status)) break;
    await new Promise((res) => setTimeout(res, 3000));
  }
  throw new ErrorIA(`La API de Claude respondió ${ultimo.status}.`, ultimo);
}

// Contenido de un mensaje de usuario: primero las imágenes, luego el texto
export function contenido(texto, imagenes = []) {
  return [
    ...imagenes.map((im) => ({ type: 'image', source: { type: 'base64', media_type: im.tipo, data: im.base64 } })),
    { type: 'text', text: texto || '(sin texto)' },
  ];
}
