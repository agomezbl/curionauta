// Piezas comunes de las dos Edge Functions del Rincón del Abuelo:
//  · «abuelo»: la puerta del rincón y del panel (contesta rápido).
//  · «abuelo-trabajo»: dibuja y revisa en segundo plano. Va aparte para que cada dibujo empiece en un
//    proceso nuevo y tenga su tiempo entero (Supabase corta cada proceso a los 150 s en el plan gratuito).
// Secretos (Supabase → Edge Functions → Secrets): ANTHROPIC_API_KEY, GROQ_API_KEY, ABUELO_CLAVE_PANEL.
// SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY los pone Supabase solo.

import { createClient } from 'npm:@supabase/supabase-js@2.120.0';
import { crearApp, claveInterna } from './logica.js';
export { claveInterna };
import { crearRepo, crearArchivos } from './repo-supabase.js';
import { llamarClaude } from './claude.js';
import { transcribir } from './groq.js';

export const URL_SB = Deno.env.get('SUPABASE_URL') ?? '';
export const SERVICIO = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const sb = createClient(URL_SB, SERVICIO, { auth: { persistSession: false, autoRefreshToken: false } });

const ORIGENES = [/^https:\/\/(www\.)?curionaut\.org$/, /^https:\/\/curionauta\.agomez-saturno\.workers\.dev$/, /^http:\/\/localhost(:\d+)?$/];
export const cors = (origen: string | null) => ({
  'Access-Control-Allow-Origin': origen && ORIGENES.some((r) => r.test(origen)) ? origen : 'https://curionaut.org',
  'Access-Control-Allow-Headers': 'content-type, x-abuelo-token, apikey, authorization, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
});

// cada paso largo (dibujar, revisar) va en su propia llamada, para que cada uno tenga su tiempo
async function llamarInterno(accion: string, consultaId: string) {
  const r = await fetch(`${URL_SB}/functions/v1/abuelo-trabajo`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-abuelo-interno': await claveInterna(SERVICIO) },
    body: JSON.stringify({ accion, consulta_id: consultaId }),
  });
  await r.body?.cancel();
}

// @ts-ignore EdgeRuntime existe en Supabase
export const enSegundoPlano = (p: Promise<unknown>) => { const q = p.catch((e) => console.error('segundo plano', e)); try { EdgeRuntime.waitUntil(q); } catch { /* local */ } return q; };

export const app = crearApp({
  repo: crearRepo(sb),
  archivos: crearArchivos(sb),
  ia: {
    claude: (p: Record<string, unknown>) => llamarClaude({ ...p, clave: Deno.env.get('ANTHROPIC_API_KEY') } as never),
    transcribir: (p: Record<string, unknown>) => transcribir({ ...p, clave: Deno.env.get('GROQ_API_KEY') } as never),
  },
  secretos: { clavePanel: Deno.env.get('ABUELO_CLAVE_PANEL') ?? '', servicio: SERVICIO },
  llamarInterno,
  enSegundoPlano,
  log: (...a: unknown[]) => console.log(...a),
});

