/* =====================================================================
   Le Colporteur des Lumières · le Grand Tour
   - CITIES : les 6 étapes du voyage (une par mission) et les villes « curiosités ».
   - LUM_VOY.map(state)       : la carte ancienne de l'Europe (contours réels, europe.js) avec la route,
                                 les sceaux des étapes réussies et le carrosse.
   - LUM_VOY.travel(svg, a, b): fait rouler le carrosse d'une ville à l'autre.
   - LUM_VOY.banner(id)       : la bannière illustrée d'une ville (Paris, Ferney, Amsterdam…).
   - LUM_VOY.music / sfx / fx : musique (menuet original), bruitages, effets (étincelles, confettis…).
   Tout est dessiné ici (SVG / Web Audio) : aucune image ni son externe.
   ===================================================================== */
window.LUM_VOY = (function () {
'use strict';
const E = window.LUM_EUROPE;
const P = E.pts;
const reduce = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

/* ---------------------------------------------------------------- les étapes */
const CITIES = {
  m1: { k: 'paris', nom: 'Paris', an: 1750, init: 'P', sky: ['#121a3a', '#3b3f74'],
    fr: 'Paris, 1750. Ton premier jour de colporteur. Au café, tout le monde parle d’un mot nouveau : <b>les Lumières</b>. Qu’est-ce que ça veut dire ?',
    es: 'París, 1750. Tu primer día de buhonero. En el café todo el mundo habla de una palabra nueva: <b>las Luces</b>. ¿Qué querrá decir?',
    obj: ['Définir « les Lumières »', 'La raison et les préjugés', 'Kant : « Ose penser ! »'] },
  m2: { k: 'ferney', nom: 'Ferney', an: 1760, init: 'F', sky: ['#28406e', '#f0a868'],
    fr: 'Ferney, 1760. Le vieux <b>Voltaire</b> t’accueille dans son château, à deux pas de la Suisse. Il te raconte sa vie : la Bastille, l’exil, les rois…',
    es: 'Ferney, 1760. El viejo <b>Voltaire</b> te recibe en su castillo, a dos pasos de Suiza. Te cuenta su vida: la Bastilla, el exilio, los reyes…',
    obj: ['Les dates de Voltaire', 'Bastille, Angleterre, Prusse, Ferney', 'L’affaire Calas'] },
  m3: { k: 'amsterdam', nom: 'Amsterdam', an: 1762, init: 'A', sky: ['#3a5c8a', '#c9d8e8'],
    fr: 'Amsterdam, 1762. Chez l’imprimeur <b>Marc-Michel Rey</b> sortent les livres que la France interdit, comme <i>Du contrat social</i> de Rousseau. Charge ton sac et découvre les idées des philosophes !',
    es: 'Ámsterdam, 1762. En la imprenta de <b>Marc-Michel Rey</b> salen los libros que Francia prohíbe, como <i>El contrato social</i> de Rousseau. ¡Llena tu saco y descubre las ideas de los filósofos!',
    obj: ['Montesquieu, Voltaire, Rousseau, Kant', 'Leurs idées et leurs livres', 'Leurs dates de naissance et de mort'] },
  m4: { k: 'londres', nom: 'Londres', an: 1751, init: 'L', sky: ['#55607a', '#b9b3a8'],
    fr: 'Londres. Le savais-tu ? L’<b>Encyclopédie</b> est née d’un projet de traduction d’un dictionnaire anglais, la <i>Cyclopaedia</i> de Chambers. Mais à Paris, la <b>censure</b> veille…',
    es: 'Londres. ¿Sabías que la <b>Enciclopedia</b> nació de un proyecto para traducir un diccionario inglés, la <i>Cyclopaedia</i> de Chambers? Pero en París la <b>censura</b> vigila…',
    obj: ['L’Encyclopédie (1751-1772)', 'Diderot et d’Alembert', 'La censure et les livres interdits'] },
  m5: { k: 'petersbourg', nom: 'Saint-Pétersbourg', an: 1773, init: 'S', sky: ['#1f2f5a', '#e4c9d6'],
    fr: 'Saint-Pétersbourg, 1773. Après un long voyage, <b>Diderot</b> arrive chez l’impératrice <b>Catherine II</b>. Comment des idées nées à Paris arrivent-elles jusqu’ici ?',
    es: 'San Petersburgo, 1773. Tras un largo viaje, <b>Diderot</b> llega a la corte de la emperatriz <b>Catalina II</b>. ¿Cómo llegan hasta aquí unas ideas nacidas en París?',
    obj: ['Salons, cafés, académies', 'Lettres, livres et voyages', 'L’opinion publique'] },
  m6: { k: 'versailles', nom: 'Versailles', an: 1774, init: 'V', sky: ['#3d2b52', '#f2b84b'],
    fr: 'Versailles. Retour en France, au cœur de la <b>monarchie absolue</b>. Le Censeur t’attend : prouve que les idées des Lumières sont plus fortes !',
    es: 'Versalles. Vuelta a Francia, al corazón de la <b>monarquía absoluta</b>. El Censor te espera: ¡demuestra que las ideas de las Luces son más fuertes!',
    obj: ['Le roi de droit divin', 'Privilèges, censure, lettres de cachet', 'Ce que proposent les Lumières'] }
};
const ORDER = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'];
/* curiosités : on les touche pour lire une anecdote (elles révisent la leçon) */
const CURIO = [
  { k: 'potsdam', nom: 'Potsdam', fr: 'Voltaire a vécu ici, à la cour du roi de Prusse Frédéric II, de 1750 à 1753. Les deux hommes ont fini fâchés !', es: 'Voltaire vivió aquí, en la corte del rey de Prusia Federico II, de 1750 a 1753. ¡Acabaron enfadados!' },
  { k: 'geneve', nom: 'Genève', fr: 'Jean-Jacques Rousseau est né à Genève en 1712.', es: 'Jean-Jacques Rousseau nació en Ginebra en 1712.', dx: -6, dy: 22, left: 1 },
  { k: 'konigsberg', nom: 'Königsberg', fr: 'Kant y a passé toute sa vie (1724-1804). En 1784, il écrit : « Sapere aude ! Ose penser par toi-même. »', es: 'Kant pasó aquí toda su vida (1724-1804). En 1784 escribe: «¡Sapere aude! Atrévete a pensar por ti mismo».' },
  { k: 'bordeaux', nom: 'Bordeaux', fr: 'Montesquieu (1689-1755) était magistrat à Bordeaux. En 1748, il publie De l’esprit des lois : la séparation des pouvoirs.', es: 'Montesquieu (1689-1755) era magistrado en Burdeos. En 1748 publica Del espíritu de las leyes: la separación de poderes.' },
  { k: 'toulouse', nom: 'Toulouse', fr: 'En 1762, le protestant Jean Calas y est exécuté injustement. Voltaire se bat pour la tolérance et le fait innocenter en 1765.', es: 'En 1762, el protestante Jean Calas es ejecutado aquí injustamente. Voltaire lucha por la tolerancia y consigue su inocencia en 1765.' }
];
const pt = k => { const c = P[k]; if (k === 'versailles') return [c[0] - 14, c[1] + 30]; if (k === 'paris') return [c[0] + 4, c[1] - 6]; if (k === 'geneve') return [c[0] + 12, c[1] + 16]; return c; };
function segPath(a, b) {
  const [x1, y1] = pt(CITIES[a].k), [x2, y2] = pt(CITIES[b].k), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
  const bend = Math.min(80, L * 0.22); return `M${x1} ${y1} Q${(mx - dy / L * bend).toFixed(0)} ${(my + dx / L * bend).toFixed(0)} ${x2} ${y2}`;
}

/* ---------------------------------------------------------------- le carrosse */
function carriage(s) {
  return `<g class="carr" transform="scale(${s || 1})"><g class="carr-b">
    <ellipse cx="0" cy="17" rx="30" ry="4" fill="#000" opacity=".25"/>
    <path d="M-30 -6 h20 l4 -12 h4 l-2 12 h6 v12 h-32z" fill="#6b4a2c" stroke="#2b2117" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M-32 -18 q12 -10 30 0z" fill="#2b2117"/><path d="M-28 -18 v-4 M-6 -18 v-4" stroke="#2b2117" stroke-width="2"/>
    <rect x="-29" y="-15" width="18" height="10" rx="2" fill="#b5442f" stroke="#2b2117" stroke-width="2"/><rect x="-25" y="-13" width="7" height="6" fill="#ffd98a"/>
    <path d="M-2 0 h18" stroke="#2b2117" stroke-width="2.5"/>
    <path d="M14 -12 q6 -6 12 -2 l4 6 -3 2 -4 -3 0 8 h-3 v-6 h-6 v6 h-3 v-9z" fill="#8a5a33" stroke="#2b2117" stroke-width="2" stroke-linejoin="round"/>
    <g class="wheel"><circle cx="-24" cy="10" r="6.5" fill="#e9c46a" stroke="#2b2117" stroke-width="2.2"/><path d="M-24 3.5 v13 M-30.5 10 h13" stroke="#2b2117" stroke-width="1.5"/></g>
    <g class="wheel"><circle cx="-6" cy="10" r="6.5" fill="#e9c46a" stroke="#2b2117" stroke-width="2.2"/><path d="M-6 3.5 v13 M-12.5 10 h13" stroke="#2b2117" stroke-width="1.5"/></g>
  </g></g>`;
}

/* ---------------------------------------------------------------- la carte */
function map(st) {
  // st: { done: {m1:stars…}, cur: 'm2', at: 'm1', exam: note|null, wide: bool }
  const vb = st.wide ? '150 -40 760 560' : '236 -30 610 530';
  let route = '', nodes = '', curio = '';
  for (let i = 0; i < ORDER.length - 1; i++) {
    const a = ORDER[i], b = ORDER[i + 1], done = !!st.done[b];
    route += `<path d="${segPath(a, b)}" class="seg ${done ? 'done' : st.cur === b ? 'next' : ''}" id="seg-${b}"/>`;
  }
  CURIO.forEach((c, i) => { const [x, y] = P[c.k]; const px = x + (c.dx || 0), py = y + (c.dy || 0);
    curio += `<g class="curio" tabindex="0" role="button" data-curio="${i}" aria-label="${c.nom} : anecdote"><circle cx="${px}" cy="${py}" r="16" fill="transparent"/><circle cx="${px}" cy="${py}" r="4.5" class="cdot"/><text x="${c.left ? px - 8 : px + 8}" y="${c.left ? py + 16 : py - 6}" text-anchor="${c.left ? 'end' : 'start'}" class="clab">${c.nom} <tspan class="q">?</tspan></text></g>`; });
  ORDER.forEach((id, i) => {
    const c = CITIES[id], [x, y] = pt(c.k), s = st.done[id], cur = st.cur === id, open = s || cur;
    const left = ['versailles', 'paris', 'petersbourg'].includes(c.k), below = ['londres', 'petersbourg', 'versailles'].includes(c.k);
    const lx = below ? (c.k === 'petersbourg' ? x + 10 : x) : left ? x - 20 : x + 20, anchor = ['londres', 'versailles'].includes(c.k) ? 'middle' : left ? 'end' : 'start', ly = below ? y + 36 : y + 5;
    nodes += `<g class="city ${s ? 'done' : ''} ${cur ? 'cur' : ''} ${open ? '' : 'locked'}" tabindex="0" role="button" data-city="${id}" aria-label="Étape ${i + 1} : ${c.nom}${s ? ', réussie, ' + s + ' étoile' + (s > 1 ? 's' : '') : cur ? ', prochaine étape' : ', pas encore ouverte'}">
      <circle cx="${x}" cy="${y}" r="26" fill="transparent"/>
      ${s ? `<circle cx="${x}" cy="${y}" r="30" class="glow"/>` : ''}${cur ? `<circle cx="${x}" cy="${y}" r="17" class="ping"/>` : ''}
      <circle cx="${x}" cy="${y}" r="15" class="medal"/>
      <text x="${x}" y="${y + 5.5}" text-anchor="middle" class="mnum">${s ? '✓' : i + 1}</text>
      <text x="${lx}" y="${ly}" text-anchor="${anchor}" class="clabel">${c.nom}</text>
      ${s ? `<text x="${lx}" y="${ly + 16}" text-anchor="${anchor}" class="cstars">${'★'.repeat(s)}${'☆'.repeat(3 - s)}</text>` : ''}
    </g>`;
  });
  const at = pt(CITIES[st.at || 'm1'].k);
  const ex = pt('paris');
  return `<svg class="voy-map" viewBox="${vb}" role="group" aria-label="Carte du voyage du colporteur à travers l’Europe">
  <defs>
    <radialGradient id="vm-sea" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#cfdcd3"/><stop offset="1" stop-color="#a9bfb8"/></radialGradient>
    <radialGradient id="vm-vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#3b2a16" stop-opacity="0"/><stop offset="1" stop-color="#3b2a16" stop-opacity=".45"/></radialGradient>
    <filter id="vm-rough"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .25  0 0 0 0 .12  0 0 0 .22 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  </defs>
  <rect x="-200" y="-200" width="1400" height="1100" fill="url(#vm-sea)"/>
  <path d="${E.grat}" class="grat"/>
  <path d="${E.land}" class="coast2"/><path d="${E.land}" class="coast1"/>
  <path d="${E.land}" class="land"/>
  <path d="${E.land}" filter="url(#vm-rough)" fill="#fff" opacity=".9"/>
  <g class="seas"><text x="205" y="330" transform="rotate(-70 205 330)">Océan Atlantique</text><text x="340" y="190" >Mer du Nord</text><text x="560" y="175" transform="rotate(-28 560 175)">Mer Baltique</text><text x="262" y="318" transform="rotate(-8 262 318)">Manche</text></g>
  <g class="alps"><path d="M446 458 l10 -16 10 16 M462 462 l12 -20 12 20 M480 458 l10 -15 10 15 M498 464 l11 -18 11 18 M516 462 l9 -14 9 14"/></g>
  ${curio}
  <g class="route">${route}</g>
  ${st.exam !== undefined ? `<g class="city exam ${st.examOpen ? '' : 'locked'}" tabindex="0" role="button" data-city="exam" aria-label="Examen blanc à Paris${st.exam ? ', dernière note ' + st.exam + ' sur 20' : st.examOpen ? '' : ', pas encore ouvert'}"><circle cx="${ex[0] + 34}" cy="${ex[1] - 30}" r="22" fill="transparent"/><circle cx="${ex[0] + 34}" cy="${ex[1] - 30}" r="14" class="crown"/><text x="${ex[0] + 34}" y="${ex[1] - 25}" text-anchor="middle" class="mnum">${st.exam ? st.exam : '★'}</text></g>` : ''}
  ${nodes}
  <g id="vm-carr" transform="translate(${at[0]} ${at[1] - 26})">${carriage(0.85)}</g>
  <g class="rose" transform="translate(${st.wide ? 820 : 770} ${st.wide ? 440 : 420})"><circle r="30" fill="#f3e6c6" stroke="#6b4a2c" stroke-width="2"/><path d="M0 -38 L6 0 L0 38 L-6 0Z" fill="#6b4a2c"/><path d="M-38 0 L0 6 L38 0 L0 -6Z" fill="#a07a4a"/><text y="-42" text-anchor="middle">N</text></g>
  <rect x="-200" y="-200" width="1400" height="1100" fill="url(#vm-vig)" pointer-events="none"/>
</svg>`;
}
function travel(svg, from, to, done) {
  const seg = svg.querySelector('#seg-' + to), car = svg.querySelector('#vm-carr');
  if (!seg || !car || reduce()) { if (car) { const p = pt(CITIES[to].k); car.setAttribute('transform', `translate(${p[0]} ${p[1] - 26})`); } return done && done(); }
  const L = seg.getTotalLength(), t0 = performance.now(), dur = Math.min(4200, Math.max(2200, L * 9));
  seg.classList.add('drawing'); seg.style.strokeDasharray = L; seg.style.strokeDashoffset = L;
  let lastHoof = 0;
  const step = now => {
    const k = Math.min(1, (now - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const p = seg.getPointAtLength(L * e); car.setAttribute('transform', `translate(${p.x.toFixed(1)} ${(p.y - 26).toFixed(1)})`);
    seg.style.strokeDashoffset = (L * (1 - e)).toFixed(1);
    if (now - lastHoof > 240 && k < .95) { sfx.hoof(); lastHoof = now; }
    if (k < 1) requestAnimationFrame(step); else { seg.classList.remove('drawing'); seg.classList.add('done'); seg.style.strokeDasharray = ''; done && done(); }
  };
  requestAnimationFrame(step);
}

/* ---------------------------------------------------------------- bannières des villes */
function banner(id) {
  const c = CITIES[id]; if (!c) return ''; const u = 'bn' + Math.random().toString(36).slice(2, 7);
  const [s1, s2] = c.sky; const k = c.k;
  let back = '', mid = '', front = '', water = false;
  const houses = (y0, col, n, w0, seed) => { let x = -10, s = '', r = seed; const R = () => (r = (r * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < n; i++) { const w = w0 + R() * w0 * .6, h = 40 + R() * 50; s += `<path d="M${x.toFixed(0)} ${y0} V${(y0 - h).toFixed(0)} l${(w * .2).toFixed(0)} -14 h${(w * .6).toFixed(0)} l${(w * .2).toFixed(0)} 14 V${y0}Z" fill="${col}"/>`; if (R() < .5) s += `<rect x="${(x + w * .3).toFixed(0)}" y="${(y0 - h + 12).toFixed(0)}" width="8" height="10" fill="#ffcf6b"/>`; x += w + 2; } return s; };
  if (k === 'paris') {
    back = houses(170, '#2a3463', 14, 60, 3);
    mid = `<circle cx="690" cy="52" r="22" fill="#fff6d8"/><circle cx="700" cy="46" r="19" fill="#1f2752"/><g fill="#56609c" stroke="#141a36" stroke-width="2"><path d="M470 170 V70 h34 V52 h5 V40 h4 v12 h5 V70 h34 v100Z M560 170 V70 h34 V52 h5 V40 h4 v12 h5 V70 h34 v100Z M538 170 V100 q11 -26 22 0 V170Z"/></g><circle cx="549" cy="122" r="10" fill="#ffcf6b" stroke="#141a36" stroke-width="2"/><g fill="#ffcf6b">${[482, 492, 572, 582, 612, 622, 524].map((x, i) => `<rect x="${x}" y="${i < 6 ? 86 : 0}" width="6" height="${i < 6 ? 16 : 0}"/>`).join('')}</g>`;
    water = true;
  } else if (k === 'ferney') {
    back = `<path d="M0 150 L120 60 L190 110 L300 30 L360 80 L470 20 L560 90 L660 50 L800 120 V220 H0Z" fill="#6e7fa8"/><path d="M300 30 l18 14 -10 0 -8 8 -10 -10 -8 6z M470 20 l16 12 -9 2 -7 7 -10 -9 -9 4z" fill="#f4f1ea"/>`;
    mid = `<g fill="#f1e6cf" stroke="#2b2117" stroke-width="3"><rect x="300" y="100" width="200" height="80"/><path d="M290 100 L400 62 L510 100Z" fill="#b5442f"/><rect x="250" y="120" width="50" height="60"/><rect x="500" y="120" width="50" height="60"/></g>
      <g fill="#ffcf6b" stroke="#2b2117" stroke-width="2">${[320, 360, 420, 460].map(x => `<rect x="${x}" y="118" width="18" height="24"/>`).join('')}<rect x="388" y="140" width="24" height="40" fill="#6b4a2c"/></g>`;
    front = `<path d="M0 182 Q200 170 400 184 T800 178 V220 H0Z" fill="#4f7a4a"/>`;
  } else if (k === 'amsterdam') {
    let g = ''; for (let i = 0; i < 9; i++) { const x = 20 + i * 88, h = 90 + (i % 3) * 18, col = ['#7a3b2e', '#3d4a6b', '#5a4632', '#6b2f3a'][i % 4];
      g += `<path d="M${x} 172 V${172 - h} h10 v-10 h10 v-10 h10 v-10 h10 v10 h10 v10 h10 v10 h10 V172Z" fill="${col}" stroke="#1b1a24" stroke-width="2"/>`;
      for (let r = 0; r < 3; r++) g += `<rect x="${x + 14}" y="${180 - h + r * 26}" width="12" height="14" fill="${(i + r) % 3 ? '#e9e1c8' : '#ffcf6b'}"/><rect x="${x + 42}" y="${180 - h + r * 26}" width="12" height="14" fill="${(i + r) % 2 ? '#e9e1c8' : '#ffcf6b'}"/>`; }
    mid = g; water = true;
    front = `<g transform="translate(560 186)"><path d="M-40 0 h80 l-12 14 h-56z" fill="#6b4a2c" stroke="#2b2117" stroke-width="2"/><path d="M0 0 V-46" stroke="#2b2117" stroke-width="3"/><path d="M2 -44 L30 -10 H2Z" fill="#f1e6cf" stroke="#2b2117" stroke-width="2"/></g>`;
  } else if (k === 'londres') {
    back = houses(172, '#59627e', 13, 62, 11);
    mid = `<g fill="#3a4157"><rect x="370" y="110" width="120" height="62"/><path d="M380 110 Q430 30 480 110Z"/><rect x="424" y="26" width="12" height="22"/><circle cx="430" cy="22" r="6"/><rect x="330" y="80" width="26" height="92"/><rect x="504" y="80" width="26" height="92"/><path d="M330 80 l13 -22 13 22z M504 80 l13 -22 13 22z"/></g>`;
    water = true;
  } else if (k === 'petersbourg') {
    back = `<rect y="150" width="800" height="70" fill="#e8eef5"/>`;
    mid = `<g fill="#2e3f6e"><rect x="120" y="100" width="260" height="70"/><path d="M110 100 h280 l-20 -14 h-240z" fill="#4f9a8a"/>${[140, 180, 220, 260, 300, 340].map(x => `<rect x="${x}" y="116" width="14" height="22" fill="#ffcf6b"/>`).join('')}
      <rect x="520" y="70" width="40" height="100"/><path d="M520 70 l20 -18 20 18z"/><path d="M538 52 L540 -10 L542 52Z" fill="#e9c46a"/><rect x="460" y="120" width="160" height="50"/></g>`;
    water = true; front = `<g fill="#fff" opacity=".9">${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 97) % 800}" cy="${(i * 53) % 200}" r="${1 + (i % 3)}"/>`).join('')}</g>`;
  } else if (k === 'versailles') {
    mid = `<g stroke="#2b2117" stroke-width="2.5"><rect x="80" y="96" width="640" height="76" fill="#efd9a8"/><path d="M80 96 h640 l-14 -16 H94z" fill="#5a5f7a"/><rect x="330" y="70" width="140" height="102" fill="#f3e3b8"/><path d="M320 70 L400 38 L480 70Z" fill="#5a5f7a"/>
      ${Array.from({ length: 18 }, (_, i) => `<rect x="${96 + i * 35}" y="112" width="16" height="30" fill="${i % 4 ? '#c9d6e8' : '#ffd98a'}" stroke-width="1.5"/>`).join('')}</g>
      <path d="M400 30 v-12" stroke="#e9c46a" stroke-width="3"/><circle cx="400" cy="14" r="5" fill="#e9c46a"/>`;
    front = `<path d="M0 180 H800 V220 H0Z" fill="#4f7a4a"/><ellipse cx="400" cy="196" rx="70" ry="10" fill="#7fb3d5" stroke="#2b2117" stroke-width="2"/><path d="M400 196 q-6 -24 0 -36 q6 12 0 36" fill="#cfe6f5" opacity=".9"/>${[120, 220, 580, 680].map(x => `<path d="M${x} 184 l10 -30 10 30z" fill="#2f5a34"/>`).join('')}`;
  }
  const w = water ? `<rect y="172" width="800" height="48" fill="#1d2b52"/><path d="M0 186 q20 -5 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#ffcf6b" stroke-width="2" fill="none" opacity=".5"/>` : '';
  return `<svg class="banner" viewBox="0 0 800 220" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${c.nom}, ${c.an}">
    <defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient></defs>
    <rect width="800" height="220" fill="url(#${u})"/>${back}${mid}${w}${front}
    <g transform="translate(24 24)"><rect width="${(c.nom.length * 14 + 86)}" height="40" rx="20" fill="#f7efdc" stroke="#2b2117" stroke-width="2.5"/><text x="18" y="27" font-family="Georgia,serif" font-weight="700" font-size="20" fill="#2b2117">${c.nom} · ${c.an}</text></g>
  </svg>`;
}

/* ---------------------------------------------------------------- son */
let AC = null, master = null;
const ctx = () => { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = 1; master.connect(AC.destination); } catch (e) { AC = null; } } if (AC && AC.state === 'suspended') AC.resume(); return AC; };
let sfxOn = true;
function tone(f, t, d, type, vol, dest) { const a = ctx(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = type || 'triangle'; o.frequency.value = f; o.connect(g); g.connect(dest || master);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.start(t); o.stop(t + d + 0.05); }
function noise(t, d, vol, freq) { const a = ctx(); if (!a) return; const b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 3);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); f.type = 'lowpass'; f.frequency.value = freq || 800; g.gain.value = vol || .3; s.buffer = b; s.connect(f); f.connect(g); g.connect(master); s.start(t); }
const sfx = {
  set on(v) { sfxOn = v; }, get on() { return sfxOn; },
  ok(combo) { if (!sfxOn || !ctx()) return; const t = AC.currentTime, up = Math.pow(2, Math.min(combo || 0, 8) / 12); [659, 880, 1319].forEach((f, i) => tone(f * up, t + i * .06, .25, 'triangle', .1)); },
  ko() { if (!sfxOn || !ctx()) return; const t = AC.currentTime; tone(233, t, .25, 'sine', .1); tone(196, t + .12, .35, 'sine', .1); },
  tap() { if (!sfxOn || !ctx()) return; tone(880, AC.currentTime, .06, 'square', .03); },
  page() { if (!sfxOn || !ctx()) return; noise(AC.currentTime, .18, .08, 2500); },
  coin() { if (!sfxOn || !ctx()) return; const t = AC.currentTime; tone(1568, t, .08, 'square', .04); tone(2093, t + .07, .16, 'square', .04); },
  stamp() { if (!sfxOn || !ctx()) return; const t = AC.currentTime; noise(t, .25, .55, 300); tone(90, t, .3, 'sine', .25); },
  star(i) { if (!sfxOn || !ctx()) return; const t = AC.currentTime; tone([1047, 1319, 1568][i % 3], t, .35, 'triangle', .1); tone([1047, 1319, 1568][i % 3] * 2, t, .2, 'sine', .04); },
  hoof() { if (!sfxOn || !ctx()) return; const t = AC.currentTime; noise(t, .05, .25, 1400); noise(t + .09, .05, .18, 1100); },
  fanfare() { if (!sfxOn || !ctx()) return; const t = AC.currentTime; [[523, 0], [659, .12], [784, .24], [1047, .4], [784, .58], [1047, .7]].forEach(([f, d]) => { tone(f, t + d, .45, 'sawtooth', .035); tone(f, t + d, .45, 'triangle', .08); }); },
  combo(n) { if (!sfxOn || !ctx()) return; const t = AC.currentTime; [0, 4, 7, 12].forEach((s, i) => tone(523 * Math.pow(2, (s + n) / 12), t + i * .05, .2, 'square', .035)); }
};

/* ---------------------------------------------------------------- musique : petit menuet (composition originale) */
const MIDI = n => 440 * Math.pow(2, (n - 69) / 12);
// [note, durée en croches] ; 0 = silence. 16 mesures à 3/4 (6 croches par mesure).
const MEL = [[71, 2], [74, 2], [79, 2], [78, 1], [76, 1], [74, 2], [72, 2], [71, 2], [69, 1], [71, 1], [67, 2], [69, 4], [62, 2],
  [76, 2], [79, 2], [76, 2], [74, 1], [72, 1], [71, 2], [74, 2], [72, 2], [71, 1], [69, 1], [66, 2], [67, 6],
  [79, 2], [78, 1], [76, 1], [71, 2], [72, 2], [76, 2], [81, 2], [78, 1], [79, 1], [81, 2], [74, 2], [71, 4], [67, 2],
  [76, 1], [78, 1], [79, 2], [72, 2], [71, 2], [74, 1], [72, 1], [71, 1], [69, 1], [69, 2], [78, 2], [74, 2], [79, 6]];
const BASS = [43, 50, 43, 50, 48, 43, 50, 43, 40, 45, 50, 43, 48, 43, 50, 43];   // fondamentale de chaque mesure
const music = (() => {
  let on = false, timer = null, next = 0, i = 0, bar = 0, beat = 0, bus = null;
  const EIGHTH = 60 / 112 / 2;
  function pluck(f, t, d, vol) { const a = AC; const o1 = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain(), lp = a.createBiquadFilter();
    o1.type = 'sawtooth'; o2.type = 'square'; o1.frequency.value = f; o2.frequency.value = f * 1.003; lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 6, t); lp.frequency.exponentialRampToValueAtTime(f * 1.5, t + d);
    o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(bus); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o1.start(t); o2.start(t); o1.stop(t + d + .05); o2.stop(t + d + .05); }
  function tick() {
    while (next < AC.currentTime + 0.4) {
      if (beat === 0) { const r = BASS[bar % 16]; pluck(MIDI(r), next, 1.1, .05); pluck(MIDI(r + 7), next + EIGHTH * 2, .7, .035); pluck(MIDI(r + 12), next + EIGHTH * 4, .7, .035); }
      const [n, d] = MEL[i]; if (n) pluck(MIDI(n), next, Math.max(.35, d * EIGHTH * 1.6), .06);
      next += d * EIGHTH; beat += d; while (beat >= 6) { beat -= 6; bar++; }
      i = (i + 1) % MEL.length; if (i === 0) { bar = 0; beat = 0; next += EIGHTH * 2; }
    }
  }
  return {
    get on() { return on; },
    start() { if (on || !ctx()) return; on = true; bus = AC.createGain(); bus.gain.value = 0.0001; bus.connect(master); bus.gain.exponentialRampToValueAtTime(0.55, AC.currentTime + 2); next = AC.currentTime + .1; i = 0; bar = 0; beat = 0; timer = setInterval(tick, 120); tick(); },
    stop() { if (!on) return; on = false; clearInterval(timer); const b = bus; try { b.gain.cancelScheduledValues(AC.currentTime); b.gain.setValueAtTime(b.gain.value, AC.currentTime); b.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + .6); } catch (e) {} setTimeout(() => { try { b.disconnect(); } catch (e) {} }, 800); },
    duck(v) { if (on && bus) { try { bus.gain.setTargetAtTime(v ? 0.15 : 0.55, AC.currentTime, .2); } catch (e) {} } }
  };
})();

/* ---------------------------------------------------------------- effets visuels */
function layer() { let l = document.getElementById('fx'); if (!l) { l = document.createElement('div'); l.id = 'fx'; l.setAttribute('aria-hidden', 'true'); document.body.appendChild(l); } return l; }
const fx = {
  burst(x, y, n, colors) { if (reduce()) return; const l = layer(); colors = colors || ['#f2b84b', '#ffd98a', '#fff3c4', '#e8902a'];
    for (let i = 0; i < (n || 14); i++) { const s = document.createElement('i'); s.className = 'spark'; const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
      s.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]};--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d).toFixed(0)}px`; l.appendChild(s); setTimeout(() => s.remove(), 800); } },
  float(x, y, text, cls) { const l = layer(); const s = document.createElement('b'); s.className = 'floaty ' + (cls || ''); s.dataset.t = text; s.style.left = x + 'px'; s.style.top = y + 'px'; l.appendChild(s); setTimeout(() => s.remove(), 1300); },
  confetti(n) { if (reduce()) return; const l = layer(); const cols = ['#f2b84b', '#b5442f', '#2f6aa8', '#2c7d50', '#fff3c4', '#9b7be0'];
    for (let i = 0; i < (n || 80); i++) { const c = document.createElement('i'); c.className = 'conf'; c.style.cssText = `left:${Math.random() * 100}vw;background:${cols[i % cols.length]};--r:${(Math.random() * 720 - 360).toFixed(0)}deg;--x:${(Math.random() * 160 - 80).toFixed(0)}px;animation-duration:${(1.8 + Math.random() * 1.6).toFixed(2)}s;animation-delay:${(Math.random() * .4).toFixed(2)}s`; l.appendChild(c); setTimeout(() => c.remove(), 4200); } },
  shake(el) { if (!el || reduce()) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); },
  center(el) { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; },
  count(el, from, to, ms) { if (!el) return; const t0 = performance.now(); ms = reduce() ? 1 : ms || 900; const st = now => { const k = Math.min(1, (now - t0) / ms); el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); }
};

return { CITIES, ORDER, CURIO, map, travel, banner, carriage, sfx, music, fx, reduce, pt };
})();
