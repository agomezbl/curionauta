# L’Atlas des Nombres — ficha del juego

Juego de matemáticas de **4e** (sistema francés, 13–14 años), **en francés** como las clases de Nil.
Se publica en `curionaut.org/juegos/atlas/`. Versión actual: **v1.0 beta** (6/12/2026).

## Dónde está cada cosa
| Archivo | Qué es |
|---|---|
| `juegos-src/atlas/head.html` | estilos y pantallas (título, historia, carta, misión, bilan) |
| `juegos-src/atlas/gen.js` | generadores de preguntas de las 8 islas, rappels de cours y el carnet de devoirs (se prueba con Node) |
| `juegos-src/atlas/engine.js` | motor: puntos, estrellas, pistas, voz, sonidos, trofeos y guardado |
| `tools/atlas-montar.sh` | junta las tres piezas en `site/juegos/atlas/index.html` (la que se publica). **No editar esa a mano.** |
| `tools/test-atlas.js` | pruebas: generadores + juego en navegador real, PC y móvil |

Después de cambiar algo: `bash tools/atlas-montar.sh && node tools/test-atlas.js`, y luego las pruebas de la web (CLAUDE.md).

## Clave de guardado: `atlas-nombres-4e-v1`
`{ name, xp, stars: {prop1: 0-3, …, stat3}, badges: {id: fecha}, carnet: {ex7: 1|2, …}, sound, voice, right, bestCombo, last, intro, at }`.
La Estación la lee (tarjeta, mentor, monedero, títulos y Pasaporte). **No cambiarla sin migración.**

## Contenido
- **8 islas × 3 niveles** (Apprenti, Explorateur, Gardien con 3 corazones): proportionnalité (8 preguntas por misión),
  relatifs, fractions, puissances, calcul littéral, équations, Pythagore, statistiques et probabilités. Preguntas nuevas en cada partida.
- **Carnet de devoirs**: los ejercicios de la fiche de clase con sus números reales (ex. 7, 21, 35, 75, el gráfico de la
  distancia de reacción y la carta Toulouse–Bordeaux–Marseille). Receta «pour 8 personnes»; en la carta el segmento de 50 km mide 2 cm (supuesto).
- Ayudas para leer bien: «Données clés» (datos en amarillo, pregunta en azul), pistas por pasos (fallo 1 → pista 1, fallo 2 → pista 2,
  fallo 3 → corrección), avisos de signo y de unidades, lectura en voz alta (voz francesa del navegador).
- Sin nada de fuera: tipos de letra Lexend y Lilita One alojados en `site/fonts/` (licencia OFL).

## En la Estación
- Tarjeta «L’Atlas des Nombres» (niveles superados de 24). Mentor: temas `atlas:<isla>`, `atlas:carnet` y `atlas:general` en `mentores.js`.
- Monedero (`economia.js`): nivel superado 20 ⚡, tres estrellas +10 ⚡, isla entera 1 💎, ejercicio del carnet 15 ⚡, carnet completo 1 💎
  (todo el juego: 810 ⚡ y 9 💎). Títulos `atl-proporcion` y `atl-cartografo`. Pasaporte: un saber por isla.

## Pendiente
- Versión en español (selector FR/ES) para el público de España.

## Historial
- **v1.0 beta (6/12/2026)** — primera versión publicada en Curionaut.
