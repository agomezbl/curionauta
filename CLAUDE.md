# Curionaut — ficha para Claude (repo `curionauta`)

Web de **curionaut.org** (dominio comprado en Cloudflare el 10/11/2026; antes en `https://curionauta.agomez-saturno.workers.dev`): página pública ES/FR,
la **Estación** (panel del niño con mentor y cuaderno) y los juegos, todo bajo el mismo dominio para que la Estación
lea el progreso de cada juego desde `localStorage`.

## Estructura
- `site/` → se publica. `site/estacion/` (app.js lógica y pantallas, economia.js reglas de los puntos, arte.js avatar y fondos,
  mentores.js frases/preguntas ES/FR, estacion.css, sw.js, config.js).
- `site/index.html`, `site/fr/`, `site/legal/`, `site/estilo.css`, `site/404.html` **se generan** con `python3 tools/paginas.py`: no editar a mano.
- `site/comun/volver.js` → pestaña «Volver a la Estación» que `montar.sh` inyecta en cada juego.
- `tools/montar.sh` → copia `site/` a `dist/` y descarga los juegos de sus repos (`LOCAL=/home/claude` usa clones locales).
- `supabase/` → `0031_estacion.sql`, `0032_cuaderno.sql` (**ya ejecutados** en Supabase el 10/11/2026) y `0033_monedero.sql`
  (monedero en la nube; **pendiente de que Alejandro lo ejecute**: hasta entonces la app sigue con el monedero en el aparato).
  `panel-de-uso.sql`: esquema `panel` (resumen, familias, dias) solo para el SQL Editor; cuenta y fecha, no lee contenido.
- `voces/` + `tools/voces-*.js` → inventario y grabación de voces de los mentores (ElevenLabs, pendiente).
- `docs/PUBLICAR.md` (publicación) y `docs/COMO-TRABAJAMOS.md` (método de trabajo con Alejandro).
- **Rincón del Abuelo** (`site/abuelo/`, `supabase/0034_abuelo.sql`, `supabase/functions/abuelo*`): página privada para el padre
  de Alejandro, que pide planos de obra hablando con «el Aparejador» (Haiku pregunta, Opus dibuja, Sonnet revisa). Ficha: `docs/ABUELO.md`.
  `0034` **pendiente de que Alejandro lo ejecute**, igual que los secretos de Supabase y GitHub que ahí se explican.

## Publicación
Cloudflare **Workers** (no Pages) conectado a este repo: `wrangler.jsonc` ejecuta `bash tools/montar.sh` y publica `dist/`.
Cada push a `main` despliega solo en 2–3 min. Comprobar con WebFetch añadiendo `?v=algo` (la caché dura 15 min).

## Juegos y su clave de guardado (rutas `/juegos/<id>/`)
| Juego | Repo | Clave `localStorage` |
|---|---|---|
| Chrono-Ohm | `chrono-ohm` | `chrono-ohm-v1` |
| Expedición Pitágoras | `expedicion-pitagoras` | `expedicion-pitagoras-v1` |
| PhiloQuest | `PHYLOQUEST` | `philoquest.v3.store` |
| UMBRAL | `UMBRAL-D-D-QUEST` | `umbral.save.v3` |
| Rutinator v3 (`/rutinator/`) | `RutinatorV3` | `rutineitor.v3.estado` |
| El Refugio 0.2 (`/refugio/`) | este repo, `site/refugio/` | `curionauta-refugio-0.1` (ficha: `docs/REFUGIO.md`; ES/FR; ya sale en la Estación) |
| L’Atlas des Nombres v1.0 beta (`/juegos/atlas/`) | este repo, `juegos-src/atlas/` → `site/juegos/atlas/` | `atlas-nombres-4e-v1` (ficha: `docs/ATLAS.md`; mates de 4e **solo en francés** por ahora; se monta con `bash tools/atlas-montar.sh`) |
| Le Colporteur des Lumières 1.1 beta (`/juegos/lumieres/`) | este repo, `site/juegos/lumieres/` | `curionauta-lumieres-v1` (ficha: `docs/LUMIERES.md`; repaso de Historia 4e en francés con ayuda en español) |
| Estación | — | `estacion-nil-v1` (se mantiene para la mudanza desde `agomezbl/estacion-nil`) |

Un juego nuevo necesita: entrada en `tools/montar.sh`, lector en `GAMES` de `app.js`, temas en `mentores.js`
y sus logros, saberes y títulos en `economia.js`.

## Estación v3 (nov 2026): cinco pantallas y monedero
- Pantallas: **Inicio** (mentor, novedades, horario, colegio, Rutinator, notas), **Juegos** (oferta del día), **Monedero**
  (⚡ Energía, 💎 Cristales, mercado, hucha, movimientos), **Pasaporte** (títulos y saberes; se imprime) y **Yo** (avatar por piezas, 10 fondos).
- Los juegos no saben nada de puntos: la Estación lee su partida y apunta cada logro **una sola vez** en el libro `S.led`
  (dentro de `estacion-nil-v1`). Cada apunte tiene clave única (`ohm:m:c1:1-1`, `pit:cam:c3`, `hucha:<id>:in`, `buy:casco:gorra`…);
  el saldo es la suma del libro. La primera vez paga de golpe lo conseguido hasta ese día.
- Para cambiar cuánto vale algo: tabla `V` y compañía al principio de `economia.js`. Precios de piezas y fondos: `arte.js`.
  El padre escala los logros nuevos de ×0,5 a ×2 en Zona de padres → Ajustes.
