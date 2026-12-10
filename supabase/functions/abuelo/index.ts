// Edge Function «abuelo»: la puerta del Rincón del Abuelo y del panel de Alejandro.
// Se despliega sola desde GitHub (.github/workflows/abuelo-funcion.yml) sin comprobación de JWT:
// la seguridad la pone ella misma (código de 4 cifras, clave del panel y sesiones propias).
import { app, cors } from './deps.ts';

Deno.serve(async (req) => {
  const h = cors(req.headers.get('origin'));
  if (req.method === 'OPTIONS') return new Response('ok', { headers: h });
  if (req.method !== 'POST') return new Response('Método no permitido', { status: 405, headers: h });

  let accion = '', datos: Record<string, unknown> = {};
  try {
    if ((req.headers.get('content-type') || '').includes('multipart/form-data')) {
      const fd = await req.formData();
      accion = String(fd.get('accion') || '');
      datos = {
        consulta_id: fd.get('consulta_id') || undefined,
        texto: fd.get('texto') || '',
        audio: fd.get('audio') instanceof File ? fd.get('audio') : null,
        fotos: fd.getAll('fotos').filter((f) => f instanceof File),
      };
    } else {
      datos = await req.json();
      accion = String(datos.accion || '');
    }
  } catch {
    return Response.json({ error: 'peticion', mensaje: 'Petición mal formada.' }, { status: 400, headers: h });
  }

  if (accion.startsWith('_')) return Response.json({ error: 'accion' }, { status: 404, headers: h });
  const token = req.headers.get('x-abuelo-token') || undefined;
  const { status, body } = await app.atender(accion, datos, { token });
  return Response.json(body, { status, headers: h });
});
