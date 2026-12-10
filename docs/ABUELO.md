# Rincón del Abuelo — ficha

Página privada en **curionaut.org/abuelo/** para que el padre de Alejandro hable con **«el Aparejador»** y reciba
planos con medidas e informes de sus obras. Diseño y decisiones: documento «Rincón del Abuelo — Diseño y arquitectura»
(en los documentos de Alejandro en Claude). Solo en español (es para una persona); no se enlaza desde la web pública
y lleva `noindex`.

## Estado: v0.1 (10/12/2026), sin publicar todavía
- Hecho y probado con piezas de mentira: web del rincón, panel, base de datos, las dos Edge Functions y el dibujo del plano.
- Falta lo que solo puede hacer Alejandro (claves y permisos, pasos de abajo) y la primera prueba real con IA.
- Probar la web sin servidor: `curionaut.org/abuelo/?demo=1` (código 1234) y `curionaut.org/abuelo/panel/?demo=1` (clave «demo»).

## Cómo funciona
1. El abuelo entra con un **código de 4 cifras** (bloqueo de 15 min tras 5 fallos; Alejandro lo cambia en el panel).
2. Pulsa el botón amarillo y habla, o escribe, y puede mandar fotos o croquis (se achican a 1600 px antes de subir).
3. **Capataz** (Claude Haiku 5.5): 2–3 preguntas a la vez, como mucho dos rondas, y una **hoja de obra** para confirmar.
   Va llenando el **cuaderno del piso** con lo que él confirma, para no volver a preguntarlo.
4. «Sí, dibújalo» → **Delineante** (Claude Opus 5.5) devuelve el plano como datos + el informe.
   `comprobar.js` revisa la geometría y los avisos obligatorios; **Revisor** (Claude Sonnet 5.5) lo repasa.
   Si algo grave falla, el Delineante lo rehace **una vez** con las notas; si vuelve a fallar se entrega avisando de las dudas.
5. El plano lo dibuja **nuestro código** (`site/abuelo/plano.js`): muros existentes/nuevos/derribar, huecos, giro de puertas,
   cotas (≈ en naranja si son supuestas), estancias con m², muebles, leyenda, escala y cajetín. Se amplía y se comparte como PNG.
6. El Aparejador lo **lee en voz alta** con la voz del móvil (gratis); se puede apagar arriba.

## Archivos
| Qué | Dónde |
|---|---|
| Web del abuelo | `site/abuelo/` (`index.html`, `abuelo.js`, `abuelo.css`, `api.js`, `plano.js`, `demo.js`, `ejemplos.js`, `config.js`) |
| Panel de Alejandro | `site/abuelo/panel/` |
| Base de datos | `supabase/0034_abuelo.sql` (tablas `abuelo_*`, sin acceso desde el navegador; carpeta privada `abuelo`) |
| Servidor | `supabase/functions/abuelo/` (puerta: rincón y panel) y `supabase/functions/abuelo-trabajo/` (dibuja y revisa en segundo plano) |
| Instrucciones de los agentes | `supabase/functions/abuelo/prompts.js` — **subir `VERSION`** al cambiarlas |
| Formatos de respuesta | `supabase/functions/abuelo/esquemas.js` (salidas estructuradas de la API) |
| Precios | `supabase/functions/abuelo/costes.js` |
| Despliegue de las funciones | `.github/workflows/abuelo-funciones.yml` (cada push a `main` que toque `supabase/functions/`) |

Detalles que importan:
- La lógica entera está en `logica.js`, sin nada de Deno ni Supabase: se prueba en Node con `tools/abuelo-falso.js`.
- Plan gratuito de Supabase: cada proceso vive 150 s. Por eso dibujar y revisar van en `abuelo-trabajo`, cada paso en su
  llamada, y un «vigilante» (al consultar el estado) relanza lo que se quede atascado más de 200 s, como mucho una vez.
- API de Claude: versión `2026-10-21`, `output_config.format` (JSON Schema) y `output_config.effort`. Capataz y Revisor con esfuerzo
  `medium`; el Delineante, el que elija Alejandro en el panel (por defecto `medium`).
- Transcripción: Whisper large-v3 en Groq (plan gratuito). Para cambiar de servicio, solo `groq.js`.
- Los audios se borran a los 30 días (el texto se queda). Nada personal en el repositorio: el cuaderno vive en la base de datos.
- Límites: planos al día y presupuesto del mes (panel → Ajustes), y además el límite de gasto de la consola de Anthropic.

## Puesta en marcha (lo que hace Alejandro, una vez)
**Claves: nunca en el chat ni en el repositorio.**
1. **Anthropic** (platform.claude.com): cargar 10 $ de saldo con la recarga automática apagada, poner un límite de gasto
   mensual de 15 $ y crear una clave de API llamada `rincon-abuelo`.
2. **Groq** (console.groq.com): crear cuenta gratis y una clave de API.
3. **Supabase**, proyecto de la Estación:
   - SQL Editor → New query → pegar `supabase/0034_abuelo.sql` → Run.
   - Edge Functions → Secrets: `ANTHROPIC_API_KEY`, `GROQ_API_KEY` y `ABUELO_CLAVE_PANEL` (una frase larga inventada: es la clave del panel).
   - Cuenta → Access Tokens → crear uno llamado `github-abuelo`.
4. **GitHub**, repo `curionauta` → Settings → Secrets and variables → Actions → `SUPABASE_ACCESS_TOKEN` con ese token.
5. Unir la rama `abuelo` a `main` (Cloudflare publica la web; GitHub Actions despliega las dos funciones).
6. `curionaut.org/abuelo/panel/` → entrar con la clave → Ajustes → poner el código de 4 cifras del abuelo.
7. En el móvil del abuelo: `curionaut.org/abuelo/`, escribir el código y «Añadir a pantalla de inicio».

## Pruebas
```
node tools/test-abuelo.js                       # lógica, comprobador, web y panel en PC y móvil (148)
AXE=/ruta/axe.min.js node tools/test-abuelo.js  # lo mismo + accesibilidad WCAG 2.1 AA
PGHOST=/socket PGPORT=5499 bash tools/prueba-sql.sh   # incluye las reglas de las tablas abuelo_* (81 en total)
```

## Historial
- **0.1 (10/12/2026):** primera versión completa, pendiente de claves y de la primera prueba real.