- Los fondos son CSS puro (`.fx.f-<id>` en `estacion.css`); el avatar es SVG generado en `arte.js`. Sin imágenes externas.
- **Monedero en la nube** (`0033`, tabla `estacion_libro`, clave `(member_id, k)`): `syncLibro()` en app.js sube lo nuevo
  (`upsert` con `ignoreDuplicates`), baja lo de los otros aparatos (`created_at > S.libroAt`) y la nube manda.
  La base no deja cambiar ni borrar apuntes y comprueba con SU hora la hucha, el mercado y las compras; lo que rechaza
  (código P0001) se deshace en la app y se avisa. Sin la tabla (`PGRST205`), todo sigue en el aparato.
  Al pasar a la nube, `pasarHuchasViejas()` convierte una vez las huchas viejas (recogidas → `hucha:<id>:legado` con su premio; abiertas → se devuelven).
  Sin cuenta (modo local) el monedero sigue en el aparato.
- Hucha: la hora la da el servidor (`sincronizaHora`: cabecera Date + `performance.now()`), así que tocar el reloj del aparato no sirve;
  sin conexión no deja guardar ni recoger. Lo guardado a la vez ≤ lo ganado jugando en 14 días (`cupoHucha`, máx. 500).
- Varias pestañas: `save()` junta el libro con lo guardado (`juntaLibro`). El libro solo crece: un «borrar monedero» futuro debe tenerlo en cuenta.
- Reflexiones: sin nube, se pagan solo en el aparato donde se escribieron (`S.mias`); con nube, la clave única basta.
- Aún no hecho: privilegios reales con aprobación del padre; gastar puntos en El Refugio y en UMBRAL.

## Pruebas (deben pasar antes de subir)
```
LOCAL=/home/claude bash tools/montar.sh && node tools/test.js     # 275 comprobaciones, navegador real
node tools/test-economia.js                                        # las cuentas: logros, mercado, hucha, títulos, pasaporte (50)
node tools/test-mudanza.js ../estacion-nil                         # aviso de la Estación antigua → la nueva
node tools/test-atlas.js                                           # L'Atlas des Nombres: generadores + juego en PC y móvil (29)
node tools/test-refugio.js                                         # El Refugio: los tres retos tocando la escena, y el francés (47)
node tools/test-lumieres.js                                        # Le Colporteur des Lumières: misión, repaso, Censor, examen, ficha, padres, PC y móvil (58)
AXE=/ruta/axe.min.js node tools/test-accesibilidad.js              # WCAG 2.1 AA
PGHOST=/socket PGPORT=5499 bash tools/prueba-sql.sh                # reglas de Supabase sobre Postgres local (81, con el monedero, el panel y el Rincón del Abuelo)
node tools/test-abuelo.js                                          # Rincón del Abuelo: lógica del servidor, plano, web y panel en PC y móvil (148)
```

## Pendiente (nov 2026)
- `curionaut.org` conectado al Worker el 10/11/2026. **Sin mudanza de datos**: Alejandro decidió empezar de cero en curionaut.org.
  La Estación antigua (`estacion-nil`) solo muestra un aviso con un botón que lleva a la nueva (`nuevaUrl` en su `config.js`).
  El código que recibe `#mudanza=` en `app.js` se queda, pero ya no se usa.
- `curionaut.com` estaba en *pending delete* el 10/11/2026 (se libera hacia el 15/11): si se consigue, que redirija a curionaut.org.
- **Rutinator v3** (`/rutinator/`) es el activo: Nil empieza con él desde cero en curionaut.org (decidido el 10/11/2026), y «Abrir Rutinator» lleva allí.
  La **v2** (https://rutinator-v2.vercel.app/, Supabase `rkunylxrbnndijyvisfj`) sigue en marcha y hay que cuidarla:
  no tocar sus tablas (`tasks`, `task_status`, `ledger_entries`, `calendar_events`, `schedule_blocks`, `settings`) al hacer la base multifamilia.
- La marca visible es **Curionaut** (igual en ES/FR/EN); los niños son «curionautas» / «curionautes». El repo, el Worker y las claves internas siguen llamándose `curionauta`.
- Voces de los mentores con ElevenLabs (4 voces × ES/FR) mediante GitHub Actions.
- Escenas animadas tipo cómic (motor común + imágenes con Gemini vía GitHub Actions en repo privado `curionauta-estudio`).
- Mentor con IA barata (al final, solo para probar en casa). Inglés al final.

## Cómo trabajar con Alejandro
- Escribe en **español**, para alguien que **no programa**: pasos numerados, sin jerga, y di qué botón pulsar.
- Pregunta antes de construir algo grande o caro de rehacer; lo pequeño, hazlo directamente.
- Nivel de producto profesional: probar en navegador real (PC y móvil) antes de dar algo por terminado.
- Idiomas: **francés y español** como mínimo (público: Francia y España); inglés más adelante.
- Diseño para niños: sin ansiedad, sin perseguir al niño, sin publicidad ni rastreadores.
- Los repositorios son **públicos**: nada de datos personales de la familia ni del niño.
- **Nunca** guardes ni pidas claves secretas en el chat o en el repositorio (ElevenLabs, Gemini, `service_role` de Supabase).
  Las claves van como secretos de GitHub Actions. La clave `sb_publishable_…` de Supabase sí es pública.
- Commits: `git -c user.name="agomezbl" -c user.email="agomezbl@users.noreply.github.com" commit …`.
- Cuando se publica un juego en su repo, esta web no lo recoge sola: subir un commit (aunque sea vacío) aquí
  para que Cloudflare vuelva a montarla.
