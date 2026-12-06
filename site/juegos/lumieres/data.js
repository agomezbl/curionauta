/* =====================================================================
   Le Colporteur des Lumières · contenu (Histoire 4e · L'Europe des Lumières)
   Tout le contenu est ici : leçons (scènes), questions, fiche de révision.
   Français = langue de l'examen. es = aide en espagnol.
   Types de questions :
     qcm   {q, a:[...], ok}           choix multiple (ok = index de la bonne réponse)
     vf    {q, ok:true|false}         vrai / faux
     year  {q, ok:1694}               écrire l'année
     order {q, items:[[texte, année]]} remettre dans l'ordre chronologique
     match {q, pairs:[[gauche, droite]]} relier
     sort  {q, cols:[A, B], items:[[texte, 0|1]]} classer dans le tableau
     write {q, kws:[[étiquette, [variantes…]]], min, model, mes} rédiger
   kw : mots-clés de la question à repérer AVANT de répondre (lire attentivement).
   c  : compétence de la fiche (chrono, vocab, voltaire, idees, diffusion, compar, def).
   ===================================================================== */
window.LUM_DATA = (function () {
'use strict';

const COMPS = [
  { id: 'chrono', fr: 'Chronologie : dates des philosophes, de l’Encyclopédie, de Voltaire', es: 'Cronología: fechas de los filósofos, de la Enciclopedia y de Voltaire' },
  { id: 'vocab', fr: 'Vocabulaire de la leçon', es: 'Vocabulario de la lección' },
  { id: 'voltaire', fr: 'Savoir décrire la vie de Voltaire', es: 'Saber describir la vida de Voltaire' },
  { id: 'idees', fr: 'Connaître les idées de chaque philosophe', es: 'Conocer las ideas de cada filósofo' },
  { id: 'diffusion', fr: 'Expliquer la diffusion des idées en France et en Europe', es: 'Explicar cómo se difundieron las ideas en Francia y Europa' },
  { id: 'compar', fr: 'Comparer les Lumières et la monarchie absolue', es: 'Comparar las Luces con la monarquía absoluta' },
  { id: 'def', fr: 'Définir l’expression « les Lumières »', es: 'Definir la expresión «las Luces»' }
];

/* ---------------------------------------------------------------- MISSIONS */
const MISSIONS = [
/* ============================================================ 1 */
{ id: 'm1', icon: '🕯️', lieu: 'Paris, 1750', titre: 'Qu’est-ce que les Lumières ?', es: '¿Qué son las Luces?',
  scenes: [
    { ico: '🌙', fr: 'Paris, 1750. La nuit, les rues sont sombres. Mais quelques penseurs veulent allumer une autre lumière : celle de la <b>raison</b>.',
      es: 'París, 1750. De noche, las calles están oscuras. Pero algunos pensadores quieren encender otra luz: la de la <b>razón</b>.' },
    { ico: '📜', fr: '<b>Les Lumières</b> : un mouvement d’idées <b>européen</b> du <b>XVIIIe siècle</b>. Des <b>philosophes</b> utilisent la <b>raison</b> pour critiquer la société, la monarchie absolue et l’Église, et pour défendre la <b>liberté</b>, l’<b>égalité</b> et la <b>tolérance</b>.',
      es: '<b>Las Luces</b> (la Ilustración): un movimiento de ideas <b>europeo</b> del <b>siglo XVIII</b>. Unos <b>filósofos</b> usan la <b>razón</b> para criticar la sociedad, la monarquía absoluta y la Iglesia, y para defender la <b>libertad</b>, la <b>igualdad</b> y la <b>tolerancia</b>.',
      astuce: 'Cette phrase est LA définition à savoir par cœur pour l’examen.', astuceEs: 'Esta frase es LA definición que hay que saberse de memoria para el examen.' },
    { ico: '💡', fr: 'Pourquoi « Lumières » ? Parce que la raison <b>éclaire les esprits</b>, comme une lampe chasse l’obscurité : l’ignorance, les superstitions et les préjugés.',
      es: '¿Por qué «Luces»? Porque la razón <b>ilumina las mentes</b>, como una lámpara aleja la oscuridad: la ignorancia, las supersticiones y los prejuicios.' },
    { ico: '🧠', fr: 'La <b>raison</b>, c’est la capacité de réfléchir par soi-même, avec logique, au lieu de croire quelque chose seulement parce que c’est la tradition ou parce qu’on l’ordonne.',
      es: 'La <b>razón</b> es la capacidad de pensar por uno mismo, con lógica, en vez de creer algo solo porque es la tradición o porque te lo mandan.' },
    { ico: '🦉', fr: 'En 1784, le philosophe allemand <b>Kant</b> résume les Lumières : « <i>Sapere aude !</i> Aie le courage de te servir de ton propre entendement. » Autrement dit : <b>ose penser par toi-même</b>.',
      es: 'En 1784, el filósofo alemán <b>Kant</b> resume las Luces: «<i>Sapere aude!</i> Ten el valor de servirte de tu propio entendimiento». Es decir: <b>atrévete a pensar por ti mismo</b>.' },
    { ico: '👥', fr: 'Les grands noms : <b>Montesquieu</b>, <b>Voltaire</b>, <b>Rousseau</b>, <b>Diderot</b> et <b>d’Alembert</b> en France, <b>Kant</b> en Prusse. Toute l’Europe cultivée les lit.',
      es: 'Los grandes nombres: <b>Montesquieu</b>, <b>Voltaire</b>, <b>Rousseau</b>, <b>Diderot</b> y <b>d’Alembert</b> en Francia, <b>Kant</b> en Prusia. Toda la Europa culta los lee.' }
  ],
  qs: [
    { id: 'm1a', t: 'qcm', c: 'def', q: 'À quel siècle se développent les Lumières ?', es: '¿En qué siglo se desarrollan las Luces?',
      a: ['Au XVIe siècle', 'Au XVIIe siècle', 'Au XVIIIe siècle', 'Au XIXe siècle'], ok: 2,
      why: 'Les Lumières, c’est le XVIIIe siècle (les années 1700). On l’appelle aussi « le siècle des Lumières ».', wes: 'Las Luces son el siglo XVIII (los años 1700). También se le llama «el siglo de las Luces».' },
    { id: 'm1b', t: 'qcm', c: 'def', q: 'Quelle est la meilleure définition des Lumières ?', es: '¿Cuál es la mejor definición de las Luces?',
      a: ['Un mouvement d’idées européen du XVIIIe siècle qui utilise la raison pour critiquer la société et défendre la liberté', 'L’invention de l’éclairage public dans les rues de Paris', 'Un mouvement de peintres italiens de la Renaissance', 'Une loi de Louis XIV qui protège les écrivains'], ok: 0,
      why: 'Les Lumières sont un mouvement d’idées, pas une invention ni une loi.', wes: 'Las Luces son un movimiento de ideas, no un invento ni una ley.' },
    { id: 'm1c', t: 'qcm', c: 'vocab', q: 'Pour les philosophes, que signifie « la raison » ?', es: 'Para los filósofos, ¿qué significa «la razón»?',
      a: ['Réfléchir par soi-même, avec logique', 'Obéir au roi sans discuter', 'Croire ce que dit la tradition', 'Gagner une dispute'], ok: 0,
      why: 'La raison, c’est penser par soi-même avec logique, au lieu d’obéir ou de croire sans réfléchir.', wes: 'La razón es pensar por uno mismo con lógica, en vez de obedecer o creer sin pensar.' },
    { id: 'm1d', t: 'qcm', c: 'def', q: 'Pourquoi parle-t-on de « Lumières » ?', es: '¿Por qué se habla de «Luces»?',
      a: ['Parce que la raison éclaire les esprits et chasse l’ignorance', 'Parce que les philosophes ont inventé l’électricité', 'Parce que Louis XIV était le Roi-Soleil', 'Parce que les philosophes écrivaient à la bougie'], ok: 0,
      why: 'C’est une image : la raison est une lumière qui chasse l’obscurité de l’ignorance et des préjugés.', wes: 'Es una imagen: la razón es una luz que aleja la oscuridad de la ignorancia y los prejuicios.' },
    { id: 'm1e', t: 'qcm', c: 'idees', q: 'Lequel de ces philosophes n’est pas français ?', es: '¿Cuál de estos filósofos NO es francés?',
      a: ['Voltaire', 'Montesquieu', 'Kant', 'Diderot'], ok: 2, kw: ['pas'],
      why: 'Kant est allemand (il vit à Königsberg, en Prusse). Les Lumières sont un mouvement européen.', wes: 'Kant es alemán (vive en Königsberg, en Prusia). Las Luces son un movimiento europeo.' },
    { id: 'm1f', t: 'year', c: 'chrono', q: 'En quelle année Kant publie-t-il son texte « Qu’est-ce que les Lumières ? » ?', es: '¿En qué año publica Kant su texto «¿Qué es la Ilustración?»?', ok: 1784,
      why: 'En 1784, à la fin du siècle. Astuce : 1784, c’est cinq ans avant la Révolution française (1789).', wes: 'En 1784, al final del siglo. Truco: 1784 es cinco años antes de la Revolución francesa (1789).' },
    { id: 'm1g', t: 'qcm', c: 'idees', q: 'Que veut dire la devise de Kant « Sapere aude » ?', es: '¿Qué quiere decir el lema de Kant «Sapere aude»?',
      a: ['Ose savoir : ose penser par toi-même', 'Obéis toujours à ton roi', 'Crois sans te poser de questions', 'Travaille et tais-toi'], ok: 0,
      why: '« Sapere aude » est du latin : « ose savoir ». C’est la devise des Lumières.', wes: '«Sapere aude» es latín: «atrévete a saber». Es el lema de las Luces.' },
    { id: 'm1h', t: 'vf', c: 'def', q: 'Les Lumières sont un mouvement uniquement français.', es: 'Las Luces son un movimiento solo francés.', ok: false,
      why: 'Faux : c’est un mouvement européen (France, Angleterre, Prusse, Russie…).', wes: 'Falso: es un movimiento europeo (Francia, Inglaterra, Prusia, Rusia…).' },
    { id: 'm1i', t: 'match', c: 'vocab', q: 'Relie chaque mot à sa définition.', es: 'Une cada palabra con su definición.',
      pairs: [['Raison', 'Capacité de réfléchir par soi-même avec logique'], ['Philosophe', 'Penseur qui utilise la raison pour critiquer la société'], ['Lumières', 'Mouvement d’idées européen du XVIIIe siècle'], ['Préjugé', 'Idée toute faite, acceptée sans réfléchir']],
      why: 'Ces quatre mots reviennent dans toute la leçon.', wes: 'Estas cuatro palabras aparecen en toda la lección.' },
    { id: 'm1w', t: 'write', c: 'def', q: 'Définis l’expression « les Lumières » en une ou deux phrases.', es: 'Define la expresión «las Luces» en una o dos frases.',
      kws: [['XVIIIe siècle', ['xviii', '18e', '18eme', '18 eme', 'dix-huitieme', 'dix huitieme', '18e siecle', '1700']], ['mouvement d’idées', ['mouvement', 'courant', 'idees']], ['européen', ['europ']], ['philosophes', ['philosoph']], ['raison', ['raison']], ['ce qu’ils défendent (liberté, égalité, tolérance…)', ['libert', 'egalit', 'toleran', 'critiqu']]], min: 4,
      model: 'Les Lumières sont un mouvement d’idées européen du XVIIIe siècle. Les philosophes utilisent la raison pour critiquer la société, la monarchie absolue et l’Église, et pour défendre la liberté, l’égalité et la tolérance.',
      mes: 'Las Luces son un movimiento de ideas europeo del siglo XVIII. Los filósofos usan la razón para criticar la sociedad, la monarquía absoluta y la Iglesia, y para defender la libertad, la igualdad y la tolerancia.' }
  ] },

/* ============================================================ 2 */
{ id: 'm2', icon: '🪶', lieu: 'De Paris à Ferney', titre: 'La vie de Voltaire', es: 'La vida de Voltaire',
  scenes: [
    { ico: '👶', an: 1694, fr: '<b>1694</b> : naissance à <b>Paris</b> de François-Marie <b>Arouet</b>, fils d’un notaire. Élève brillant, il prend vers 1718 le nom de plume <b>Voltaire</b>.',
      es: '<b>1694</b>: nace en <b>París</b> François-Marie <b>Arouet</b>, hijo de un notario. Alumno brillante, hacia 1718 adopta el seudónimo de <b>Voltaire</b>.' },
    { ico: '🔒', an: 1717, fr: '<b>1717</b> : il se moque du Régent dans des vers. Résultat : environ onze mois à la <b>Bastille</b>, sans procès, sur une <b>lettre de cachet</b> (un ordre du roi). Il découvre l’arbitraire du pouvoir.',
      es: '<b>1717</b>: se burla del Regente en unos versos. Resultado: unos once meses en la <b>Bastilla</b>, sin juicio, por una <b>lettre de cachet</b> (una orden del rey). Descubre la arbitrariedad del poder.' },
    { ico: '⛵', an: 1726, fr: '<b>1726</b> : après une dispute avec un noble, le chevalier de Rohan, il est battu par ses valets puis renvoyé à la Bastille. Il doit s’<b>exiler en Angleterre</b> (1726-1728). Là-bas, il admire la <b>liberté d’expression</b> et la <b>tolérance religieuse</b>.',
      es: '<b>1726</b>: tras una disputa con un noble, el caballero de Rohan, los criados de este le dan una paliza y vuelven a encerrarlo en la Bastilla. Tiene que <b>exiliarse a Inglaterra</b> (1726-1728). Allí admira la <b>libertad de expresión</b> y la <b>tolerancia religiosa</b>.' },
    { ico: '🔥', an: 1734, fr: '<b>1734</b> : ses <b>Lettres philosophiques</b> font l’éloge de l’Angleterre. Le livre est condamné et brûlé. Voltaire se réfugie à <b>Cirey</b>, chez la savante Émilie du Châtelet.',
      es: '<b>1734</b>: sus <b>Cartas filosóficas</b> elogian Inglaterra. El libro es condenado y quemado. Voltaire se refugia en <b>Cirey</b>, en casa de la científica Émilie du Châtelet.' },
    { ico: '👑', an: 1750, fr: '<b>1750-1753</b> : invité par le roi de Prusse <b>Frédéric II</b>, il vit à sa cour, à <b>Potsdam</b>. Les deux hommes finissent par se fâcher.',
      es: '<b>1750-1753</b>: invitado por el rey de Prusia <b>Federico II</b>, vive en su corte, en <b>Potsdam</b>. Los dos acaban enfadándose.' },
    { ico: '🏡', an: 1759, fr: '<b>1759</b> : il s’installe à <b>Ferney</b>, tout près de la frontière suisse : s’il est menacé, il peut fuir. Il publie <b>Candide</b>. On l’appelle « le patriarche de Ferney ».',
      es: '<b>1759</b>: se instala en <b>Ferney</b>, muy cerca de la frontera suiza: si lo amenazan, puede huir. Publica <b>Cándido</b>. Lo llaman «el patriarca de Ferney».' },
    { ico: '⚖️', an: 1762, fr: '<b>1762</b> : à Toulouse, le protestant <b>Jean Calas</b> est exécuté injustement. Voltaire publie le <b>Traité sur la tolérance</b> (1763) et obtient qu’il soit innocenté (1765). Son combat : contre le fanatisme et l’injustice.',
      es: '<b>1762</b>: en Toulouse, el protestante <b>Jean Calas</b> es ejecutado injustamente. Voltaire publica el <b>Tratado sobre la tolerancia</b> (1763) y consigue que lo declaren inocente (1765). Su lucha: contra el fanatismo y la injusticia.' },
    { ico: '🎭', an: 1778, fr: '<b>1778</b> : retour triomphal à <b>Paris</b>, où il <b>meurt</b> le 30 mai, à 83 ans. Rousseau meurt la même année.',
      es: '<b>1778</b>: vuelve triunfalmente a <b>París</b>, donde <b>muere</b> el 30 de mayo, a los 83 años. Rousseau muere el mismo año.',
      astuce: 'Voltaire : 1694 → 1778. Bastille (1717), Angleterre (1726), Prusse (1750), Ferney (1759).', astuceEs: 'Voltaire: 1694 → 1778. Bastilla (1717), Inglaterra (1726), Prusia (1750), Ferney (1759).' }
  ],
  qs: [
    { id: 'm2a', t: 'year', c: 'chrono', q: 'En quelle année Voltaire est-il né ?', es: '¿En qué año nació Voltaire?', ok: 1694, kw: ['ne'],
      why: 'Voltaire est né en 1694, à Paris.', wes: 'Voltaire nació en 1694, en París.' },
    { id: 'm2b', t: 'year', c: 'chrono', q: 'En quelle année Voltaire est-il mort ?', es: '¿En qué año murió Voltaire?', ok: 1778, kw: ['mort'],
      why: 'Voltaire est mort en 1778, à Paris. Rousseau aussi est mort en 1778.', wes: 'Voltaire murió en 1778, en París. Rousseau también murió en 1778.' },
    { id: 'm2c', t: 'qcm', c: 'voltaire', q: 'Quel était le vrai nom de Voltaire ?', es: '¿Cuál era el verdadero nombre de Voltaire?',
      a: ['François-Marie Arouet', 'Jean-Jacques Rousseau', 'Denis Diderot', 'Charles de Secondat'], ok: 0,
      why: 'Voltaire est un nom de plume. Son vrai nom : François-Marie Arouet. (Charles de Secondat, c’est Montesquieu !)', wes: 'Voltaire es un seudónimo. Su nombre real: François-Marie Arouet. (¡Charles de Secondat es Montesquieu!)' },
    { id: 'm2d', t: 'qcm', c: 'voltaire', q: 'Pourquoi Voltaire est-il enfermé à la Bastille en 1717 ?', es: '¿Por qué encierran a Voltaire en la Bastilla en 1717?',
      a: ['Pour des vers qui se moquaient du Régent', 'Pour un vol de livres', 'Parce qu’il refusait de payer l’impôt', 'Parce qu’il était protestant'], ok: 0,
      why: 'Il s’était moqué du pouvoir dans des vers. Il est enfermé sans procès, sur une lettre de cachet.', wes: 'Se había burlado del poder en unos versos. Lo encierran sin juicio, por una «lettre de cachet».' },
    { id: 'm2e', t: 'qcm', c: 'voltaire', q: 'Dans quel pays Voltaire s’exile-t-il de 1726 à 1728 ?', es: '¿A qué país se exilia Voltaire de 1726 a 1728?',
      a: ['En Angleterre', 'En Prusse', 'En Suisse', 'En Espagne'], ok: 0, kw: ['1726', '1728'],
      why: 'En Angleterre (1726-1728). La Prusse, c’est plus tard (1750-1753), chez Frédéric II.', wes: 'A Inglaterra (1726-1728). Prusia es más tarde (1750-1753), con Federico II.' },
    { id: 'm2f', t: 'qcm', c: 'voltaire', q: 'Qu’est-ce que Voltaire admire en Angleterre ?', es: '¿Qué admira Voltaire en Inglaterra?',
      a: ['La liberté d’expression et la tolérance religieuse', 'La monarchie absolue', 'La censure des livres', 'Les privilèges de la noblesse'], ok: 0,
      why: 'En Angleterre, on peut publier et pratiquer sa religion plus librement qu’en France.', wes: 'En Inglaterra se puede publicar y practicar la propia religión con más libertad que en Francia.' },
    { id: 'm2g', t: 'qcm', c: 'voltaire', q: 'Chez quel roi Voltaire vit-il de 1750 à 1753 ?', es: '¿Con qué rey vive Voltaire de 1750 a 1753?',
      a: ['Frédéric II, roi de Prusse', 'Louis XIV, roi de France', 'Catherine II, impératrice de Russie', 'George II, roi d’Angleterre'], ok: 0,
      why: 'À Potsdam, chez Frédéric II de Prusse. Attention : Catherine II a reçu Diderot, pas Voltaire.', wes: 'En Potsdam, con Federico II de Prusia. Cuidado: Catalina II recibió a Diderot, no a Voltaire.' },
    { id: 'm2h', t: 'qcm', c: 'voltaire', q: 'Pourquoi Voltaire s’installe-t-il à Ferney en 1759 ?', es: '¿Por qué se instala Voltaire en Ferney en 1759?',
      a: ['C’est près de la frontière suisse : il peut fuir s’il est menacé', 'Le roi lui a offert un château', 'Pour être près de Versailles', 'Parce qu’il est nommé ministre'], ok: 0,
      why: 'Ferney est collé à la Suisse : en cas de danger, il passe la frontière.', wes: 'Ferney está pegado a Suiza: si hay peligro, cruza la frontera.' },
    { id: 'm2i', t: 'qcm', c: 'voltaire', q: 'Qu’est-ce que l’affaire Calas ?', es: '¿Qué es el caso Calas?',
      a: ['Un protestant exécuté injustement, que Voltaire fait innocenter', 'Un vol de livres à la Bastille', 'Une guerre entre la France et l’Angleterre', 'Un procès contre l’Encyclopédie'], ok: 0,
      why: 'Jean Calas, protestant, est exécuté en 1762. Voltaire se bat pour la tolérance et le fait innocenter en 1765.', wes: 'Jean Calas, protestante, es ejecutado en 1762. Voltaire lucha por la tolerancia y consigue que lo declaren inocente en 1765.' },
    { id: 'm2j', t: 'order', c: 'voltaire', q: 'Remets la vie de Voltaire dans l’ordre (touche du plus ancien au plus récent).', es: 'Ordena la vida de Voltaire (toca del más antiguo al más reciente).',
      items: [['Naissance à Paris', 1694], ['Prison à la Bastille', 1717], ['Exil en Angleterre', 1726], ['À la cour de Frédéric II', 1750], ['Installation à Ferney', 1759], ['Mort à Paris', 1778]],
      why: 'Naissance 1694 → Bastille 1717 → Angleterre 1726 → Prusse 1750 → Ferney 1759 → mort 1778.', wes: 'Nacimiento 1694 → Bastilla 1717 → Inglaterra 1726 → Prusia 1750 → Ferney 1759 → muerte 1778.' },
    { id: 'm2k', t: 'vf', c: 'chrono', q: 'Voltaire et Rousseau sont morts la même année.', es: 'Voltaire y Rousseau murieron el mismo año.', ok: true, kw: ['meme'],
      why: 'Vrai : tous les deux en 1778. C’est un bon repère !', wes: 'Verdadero: los dos en 1778. ¡Es una buena referencia!' },
    { id: 'm2w', t: 'write', c: 'voltaire', q: 'Décris la vie de Voltaire en quelques phrases (naissance, prison, exil, voyages, combats, mort).', es: 'Describe la vida de Voltaire en unas frases (nacimiento, cárcel, exilio, viajes, luchas, muerte).',
      kws: [['naissance en 1694', ['1694']], ['la Bastille', ['bastille', 'prison', 'emprisonn']], ['l’exil en Angleterre', ['angleterre', 'anglais']], ['Frédéric II / la Prusse', ['frederic', 'prusse', 'potsdam']], ['Ferney', ['ferney']], ['le combat pour la tolérance (Calas)', ['calas', 'toleran']], ['mort en 1778', ['1778']]], min: 5,
      model: 'Voltaire est né à Paris en 1694. En 1717, il est enfermé à la Bastille pour s’être moqué du Régent. De 1726 à 1728, il s’exile en Angleterre, où il admire la liberté d’expression. De 1750 à 1753, il vit en Prusse à la cour de Frédéric II. En 1759, il s’installe à Ferney, près de la Suisse. Il se bat pour la tolérance, par exemple dans l’affaire Calas. Il meurt à Paris en 1778.',
      mes: 'Voltaire nació en París en 1694. En 1717 lo encierran en la Bastilla por burlarse del Regente. De 1726 a 1728 se exilia en Inglaterra, donde admira la libertad de expresión. De 1750 a 1753 vive en Prusia, en la corte de Federico II. En 1759 se instala en Ferney, cerca de Suiza. Lucha por la tolerancia, por ejemplo en el caso Calas. Muere en París en 1778.' }
  ] },

/* ============================================================ 3 */
{ id: 'm3', icon: '⚖️', lieu: 'Le salon des philosophes', titre: 'Les philosophes et leurs idées', es: 'Los filósofos y sus ideas',
  scenes: [
    { ico: '🏛️', an: 1748, fr: '<b>Montesquieu</b> (<b>1689-1755</b>), noble et magistrat de Bordeaux. Dans <b>De l’esprit des lois</b> (<b>1748</b>), il propose la <b>séparation des pouvoirs</b> : le pouvoir <b>législatif</b> (faire les lois), <b>exécutif</b> (les faire appliquer) et <b>judiciaire</b> (juger).',
      es: '<b>Montesquieu</b> (<b>1689-1755</b>), noble y magistrado de Burdeos. En <b>Del espíritu de las leyes</b> (<b>1748</b>) propone la <b>separación de poderes</b>: el poder <b>legislativo</b> (hacer las leyes), el <b>ejecutivo</b> (hacerlas cumplir) y el <b>judicial</b> (juzgar).',
      astuce: 'Il dit : « il faut que le pouvoir arrête le pouvoir ». But : empêcher la tyrannie.', astuceEs: 'Dice: «es necesario que el poder frene al poder». Objetivo: impedir la tiranía.' },
    { ico: '🕊️', fr: '<b>Voltaire</b> (<b>1694-1778</b>) défend la <b>tolérance religieuse</b> et la <b>liberté d’expression</b>. Il combat le fanatisme et l’injustice. Il préfère un roi « éclairé », conseillé par les philosophes.',
      es: '<b>Voltaire</b> (<b>1694-1778</b>) defiende la <b>tolerancia religiosa</b> y la <b>libertad de expresión</b>. Lucha contra el fanatismo y la injusticia. Prefiere un rey «ilustrado», aconsejado por los filósofos.' },
    { ico: '🤝', an: 1762, fr: '<b>Rousseau</b> (<b>1712-1778</b>), né à <b>Genève</b>. Dans <b>Du contrat social</b> (<b>1762</b>), il défend la <b>souveraineté du peuple</b> : le pouvoir vient du peuple, qui fait les lois. Il défend aussi l’<b>égalité</b>. « L’homme est né libre, et partout il est dans les fers. »',
      es: '<b>Rousseau</b> (<b>1712-1778</b>), nacido en <b>Ginebra</b>. En <b>El contrato social</b> (<b>1762</b>) defiende la <b>soberanía del pueblo</b>: el poder viene del pueblo, que hace las leyes. Defiende también la <b>igualdad</b>. «El hombre ha nacido libre, y por todas partes está encadenado».' },
    { ico: '📚', fr: '<b>Diderot</b> (1713-1784) et <b>d’Alembert</b> dirigent l’<b>Encyclopédie</b>, pour rassembler et diffuser toutes les connaissances.',
      es: '<b>Diderot</b> (1713-1784) y <b>d’Alembert</b> dirigen la <b>Enciclopedia</b>, para reunir y difundir todos los conocimientos.' },
    { ico: '🦉', fr: '<b>Kant</b> (<b>1724-1804</b>), philosophe de Königsberg, en Prusse : chacun doit <b>oser penser par lui-même</b> (« Sapere aude », 1784).',
      es: '<b>Kant</b> (<b>1724-1804</b>), filósofo de Königsberg, en Prusia: cada uno debe <b>atreverse a pensar por sí mismo</b> («Sapere aude», 1784).',
      astuce: 'Truc : Montesquieu SÉPARE, Voltaire TOLÈRE, Rousseau donne le pouvoir au PEUPLE, Kant fait PENSER.', astuceEs: 'Truco: Montesquieu SEPARA, Voltaire TOLERA, Rousseau da el poder al PUEBLO, Kant hace PENSAR.' }
  ],
  qs: [
    { id: 'm3a', t: 'match', c: 'idees', q: 'Relie chaque philosophe à son idée principale.', es: 'Une cada filósofo con su idea principal.',
      pairs: [['Montesquieu', 'La séparation des pouvoirs'], ['Voltaire', 'La tolérance religieuse'], ['Rousseau', 'La souveraineté du peuple'], ['Kant', 'Ose penser par toi-même']],
      why: 'Montesquieu sépare, Voltaire tolère, Rousseau donne le pouvoir au peuple, Kant fait penser.', wes: 'Montesquieu separa, Voltaire tolera, Rousseau da el poder al pueblo, Kant hace pensar.' },
    { id: 'm3b', t: 'match', c: 'idees', q: 'Relie chaque philosophe à son œuvre.', es: 'Une cada filósofo con su obra.',
      pairs: [['Montesquieu', 'De l’esprit des lois (1748)'], ['Rousseau', 'Du contrat social (1762)'], ['Voltaire', 'Traité sur la tolérance (1763)'], ['Diderot', 'L’Encyclopédie (1751-1772)']],
      why: 'Les œuvres aident à retenir les idées : les lois → Montesquieu ; le contrat du peuple → Rousseau ; la tolérance → Voltaire.', wes: 'Las obras ayudan a recordar las ideas: las leyes → Montesquieu; el contrato del pueblo → Rousseau; la tolerancia → Voltaire.' },
    { id: 'm3c', t: 'qcm', c: 'idees', q: 'Quels sont les trois pouvoirs selon Montesquieu ?', es: '¿Cuáles son los tres poderes según Montesquieu?',
      a: ['Législatif, exécutif, judiciaire', 'Militaire, religieux, royal', 'Le roi, la noblesse, le clergé', 'Économique, politique, culturel'], ok: 0,
      why: 'Législatif = faire les lois ; exécutif = les appliquer ; judiciaire = juger.', wes: 'Legislativo = hacer las leyes; ejecutivo = aplicarlas; judicial = juzgar.' },
    { id: 'm3d', t: 'qcm', c: 'idees', q: 'Pourquoi Montesquieu veut-il séparer les pouvoirs ?', es: '¿Por qué quiere Montesquieu separar los poderes?',
      a: ['Pour qu’une seule personne ne puisse pas abuser du pouvoir et devenir un tyran', 'Pour rendre le roi plus puissant', 'Pour supprimer la justice', 'Pour donner le pouvoir à l’Église'], ok: 0,
      why: '« Il faut que le pouvoir arrête le pouvoir » : chaque pouvoir surveille les autres.', wes: '«Es necesario que el poder frene al poder»: cada poder vigila a los demás.' },
    { id: 'm3e', t: 'qcm', c: 'idees', q: 'Selon Rousseau, de qui vient le pouvoir ?', es: 'Según Rousseau, ¿de quién viene el poder?',
      a: ['Du peuple', 'De Dieu', 'Du roi', 'De l’Église'], ok: 0, kw: ['rousseau'],
      why: 'Pour Rousseau, c’est la souveraineté du peuple. « De Dieu », c’est l’idée de la monarchie absolue (droit divin).', wes: 'Para Rousseau es la soberanía del pueblo. «De Dios» es la idea de la monarquía absoluta (derecho divino).' },
    { id: 'm3f', t: 'year', c: 'chrono', q: 'En quelle année Montesquieu est-il né ?', es: '¿En qué año nació Montesquieu?', ok: 1689, kw: ['montesquieu', 'ne'],
      why: 'Montesquieu : 1689-1755. C’est le plus âgé des grands philosophes.', wes: 'Montesquieu: 1689-1755. Es el mayor de los grandes filósofos.' },
    { id: 'm3g', t: 'year', c: 'chrono', q: 'En quelle année Montesquieu est-il mort ?', es: '¿En qué año murió Montesquieu?', ok: 1755, kw: ['mort'],
      why: 'Montesquieu meurt en 1755, avant Voltaire et Rousseau (1778).', wes: 'Montesquieu muere en 1755, antes que Voltaire y Rousseau (1778).' },
    { id: 'm3h', t: 'year', c: 'chrono', q: 'En quelle année Rousseau est-il né ?', es: '¿En qué año nació Rousseau?', ok: 1712, kw: ['rousseau', 'ne'],
      why: 'Rousseau : 1712-1778, né à Genève.', wes: 'Rousseau: 1712-1778, nacido en Ginebra.' },
    { id: 'm3i', t: 'year', c: 'chrono', q: 'En quelle année Kant est-il mort ?', es: '¿En qué año murió Kant?', ok: 1804, kw: ['kant', 'mort'],
      why: 'Kant : 1724-1804. Il meurt au début du XIXe siècle.', wes: 'Kant: 1724-1804. Muere a principios del siglo XIX.' },
    { id: 'm3j', t: 'year', c: 'chrono', q: 'En quelle année Kant est-il né ?', es: '¿En qué año nació Kant?', ok: 1724, kw: ['ne'],
      why: 'Kant : 1724-1804. C’est le plus jeune des quatre.', wes: 'Kant: 1724-1804. Es el más joven de los cuatro.' },
    { id: 'm3k', t: 'order', c: 'chrono', q: 'Range les philosophes par date de naissance (du plus ancien au plus jeune).', es: 'Ordena a los filósofos por fecha de nacimiento (del más antiguo al más joven).',
      items: [['Montesquieu', 1689], ['Voltaire', 1694], ['Rousseau', 1712], ['Kant', 1724]],
      why: 'Montesquieu 1689 → Voltaire 1694 → Rousseau 1712 → Kant 1724.', wes: 'Montesquieu 1689 → Voltaire 1694 → Rousseau 1712 → Kant 1724.' },
    { id: 'm3l', t: 'qcm', c: 'chrono', q: 'Lequel de ces philosophes est mort le plus tard ?', es: '¿Cuál de estos filósofos murió más tarde?',
      a: ['Kant', 'Voltaire', 'Montesquieu', 'Rousseau'], ok: 0, kw: ['mort', 'tard'],
      why: 'Kant meurt en 1804 ; Voltaire et Rousseau en 1778 ; Montesquieu en 1755.', wes: 'Kant muere en 1804; Voltaire y Rousseau en 1778; Montesquieu en 1755.' },
    { id: 'm3m', t: 'vf', c: 'idees', q: 'Rousseau est né à Genève.', es: 'Rousseau nació en Ginebra.', ok: true,
      why: 'Vrai : Rousseau est né à Genève, en 1712.', wes: 'Verdadero: Rousseau nació en Ginebra, en 1712.' },
    { id: 'm3w', t: 'write', c: 'idees', q: 'Présente les principales idées de Montesquieu, de Voltaire et de Rousseau.', es: 'Presenta las ideas principales de Montesquieu, Voltaire y Rousseau.',
      kws: [['Montesquieu : séparation des pouvoirs', ['separation', 'separer']], ['les trois pouvoirs', ['legislatif', 'executif', 'judiciaire']], ['Voltaire : tolérance', ['toleran']], ['Voltaire : liberté d’expression', ['expression', 'liberte de penser', 'liberte d\'expression']], ['Rousseau : souveraineté du peuple', ['peuple', 'souverain']], ['Rousseau : égalité', ['egalit']]], min: 4,
      model: 'Montesquieu, dans De l’esprit des lois (1748), veut séparer les pouvoirs législatif, exécutif et judiciaire pour éviter la tyrannie. Voltaire défend la tolérance religieuse et la liberté d’expression, et combat le fanatisme. Rousseau, dans Du contrat social (1762), affirme que le pouvoir appartient au peuple (souveraineté du peuple) et défend l’égalité.',
      mes: 'Montesquieu, en Del espíritu de las leyes (1748), quiere separar los poderes legislativo, ejecutivo y judicial para evitar la tiranía. Voltaire defiende la tolerancia religiosa y la libertad de expresión, y lucha contra el fanatismo. Rousseau, en El contrato social (1762), afirma que el poder pertenece al pueblo (soberanía del pueblo) y defiende la igualdad.' }
  ] },

/* ============================================================ 4 */
{ id: 'm4', icon: '📚', lieu: 'L’atelier de l’imprimeur', titre: 'L’Encyclopédie et la censure', es: 'La Enciclopedia y la censura',
  scenes: [
    { ico: '📖', an: 1751, fr: '<b>1751</b> : premier volume de l’<b>Encyclopédie</b>, dirigée par <b>Diderot</b> et <b>d’Alembert</b>. Son but : <b>rassembler toutes les connaissances</b> (sciences, arts, métiers) et les rendre accessibles.',
      es: '<b>1751</b>: primer volumen de la <b>Enciclopedia</b>, dirigida por <b>Diderot</b> y <b>d’Alembert</b>. Su objetivo: <b>reunir todos los conocimientos</b> (ciencias, artes, oficios) y hacerlos accesibles.' },
    { ico: '🛠️', fr: 'Un chantier géant : environ <b>150 auteurs</b> (dont Voltaire, Rousseau, Montesquieu), <b>17 volumes de textes</b>, <b>11 volumes de planches</b> (grandes images des métiers et des machines), environ 72 000 articles. La publication dure de <b>1751 à 1772</b>.',
      es: 'Una obra gigante: unos <b>150 autores</b> (entre ellos Voltaire, Rousseau, Montesquieu), <b>17 volúmenes de texto</b>, <b>11 volúmenes de láminas</b> (grandes imágenes de oficios y máquinas), unos 72 000 artículos. La publicación dura de <b>1751 a 1772</b>.',
      astuce: '1751 → 1772 : un peu plus de vingt ans de travail.', astuceEs: '1751 → 1772: algo más de veinte años de trabajo.' },
    { ico: '✂️', fr: 'La <b>censure</b> : le roi et l’Église contrôlent ce qui est publié. Pour imprimer un livre, il faut une autorisation. Les livres jugés dangereux sont interdits, saisis ou brûlés, et leurs auteurs peuvent aller en prison.',
      es: 'La <b>censura</b>: el rey y la Iglesia controlan lo que se publica. Para imprimir un libro hace falta un permiso. Los libros considerados peligrosos se prohíben, se requisan o se queman, y sus autores pueden ir a la cárcel.' },
    { ico: '🚫', an: 1759, fr: 'L’Encyclopédie critique discrètement la religion et l’absolutisme. Elle est <b>interdite</b> en <b>1752</b>, puis de nouveau en <b>1759</b>, et condamnée par le pape. Diderot continue <b>en cachette</b>, protégé par Malesherbes, le chef de la censure lui-même !',
      es: 'La Enciclopedia critica discretamente la religión y el absolutismo. Es <b>prohibida</b> en <b>1752</b> y otra vez en <b>1759</b>, y condenada por el papa. Diderot sigue <b>a escondidas</b>, protegido por Malesherbes, ¡el propio jefe de la censura!' },
    { ico: '🎒', fr: 'Les livres interdits circulent quand même : ils sont imprimés à l’étranger (Hollande, Suisse) et vendus en cachette par des <b>colporteurs</b>, des marchands qui vont de ville en ville. C’est ton métier dans ce jeu !',
      es: 'Los libros prohibidos circulan igualmente: se imprimen en el extranjero (Holanda, Suiza) y los venden a escondidas los <b>colporteurs</b> (vendedores ambulantes), comerciantes que van de pueblo en pueblo. ¡Es tu oficio en este juego!' }
  ],
  qs: [
    { id: 'm4a', t: 'year', c: 'chrono', q: 'En quelle année paraît le premier volume de l’Encyclopédie ?', es: '¿En qué año sale el primer volumen de la Enciclopedia?', ok: 1751, kw: ['premier'],
      why: 'Premier volume : 1751. Fin de la publication : 1772.', wes: 'Primer volumen: 1751. Fin de la publicación: 1772.' },
    { id: 'm4b', t: 'year', c: 'chrono', q: 'En quelle année se termine la publication de l’Encyclopédie ?', es: '¿En qué año termina la publicación de la Enciclopedia?', ok: 1772, kw: ['termine'],
      why: 'La publication se termine en 1772 (elle avait commencé en 1751).', wes: 'La publicación termina en 1772 (había empezado en 1751).' },
    { id: 'm4c', t: 'qcm', c: 'diffusion', q: 'Qui dirige l’Encyclopédie ?', es: '¿Quién dirige la Enciclopedia?',
      a: ['Diderot et d’Alembert', 'Voltaire et Rousseau', 'Le roi Louis XV', 'Montesquieu et Kant'], ok: 0,
      why: 'Diderot et d’Alembert la dirigent ; Voltaire, Rousseau et Montesquieu écrivent quelques articles.', wes: 'Diderot y d’Alembert la dirigen; Voltaire, Rousseau y Montesquieu escriben algunos artículos.' },
    { id: 'm4d', t: 'qcm', c: 'vocab', q: 'Quel est le but de l’Encyclopédie ?', es: '¿Cuál es el objetivo de la Enciclopedia?',
      a: ['Rassembler et diffuser toutes les connaissances', 'Raconter la vie du roi', 'Publier les lois de la monarchie', 'Enseigner la religion catholique'], ok: 0,
      why: 'L’Encyclopédie rassemble les connaissances de l’époque (sciences, arts, métiers) pour les diffuser.', wes: 'La Enciclopedia reúne los conocimientos de la época (ciencias, artes, oficios) para difundirlos.' },
    { id: 'm4e', t: 'qcm', c: 'vocab', q: 'Qu’est-ce que la censure ?', es: '¿Qué es la censura?',
      a: ['Le contrôle des écrits par le pouvoir, qui peut les interdire', 'Un impôt sur les livres', 'Une école de philosophes', 'Un concours d’écriture'], ok: 0,
      why: 'La censure contrôle et interdit les livres, journaux ou pièces jugés dangereux par le pouvoir.', wes: 'La censura controla y prohíbe los libros, periódicos u obras de teatro que el poder considera peligrosos.' },
    { id: 'm4f', t: 'vf', c: 'diffusion', q: 'L’Encyclopédie a été interdite par le pouvoir royal.', es: 'La Enciclopedia fue prohibida por el poder real.', ok: true,
      why: 'Vrai : interdite en 1752 et en 1759. Elle a été terminée en cachette.', wes: 'Verdadero: prohibida en 1752 y en 1759. Se terminó a escondidas.' },
    { id: 'm4g', t: 'qcm', c: 'diffusion', q: 'Combien de volumes de textes compte l’Encyclopédie ?', es: '¿Cuántos volúmenes de TEXTO tiene la Enciclopedia?',
      a: ['11', '17', '28', '72'], ok: 1, kw: ['textes'],
      why: '17 volumes de textes. Les 11 autres sont des volumes de planches (images) : 28 en tout.', wes: '17 volúmenes de texto. Los otros 11 son de láminas (imágenes): 28 en total.' },
    { id: 'm4h', t: 'qcm', c: 'diffusion', q: 'Comment les livres interdits circulent-ils malgré la censure ?', es: '¿Cómo circulan los libros prohibidos a pesar de la censura?',
      a: ['Imprimés à l’étranger, ils sont vendus en cachette par des colporteurs', 'Le roi les distribue gratuitement', 'Ils sont lus à la messe', 'Ils ne circulent pas du tout'], ok: 0,
      why: 'Imprimés en Hollande ou en Suisse, ils entrent en France en cachette.', wes: 'Impresos en Holanda o Suiza, entran en Francia a escondidas.' },
    { id: 'm4i', t: 'match', c: 'vocab', q: 'Relie chaque mot à sa définition.', es: 'Une cada palabra con su definición.',
      pairs: [['Censure', 'Contrôle et interdiction des écrits par le pouvoir'], ['Encyclopédie', 'Ouvrage qui rassemble toutes les connaissances'], ['Colporteur', 'Marchand ambulant qui vend des livres en cachette'], ['Planche', 'Grande image qui montre un métier ou une machine']],
      why: 'Censure et Encyclopédie sont dans ta fiche de vocabulaire : à savoir !', wes: 'Censura y Enciclopedia están en tu ficha de vocabulario: ¡hay que saberlas!' },
    { id: 'm4j', t: 'order', c: 'chrono', q: 'Remets ces événements dans l’ordre chronologique.', es: 'Ordena estos acontecimientos cronológicamente.',
      items: [['De l’esprit des lois (Montesquieu)', 1748], ['1er volume de l’Encyclopédie', 1751], ['L’Encyclopédie interdite', 1759], ['Du contrat social (Rousseau)', 1762], ['Fin de l’Encyclopédie', 1772]],
      why: '1748 → 1751 → 1759 → 1762 → 1772.', wes: '1748 → 1751 → 1759 → 1762 → 1772.' },
    { id: 'm4w', t: 'write', c: 'diffusion', q: 'Explique ce qu’est l’Encyclopédie et pourquoi elle a eu des problèmes.', es: 'Explica qué es la Enciclopedia y por qué tuvo problemas.',
      kws: [['Diderot', ['diderot']], ['d’Alembert', ['alembert']], ['1751', ['1751']], ['1772', ['1772']], ['rassembler les connaissances', ['connaissance', 'savoir', 'rassembl']], ['censure / interdite', ['censur', 'interdi']]], min: 4,
      model: 'L’Encyclopédie est un grand ouvrage dirigé par Diderot et d’Alembert, publié de 1751 à 1772. Elle rassemble toutes les connaissances pour les diffuser. Comme elle critique la religion et l’absolutisme, elle est victime de la censure : elle est interdite en 1752 et en 1759, mais elle est terminée en cachette.',
      mes: 'La Enciclopedia es una gran obra dirigida por Diderot y d’Alembert, publicada de 1751 a 1772. Reúne todos los conocimientos para difundirlos. Como critica la religión y el absolutismo, sufre la censura: es prohibida en 1752 y en 1759, pero se termina a escondidas.' }
  ] },

/* ============================================================ 5 */
{ id: 'm5', icon: '☕', lieu: 'Du café Procope à Saint-Pétersbourg', titre: 'Comment les idées circulent', es: 'Cómo circulan las ideas',
  scenes: [
    { ico: '🛋️', fr: 'Les <b>salons</b> : des réunions chez une femme cultivée de la noblesse ou de la bourgeoisie, comme <b>Madame Geoffrin</b>. On y discute de littérature, de sciences et de politique, et les philosophes y lisent leurs textes.',
      es: 'Los <b>salones</b>: reuniones en casa de una mujer culta de la nobleza o la burguesía, como <b>Madame Geoffrin</b>. Se habla de literatura, ciencias y política, y los filósofos leen allí sus textos.' },
    { ico: '☕', fr: 'Les <b>cafés</b> : des lieux publics à la mode au XVIIIe siècle, comme le <b>Procope</b> à Paris. On y boit du café, on y lit les journaux et on y <b>débat</b>. Ils sont plus ouverts que les salons.',
      es: 'Los <b>cafés</b>: lugares públicos de moda en el siglo XVIII, como el <b>Procope</b> de París. Se toma café, se leen los periódicos y se <b>debate</b>. Están más abiertos que los salones.' },
    { ico: '🎓', fr: 'Les <b>académies</b> : des sociétés de savants dans les grandes villes (Paris, Bordeaux, Lyon, Dijon…). Elles organisent des débats et des <b>concours</b>. Rousseau devient célèbre en gagnant le concours de l’académie de Dijon en 1750.',
      es: 'Las <b>academias</b>: sociedades de sabios en las grandes ciudades (París, Burdeos, Lyon, Dijon…). Organizan debates y <b>concursos</b>. Rousseau se hace famoso al ganar el concurso de la academia de Dijon en 1750.' },
    { ico: '✉️', fr: 'Les <b>livres</b>, les <b>journaux</b>, l’<b>Encyclopédie</b> et les <b>lettres</b> : les philosophes s’écrivent dans toute l’Europe. Voltaire a écrit des milliers de lettres ! Le français est la langue des élites européennes.',
      es: 'Los <b>libros</b>, los <b>periódicos</b>, la <b>Enciclopedia</b> y las <b>cartas</b>: los filósofos se escriben por toda Europa. ¡Voltaire escribió miles de cartas! El francés es la lengua de las élites europeas.' },
    { ico: '🧳', fr: 'Les <b>voyages</b> : Voltaire chez <b>Frédéric II</b> de Prusse, Diderot chez <b>Catherine II</b> de Russie (1773). Ces souverains, influencés par les philosophes, sont appelés des « <b>despotes éclairés</b> ».',
      es: 'Los <b>viajes</b>: Voltaire con <b>Federico II</b> de Prusia, Diderot con <b>Catalina II</b> de Rusia (1773). A estos soberanos, influidos por los filósofos, se les llama «<b>déspotas ilustrados</b>».' },
    { ico: '🗣️', fr: 'Résultat : naît l’<b>opinion publique</b>, l’avis des personnes qui lisent, discutent et jugent les affaires publiques. Le roi doit commencer à en tenir compte.',
      es: 'Resultado: nace la <b>opinión pública</b>, la opinión de las personas que leen, debaten y juzgan los asuntos públicos. El rey empieza a tener que tenerla en cuenta.',
      astuce: 'Pour retenir : S-C-A-L-V = Salons, Cafés, Académies, Livres et Lettres, Voyages.', astuceEs: 'Para recordar: S-C-A-L-V = Salones, Cafés, Academias, Libros y cartas (Lettres), Viajes.' }
  ],
  qs: [
    { id: 'm5a', t: 'qcm', c: 'vocab', q: 'Qu’est-ce qu’un salon au XVIIIe siècle ?', es: '¿Qué es un salón en el siglo XVIII?',
      a: ['Une réunion chez une femme cultivée, où l’on discute d’idées', 'Une pièce du château de Versailles réservée au roi', 'Un magasin de meubles', 'Une prison pour les écrivains'], ok: 0,
      why: 'Un salon est un lieu de discussion, souvent tenu par une femme cultivée comme Madame Geoffrin.', wes: 'Un salón es un lugar de conversación, a menudo dirigido por una mujer culta como Madame Geoffrin.' },
    { id: 'm5b', t: 'qcm', c: 'vocab', q: 'Qu’est-ce qu’un café au XVIIIe siècle ?', es: '¿Qué es un café en el siglo XVIII?',
      a: ['Un lieu public où l’on lit les journaux et où l’on débat', 'Une plantation aux Antilles', 'Un salon privé du roi', 'Une académie de savants'], ok: 0,
      why: 'Comme le Procope à Paris : on y boit du café, on lit et on discute.', wes: 'Como el Procope de París: se toma café, se lee y se discute.' },
    { id: 'm5c', t: 'qcm', c: 'vocab', q: 'Qu’est-ce qu’une académie ?', es: '¿Qué es una academia?',
      a: ['Une société de savants qui organise des débats et des concours', 'Une école pour les enfants pauvres', 'Une église protestante', 'Un tribunal'], ok: 0,
      why: 'Les académies réunissent des savants et organisent des concours (Dijon, Bordeaux…).', wes: 'Las academias reúnen a sabios y organizan concursos (Dijon, Burdeos…).' },
    { id: 'm5d', t: 'qcm', c: 'vocab', q: 'Qu’est-ce que l’opinion publique ?', es: '¿Qué es la opinión pública?',
      a: ['L’avis des personnes qui lisent, discutent et jugent les affaires publiques', 'Une loi votée par le roi', 'Le journal officiel du roi', 'Un vote de tous les Français'], ok: 0,
      why: 'L’opinion publique naît grâce aux salons, aux cafés, aux livres et aux journaux.', wes: 'La opinión pública nace gracias a los salones, los cafés, los libros y los periódicos.' },
    { id: 'm5e', t: 'qcm', c: 'diffusion', q: 'Quelle souveraine a reçu Diderot ?', es: '¿Qué soberana recibió a Diderot?',
      a: ['Catherine II de Russie', 'Marie-Antoinette', 'Marie-Thérèse d’Autriche', 'Élisabeth Ire d’Angleterre'], ok: 0, kw: ['diderot'],
      why: 'Diderot va à Saint-Pétersbourg, chez Catherine II, en 1773. Voltaire, lui, est allé chez Frédéric II de Prusse.', wes: 'Diderot va a San Petersburgo, con Catalina II, en 1773. Voltaire, en cambio, fue con Federico II de Prusia.' },
    { id: 'm5f', t: 'qcm', c: 'diffusion', q: 'Lequel de ces lieux n’est pas un lieu de diffusion des Lumières ?', es: '¿Cuál de estos lugares NO es un lugar de difusión de las Luces?',
      a: ['Le salon', 'Le café', 'L’académie', 'La Bastille'], ok: 3, kw: ['pas'],
      why: 'La Bastille est une prison : on y enfermait ceux qui critiquaient le pouvoir !', wes: 'La Bastilla es una cárcel: ¡allí encerraban a quienes criticaban el poder!' },
    { id: 'm5g', t: 'match', c: 'diffusion', q: 'Relie chaque moyen de diffusion à sa description.', es: 'Une cada medio de difusión con su descripción.',
      pairs: [['Salon', 'Réunion privée chez une femme cultivée'], ['Café', 'Lieu public où l’on lit les journaux'], ['Académie', 'Société de savants qui organise des concours'], ['Correspondance', 'Lettres échangées dans toute l’Europe']],
      why: 'Salons, cafés, académies, livres et lettres, voyages : les idées circulent partout.', wes: 'Salones, cafés, academias, libros y cartas, viajes: las ideas circulan por todas partes.' },
    { id: 'm5h', t: 'vf', c: 'diffusion', q: 'Les idées des Lumières se diffusent seulement en France.', es: 'Las ideas de las Luces solo se difunden en Francia.', ok: false, kw: ['seulement'],
      why: 'Faux : elles circulent dans toute l’Europe, jusqu’en Prusse et en Russie.', wes: 'Falso: circulan por toda Europa, hasta Prusia y Rusia.' },
    { id: 'm5i', t: 'qcm', c: 'diffusion', q: 'Comment appelle-t-on les souverains influencés par les philosophes ?', es: '¿Cómo se llama a los soberanos influidos por los filósofos?',
      a: ['Des despotes éclairés', 'Des rois absolus de droit divin', 'Des tyrans', 'Des colporteurs'], ok: 0,
      why: 'Frédéric II de Prusse ou Catherine II de Russie sont des despotes éclairés.', wes: 'Federico II de Prusia o Catalina II de Rusia son déspotas ilustrados.' },
    { id: 'm5w', t: 'write', c: 'diffusion', q: 'Explique comment les idées des Lumières se sont diffusées en France et en Europe.', es: 'Explica cómo se difundieron las ideas de las Luces en Francia y en Europa.',
      kws: [['les salons', ['salon']], ['les cafés', ['cafe']], ['les académies', ['academi']], ['les livres, journaux, l’Encyclopédie', ['livre', 'journa', 'encyclop']], ['les lettres (correspondance)', ['lettre', 'correspond']], ['les voyages (Frédéric II, Catherine II)', ['voyag', 'frederic', 'catherine', 'prusse', 'russie']], ['l’opinion publique', ['opinion']]], min: 5,
      model: 'Les idées des Lumières se diffusent dans les salons, tenus par des femmes cultivées comme Madame Geoffrin, dans les cafés comme le Procope, et dans les académies. Elles circulent aussi grâce aux livres, aux journaux, à l’Encyclopédie et aux lettres que les philosophes s’écrivent. Les philosophes voyagent en Europe : Voltaire chez Frédéric II de Prusse, Diderot chez Catherine II de Russie. Ainsi naît une opinion publique.',
      mes: 'Las ideas de las Luces se difunden en los salones, dirigidos por mujeres cultas como Madame Geoffrin, en los cafés como el Procope y en las academias. También circulan gracias a los libros, los periódicos, la Enciclopedia y las cartas que se escriben los filósofos. Los filósofos viajan por Europa: Voltaire con Federico II de Prusia, Diderot con Catalina II de Rusia. Así nace una opinión pública.' }
  ] },

/* ============================================================ 6 */
{ id: 'm6', icon: '👑', lieu: 'Versailles face aux philosophes', titre: 'Les Lumières contre la monarchie absolue', es: 'Las Luces frente a la monarquía absoluta',
  scenes: [
    { ico: '👑', fr: 'La <b>monarchie absolue</b> (Louis XIV, Louis XV) : le roi a <b>tous les pouvoirs</b>. Il fait les lois, les fait appliquer et rend la justice. Il dit tenir son pouvoir de <b>Dieu</b> : c’est le <b>droit divin</b>.',
      es: 'La <b>monarquía absoluta</b> (Luis XIV, Luis XV): el rey tiene <b>todos los poderes</b>. Hace las leyes, las hace cumplir e imparte justicia. Dice que su poder viene de <b>Dios</b>: es el <b>derecho divino</b>.' },
    { ico: '🏰', fr: 'Une <b>société d’ordres</b> : le clergé, la noblesse et le tiers état. Le clergé et la noblesse ont des <b>privilèges</b> (par exemple, ils ne paient pas certains impôts).',
      es: 'Una <b>sociedad de órdenes</b> (estamentos): el clero, la nobleza y el tercer estado. El clero y la nobleza tienen <b>privilegios</b> (por ejemplo, no pagan ciertos impuestos).' },
    { ico: '⛪', fr: 'Une <b>seule religion</b> autorisée : la religion catholique. Les protestants sont persécutés (révocation de l’édit de Nantes en 1685).',
      es: 'Una <b>sola religión</b> autorizada: la católica. Los protestantes son perseguidos (revocación del edicto de Nantes en 1685).' },
    { ico: '🔒', fr: 'La <b>censure</b> et les <b>lettres de cachet</b> : le roi peut faire emprisonner quelqu’un <b>sans procès</b>. Pour les philosophes, c’est de l’arbitraire, et même de la <b>tyrannie</b> quand le pouvoir abuse de sa force.',
      es: 'La <b>censura</b> y las <b>lettres de cachet</b>: el rey puede encarcelar a alguien <b>sin juicio</b>. Para los filósofos, eso es arbitrariedad, e incluso <b>tiranía</b> cuando el poder abusa de su fuerza.' },
    { ico: '💡', fr: 'Ce que proposent les Lumières : la <b>séparation des pouvoirs</b> (Montesquieu), la <b>souveraineté du peuple</b> (Rousseau), l’<b>égalité</b> des droits, la <b>tolérance</b> (Voltaire) et la <b>liberté</b> d’expression.',
      es: 'Lo que proponen las Luces: la <b>separación de poderes</b> (Montesquieu), la <b>soberanía del pueblo</b> (Rousseau), la <b>igualdad</b> de derechos, la <b>tolerancia</b> (Voltaire) y la <b>libertad</b> de expresión.',
      astuce: 'Chaque idée des Lumières répond à un défaut de la monarchie : tous les pouvoirs → séparation ; droit divin → peuple ; privilèges → égalité ; une seule religion → tolérance ; censure → liberté.', astuceEs: 'Cada idea de las Luces responde a un defecto de la monarquía: todos los poderes → separación; derecho divino → pueblo; privilegios → igualdad; una sola religión → tolerancia; censura → libertad.' }
  ],
  qs: [
    { id: 'm6a', t: 'sort', c: 'compar', q: 'Range chaque idée dans la bonne colonne du tableau.', es: 'Coloca cada idea en la columna correcta de la tabla.', cols: ['Monarchie absolue', 'Lumières'],
      items: [['Le pouvoir du roi vient de Dieu', 0], ['Le pouvoir vient du peuple', 1], ['Le roi a tous les pouvoirs', 0], ['Séparer les pouvoirs', 1], ['Une seule religion autorisée', 0], ['La tolérance religieuse', 1]],
      why: 'Droit divin, pouvoirs concentrés, religion unique = monarchie absolue. Peuple, séparation, tolérance = Lumières.', wes: 'Derecho divino, poderes concentrados, religión única = monarquía absoluta. Pueblo, separación, tolerancia = Luces.' },
    { id: 'm6b', t: 'sort', c: 'compar', q: 'Range chaque idée dans la bonne colonne du tableau.', es: 'Coloca cada idea en la columna correcta de la tabla.', cols: ['Monarchie absolue', 'Lumières'],
      items: [['La censure des livres', 0], ['La liberté d’expression', 1], ['Des privilèges pour le clergé et la noblesse', 0], ['L’égalité des droits', 1], ['Prison sans procès (lettre de cachet)', 0], ['Une justice égale pour tous', 1]],
      why: 'Censure, privilèges, lettres de cachet = monarchie absolue. Liberté, égalité, justice = Lumières.', wes: 'Censura, privilegios, lettres de cachet = monarquía absoluta. Libertad, igualdad, justicia = Luces.' },
    { id: 'm6c', t: 'match', c: 'vocab', q: 'Relie chaque mot à sa définition.', es: 'Une cada palabra con su definición.',
      pairs: [['Tyrannie', 'Pouvoir d’un seul qui abuse de sa force, sans respecter les lois'], ['Égalité', 'Les mêmes droits pour tous, sans privilèges'], ['Liberté', 'Pouvoir penser, s’exprimer et agir sans être opprimé'], ['Monarchie absolue', 'Le roi a tous les pouvoirs, qu’il tient de Dieu']],
      why: 'Tyrannie, égalité et liberté sont dans ta fiche de vocabulaire.', wes: 'Tiranía, igualdad y libertad están en tu ficha de vocabulario.' },
    { id: 'm6d', t: 'qcm', c: 'compar', q: 'Que signifie « le roi est de droit divin » ?', es: '¿Qué significa «el rey es de derecho divino»?',
      a: ['Il tient son pouvoir de Dieu', 'Il est élu par le peuple', 'Il doit obéir aux philosophes', 'Il partage le pouvoir avec un parlement'], ok: 0,
      why: 'Droit divin = pouvoir donné par Dieu. Rousseau dit au contraire que le pouvoir vient du peuple.', wes: 'Derecho divino = poder dado por Dios. Rousseau dice lo contrario: que el poder viene del pueblo.' },
    { id: 'm6e', t: 'qcm', c: 'compar', q: 'Qu’est-ce qu’une lettre de cachet ?', es: '¿Qué es una «lettre de cachet»?',
      a: ['Un ordre du roi qui permet d’emprisonner quelqu’un sans procès', 'Une lettre d’amour scellée', 'Un journal interdit', 'Un impôt sur le courrier'], ok: 0,
      why: 'C’est ainsi que Voltaire a été envoyé à la Bastille. Les philosophes y voient de l’arbitraire.', wes: 'Así enviaron a Voltaire a la Bastilla. Los filósofos lo ven como arbitrariedad.' },
    { id: 'm6f', t: 'qcm', c: 'compar', q: 'Quelle idée des Lumières s’oppose directement à la censure ?', es: '¿Qué idea de las Luces se opone directamente a la censura?',
      a: ['La liberté d’expression', 'La séparation des pouvoirs', 'La souveraineté du peuple', 'L’égalité'], ok: 0, kw: ['censure'],
      why: 'La censure interdit d’écrire ; la liberté d’expression permet de dire et de publier ce que l’on pense.', wes: 'La censura prohíbe escribir; la libertad de expresión permite decir y publicar lo que uno piensa.' },
    { id: 'm6g', t: 'qcm', c: 'compar', q: 'Quelle idée des Lumières s’oppose aux privilèges ?', es: '¿Qué idea de las Luces se opone a los privilegios?',
      a: ['L’égalité', 'La tolérance', 'La séparation des pouvoirs', 'Le droit divin'], ok: 0, kw: ['privileges'],
      why: 'Les privilèges donnent plus de droits à certains ; l’égalité veut les mêmes droits pour tous.', wes: 'Los privilegios dan más derechos a algunos; la igualdad quiere los mismos derechos para todos.' },
    { id: 'm6h', t: 'qcm', c: 'compar', q: 'À quoi s’oppose la séparation des pouvoirs de Montesquieu ?', es: '¿A qué se opone la separación de poderes de Montesquieu?',
      a: ['Au roi qui concentre tous les pouvoirs', 'À la religion catholique', 'Aux salons', 'À l’Encyclopédie'], ok: 0,
      why: 'Dans la monarchie absolue, le roi a les trois pouvoirs. Montesquieu veut les séparer.', wes: 'En la monarquía absoluta, el rey tiene los tres poderes. Montesquieu quiere separarlos.' },
    { id: 'm6i', t: 'vf', c: 'idees', q: 'Pour Voltaire, chacun devrait pouvoir pratiquer sa religion librement.', es: 'Para Voltaire, cada uno debería poder practicar su religión libremente.', ok: true,
      why: 'Vrai : c’est la tolérance religieuse, le grand combat de Voltaire.', wes: 'Verdadero: es la tolerancia religiosa, la gran lucha de Voltaire.' },
    { id: 'm6w', t: 'write', c: 'compar', q: 'Compare les idées des Lumières et la monarchie absolue (donne au moins trois oppositions).', es: 'Compara las ideas de las Luces con la monarquía absoluta (da al menos tres oposiciones).',
      kws: [['tous les pouvoirs ↔ séparation des pouvoirs', ['separation', 'separer', 'tous les pouvoirs']], ['droit divin ↔ souveraineté du peuple', ['dieu', 'divin', 'peuple']], ['religion unique ↔ tolérance', ['toleran', 'religion']], ['censure ↔ liberté d’expression', ['censur', 'expression']], ['privilèges ↔ égalité', ['privileg', 'egalit']], ['prison sans procès ↔ justice / liberté', ['cachet', 'proces', 'arbitrair', 'tyran']]], min: 3,
      model: 'Dans la monarchie absolue, le roi a tous les pouvoirs et les tient de Dieu ; Montesquieu veut au contraire séparer les pouvoirs et Rousseau dit que le pouvoir vient du peuple. La monarchie impose une seule religion, alors que Voltaire défend la tolérance. Elle pratique la censure, alors que les philosophes réclament la liberté d’expression. Enfin, la société d’ordres donne des privilèges au clergé et à la noblesse, alors que les Lumières défendent l’égalité.',
      mes: 'En la monarquía absoluta, el rey tiene todos los poderes y los recibe de Dios; Montesquieu, en cambio, quiere separar los poderes y Rousseau dice que el poder viene del pueblo. La monarquía impone una sola religión, mientras que Voltaire defiende la tolerancia. Practica la censura, mientras que los filósofos reclaman la libertad de expresión. Por último, la sociedad de órdenes da privilegios al clero y a la nobleza, mientras que las Luces defienden la igualdad.' }
  ] }
];

/* ---------------------------------------------------- Défi du Censeur (vrai / faux rapide) */
const CENSEUR = [
  ['Voltaire est né en 1694.', true], ['Voltaire est mort en 1789.', false], ['Rousseau est mort en 1778.', true], ['Montesquieu est né en 1689.', true],
  ['Kant est mort en 1784.', false], ['Kant est né en 1724.', true], ['Le premier volume de l’Encyclopédie paraît en 1751.', true], ['L’Encyclopédie est terminée en 1762.', false],
  ['Montesquieu défend la séparation des pouvoirs.', true], ['Rousseau défend la souveraineté du peuple.', true], ['Voltaire défend la censure.', false], ['Kant dit : « Ose penser par toi-même ».', true],
  ['Voltaire s’exile en Angleterre en 1726.', true], ['Voltaire vit chez Catherine II de Russie.', false], ['Voltaire s’installe à Ferney en 1759.', true], ['Diderot et d’Alembert dirigent l’Encyclopédie.', true],
  ['Un salon est un lieu public où tout le monde peut entrer.', false], ['On lit les journaux au café Procope.', true], ['Les académies organisent des concours.', true], ['L’opinion publique est une loi du roi.', false],
  ['Dans la monarchie absolue, le pouvoir vient de Dieu.', true], ['Les Lumières défendent les privilèges.', false], ['La tyrannie, c’est un pouvoir qui abuse de sa force.', true], ['Les Lumières sont un mouvement du XVIIe siècle.', false],
  ['Rousseau est né à Genève.', true], ['Du contrat social est une œuvre de Montesquieu.', false], ['De l’esprit des lois date de 1748.', true], ['Voltaire a défendu Jean Calas.', true],
  ['La lettre de cachet permet d’emprisonner sans procès.', true], ['L’Encyclopédie n’a jamais été interdite.', false], ['Diderot est allé en Russie chez Catherine II.', true], ['Le pouvoir judiciaire sert à faire les lois.', false]
];
const CENSEUR_ES = [
  'Voltaire nació en 1694.', 'Voltaire murió en 1789.', 'Rousseau murió en 1778.', 'Montesquieu nació en 1689.',
  'Kant murió en 1784.', 'Kant nació en 1724.', 'El primer volumen de la Enciclopedia sale en 1751.', 'La Enciclopedia se termina en 1762.',
  'Montesquieu defiende la separación de poderes.', 'Rousseau defiende la soberanía del pueblo.', 'Voltaire defiende la censura.', 'Kant dice: «Atrévete a pensar por ti mismo».',
  'Voltaire se exilia en Inglaterra en 1726.', 'Voltaire vive con Catalina II de Rusia.', 'Voltaire se instala en Ferney en 1759.', 'Diderot y d’Alembert dirigen la Enciclopedia.',
  'Un salón es un lugar público donde puede entrar todo el mundo.', 'En el café Procope se leen los periódicos.', 'Las academias organizan concursos.', 'La opinión pública es una ley del rey.',
  'En la monarquía absoluta, el poder viene de Dios.', 'Las Luces defienden los privilegios.', 'La tiranía es un poder que abusa de su fuerza.', 'Las Luces son un movimiento del siglo XVII.',
  'Rousseau nació en Ginebra.', 'El contrato social es una obra de Montesquieu.', 'Del espíritu de las leyes es de 1748.', 'Voltaire defendió a Jean Calas.',
  'La «lettre de cachet» permite encarcelar sin juicio.', 'La Enciclopedia nunca fue prohibida.', 'Diderot fue a Rusia, con Catalina II.', 'El poder judicial sirve para hacer las leyes.'
];

/* ---------------------------------------------------------------- Fiche de révision */
const FICHE = {
  chrono: [
    ['Montesquieu', '1689 – 1755', 'De l’esprit des lois (1748)'], ['Voltaire', '1694 – 1778', 'Traité sur la tolérance (1763)'],
    ['Rousseau', '1712 – 1778', 'Du contrat social (1762)'], ['Kant', '1724 – 1804', 'Qu’est-ce que les Lumières ? (1784)'],
    ['Encyclopédie', '1751 – 1772', 'Diderot et d’Alembert · interdite en 1752 et 1759']
  ],
  voltaire: [['1694', 'Naissance à Paris (François-Marie Arouet)'], ['1717', 'Prison à la Bastille (vers contre le Régent)'], ['1726-1728', 'Exil en Angleterre'], ['1734', 'Lettres philosophiques, condamnées'], ['1750-1753', 'À la cour de Frédéric II de Prusse (Potsdam)'], ['1759', 'Installation à Ferney · Candide'], ['1762-1765', 'Affaire Calas · Traité sur la tolérance (1763)'], ['1778', 'Retour triomphal et mort à Paris']],
  vocab: [
    ['Censure', 'Contrôle des écrits par le pouvoir (roi, Église), qui peut les interdire.', 'Control de los escritos por el poder, que puede prohibirlos.'],
    ['Encyclopédie', 'Ouvrage dirigé par Diderot et d’Alembert (1751-1772) qui rassemble toutes les connaissances.', 'Obra dirigida por Diderot y d’Alembert (1751-1772) que reúne todos los conocimientos.'],
    ['Tyrannie', 'Pouvoir d’une seule personne qui abuse de sa force, sans respecter les lois ni les libertés.', 'Poder de una sola persona que abusa de su fuerza, sin respetar las leyes ni las libertades.'],
    ['Salon', 'Réunion chez une femme cultivée (ex. Mme Geoffrin) où l’on discute d’idées.', 'Reunión en casa de una mujer culta (p. ej. Mme Geoffrin) donde se debaten ideas.'],
    ['Café (au XVIIIe siècle)', 'Lieu public (ex. le Procope) où l’on lit les journaux et où l’on débat.', 'Lugar público (p. ej. el Procope) donde se leen los periódicos y se debate.'],
    ['Académie', 'Société de savants qui organise des débats et des concours.', 'Sociedad de sabios que organiza debates y concursos.'],
    ['Raison', 'Capacité de réfléchir par soi-même avec logique, sans préjugés.', 'Capacidad de pensar por uno mismo con lógica, sin prejuicios.'],
    ['Égalité', 'Principe selon lequel tous ont les mêmes droits, sans privilèges.', 'Principio según el cual todos tienen los mismos derechos, sin privilegios.'],
    ['Liberté', 'Possibilité de penser, de s’exprimer et d’agir sans être opprimé.', 'Posibilidad de pensar, expresarse y actuar sin ser oprimido.'],
    ['Opinion publique', 'Avis des personnes qui lisent, discutent et jugent les affaires publiques.', 'Opinión de las personas que leen, debaten y juzgan los asuntos públicos.']
  ],
  idees: [['Montesquieu', 'Séparation des pouvoirs : législatif, exécutif, judiciaire. Contre la tyrannie.'], ['Voltaire', 'Tolérance religieuse, liberté d’expression, contre le fanatisme et l’injustice.'], ['Rousseau', 'Souveraineté du peuple (le pouvoir vient du peuple), égalité.'], ['Diderot et d’Alembert', 'L’Encyclopédie : diffuser les connaissances.'], ['Kant', '« Sapere aude » : ose penser par toi-même.']],
  diffusion: 'Salons (Mme Geoffrin), cafés (le Procope), académies (concours), livres, journaux, Encyclopédie, correspondance dans toute l’Europe, voyages (Voltaire chez Frédéric II, Diderot chez Catherine II : les despotes éclairés) → naissance de l’opinion publique.',
  tableau: [['Le roi a tous les pouvoirs', 'Séparation des pouvoirs (Montesquieu)'], ['Pouvoir de droit divin', 'Souveraineté du peuple (Rousseau)'], ['Société d’ordres, privilèges', 'Égalité des droits'], ['Une seule religion, protestants persécutés', 'Tolérance religieuse (Voltaire)'], ['Censure, lettres de cachet', 'Liberté d’expression, justice']],
  definition: 'Les Lumières sont un mouvement d’idées européen du XVIIIe siècle. Les philosophes utilisent la raison pour critiquer la société, la monarchie absolue et l’Église, et pour défendre la liberté, l’égalité et la tolérance.'
};

/* ---------------------------------------------------------------- Plan sur 7 jours */
const PLAN = [
  { j: 1, fr: 'Missions 1 et 2 : la définition et la vie de Voltaire', es: 'Misiones 1 y 2: la definición y la vida de Voltaire' },
  { j: 2, fr: 'Mission 3 : les philosophes · puis la révision du jour', es: 'Misión 3: los filósofos · y el repaso del día' },
  { j: 3, fr: 'Mission 4 : l’Encyclopédie · puis la révision du jour', es: 'Misión 4: la Enciclopedia · y el repaso del día' },
  { j: 4, fr: 'Mission 5 : la diffusion des idées · puis la révision', es: 'Misión 5: la difusión de las ideas · y el repaso' },
  { j: 5, fr: 'Mission 6 : le tableau Lumières / monarchie · puis la révision', es: 'Misión 6: la tabla Luces / monarquía · y el repaso' },
  { j: 6, fr: 'Défi du Censeur + révision du jour + relire la fiche', es: 'Desafío del Censor + repaso del día + releer la ficha' },
  { j: 7, fr: 'Examen blanc, puis revoir seulement ses erreurs', es: 'Examen de prueba, y luego repasar solo los errores' }
];

return { COMPS, MISSIONS, CENSEUR, CENSEUR_ES, FICHE, PLAN };
})();
