/* =====================================================================
   Curionaut · los cuatro mentores y su cuaderno de preguntas
   ---------------------------------------------------------------------
   Todo el texto vive aquí, en español y en francés, para poder revisarlo,
   traducirlo y grabarlo con voz sin tocar la lógica de la Estación.

   Marcadores que se sustituyen al mostrar el texto:
     {nombre}  nombre del niño          {juego}  nombre del juego
     {tema}    tema o capítulo          {n}      misiones / cámaras nuevas
     {xp}      XP ganada                {dato}   dato histórico del tema
     {p}       puntos concedidos

   Cada línea tiene un id estable (mentor.tipo.n o tema.q.n) para poder
   asociarle más adelante su audio grabado: audio/<lang>/<id>.mp3
   ===================================================================== */
window.CURIO_MENTORES = (function () {
  'use strict';

  /* ---------------- los cuatro mentores ---------------- */
  const M = {
    bitacora: {
      color: '#5ee0ff',
      nombre: { es: 'Bitácora', fr: 'Bitácora' },
      rol: { es: 'La comandante del cuaderno de vuelo', fr: 'La commandante du carnet de bord' },
      estilo: { es: 'Serena y reflexiva', fr: 'Sereine et réfléchie' },
      presenta: {
        es: 'Soy Bitácora. Apunto cada viaje en el cuaderno de la Estación. No me importa lo rápido que vayas, sino lo que descubres por el camino.',
        fr: "Je suis Bitácora. Je note chaque voyage dans le carnet de bord de la Station. Ce qui compte pour moi, ce n'est pas ta vitesse, c'est ce que tu découvres en chemin."
      }
    },
    brujula: {
      color: '#f2a65a',
      nombre: { es: 'Brújula', fr: 'Boussole' },
      rol: { es: 'La entrenadora de retos', fr: "L'entraîneuse des défis" },
      estilo: { es: 'Directa y con energía', fr: 'Directe et pleine d’énergie' },
      presenta: {
        es: 'Brújula al habla. Frases cortas, retos claros. Tú pones la cabeza, yo te señalo el norte.',
        fr: 'Ici Boussole. Phrases courtes, défis clairs. Toi, tu réfléchis ; moi, je t’indique le nord.'
      }
    },
    astrolabio: {
      color: '#ffd27a',
      nombre: { es: 'Astrolabio', fr: 'Astrolabe' },
      rol: { es: 'El sabio que viaja por la historia', fr: "Le sage qui voyage dans l'histoire" },
      estilo: { es: 'Curioso y cuentacuentos', fr: 'Curieux et conteur' },
      presenta: {
        es: 'Me llamo Astrolabio. He visto trabajar a Ampère, a Ohm y a Pitágoras. Detrás de cada fórmula hay una persona que dudó antes que tú.',
        fr: "Je m'appelle Astrolabe. J'ai vu travailler Ampère, Ohm et Pythagore. Derrière chaque formule, il y a quelqu'un qui a douté avant toi."
      }
    },
    faro: {
      color: '#4fd18b',
      nombre: { es: 'Faro', fr: 'Phare' },
      rol: { es: 'El guardián paciente', fr: 'Le gardien patient' },
      estilo: { es: 'Cálido y tranquilo', fr: 'Chaleureux et calme' },
      presenta: {
        es: 'Soy Faro. Cuando el mar se pone difícil, yo sigo encendido. Aquí nadie tiene prisa: vamos paso a paso.',
        fr: "Je suis Phare. Quand la mer devient difficile, je reste allumé. Ici, personne n'est pressé : on avance pas à pas."
      }
    }
  };

  /* ---------------- lo que dice cada mentor ----------------
     saludo      · sin nada nuevo desde la última visita
     buena       · ha avanzado y le ha ido bien
     dificil     · ha avanzado, pero con muchos fallos
     dato        · presenta el dato histórico del tema
     pregunta    · antes de la pregunta (siempre opcional)
     corta       · si la respuesta es muy corta (no bloquea: solo anima)
     enviada     · tras enviar la reflexión
     validada    · el padre la ha validado ({p} puntos)
     devuelta    · el padre pide que la explique mejor
     ahorano     · si prefiere no contestar                         */
  const T = {
    bitacora: {
      saludo: [
        { es: 'Buenas, {nombre}. El cuaderno está abierto y en calma. Cuando vuelvas de una misión, aquí la apuntaremos.', fr: 'Bonjour, {nombre}. Le carnet est ouvert et tout est calme. Quand tu reviendras de mission, on la notera ici.' },
        { es: 'Estación en órbita estable, {nombre}. ¿Qué rumbo tomamos hoy?', fr: 'Station en orbite stable, {nombre}. Quel cap prenons-nous aujourd’hui ?' }
      ],
      buena: [
        { es: 'Registro de vuelo: {n} en {juego}, en «{tema}». Has mantenido la atención en cada paso, y se nota.', fr: 'Journal de vol : {n} dans {juego}, sur « {tema} ». Tu as gardé ton attention à chaque étape, et ça se voit.' },
        { es: 'Apunto en el cuaderno: {juego}, «{tema}», {xp} XP. No fue suerte: fue método.', fr: 'Je note dans le carnet : {juego}, « {tema} », {xp} XP. Ce n’était pas de la chance : c’était de la méthode.' }
      ],
      dificil: [
        { es: '«{tema}» se te ha resistido un poco en {juego}. En ciencia, un resultado inesperado no es un fallo: es el mapa exacto de dónde mirar ahora.', fr: '« {tema} » t’a un peu résisté dans {juego}. En science, un résultat inattendu n’est pas un échec : c’est la carte exacte de l’endroit où regarder maintenant.' }
      ],
      dato: [{ es: 'Una nota al margen del cuaderno: {dato}', fr: 'Une note dans la marge du carnet : {dato}' }],
      pregunta: [{ es: 'Antes de seguir, una sola pregunta para el cuaderno. Sin prisa:', fr: 'Avant de continuer, une seule question pour le carnet. Sans te presser :' }],
      corta: [{ es: 'Buen comienzo. ¿Puedes añadir el porqué? Eso es lo que de verdad queda en el cuaderno.', fr: 'Bon début. Peux-tu ajouter le pourquoi ? C’est ça qui reste vraiment dans le carnet.' }],
      enviada: [{ es: 'Anotado en el cuaderno. Papá lo leerá con calma.', fr: 'C’est noté dans le carnet. Papa le lira tranquillement.' }],
      validada: [{ es: 'Tu reflexión ha quedado en el cuaderno: +{p} puntos de bitácora. Pensar despacio también es avanzar.', fr: 'Ta réflexion est entrée dans le carnet : +{p} points de bord. Réfléchir lentement, c’est aussi avancer.' }],
      devuelta: [{ es: 'Papá ha dejado una nota en tu reflexión. Léela y vuelve a intentarlo cuando quieras.', fr: 'Papa a laissé une note sur ta réflexion. Lis-la et réessaie quand tu veux.' }],
      ahorano: [{ es: 'De acuerdo. La pregunta se queda en el cuaderno por si te apetece más tarde.', fr: 'D’accord. La question reste dans le carnet, au cas où tu en aies envie plus tard.' }]
    },
    brujula: {
      saludo: [
        { es: '¡Eh, {nombre}! Sin novedades. Elige un juego y vamos.', fr: 'Salut, {nombre} ! Rien de neuf. Choisis un jeu et on y va.' },
        { es: 'Norte claro, {nombre}. ¿Hoy toca electricidad o geometría?', fr: 'Nord bien en vue, {nombre}. Aujourd’hui, électricité ou géométrie ?' }
      ],
      buena: [
        { es: '{n} en {juego}. «{tema}» superado. Bien hecho.', fr: '{n} dans {juego}. « {tema} », réussi. Bien joué.' },
        { es: '+{xp} XP en {juego}. Ritmo bueno, cabeza fría. Así.', fr: '+{xp} XP dans {juego}. Bon rythme, tête froide. C’est ça.' }
      ],
      dificil: [
        { es: '«{tema}» ha costado. Normal: es de los duros. Los fallos te dicen dónde entrenar.', fr: '« {tema} » a été difficile. Normal : c’est un des plus durs. Les erreurs te montrent où t’entraîner.' }
      ],
      dato: [{ es: 'Dato rápido: {dato}', fr: 'Info express : {dato}' }],
      pregunta: [{ es: 'Reto de cabeza. Uno solo:', fr: 'Défi pour la tête. Un seul :' }],
      corta: [{ es: 'Vale. Ahora el porqué. Una frase más.', fr: 'D’accord. Maintenant le pourquoi. Une phrase de plus.' }],
      enviada: [{ es: 'Enviado. Papá lo revisa.', fr: 'Envoyé. Papa va le regarder.' }],
      validada: [{ es: '+{p} puntos. Eso es razonar.', fr: '+{p} points. Ça, c’est raisonner.' }],
      devuelta: [{ es: 'Papá quiere más detalle. Revisa su nota y otra vez.', fr: 'Papa veut plus de détails. Regarde sa note et recommence.' }],
      ahorano: [{ es: 'Ok. Lo dejamos para luego.', fr: 'Ok. On garde ça pour plus tard.' }]
    },
    astrolabio: {
      saludo: [
        { es: 'Saludos, {nombre}. Mis engranajes giran despacio esperando tu próximo viaje.', fr: 'Bonjour, {nombre}. Mes engrenages tournent doucement en attendant ton prochain voyage.' },
        { es: '¿Sabías que los antiguos navegantes medían las estrellas para no perderse? Hoy tú eliges la estrella, {nombre}.', fr: 'Savais-tu que les anciens navigateurs mesuraient les étoiles pour ne pas se perdre ? Aujourd’hui, c’est toi qui choisis l’étoile, {nombre}.' }
      ],
      buena: [
        { es: 'Has vuelto de {juego} con {n}, en «{tema}». Los grandes científicos habrían reconocido tu paciencia.', fr: 'Tu reviens de {juego} avec {n}, sur « {tema} ». Les grands savants auraient reconnu ta patience.' },
        { es: '{xp} XP en {juego}. Cada misión es una página más de una historia que empezó hace siglos.', fr: '{xp} XP dans {juego}. Chaque mission est une page de plus d’une histoire commencée il y a des siècles.' }
      ],
      dificil: [
        { es: '«{tema}» te ha hecho tropezar en {juego}. Tranquilo: a los sabios también les pasó, y muchas veces.', fr: '« {tema} » t’a fait trébucher dans {juego}. Rassure-toi : aux savants aussi, c’est arrivé, et souvent.' }
      ],
      dato: [{ es: 'Déjame contarte algo: {dato}', fr: 'Laisse-moi te raconter quelque chose : {dato}' }],
      pregunta: [{ es: 'Y ahora, la pregunta que me habría hecho yo en su época:', fr: 'Et maintenant, la question que je me serais posée à leur époque :' }],
      corta: [{ es: 'Interesante. ¿Me cuentas cómo llegaste a esa idea? Los sabios siempre explicaban su camino.', fr: 'Intéressant. Tu me racontes comment tu es arrivé à cette idée ? Les savants expliquaient toujours leur chemin.' }],
      enviada: [{ es: 'Guardado como un manuscrito antiguo. Papá lo leerá.', fr: 'Rangé comme un vieux manuscrit. Papa le lira.' }],
      validada: [{ es: 'Tu reflexión entra en los archivos de la Estación: +{p} puntos de bitácora.', fr: 'Ta réflexion entre dans les archives de la Station : +{p} points de bord.' }],
      devuelta: [{ es: 'Papá ha anotado algo al margen de tu manuscrito. Como los sabios, puedes corregirlo y mejorarlo.', fr: 'Papa a écrit quelque chose dans la marge de ton manuscrit. Comme les savants, tu peux le corriger et l’améliorer.' }],
      ahorano: [{ es: 'Las buenas preguntas pueden esperar. Te la guardo.', fr: 'Les bonnes questions savent attendre. Je te la garde.' }]
    },
    faro: {
      saludo: [
        { es: 'Hola, {nombre}. Todo tranquilo por aquí. Cuando quieras, empezamos.', fr: 'Bonjour, {nombre}. Tout est calme ici. Quand tu veux, on commence.' },
        { es: 'La luz sigue encendida, {nombre}. Sin prisa: elige con calma.', fr: 'La lumière est toujours allumée, {nombre}. Pas de précipitation : choisis tranquillement.' }
      ],
      buena: [
        { es: 'Qué buen trabajo en {juego}, {nombre}: {n} en «{tema}». Me alegra verte avanzar así.', fr: 'Quel beau travail dans {juego}, {nombre} : {n} sur « {tema} ». Ça me fait plaisir de te voir avancer comme ça.' },
        { es: '{xp} XP en {juego}. Paso a paso se llega lejos.', fr: '{xp} XP dans {juego}. Pas à pas, on va loin.' }
      ],
      dificil: [
        { es: '«{tema}» ha sido duro en {juego}. Respira. Equivocarse es parte de aprender, y mañana lo verás más claro.', fr: '« {tema} » a été dur dans {juego}. Respire. Se tromper fait partie de l’apprentissage, et demain tu y verras plus clair.' }
      ],
      dato: [{ es: 'Una curiosidad para el camino: {dato}', fr: 'Une curiosité pour la route : {dato}' }],
      pregunta: [{ es: 'Si te apetece, piensa en esto. No hay respuesta mala:', fr: 'Si tu en as envie, réfléchis à ceci. Il n’y a pas de mauvaise réponse :' }],
      corta: [{ es: 'Me gusta. Si quieres, cuéntame un poco más: ¿por qué crees que es así?', fr: 'J’aime bien. Si tu veux, dis-m’en un peu plus : pourquoi penses-tu que c’est comme ça ?' }],
      enviada: [{ es: 'Gracias por pensarlo. Papá lo leerá pronto.', fr: 'Merci d’y avoir réfléchi. Papa le lira bientôt.' }],
      validada: [{ es: 'Papá ha leído tu reflexión: +{p} puntos de bitácora. Bien pensado.', fr: 'Papa a lu ta réflexion : +{p} points de bord. Bien réfléchi.' }],
      devuelta: [{ es: 'Papá te ha dejado una nota. Léela tranquilo y, cuando quieras, lo intentas otra vez.', fr: 'Papa t’a laissé une note. Lis-la tranquillement et, quand tu veux, tu réessaies.' }],
      ahorano: [{ es: 'Claro. Aquí la tienes cuando te venga bien.', fr: 'Bien sûr. Elle t’attend ici quand ça t’arrange.' }]
    }
  };

  /* ---------------- temas: nombre, dato histórico y preguntas ----------------
     clave: <juego>:<tema>. Si un juego no tiene tema concreto se usa <juego>:general */
  const q = (es, fr) => ({ es, fr });
  const TOPICS = {
    /* ============ Chrono-Ohm ============ */
    'chrono-ohm:c1': {
      nombre: q('La corriente y la intensidad', 'Le courant et l’intensité'),
      dato: q('En 1820, en París, Ampère vio que dos cables con corriente se atraen o se repelen. De ahí salió la manera de medir la intensidad, y por eso la unidad lleva su nombre.',
        'En 1820, à Paris, Ampère a vu que deux fils parcourus par un courant s’attirent ou se repoussent. C’est de là qu’est venue la façon de mesurer l’intensité, et c’est pour ça que l’unité porte son nom.'),
      preguntas: [
        q('¿Por qué el amperímetro se conecta en serie y no en paralelo? ¿Qué pasaría si lo hicieras al revés?', 'Pourquoi branche-t-on l’ampèremètre en série et pas en dérivation ? Que se passerait-il si on faisait l’inverse ?'),
        q('La corriente se parece al agua de una tubería. ¿En qué se parece… y en qué NO se parece?', 'Le courant ressemble à l’eau dans un tuyau. En quoi est-ce pareil… et en quoi ce n’est PAS pareil ?'),
        q('En un circuito en serie, ¿marca lo mismo el amperímetro antes y después de la lámpara? ¿Por qué?', 'Dans un circuit en série, l’ampèremètre indique-t-il la même valeur avant et après la lampe ? Pourquoi ?')
      ]
    },
    'chrono-ohm:c2': {
      nombre: q('Resistencias y ley de Ohm', 'Les résistances et la loi d’Ohm'),
      dato: q('Georg Ohm publicó su ley en 1827 y al principio casi nadie le creyó. Tardaron años en reconocer que tenía razón.',
        'Georg Ohm a publié sa loi en 1827 et, au début, presque personne ne l’a cru. Il a fallu des années pour reconnaître qu’il avait raison.'),
      preguntas: [
        q('¿Qué le pasaría a la corriente si duplicaras la resistencia sin tocar la tensión? Explica por qué.', 'Que deviendrait le courant si tu doublais la résistance sans toucher à la tension ? Explique pourquoi.'),
        q('¿Cómo explicarías U = R × I a alguien de diez años sin usar la fórmula?', 'Comment expliquerais-tu U = R × I à quelqu’un de dix ans sans utiliser la formule ?'),
        q('Dos resistencias iguales: ¿pasa más corriente si las pones en serie o en paralelo? ¿Por qué?', 'Deux résistances identiques : passe-t-il plus de courant en série ou en dérivation ? Pourquoi ?')
      ]
    },
    'chrono-ohm:c3': {
      nombre: q('Potencia, energía y efecto Joule', 'La puissance, l’énergie et l’effet Joule'),
      dato: q('James Joule medía el calor con termómetros tan precisos que algunos científicos de su época no se creían sus resultados.',
        'James Joule mesurait la chaleur avec des thermomètres si précis que certains savants de son époque ne croyaient pas ses résultats.'),
      preguntas: [
        q('Si dejas un aparato encendido el doble de tiempo, ¿qué se duplica: la potencia o la energía? ¿Por qué?', 'Si tu laisses un appareil allumé deux fois plus longtemps, qu’est-ce qui double : la puissance ou l’énergie ? Pourquoi ?'),
        q('¿Por qué un hervidor gasta mucho más que una bombilla LED en el mismo tiempo?', 'Pourquoi une bouilloire consomme-t-elle beaucoup plus qu’une ampoule LED pendant le même temps ?'),
        q('Los cables se calientan cuando pasa corriente. ¿Es siempre algo malo? Piensa en un ejemplo útil.', 'Les fils chauffent quand le courant passe. Est-ce toujours une mauvaise chose ? Pense à un exemple utile.')
      ]
    },
    'chrono-ohm:c4': {
      nombre: q('Seguridad: fusibles y cortocircuitos', 'La sécurité : fusibles et courts-circuits'),
      dato: q('Edison y Tesla discutieron durante años sobre la mejor manera de llevar la electricidad a las casas. La seguridad era uno de sus grandes argumentos.',
        'Edison et Tesla se sont disputés pendant des années sur la meilleure façon d’amener l’électricité dans les maisons. La sécurité était l’un de leurs grands arguments.'),
      preguntas: [
        q('Un fusible se funde a propósito. ¿Qué está protegiendo exactamente?', 'Un fusible fond exprès. Qu’est-ce qu’il protège exactement ?'),
        q('¿Qué es un cortocircuito? Explícalo con tus palabras, sin copiar la definición.', 'Qu’est-ce qu’un court-circuit ? Explique-le avec tes mots, sans recopier la définition.'),
        q('¿Por qué el agua y la electricidad son tan mala pareja en casa?', 'Pourquoi l’eau et l’électricité font-elles si mauvais ménage à la maison ?')
      ]
    },
    'chrono-ohm:c5': {
      nombre: q('El autómata: relés y automatismos', 'L’automate : relais et automatismes'),
      dato: q('Los primeros relés se usaron en el telégrafo, en el siglo XIX, para repetir los mensajes y que llegaran mucho más lejos.',
        'Les premiers relais ont été utilisés pour le télégraphe, au XIXe siècle, afin de répéter les messages et les faire aller beaucoup plus loin.'),
      preguntas: [
        q('Un relé usa un circuito pequeño para mandar sobre uno grande. ¿Dónde has visto algo parecido en casa o en la calle?', 'Un relais utilise un petit circuit pour commander un gros. Où as-tu vu quelque chose de semblable à la maison ou dans la rue ?'),
        q('Si quisieras que una luz se encendiera sola al anochecer, ¿qué tendría que «saber» el circuito?', 'Si tu voulais qu’une lampe s’allume toute seule à la tombée de la nuit, qu’est-ce que le circuit devrait « savoir » ?'),
        q('¿Qué ventajas y qué peligros tiene que las máquinas decidan solas?', 'Quels avantages et quels dangers y a-t-il à laisser les machines décider seules ?')
      ]
    },
    'chrono-ohm:c6': {
      nombre: q('Las redes y las leyes de Kirchhoff', 'Les réseaux et les lois de Kirchhoff'),
      dato: q('Gustav Kirchhoff formuló sus leyes en 1845, cuando todavía era estudiante en Königsberg.',
        'Gustav Kirchhoff a formulé ses lois en 1845, alors qu’il était encore étudiant à Königsberg.'),
      preguntas: [
        q('En un nudo, la corriente que entra es igual a la que sale. ¿Por qué no puede «perderse» corriente por el camino?', 'Dans un nœud, le courant qui entre est égal à celui qui sort. Pourquoi le courant ne peut-il pas « se perdre » en chemin ?'),
        q('¿Por qué los enchufes de casa están en paralelo y no en serie? Piensa en qué pasaría si no.', 'Pourquoi les prises de la maison sont-elles en dérivation et pas en série ? Imagine ce qui se passerait sinon.'),
        q('Si recorres una malla entera sumando las tensiones, acabas en cero. ¿Por qué tiene sentido?', 'Si tu fais le tour complet d’une maille en additionnant les tensions, tu arrives à zéro. Pourquoi est-ce logique ?')
      ]
    },
    'chrono-ohm:c7': {
      nombre: q('Las medidas: divisor y puente de Wheatstone', 'Les mesures : diviseur et pont de Wheatstone'),
      dato: q('El puente lleva el nombre de Charles Wheatstone, que lo dio a conocer en 1843, aunque lo había inventado antes Samuel Christie.',
        'Le pont porte le nom de Charles Wheatstone, qui l’a fait connaître en 1843, mais c’est Samuel Christie qui l’avait inventé avant lui.'),
      preguntas: [
        q('¿Por qué el puente de Wheatstone es tan preciso aunque el aparato que mide no lo sea tanto?', 'Pourquoi le pont de Wheatstone est-il si précis, même si l’appareil de mesure ne l’est pas autant ?'),
        q('Quieres obtener justo la mitad de la tensión con un divisor. ¿Cómo elegirías las resistencias y por qué?', 'Tu veux obtenir exactement la moitié de la tension avec un diviseur. Comment choisirais-tu les résistances, et pourquoi ?'),
        q('Cuando mides algo, ¿cómo sabes si te puedes fiar del resultado?', 'Quand tu mesures quelque chose, comment sais-tu si tu peux te fier au résultat ?')
      ]
    },
    'chrono-ohm:c8': {
      nombre: q('El transporte de la energía', 'Le transport de l’énergie'),
      dato: q('En 1882, Marcel Deprez llevó electricidad desde Miesbach hasta Múnich: unos 57 kilómetros. Fue una de las primeras veces que la electricidad viajó tan lejos.',
        'En 1882, Marcel Deprez a transporté de l’électricité de Miesbach jusqu’à Munich : environ 57 kilomètres. C’était l’une des premières fois que l’électricité voyageait aussi loin.'),
      preguntas: [
        q('¿Por qué la electricidad viaja a alta tensión por las líneas y se baja antes de llegar a las casas?', 'Pourquoi l’électricité voyage-t-elle en haute tension dans les lignes, et pourquoi la baisse-t-on avant les maisons ?'),
        q('Un cable más grueso pierde menos energía. Entonces, ¿por qué no se hacen todos gruesísimos?', 'Un câble plus gros perd moins d’énergie. Alors pourquoi ne les fait-on pas tous énormes ?'),
        q('Cobre o aluminio para una línea muy larga: ¿qué pesarías para decidir?', 'Cuivre ou aluminium pour une très longue ligne : qu’est-ce que tu prendrais en compte pour décider ?')
      ]
    },
    'chrono-ohm:c9': {
      nombre: q('La guerra de las corrientes', 'La guerre des courants'),
      dato: q('En 1896, la central del Niágara empezó a enviar corriente alterna hasta Búfalo, a unos 40 kilómetros. Fue el gran triunfo de Westinghouse y Tesla.',
        'En 1896, la centrale du Niagara a commencé à envoyer du courant alternatif jusqu’à Buffalo, à une quarantaine de kilomètres. Ce fut le grand triomphe de Westinghouse et de Tesla.'),
      preguntas: [
        q('¿Por qué ganó la corriente alterna para llevar la electricidad lejos?', 'Pourquoi le courant alternatif a-t-il gagné pour transporter l’électricité loin ?'),
        q('Un transformador no crea energía. Entonces, ¿qué hace exactamente?', 'Un transformateur ne crée pas d’énergie. Alors, que fait-il exactement ?'),
        q('Si fueras Edison, ¿qué argumento usarías para defender la corriente continua? ¿Tenía algo de razón?', 'Si tu étais Edison, quel argument utiliserais-tu pour défendre le courant continu ? Avait-il un peu raison ?')
      ]
    },
    'chrono-ohm:tycoon': {
      nombre: q('Tu compañía eléctrica', 'Ta compagnie d’électricité'),
      dato: q('La primera central comercial de Edison, en Pearl Street (Nueva York, 1882), empezó dando luz a unos ochenta clientes.',
        'La première centrale commerciale d’Edison, à Pearl Street (New York, 1882), a commencé par éclairer environ quatre-vingts clients.'),
      preguntas: [
        q('Cuando la demanda sube de golpe por la tarde, ¿qué central encenderías primero y por qué?', 'Quand la demande monte d’un coup en fin de journée, quelle centrale allumerais-tu en premier, et pourquoi ?'),
        q('¿Qué es más importante para tu compañía: ganar dinero, contaminar poco o no dejar a nadie sin luz? ¿Cómo lo equilibras?', 'Qu’est-ce qui compte le plus pour ta compagnie : gagner de l’argent, peu polluer ou ne laisser personne sans électricité ? Comment trouves-tu l’équilibre ?'),
        q('Una tormenta corta una línea. ¿Cómo diseñarías la red para que no se apague todo?', 'Une tempête coupe une ligne. Comment concevrais-tu le réseau pour que tout ne s’éteigne pas ?')
      ]
    },
    'chrono-ohm:general': {
      nombre: q('Modo experto y desafíos', 'Mode expert et défis'),
      dato: q('Michael Faraday numeraba cada párrafo de su diario de laboratorio, también los experimentos que salían mal. Llegó a más de 16.000.',
        'Michael Faraday numérotait chaque paragraphe de son journal de laboratoire, y compris les expériences ratées. Il en a écrit plus de 16 000.'),
      preguntas: [
        q('¿Qué error se te escapa más a menudo? ¿Qué truco usarás la próxima vez para evitarlo?', 'Quelle erreur fais-tu le plus souvent ? Quelle astuce utiliseras-tu la prochaine fois pour l’éviter ?'),
        q('¿Qué pregunta te costó más hoy? ¿En qué paso exacto te atascaste?', 'Quelle question t’a le plus coûté aujourd’hui ? À quelle étape exacte as-tu bloqué ?'),
        q('Antes de calcular, ¿qué compruebas primero? ¿Por qué ese orden?', 'Avant de calculer, que vérifies-tu en premier ? Pourquoi cet ordre ?')
      ]
    },

    /* ============ La Expedición Pitágoras ============ */
    'pitagoras:c1': {
      nombre: q('La Cámara de los Cuadrados', 'La Salle des Carrés'),
      dato: q('Euclides demostró este mismo secreto hace unos 2300 años, dibujando cuadrados sobre los lados de un triángulo.',
        'Euclide a démontré ce même secret il y a environ 2 300 ans, en dessinant des carrés sur les côtés d’un triangle.'),
      preguntas: [
        q('¿Por qué el cuadrado de la hipotenusa tiene que tener justo el área de los otros dos juntos?', 'Pourquoi le carré construit sur l’hypoténuse doit-il avoir exactement l’aire des deux autres réunis ?'),
        q('¿Funciona Pitágoras en cualquier triángulo? ¿Cómo lo comprobarías?', 'Le théorème de Pythagore marche-t-il pour n’importe quel triangle ? Comment le vérifierais-tu ?'),
        q('Explica a² + b² = c² con un dibujo que harías en una servilleta.', 'Explique a² + b² = c² avec un dessin que tu ferais sur une serviette en papier.')
      ]
    },
    'pitagoras:c2': {
      nombre: q('Los Puentes de Cuerda', 'Les Ponts de Corde'),
      dato: q('Se cuenta que los agrimensores de Egipto, los «tensores de cuerda», trazaban ángulos rectos con una cuerda de doce nudos: 3, 4 y 5.',
        'On raconte que les arpenteurs d’Égypte, les « tendeurs de corde », traçaient des angles droits avec une corde à douze nœuds : 3, 4 et 5.'),
      preguntas: [
        q('Con prisa, ¿qué es lo primero que miras para no equivocarte de lado?', 'Quand tu es pressé, que regardes-tu en premier pour ne pas te tromper de côté ?'),
        q('¿Cómo reconoces la hipotenusa sin medir nada?', 'Comment reconnais-tu l’hypoténuse sans rien mesurer ?'),
        q('¿Por qué el triángulo 3-4-5 sale siempre recto?', 'Pourquoi le triangle 3-4-5 est-il toujours rectangle ?')
      ]
    },
    'pitagoras:c3': {
      nombre: q('El Pozo del Cateto', 'Le Puits des Échelles'),
      dato: q('Una vieja anécdota cuenta que el sabio Tales se cayó a un pozo por ir mirando las estrellas.',
        'Une vieille anecdote raconte que le sage Thalès est tombé dans un puits parce qu’il regardait les étoiles en marchant.'),
      preguntas: [
        q('Para encontrar un cateto restas en vez de sumar. ¿Por qué?', 'Pour trouver un côté de l’angle droit, tu soustrais au lieu d’additionner. Pourquoi ?'),
        q('¿Cómo sabes si tu resultado tiene sentido antes de comprobarlo?', 'Comment sais-tu si ton résultat a du sens avant même de le vérifier ?'),
        q('Si el cateto te sale más largo que la hipotenusa, ¿qué ha pasado?', 'Si le côté que tu trouves est plus long que l’hypoténuse, que s’est-il passé ?')
      ]
    },
    'pitagoras:c7': {
      nombre: q('La Fuente de las Raíces', 'La Fontaine des Racines'),
      dato: q('Se dice que Hipaso descubrió que la diagonal de un cuadrado de lado 1 no se puede escribir como una fracción exacta, y que eso enfadó mucho a los pitagóricos.',
        'On dit qu’Hippase a découvert que la diagonale d’un carré de côté 1 ne peut pas s’écrire comme une fraction exacte, et que cela a beaucoup fâché les pythagoriciens.'),
      preguntas: [
        q('La diagonal de un cuadrado de lado 1 no es una fracción exacta. ¿Qué te parece eso? ¿Te sorprende?', 'La diagonale d’un carré de côté 1 n’est pas une fraction exacte. Qu’en penses-tu ? Ça te surprend ?'),
        q('¿Cómo estimas una raíz cuadrada sin calculadora?', 'Comment estimes-tu une racine carrée sans calculatrice ?'),
        q('¿Cuándo vale la pena dejar el resultado como raíz y no como decimal?', 'Quand vaut-il mieux laisser le résultat sous forme de racine plutôt qu’en nombre décimal ?')
      ]
    },
    'pitagoras:c4': {
      nombre: q('Los Pergaminos del Escriba', 'Les Parchemins du Scribe'),
      dato: q('Aristóteles escribió las reglas para razonar sin equivocarse. El escriba tramposo de los pergaminos no las respeta.',
        'Aristote a écrit les règles pour raisonner sans se tromper. Le scribe tricheur des parchemins ne les respecte pas.'),
      preguntas: [
        q('¿Qué dato del enunciado era una trampa? ¿Cómo lo descubriste?', 'Quelle donnée de l’énoncé était un piège ? Comment l’as-tu découvert ?'),
        q('¿Qué haces para leer un problema sin saltarte nada?', 'Que fais-tu pour lire un problème sans rien sauter ?'),
        q('¿Por qué crees que a veces los problemas traen datos que no hacen falta?', 'Pourquoi, à ton avis, les problèmes donnent-ils parfois des informations inutiles ?')
      ]
    },
    'pitagoras:c8': {
      nombre: q('El Tribunal de los Triángulos', 'Le Tribunal des Triangles'),
      dato: q('Justo después del teorema, Euclides demostró su recíproco: si a² + b² = c², el triángulo es rectángulo.',
        'Juste après le théorème, Euclide a démontré sa réciproque : si a² + b² = c², alors le triangle est rectangle.'),
      preguntas: [
        q('¿Qué diferencia hay entre usar Pitágoras para calcular y usarlo para demostrar que un ángulo es recto?', 'Quelle différence y a-t-il entre utiliser Pythagore pour calculer et l’utiliser pour prouver qu’un angle est droit ?'),
        q('Si a² + b² no da c², ¿qué puedes concluir del triángulo?', 'Si a² + b² n’est pas égal à c², que peux-tu conclure sur le triangle ?'),
        q('¿Cómo convencerías a alguien que no te cree de que un triángulo es rectángulo?', 'Comment convaincrais-tu quelqu’un qui ne te croit pas qu’un triangle est rectangle ?')
      ]
    },
    'pitagoras:c9': {
      nombre: q('El Observatorio del Coseno', 'L’Observatoire du Cosinus'),
      dato: q('Hiparco, hace más de 2100 años, hizo la primera tabla que relaciona ángulos y longitudes, para medir el cielo.',
        'Hipparque, il y a plus de 2 100 ans, a fabriqué la première table qui relie les angles et les longueurs, pour mesurer le ciel.'),
      preguntas: [
        q('¿Qué tiene que ver el coseno con Pitágoras?', 'Quel est le lien entre le cosinus et Pythagore ?'),
        q('¿Cómo decides si usar el seno, el coseno o la tangente?', 'Comment décides-tu d’utiliser le sinus, le cosinus ou la tangente ?'),
        q('Hiparco midió cosas que no podía tocar. ¿Qué medirías tú así?', 'Hipparque a mesuré des choses qu’il ne pouvait pas toucher. Que mesurerais-tu de cette façon ?')
      ]
    },
    'pitagoras:c10': {
      nombre: q('La Cripta de las Distancias', 'La Crypte des Distances'),
      dato: q('René Descartes tuvo la idea de situar cada punto con dos números. Desde entonces, la geometría y el álgebra van de la mano.',
        'René Descartes a eu l’idée de repérer chaque point avec deux nombres. Depuis, la géométrie et l’algèbre marchent main dans la main.'),
      preguntas: [
        q('¿Cómo usas Pitágoras para medir la distancia entre dos puntos de un mapa?', 'Comment utilises-tu Pythagore pour mesurer la distance entre deux points d’une carte ?'),
        q('Dentro de una caja, en 3D, ¿cuántas veces tienes que usar Pitágoras? ¿Por qué?', 'Dans une boîte, en 3D, combien de fois dois-tu utiliser Pythagore ? Pourquoi ?'),
        q('¿Por qué Descartes necesitaba dos números para cada punto del plano?', 'Pourquoi Descartes avait-il besoin de deux nombres pour chaque point du plan ?')
      ]
    },
    'pitagoras:c5': {
      nombre: q('La Cámara Sellada', 'La Salle scellée'),
      dato: q('Según la tradición, a la entrada de la Academia de Platón estaba escrito: «Que no entre nadie que no sepa geometría».',
        'Selon la tradition, à l’entrée de l’Académie de Platon, il était écrit : « Que nul n’entre ici s’il n’est géomètre ».'),
      preguntas: [
        q('En el escape, ¿qué estrategia seguiste para no perder tiempo?', 'Dans l’escape game, quelle stratégie as-tu suivie pour ne pas perdre de temps ?'),
        q('¿Qué pista te costó más? ¿Qué te hizo verla al final?', 'Quel indice t’a le plus résisté ? Qu’est-ce qui te l’a fait voir à la fin ?'),
        q('Si diseñaras tú un enigma con Pitágoras, ¿cómo sería?', 'Si tu inventais toi-même une énigme avec Pythagore, à quoi ressemblerait-elle ?')
      ]
    },
    'pitagoras:c6': {
      nombre: q('El Guardián del Teorema', 'Le Gardien du Théorème'),
      dato: q('Se conocen más de 300 demostraciones distintas del teorema de Pitágoras. Una de ellas la hizo un presidente de Estados Unidos.',
        'On connaît plus de 300 démonstrations différentes du théorème de Pythagore. L’une d’elles a été trouvée par un président des États-Unis.'),
      preguntas: [
        q('Contra el Guardián, ¿qué hiciste para mantener la calma?', 'Face au Gardien, qu’as-tu fait pour garder ton calme ?'),
        q('¿Qué parte de Pitágoras dominas ya y cuál quieres repasar?', 'Quelle partie de Pythagore maîtrises-tu déjà, et laquelle veux-tu revoir ?'),
        q('¿Cómo explicarías el teorema a tu yo de hace un mes?', 'Comment expliquerais-tu le théorème à toi-même il y a un mois ?')
      ]
    },
    'pitagoras:general': {
      nombre: q('Entrenamiento y desafíos', 'Entraînement et défis'),
      dato: q('Pitágoras no dejó nada escrito: lo que sabemos de él nos lo contaron sus discípulos, mucho tiempo después.',
        'Pythagore n’a rien laissé par écrit : ce que nous savons de lui nous a été raconté par ses disciples, bien plus tard.'),
      preguntas: [
        q('¿Qué error se te escapa más con Pitágoras y qué truco usarás para evitarlo?', 'Quelle erreur fais-tu le plus souvent avec Pythagore, et quelle astuce utiliseras-tu pour l’éviter ?'),
        q('¿Qué haces cuando un problema no se parece a ninguno que hayas visto?', 'Que fais-tu quand un problème ne ressemble à aucun de ceux que tu as déjà vus ?'),
        q('¿Dónde has visto un triángulo rectángulo hoy, fuera del juego?', 'Où as-tu vu un triangle rectangle aujourd’hui, en dehors du jeu ?')
      ]
    },

    /* ============ PhiloQuest ============ */
    'philoquest:general': {
      nombre: q('Dilemas y preguntas grandes', 'Dilemmes et grandes questions'),
      dato: q('Sócrates no escribió nada. Lo que sabemos de él lo contó su alumno Platón, sobre todo a través de diálogos.',
        'Socrate n’a rien écrit. Ce que nous savons de lui, c’est son élève Platon qui l’a raconté, surtout sous forme de dialogues.'),
      preguntas: [
        q('¿Qué valor pesó más en tu decisión? ¿Qué habrías sacrificado si elegías la otra opción?', 'Quelle valeur a le plus compté dans ta décision ? Qu’aurais-tu sacrifié en choisissant l’autre option ?'),
        q('¿Cambiarías tu respuesta si la decisión la tomara otra persona? ¿Por qué?', 'Changerais-tu ta réponse si c’était quelqu’un d’autre qui devait décider ? Pourquoi ?'),
        q('¿Qué argumento del otro lado te pareció más fuerte?', 'Quel argument de l’autre camp t’a semblé le plus fort ?')
      ]
    },

    /* ============ UMBRAL ============ */
    'umbral:general': {
      nombre: q('Estrategia en la mazmorra', 'Stratégie dans le donjon'),
      dato: q('El Go se juega desde hace más de 2500 años, y los jugadores siguen estudiando partidas antiguas para entender sus errores.',
        'Le go se joue depuis plus de 2 500 ans, et les joueurs étudient encore de vieilles parties pour comprendre leurs erreurs.'),
      preguntas: [
        q('¿Qué decisión de tu partida cambiarías si pudieras volver atrás?', 'Quelle décision de ta partie changerais-tu si tu pouvais revenir en arrière ?'),
        q('¿Cuándo te compensa arriesgar y cuándo es mejor esperar?', 'Quand vaut-il la peine de prendre un risque, et quand vaut-il mieux attendre ?'),
        q('¿Qué aprendiste de un enemigo que te ganó?', 'Qu’as-tu appris d’un ennemi qui t’a battu ?'),
        q('Con 2 dados, ¿cuántas veces de cada 4 sale al menos una calavera? ¿Cómo lo has pensado?', 'Avec 2 dés, combien de fois sur 4 obtiens-tu au moins un crâne ? Comment as-tu raisonné ?'),
        q('¿Qué dilema de la noche te costó más decidir? ¿Qué razón te convenció?', 'Quel dilemme de la nuit a été le plus difficile à trancher ? Quelle raison t’a convaincu ?')
      ]
    },

    /* ============ L’Atlas des Nombres (matemáticas de 4e, el juego está en francés) ============ */
    'atlas:prop': {
      nombre: q('La Isla de Proportia (proporcionalidad)', 'L’Île de Proportia (proportionnalité)'),
      dato: q('Hacia el año 240 a. C., Eratóstenes calculó el tamaño de la Tierra con una proporción: la sombra de un palo en Alejandría le dijo que la distancia hasta Siena era 1/50 de la vuelta al mundo.',
        'Vers 240 av. J.-C., Ératosthène a calculé la taille de la Terre avec une proportion : l’ombre d’un bâton à Alexandrie lui a appris que la distance jusqu’à Syène valait 1/50 du tour de la Terre.'),
      preguntas: [
        q('«Cuanto más, más» no basta para que algo sea proporcional. Busca un ejemplo de tu vida en el que pase eso y explica por qué no es proporcional.', '« Plus il y en a, plus ça augmente » ne suffit pas pour parler de proportionnalité. Trouve un exemple de ta vie où c’est le cas et explique pourquoi ce n’est pas proportionnel.'),
        q('Con una receta para 8 personas, ¿cómo calcularías las cantidades para 3? Explica tu método como si se lo contaras a un amigo.', 'Avec une recette pour 8 personnes, comment calculerais-tu les quantités pour 3 ? Explique ta méthode comme à un ami.'),
        q('En un mapa a 1/100 000, ¿qué representa 1 cm? ¿Cómo lo has pensado?', 'Sur une carte au 1/100 000, que représente 1 cm ? Comment as-tu raisonné ?')
      ]
    },
    'atlas:rel': {
      nombre: q('Los números negativos', 'Les nombres relatifs'),
      dato: q('En el año 628, el matemático indio Brahmagupta escribió las reglas de los números negativos hablando de «fortunas» y «deudas»: una deuda quitada a una deuda es una fortuna.',
        'En 628, le mathématicien indien Brahmagupta a écrit les règles des nombres négatifs en parlant de « fortunes » et de « dettes » : une dette retirée d’une dette est une fortune.'),
      preguntas: [
        q('¿Por qué restar un número negativo es lo mismo que sumar? Explícalo con un ejemplo de temperaturas o de dinero.', 'Pourquoi soustraire un nombre négatif revient-il à ajouter ? Explique-le avec un exemple de températures ou d’argent.'),
        q('¿Dónde te encuentras números negativos fuera de clase?', 'Où rencontres-tu des nombres négatifs en dehors de la classe ?'),
        q('Si multiplicas cuatro números negativos, ¿de qué signo sale el resultado? ¿Cómo lo sabes sin calcular?', 'Si tu multiplies quatre nombres négatifs, quel est le signe du résultat ? Comment le sais-tu sans calculer ?')
      ]
    },
    'atlas:frac': {
      nombre: q('El Valle de las Fracciones', 'La Vallée des Fractions'),
      dato: q('Hace más de 3.600 años, el papiro de Rhind ya enseñaba a repartir panes entre varias personas. Los egipcios escribían casi todas las fracciones como sumas de fracciones con un 1 arriba.',
        'Il y a plus de 3 600 ans, le papyrus Rhind apprenait déjà à partager des pains entre plusieurs personnes. Les Égyptiens écrivaient presque toutes les fractions comme des sommes de fractions avec un 1 en haut.'),
      preguntas: [
        q('¿Por qué hace falta el mismo denominador para sumar fracciones, y no para multiplicarlas?', 'Pourquoi faut-il le même dénominateur pour additionner des fractions, mais pas pour les multiplier ?'),
        q('¿Qué es más: 3/4 de una pizza o 2/3? ¿Cómo lo has decidido?', 'Qu’est-ce qui est le plus grand : 3/4 d’une pizza ou 2/3 ? Comment as-tu décidé ?'),
        q('Dividir entre 1/2 hace el número más grande. ¿Cómo se lo explicarías a alguien que no se lo cree?', 'Diviser par 1/2 rend le nombre plus grand. Comment l’expliquerais-tu à quelqu’un qui n’y croit pas ?')
      ]
    },
    'atlas:puis': {
      nombre: q('El Pico de las Potencias', 'Le Pic des Puissances'),
      dato: q('Arquímedes quiso contar cuántos granos de arena cabrían en todo el universo conocido. Le salió un número que hoy escribiríamos 10 elevado a 63.',
        'Archimède a voulu compter combien de grains de sable tiendraient dans tout l’univers connu. Il a obtenu un nombre qu’on écrirait aujourd’hui 10 puissance 63.'),
      preguntas: [
        q('¿Para qué sirve la notación científica? Piensa en un número muy grande o muy pequeño de la vida real.', 'À quoi sert la notation scientifique ? Pense à un nombre très grand ou très petit de la vraie vie.'),
        q('¿Por qué 10³ × 10⁴ da 10⁷ y no 10¹²?', 'Pourquoi 10³ × 10⁴ donne-t-il 10⁷ et pas 10¹² ?'),
        q('¿Qué diferencia hay entre (−2)² y −2²? ¿Cuál te ha despistado alguna vez?', 'Quelle différence y a-t-il entre (−2)² et −2² ? Lequel t’a déjà piégé ?')
      ]
    },
    'atlas:lit': {
      nombre: q('El Bosque Literal (cálculo con letras)', 'La Forêt Littérale (calcul littéral)'),
      dato: q('El francés François Viète, en 1591, fue de los primeros en usar letras para los números desconocidos y para los conocidos. Así nació el cálculo con letras que usas hoy.',
        'Le Français François Viète, en 1591, a été l’un des premiers à utiliser des lettres pour les nombres inconnus et pour les nombres connus. C’est ainsi qu’est né le calcul littéral que tu utilises aujourd’hui.'),
      preguntas: [
        q('¿Por qué 3x + 5x da 8x, pero 3x + 5 no se puede juntar?', 'Pourquoi 3x + 5x donne-t-il 8x, alors que 3x + 5 ne se regroupe pas ?'),
        q('Al desarrollar (x + 2)(x + 3), ¿cómo te aseguras de no olvidar ningún producto?', 'Quand tu développes (x + 2)(x + 3), comment t’assures-tu de n’oublier aucun produit ?'),
        q('¿Para qué sirve usar una letra en vez de un número? Pon un ejemplo de tu día a día.', 'À quoi sert une lettre à la place d’un nombre ? Donne un exemple de ta vie de tous les jours.')
      ]
    },
    'atlas:equ': {
      nombre: q('El Templo de las Ecuaciones', 'Le Temple des Équations'),
      dato: q('Hacia el año 820, en Bagdad, al-Juarismi escribió un libro sobre cómo resolver ecuaciones. Una palabra de su título, «al-jabr», dio «álgebra», y su nombre dio «algoritmo».',
        'Vers 820, à Bagdad, al-Khwârizmî a écrit un livre pour résoudre des équations. Un mot de son titre, « al-jabr », a donné « algèbre », et son nom a donné « algorithme ».'),
      preguntas: [
        q('¿Por qué decimos que una ecuación es como una balanza? ¿Qué pasa si haces algo solo en un lado?', 'Pourquoi dit-on qu’une équation ressemble à une balance ? Que se passe-t-il si tu fais quelque chose d’un seul côté ?'),
        q('Después de resolver una ecuación, ¿cómo puedes comprobar tú solo que la solución es buena?', 'Après avoir résolu une équation, comment peux-tu vérifier toi-même que la solution est bonne ?'),
        q('Inventa un problema de tu vida que se resuelva con una ecuación. ¿Cuál es la incógnita?', 'Invente un problème de ta vie qui se résout avec une équation. Quelle est l’inconnue ?')
      ]
    },
    'atlas:pyth': {
      nombre: q('El Desierto de Pitágoras', 'Le Désert de Pythagore'),
      dato: q('Una tablilla de Babilonia, llamada Plimpton 322, recoge ternas como 3-4-5 unos 1.800 años antes de Cristo: más de mil años antes de que naciera Pitágoras.',
        'Une tablette de Babylone, appelée Plimpton 322, contient des triplets comme 3-4-5 vers 1800 av. J.-C. : plus de mille ans avant la naissance de Pythagore.'),
      preguntas: [
        q('¿Cómo reconoces la hipotenusa en un triángulo rectángulo, aunque el dibujo esté girado?', 'Comment reconnais-tu l’hypoténuse d’un triangle rectangle, même quand la figure est tournée ?'),
        q('¿Cuándo hay que sumar los cuadrados y cuándo restarlos? ¿Cómo te acuerdas?', 'Quand faut-il additionner les carrés, et quand faut-il les soustraire ? Comment t’en souviens-tu ?'),
        q('Con una cuerda de 12 nudos se puede hacer un ángulo recto. ¿Cómo crees que lo hacían los constructores antiguos?', 'Avec une corde à 12 nœuds, on peut tracer un angle droit. Comment crois-tu que faisaient les bâtisseurs d’autrefois ?')
      ]
    },
    'atlas:stat': {
      nombre: q('El Puerto de las Estadísticas', 'Le Port des Statistiques'),
      dato: q('En 1654, Blaise Pascal y Pierre de Fermat se escribieron cartas para repartir de forma justa el dinero de una partida de dados interrumpida. De esas cartas nació el cálculo de probabilidades.',
        'En 1654, Blaise Pascal et Pierre de Fermat se sont écrit des lettres pour partager équitablement l’argent d’une partie de dés interrompue. De ces lettres est né le calcul des probabilités.'),
      preguntas: [
        q('¿En qué se diferencian la media y la mediana? Pon un ejemplo en el que den resultados muy distintos.', 'Quelle différence y a-t-il entre la moyenne et la médiane ? Donne un exemple où elles sont très différentes.'),
        q('Si sacas tres veces seguidas un 6 con un dado, ¿es más difícil sacar otro 6 en la siguiente tirada? ¿Por qué?', 'Si tu obtiens trois 6 de suite avec un dé, est-il plus difficile d’obtenir un 6 au lancer suivant ? Pourquoi ?'),
        q('¿Por qué una probabilidad nunca puede ser mayor que 1?', 'Pourquoi une probabilité ne peut-elle jamais dépasser 1 ?')
      ]
    },
    'atlas:carnet': {
      nombre: q('El carnet de deberes (proporcionalidad)', 'Le carnet de devoirs (proportionnalité)'),
      dato: q('El primer mapa general de Francia lo levantó en el siglo XVIII la familia Cassini, a escala 1/86 400: una línea de 1 cm valía 864 metros de terreno.',
        'La première carte générale de la France a été levée au XVIIIe siècle par la famille Cassini, à l’échelle 1/86 400 : un trait de 1 cm valait 864 mètres sur le terrain.'),
      preguntas: [
        q('¿Qué ejercicio del carnet te costó más? ¿Qué te ayudó a desbloquearlo: una pista, releer el enunciado, otra cosa?', 'Quel exercice du carnet t’a demandé le plus d’efforts ? Qu’est-ce qui t’a débloqué : un indice, relire l’énoncé, autre chose ?'),
        q('En el programa de cálculo del ejercicio 35, se resta y luego se suma, y aun así es proporcional. ¿Por qué?', 'Dans le programme de calcul de l’exercice 35, on soustrait puis on ajoute, et pourtant c’est proportionnel. Pourquoi ?'),
        q('El precio de los libros con 6 € de envío, ¿por qué no es proporcional al número de libros?', 'Le prix des livres avec 6 € de livraison : pourquoi n’est-il pas proportionnel au nombre de livres ?')
      ]
    },
    'atlas:general': {
      nombre: q('El Atlas de los Números', 'L’Atlas des Nombres'),
      dato: q('La palabra «atlas» para un libro de mapas la usó por primera vez el cartógrafo Gerardus Mercator: su gran colección se publicó en 1595, un año después de su muerte.',
        'Le mot « atlas » pour un livre de cartes a été employé pour la première fois par le cartographe Gerardus Mercator : son grand recueil a été publié en 1595, un an après sa mort.'),
      preguntas: [
        q('¿Qué isla del Atlas te resulta más fácil y cuál más difícil? ¿Por qué crees que es así?', 'Quelle île de l’Atlas te semble la plus facile, et laquelle la plus difficile ? Pourquoi, à ton avis ?'),
        q('¿Has usado el botón «Données clés» o la lectura en voz alta? ¿Te ha ayudado a leer mejor el enunciado?', 'As-tu utilisé le bouton « Données clés » ou la lecture à voix haute ? Est-ce que ça t’a aidé à mieux lire l’énoncé ?'),
        q('Elige un error que hayas cometido hoy. ¿Qué harías distinto la próxima vez?', 'Choisis une erreur que tu as faite aujourd’hui. Que ferais-tu autrement la prochaine fois ?')
      ]
    },

    /* ============ El Refugio ============ */
    'refugio:r1': {
      nombre: q('La luz de emergencia y su resistencia', 'L’éclairage de secours et sa résistance'),
      dato: q('El primer LED de luz visible lo fabricó Nick Holonyak en 1962, y era rojo. El LED azul tardó unos treinta años más, y sus inventores recibieron el Nobel de Física en 2014.',
        'La première LED à lumière visible a été fabriquée par Nick Holonyak en 1962, et elle était rouge. La LED bleue a mis une trentaine d’années de plus, et ses inventeurs ont reçu le prix Nobel de physique en 2014.'),
      preguntas: [
        q('El cálculo daba 500 Ω y en la caja había 470 Ω y 560 Ω. ¿Por qué conviene la de 560 Ω, si la de 470 Ω está más cerca?', 'Le calcul donnait 500 Ω et, dans la boîte, il y avait 470 Ω et 560 Ω. Pourquoi vaut-il mieux prendre celle de 560 Ω, alors que celle de 470 Ω est plus proche ?'),
        q('Si la batería fuera de 6 V en vez de 12 V, ¿qué resistencia necesitaría el mismo LED? Explica cómo lo calculas.', 'Si la batterie était de 6 V au lieu de 12 V, de quelle résistance la même LED aurait-elle besoin ? Explique ton calcul.'),
        q('¿Qué le pasaría al brillo del LED con la resistencia de 1.000 Ω? ¿Por qué?', 'Que deviendrait l’éclat de la LED avec la résistance de 1 000 Ω ? Pourquoi ?')
      ]
    },
    'refugio:r2': {
      nombre: q('Energía para toda la noche', 'De l’énergie pour toute la nuit'),
      dato: q('En 1859, el francés Gaston Planté inventó la primera batería recargable, de plomo y ácido. Muchos coches siguen arrancando hoy con una batería de ese tipo.',
        'En 1859, le Français Gaston Planté a inventé la première batterie rechargeable, au plomb et à l’acide. Aujourd’hui encore, beaucoup de voitures démarrent avec une batterie de ce type.'),
      preguntas: [
        q('¿En qué se diferencian los vatios (W) de los vatios-hora (Wh)? Explícalo con un aparato de tu casa.', 'Quelle est la différence entre les watts (W) et les wattheures (Wh) ? Explique-la avec un appareil de chez toi.'),
        q('Una batería de 120 Wh, ¿cuántas horas mantiene encendida una bombilla de 5 W? ¿Y dos bombillas a la vez?', 'Une batterie de 120 Wh, pendant combien d’heures garde-t-elle allumée une ampoule de 5 W ? Et deux ampoules en même temps ?'),
        q('¿Por qué la placa solar carga más al mediodía que a primera hora de la mañana?', 'Pourquoi le panneau solaire charge-t-il plus à midi que tôt le matin ?')
      ]
    },
    'refugio:r3': {
      nombre: q('El cable cortado y el multímetro', 'Le câble coupé et le multimètre'),
      dato: q('El multímetro lo ideó hacia 1920 Donald Macadie, un ingeniero de correos británico cansado de cargar con un aparato distinto para medir amperios, voltios y ohmios.',
        'Le multimètre a été imaginé vers 1920 par Donald Macadie, un ingénieur des postes britanniques fatigué de transporter un appareil différent pour mesurer les ampères, les volts et les ohms.'),
      preguntas: [
        q('Por fuera todos los cables parecían iguales. ¿Cómo decidiste por cuál empezar a medir?', 'De l’extérieur, tous les câbles avaient l’air pareils. Comment as-tu décidé par lequel commencer ?'),
        q('¿Por qué es mejor apagar el interruptor antes de medir la continuidad?', 'Pourquoi vaut-il mieux couper l’interrupteur avant de mesurer la continuité ?'),
        q('Una lámpara de casa deja de encender. Sin abrir nada, ¿qué comprobarías primero y por qué en ese orden?', 'Chez toi, une lampe ne s’allume plus. Sans rien ouvrir, que vérifierais-tu en premier, et pourquoi dans cet ordre ?')
      ]
    },
    'refugio:general': {
      nombre: q('El taller del refugio', 'L’atelier du refuge'),
      dato: q('En 1958, el satélite Vanguard 1 fue el primero que funcionó con energía solar. Dejó de emitir en 1964, pero sigue dando vueltas a la Tierra.',
        'En 1958, le satellite Vanguard 1 a été le premier à fonctionner à l’énergie solaire. Il a cessé d’émettre en 1964, mais il tourne toujours autour de la Terre.'),
      preguntas: [
        q('¿Qué has montado hoy en el refugio? ¿Qué problema querías resolver?', 'Qu’as-tu monté aujourd’hui dans le refuge ? Quel problème voulais-tu résoudre ?'),
        q('¿Dónde pondrías un fusible para que proteja todo el refugio? ¿Por qué ahí?', 'Où placerais-tu un fusible pour qu’il protège tout le refuge ? Pourquoi là ?'),
        q('Si pudieras añadir un aparato nuevo al refugio, ¿cuál sería y cuánta energía gastaría en una noche?', 'Si tu pouvais ajouter un nouvel appareil au refuge, lequel choisirais-tu, et combien d’énergie consommerait-il en une nuit ?')
      ]
    },

    /* ============ Le Colporteur des Lumières (Historia 4e) ============ */
    'lumieres:m1': {
      nombre: q('Qué son las Luces', 'Ce que sont les Lumières'),
      dato: q('Kant usó en 1784 la palabra alemana «Aufklärung», que quiere decir «aclarar, iluminar». En inglés se dice «Enlightenment» y en español, «Ilustración».',
        'En 1784, Kant a employé le mot allemand « Aufklärung », qui veut dire « éclaircir, éclairer ». En anglais, on dit « Enlightenment ».'),
      preguntas: [
        q('Explica con tus palabras qué son las Luces, como si se lo contaras a alguien de diez años.', 'Explique avec tes mots ce que sont les Lumières, comme si tu le racontais à quelqu’un de dix ans.'),
        q('Kant dice «atrévete a pensar por ti mismo». ¿Cuándo te cuesta a ti pensar por tu cuenta en vez de seguir a los demás?', 'Kant dit « ose penser par toi-même ». Quand est-ce difficile pour toi de penser par toi-même au lieu de suivre les autres ?'),
        q('¿Qué prejuicio de hoy crees que un filósofo de las Luces querría «iluminar»?', 'Quel préjugé d’aujourd’hui un philosophe des Lumières voudrait-il « éclairer », selon toi ?')
      ]
    },
    'lumieres:m2': {
      nombre: q('La vida de Voltaire', 'La vie de Voltaire'),
      dato: q('El corazón de Voltaire se conserva en la Biblioteca Nacional de Francia, en París, y su cuerpo descansa en el Panteón desde 1791.',
        'Le cœur de Voltaire est conservé à la Bibliothèque nationale de France, à Paris, et son corps repose au Panthéon depuis 1791.'),
      preguntas: [
        q('Cuenta la vida de Voltaire en cinco fechas, sin mirar. ¿Cuál te ha costado más recordar?', 'Raconte la vie de Voltaire en cinq dates, sans regarder. Laquelle as-tu eu le plus de mal à retenir ?'),
        q('¿Por qué crees que Voltaire eligió vivir en Ferney, justo al lado de la frontera suiza?', 'Pourquoi Voltaire a-t-il choisi de vivre à Ferney, juste à côté de la frontière suisse, à ton avis ?'),
        q('En el caso Calas, Voltaire defendió a alguien que no conocía. ¿Por qué crees que lo hizo?', 'Dans l’affaire Calas, Voltaire a défendu quelqu’un qu’il ne connaissait pas. Pourquoi l’a-t-il fait, selon toi ?')
      ]
    },
    'lumieres:m3': {
      nombre: q('Los filósofos y sus ideas', 'Les philosophes et leurs idées'),
      dato: q('La separación de poderes de Montesquieu inspiró la Constitución de los Estados Unidos de 1787, que todavía sigue en vigor.',
        'La séparation des pouvoirs de Montesquieu a inspiré la Constitution des États-Unis de 1787, toujours en vigueur aujourd’hui.'),
      preguntas: [
        q('¿Qué podría pasar si una sola persona hiciera las leyes, las aplicara y juzgara a la gente?', 'Que pourrait-il se passer si une seule personne faisait les lois, les appliquait et jugeait les gens ?'),
        q('¿Con qué filósofo estás más de acuerdo: Montesquieu, Voltaire o Rousseau? ¿Por qué?', 'De quel philosophe te sens-tu le plus proche : Montesquieu, Voltaire ou Rousseau ? Pourquoi ?'),
        q('Inventa una frase para no confundir nunca la idea de Montesquieu con la de Rousseau.', 'Invente une phrase pour ne jamais confondre l’idée de Montesquieu et celle de Rousseau.')
      ]
    },
    'lumieres:m4': {
      nombre: q('La Enciclopedia y la censura', 'L’Encyclopédie et la censure'),
      dato: q('La Enciclopedia tiene unos 72 000 artículos y 11 volúmenes de láminas que muestran los oficios de la época, del panadero al impresor.',
        'L’Encyclopédie compte environ 72 000 articles et 11 volumes de planches qui montrent les métiers de l’époque, du boulanger à l’imprimeur.'),
      preguntas: [
        q('¿Por qué un rey podía tener miedo de un libro que solo reunía conocimientos?', 'Pourquoi un roi pouvait-il avoir peur d’un livre qui rassemblait seulement des connaissances ?'),
        q('Hoy, ¿se parece Wikipedia a la Enciclopedia de Diderot? ¿En qué sí y en qué no?', 'Aujourd’hui, Wikipédia ressemble-t-elle à l’Encyclopédie de Diderot ? En quoi oui, en quoi non ?'),
        q('Si tuvieras que escribir un artículo para la Enciclopedia, ¿sobre qué oficio o saber sería?', 'Si tu devais écrire un article pour l’Encyclopédie, sur quel métier ou quel savoir serait-il ?')
      ]
    },
    'lumieres:m5': {
      nombre: q('Cómo circulan las ideas', 'Comment les idées circulent'),
      dato: q('El café Procope abrió en París en 1686 y sigue abierto: es uno de los cafés más antiguos de la ciudad.',
        'Le café Procope a ouvert à Paris en 1686 et il existe toujours : c’est l’un des plus vieux cafés de la ville.'),
      preguntas: [
        q('Salones, cafés, academias, cartas, viajes: ¿cuál sería hoy el equivalente de cada uno?', 'Salons, cafés, académies, lettres, voyages : quel serait aujourd’hui l’équivalent de chacun ?'),
        q('¿Por qué un rey «déspota ilustrado» invitaría a un filósofo que critica a los reyes?', 'Pourquoi un roi « despote éclairé » inviterait-il un philosophe qui critique les rois ?'),
        q('¿Qué es la opinión pública? Pon un ejemplo de algo que hoy cambie gracias a ella.', 'Qu’est-ce que l’opinion publique ? Donne un exemple de quelque chose qui change aujourd’hui grâce à elle.')
      ]
    },
    'lumieres:m6': {
      nombre: q('Las Luces frente a la monarquía absoluta', 'Les Lumières contre la monarchie absolue'),
      dato: q('En 1789, la Declaración de los Derechos del Hombre y del Ciudadano recoge ideas de las Luces: libertad, igualdad y separación de poderes.',
        'En 1789, la Déclaration des droits de l’homme et du citoyen reprend des idées des Lumières : liberté, égalité et séparation des pouvoirs.'),
      preguntas: [
        q('Elige un defecto de la monarquía absoluta y explica qué idea de las Luces lo corrige.', 'Choisis un défaut de la monarchie absolue et explique quelle idée des Lumières le corrige.'),
        q('¿Qué es una «lettre de cachet»? ¿Por qué les parecía tan injusta a los filósofos?', 'Qu’est-ce qu’une lettre de cachet ? Pourquoi les philosophes la trouvaient-ils si injuste ?'),
        q('¿Qué idea de las Luces ves hoy en tu vida diaria (en el colegio, en casa, en las noticias)?', 'Quelle idée des Lumières vois-tu aujourd’hui dans ta vie (au collège, à la maison, dans l’actualité) ?')
      ]
    },
    'lumieres:exam': {
      nombre: q('El examen de prueba', 'L’examen blanc'),
      dato: q('Quien se pone a prueba recuerda más que quien solo relee: es el «efecto de los tests». Por eso un examen de prueba ayuda tanto.',
        'On retient mieux en se testant qu’en relisant seulement : c’est « l’effet test ». C’est pour ça qu’un examen blanc aide autant.'),
      preguntas: [
        q('¿Qué error del examen de prueba no quieres repetir el día de verdad? ¿Cómo lo vas a evitar?', 'Quelle erreur de l’examen blanc ne veux-tu pas refaire le vrai jour ? Comment vas-tu l’éviter ?'),
        q('¿Alguna pregunta la fallaste por leer demasiado rápido? ¿Cuál?', 'As-tu raté une question parce que tu as lu trop vite ? Laquelle ?'),
        q('¿Qué parte de la ficha vas a repasar mañana, y por qué esa?', 'Quelle partie de la fiche vas-tu revoir demain, et pourquoi celle-là ?')
      ]
    },
    'lumieres:general': {
      nombre: q('El repaso de las Luces', 'La révision des Lumières'),
      dato: q('Repasar algo varios días seguidos, poco a poco, se recuerda mucho mejor que estudiarlo todo de golpe la víspera.',
        'Revoir quelque chose plusieurs jours de suite, un peu à la fois, se retient bien mieux que tout apprendre d’un coup la veille.'),
      preguntas: [
        q('¿Qué pregunta del repaso de hoy te ha costado más? Explícala ahora sin mirar.', 'Quelle question de la révision d’aujourd’hui t’a donné le plus de mal ? Explique-la maintenant sans regarder.'),
        q('Di tres fechas de la lección y lo que pasó en cada una.', 'Donne trois dates de la leçon et ce qui s’est passé à chacune.'),
        q('Si tuvieras que explicar las Luces en un solo minuto, ¿qué dirías?', 'Si tu devais expliquer les Lumières en une seule minute, que dirais-tu ?')
      ]
    }
  };

  return { M, T, TOPICS, ORDEN: ['bitacora', 'brujula', 'astrolabio', 'faro'] };
})();
