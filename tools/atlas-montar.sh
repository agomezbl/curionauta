#!/bin/bash
# L'Atlas des Nombres: junta las tres piezas de juegos-src/atlas/ en una sola página,
# site/juegos/atlas/index.html, que es la que se publica en curionaut.org/juegos/atlas/.
#   head.html  → estilos y pantallas
#   gen.js     → generadores de preguntas, islas y carnet de devoirs (se prueba también con Node)
#   engine.js  → el motor del juego (pantallas, puntos, guardado)
# Después de cambiar cualquiera de las tres: bash tools/atlas-montar.sh && node tools/test-atlas.js
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=juegos-src/atlas; OUT=site/juegos/atlas
mkdir -p "$OUT"
{
  cat "$SRC/head.html"
  printf '<script>{\n'
  grep -v '^if(typeof module' "$SRC/gen.js"
  cat "$SRC/engine.js"
  printf '\n}</script>\n<script src="/comun/volver.js" defer></script>\n</body>\n</html>\n'
} > "$OUT/index.html"
echo "atlas: $OUT/index.html ($(wc -c < "$OUT/index.html") bytes)"
