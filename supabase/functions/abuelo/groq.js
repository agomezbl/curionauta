// Transcripción de voz con Whisper en Groq (plan gratuito, sin tarjeta).
// Si algún día se cambia de servicio, solo hay que tocar este archivo.

const API = 'https://api.groq.com/openai/v1/audio/transcriptions';
// Palabras de obra que ayudan a Whisper a no confundirse
const PISTA = 'Obra en casa: tabique, pladur, ladrillo, rasilla, yeso, alicatar, azulejo, solera, rozas, premarco, ' +
  'muro de carga, bajante, plato de ducha, mampara, encimera, cotas, centímetros, metros.';

export async function transcribir({ clave, archivo, fetchFn = fetch }) {
  if (!clave) throw new Error('Falta la clave de Groq (secreto GROQ_API_KEY).');
  const fd = new FormData();
  fd.append('file', archivo, archivo.name || 'audio.webm');
  fd.append('model', 'whisper-large-v3');
  fd.append('language', 'es');
  fd.append('response_format', 'json');
  fd.append('temperature', '0');
  fd.append('prompt', PISTA);
  const t0 = Date.now();
  let r;
  for (let intento = 0; intento < 2; intento++) {
    r = await fetchFn(API, { method: 'POST', headers: { Authorization: `Bearer ${clave}` }, body: fd });
    if (r.ok || r.status !== 429) break;
    await new Promise((res) => setTimeout(res, 2500));
  }
  if (!r.ok) throw new Error(`La transcripción respondió ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const d = await r.json();
  return { texto: (d.text || '').trim(), segundos: (Date.now() - t0) / 1000 };
}
