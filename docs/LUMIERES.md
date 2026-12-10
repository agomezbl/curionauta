# Le Colporteur des Lumières — ficha

Repaso gamificado de **Historia 4e (programa francés): « L'Europe des Lumières »**, hecho a partir de la *fiche de révision*
del colegio (cronología, vocabulario y competencias). Contenido **en francés** (la lengua del examen) con **ayuda en español**
opcional en cada pantalla. Pensado para un alumno de 13 años al que le cuesta mantener la atención y que a veces lee las
preguntas demasiado rápido.

- Dirección: `/juegos/lumieres/` · código: `site/juegos/lumieres/` (`data.js` contenido, `app.js` motor, `scene.js` calle de París, `voyage.js` mapa/música/efectos, `europe.js` contornos del mapa generados, `index.html` estilos)
- Guardado: `localStorage` **`curionauta-lumieres-v1`** (no cambiar sin migración: la Estación lo lee)
- Prueba: `node tools/test-lumieres.js` (sirve `site/`; con `ROOT=dist` prueba lo montado)

## Método (por qué está hecho así)
1. **Misiones cortas** (~8 min): una lección «vivida» en tarjetas (Paris 1750, la vida de Voltaire…) y luego ejercicios.
2. **Recordar sin mirar + repetición espaciada**: cada pregunta tiene una caja 0-4 (vuelve a los 0, 1, 2, 3, 5 días).
   La «Révision du jour» trae lo que toca; lo fallado en una misión vuelve al final de la misma misión.
3. **Lectura atenta**: en las preguntas con trampa (`kw` en `data.js`: «mort», «pas», «textes»…) primero hay que tocar
   la palabra que puede hacer caer en la trampa. Deja de pedirse tras dos aciertos seguidos en esa pregunta.
4. **Formatos como en el examen**: QCM, vrai/faux, escribir el año, ordenar la frise, relacionar, clasificar en el tableau
   Monarchie absolue / Lumières y **redacción** con corrección por elementos clave + respuesta modelo.
5. **Défi du Censeur** (vrai/faux en 60 s) y **examen blanc** (16 preguntas + 1 redacción = nota /20, sin corrección hasta el final).
6. **Fiche** imprimable con todo el curso, **plan de 7 días** y **zona de padres** (ES/FR): dominio por apartado,
   lectura atenta, preguntas más falladas, tiempo por día y notas.

## Estación
- Tarjeta en Juegos (6 misiones), mentor (temas `lumieres:m1…m6`, `lumieres:exam`, `lumieres:general` en `mentores.js`).
- Economía (`economia.js`): farol 25 ⚡, tres estrellas +10 ⚡, seis faroles 2 💎, examen ≥ 16/20 → 20 ⚡ + 1 💎.
  Títulos «Buhonero/a de las Luces» y «Mente Ilustrada». Área nueva del Pasaporte: **Historia** (6 saberes, Cycle 4 · Histoire 4e / 4.º ESO).

## Historial
- **v1.0 beta (06/12/2026)**: primera versión. 6 misiones, 67 preguntas, Censor, examen blanco, ficha, plan, padres.
- **v1.1 beta (06/12/2026)**: portada ilustrada (calle de París de noche con los seis faroles, el colporteur y el Censor; `scene.js`),
  presentación con viñetas dibujadas, cabecera ilustrada en el inicio que se ilumina con cada misión, farol que se enciende al terminar
  una misión. El juego sale también en la portada pública de curionaut.org (ES/FR).

- **v2.0 beta (10/12/2026)** — «Le Grand Tour»: el inicio es un **mapa antiguo de Europa** (contornos reales Natural Earth)
  con 6 etapas (París, Ferney, Ámsterdam, Londres, San Petersburgo, Versalles) y un carruaje que viaja al superar cada una;
  5 ciudades «curiosidad» con anécdotas (+5 plumas). Cada etapa tiene presentación con ilustración de la ciudad, objetivos
  y recompensas. Ejercicios con **rachas** (×2 a las 3 seguidas, ×3 a las 6), chispas, «+plumas» flotantes y sonidos.
  Fin de etapa con **sello de cera**, estrellas una a una, contador de plumas y confeti; celebración al subir de rango.
  **Música**: minueto barroco original generado en el navegador (botón 🎵, se recuerda). El repaso pasa a llamarse «Courrier du jour».

## Ideas pendientes
- Voces pregrabadas en francés (hoy usa la voz del navegador con el botón 🔊).
- Otras lecciones de Historia 4e con el mismo motor (Révolution française, Empire…): solo cambia `data.js`.
