// Edge Function «abuelo-trabajo»: dibuja (Delineante) y revisa (Revisor) en segundo plano.
// Solo acepta llamadas de la función «abuelo» (cabecera x-abuelo-interno, sacada de la clave de servidor).
// Contesta enseguida y sigue trabajando: el rincón va preguntando cómo va.
import { app, claveInterna, enSegundoPlano, SERVICIO } from '../abuelo/deps.ts';

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Método no permitido', { status: 405 });
  const interno = req.headers.get('x-abuelo-interno') || '';
  if (interno !== await claveInterna(SERVICIO)) return Response.json({ error: 'interno' }, { status: 403 });
  let datos: Record<string, unknown>;
  try { datos = await req.json(); } catch { return Response.json({ error: 'peticion' }, { status: 400 }); }
  const accion = String(datos.accion || '');
  if (!['_dibujar', '_revisar'].includes(accion)) return Response.json({ error: 'accion' }, { status: 404 });
  enSegundoPlano(app.atender(accion, datos, { interno }));
  return Response.json({ aceptado: true }, { status: 202 });
});
