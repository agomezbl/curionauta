/* =====================================================================
   Le Colporteur des Lumières · moteur du jeu
   - Missions courtes : une scène vécue (leçon) puis des exercices variés.
   - Répétition espacée : chaque question a une « boîte » (0-4) et une date
     de retour ; la « Révision du jour » ramène ce qui est dû.
   - Lecture attentive : avant certaines questions, toucher le mot-clé.
   - Défi du Censeur (vrai/faux en 60 s), examen blanc noté sur 20,
     fiche de révision imprimable, espace parents.
   Sauvegarde : localStorage « curionauta-lumieres-v1 » (lue par la Station).
   ===================================================================== */
(function () {
'use strict';
const D = window.LUM_DATA;
const KEY = 'curionauta-lumieres-v1';
const INT = [0, 1, 2, 3, 5];                       // jours avant de revoir une question, selon sa boîte
const RANKS = [[0, '🕯️', 'Petite chandelle', 'Velita'], [150, '🕯️', 'Bougie', 'Vela'], [400, '🏮', 'Lanterne', 'Farolillo'], [800, '💡', 'Réverbère', 'Farola'], [1300, '🗼', 'Phare', 'Faro'], [2000, '☀️', 'Soleil des Lumières', 'Sol de las Luces']];
const ALLQ = {}; D.MISSIONS.forEach(m => m.qs.forEach(q => { q.m = m.id; ALLQ[q.id] = q; }));

/* ---------------------------------------------------------------- utilitaires */
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[’‘`´]/g, "'");
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => ymd(new Date());
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const strip = h => String(h || '').replace(/<[^>]+>/g, '');

/* ---------------------------------------------------------------- partie */
function estLang() { try { const e = JSON.parse(localStorage.getItem('estacion-nil-v1') || '{}'); if (e.lang === 'fr' || e.lang === 'es') return e.lang; } catch (e) {} try { return /^fr/i.test(navigator.language || '') ? 'fr' : 'es'; } catch (e) { return 'es'; } }
function nouveau() { return { v: 1, xp: 0, intro: false, m: {}, cards: {}, kw: { ok: 0, ko: 0 }, exam: [], cens: { best: 0, plays: 0 }, days: {}, esUsed: 0, esMode: estLang() === 'fr' ? 'non' : 'demande', sound: true, music: true, pl: estLang(), savedAt: 0 }; }
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 1) { const n = nouveau(); Object.keys(n).forEach(k => { if (s[k] === undefined) s[k] = n[k]; }); return s; } } catch (e) {}
  return nouveau();
}
let S = load();
function save() { S.savedAt = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

const rank = xp => { let r = RANKS[0]; RANKS.forEach(x => { if ((xp || 0) >= x[0]) r = x; }); return r; };
const nextRank = xp => RANKS.find(x => x[0] > (xp || 0));
const doneCount = () => D.MISSIONS.filter(m => S.m[m.id] && S.m[m.id].done).length;
const unlocked = i => i === 0 || !!(S.m[D.MISSIONS[i - 1].id] && S.m[D.MISSIONS[i - 1].id].done);
const examOpen = () => doneCount() >= D.MISSIONS.length;
const censOpen = () => doneCount() >= 2;
function dueList() {
  const t = today();
  return Object.keys(S.cards).filter(id => ALLQ[id] && S.cards[id].due <= t)
    .sort((a, b) => (S.cards[a].b - S.cards[b].b) || (S.cards[a].due < S.cards[b].due ? -1 : 1));
}
function reviewSet() {
  const d = dueList(); const out = []; let w = 0;
  for (const id of d) { const q = ALLQ[id]; if (q.t === 'write') { if (w) continue; w = 1; } out.push(q); if (out.length >= 10) break; }
  return out;
}
function streakDays() { let n = 0; const d = new Date(); for (;;) { if ((S.days[ymd(d)] || 0) >= 60) { n++; d.setDate(d.getDate() - 1); } else break; } return n; }

/* ---------------------------------------------------------------- son et voix */
const V = window.LUM_VOY;
function beep(ok, combo) { V.sfx.on = !!S.sound; if (ok === 'big') V.sfx.fanfare(); else if (ok) V.sfx.ok(combo || 0); else V.sfx.ko(); }
/* musique : démarre au premier geste (les navigateurs l'exigent) si elle est activée */
function musicSync() { if (S.music) V.music.start(); else V.music.stop(); const b = $('#mus'); if (b) { b.setAttribute('aria-pressed', String(!!S.music)); b.title = S.music ? 'Couper la musique' : 'Mettre la musique'; } }
document.addEventListener('pointerdown', function first() { document.removeEventListener('pointerdown', first); V.sfx.on = !!S.sound; if (S.music) V.music.start(); }, { passive: true });
function say(text) {
  try {
    if (!('speechSynthesis' in window)) return; speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(strip(text).replace(/\bXVIIIe\b/g, 'dix-huitième').replace(/\bXIXe\b/g, 'dix-neuvième').replace(/\bXVIIe\b/g, 'dix-septième').replace(/\bXVIe\b/g, 'seizième'));
    u.lang = 'fr-FR'; u.rate = 0.92; const v = speechSynthesis.getVoices().filter(x => /^fr/i.test(x.lang)); if (v.length) u.voice = v[0]; V.music.duck(true); u.onend = u.onerror = () => V.music.duck(false); speechSynthesis.speak(u);
  } catch (e) {}
}
const hush = () => { try { speechSynthesis.cancel(); } catch (e) {} };

/* ---------------------------------------------------------------- temps de travail */
let lastAct = Date.now();
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true }));
setInterval(() => { if (document.visibilityState === 'visible' && Date.now() - lastAct < 90000) { const t = today(); S.days[t] = (S.days[t] || 0) + 5; save(); } }, 5000);

/* ---------------------------------------------------------------- écran */
const APP = () => $('#app');
let VIEW = 'home';
function paint(html, cls) {
  hush(); const a = APP(); a.className = 'app v-' + (cls || VIEW); a.innerHTML = (cls === 'home' ? '' : '<h1 class="sr">Le Colporteur des Lumières</h1>') + html; window.scrollTo(0, 0);
  const f = $('[data-focus]', a); if (f) setTimeout(() => { try { f.focus({ preventScroll: true }); } catch (e) {} }, 30);
  document.body.dataset.view = cls || VIEW;
}
function esBlock(es, always) {
  if (S.esMode === 'non' || !es) return '';
  if (S.esMode === 'toujours' || always) return `<p class="es" lang="es">${es}</p>`;
  return `<button class="esbtn" data-act="es" aria-expanded="false" lang="es">ES · Ayuda en español</button><p class="es" lang="es" hidden>${es}</p>`;
}
function bindEs(root) {
  $$('[data-act="es"]', root).forEach(b => b.onclick = () => { const p = b.nextElementSibling; const open = p.hidden; p.hidden = !open; b.setAttribute('aria-expanded', String(open)); if (open) { S.esUsed++; save(); } });
}
function bindSay(root) { $$('[data-say]', root).forEach(b => b.onclick = () => say(b.dataset.say)); }
const sayBtn = t => `<button class="sayb" data-say="${esc(strip(t))}" aria-label="Écouter" title="Écouter">🔊</button>`;

/* modale maison (pas de alert/confirm du navigateur) */
function modal(html, actions) {
  const m = document.createElement('div'); m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
  m.innerHTML = `<div class="mbox">${html}<div class="mact">${actions.map((a, i) => `<button class="btn ${a.cls || ''}" data-i="${i}">${a.t}</button>`).join('')}</div></div>`;
  const lab = m.querySelector('.mbox h2, .mbox p'); if (lab) m.setAttribute('aria-label', strip(lab.innerHTML).trim().slice(0, 120));
  document.body.appendChild(m); const close = () => m.remove();
  $$('.mact button', m).forEach(b => b.onclick = () => { close(); const a = actions[+b.dataset.i]; if (a.fn) a.fn(); });
  m.addEventListener('click', e => { if (e.target === m) close(); });
  const k = e => { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } }; document.addEventListener('keydown', k);
  setTimeout(() => { const b = $('.mact button:last-child', m); if (b) b.focus(); }, 30);
  bindEs(m); return m;
}

/* ================================================================ ACCUEIL */
function home(opts) {
  VIEW = 'home'; opts = opts || {};
  const dc = doneCount(), r = rank(S.xp), nr = nextRank(S.xp), due = dueList().length;
  const nextM = D.MISSIONS.find(m => !(S.m[m.id] && S.m[m.id].done));
  document.documentElement.style.setProperty('--dawn', (dc / D.MISSIONS.length).toFixed(2));
  const last = S.exam.length ? S.exam[S.exam.length - 1] : null;
  const done = {}; D.MISSIONS.forEach(m => { if (S.m[m.id] && S.m[m.id].done) done[m.id] = S.m[m.id].stars || 1; });
  const tr = opts.travel; const at = tr ? tr.from : (nextM ? (D.MISSIONS[Math.max(0, D.MISSIONS.indexOf(nextM) - 1)].id) : 'm6');
  const wide = window.innerWidth >= 760;
  const mapSvg = V.map({ done, cur: nextM ? nextM.id : null, at: nextM && D.MISSIONS.indexOf(nextM) === 0 ? 'm1' : at, exam: last ? last.note : 0, examOpen: examOpen(), wide });
  let nb;
  if (nextM) { const c = V.CITIES[nextM.id], idx = D.MISSIONS.indexOf(nextM) + 1;
    nb = `<div class="nextbar"><div class="nb"><small>${dc ? 'Prochaine étape' : 'Première étape'} · ${idx}/6</small><b>${esc(c.nom)} · ${esc(nextM.titre)}</b></div><button class="btn gold" data-go="brief:${nextM.id}" data-focus>Partir ! 🐎</button></div>`; }
  else nb = `<div class="nextbar"><div class="nb"><small>Le voyage est fini</small><b>${last ? 'Examen blanc : ' + last.note + '/20' + (last.note >= 16 ? ' · bravo !' : ' · vise 16 !') : 'Retour à Paris : l’examen blanc'}</b></div><button class="btn gold" data-go="exam" data-focus>${last ? 'Refaire' : 'Commencer'} 📝</button></div>`;
  const steps = D.MISSIONS.map((m, i) => { const st = S.m[m.id], c = V.CITIES[m.id], op = unlocked(i), cur = nextM && nextM.id === m.id;
    return `<li><button class="step ${st && st.done ? 'done' : ''} ${cur ? 'cur' : ''} ${op ? '' : 'locked'}" data-go="${op ? 'brief:' + m.id : 'locked'}"><span class="sm" aria-hidden="true">${st && st.done ? '✓' : i + 1}</span><span class="st"><b>${esc(c.nom)}</b><small>${esc(m.titre)}</small></span><span class="ss" aria-hidden="true">${st && st.done ? '★'.repeat(st.stars || 1) + '☆'.repeat(3 - (st.stars || 1)) : op ? '' : '🔒'}</span><span class="sr">${st && st.done ? ' (réussie, ' + (st.stars || 1) + ' étoile' + ((st.stars || 1) > 1 ? 's' : '') + ')' : op ? '' : ' (pas encore ouverte)'}</span></button></li>`; }).join('');
  paint(`
  <header class="topbar"><div class="brand"><span aria-hidden="true">${lanternSvg(true)}</span><div><h1>Le Colporteur des Lumières</h1><p class="sub">Histoire · 4e · L’Europe des Lumières</p></div></div>
    <span class="rkchip" title="Ton rang"><span class="ri" aria-hidden="true">${r[1]}</span><span>${esc(r[2])}<small>${S.xp} ✒️${nr ? ' · ' + (nr[0] - S.xp) + ' pour ' + esc(nr[2]) : ''}</small></span></span>
    <button class="chip" id="mus" aria-pressed="${!!S.music}" aria-label="Musique">🎵</button>
    <button class="chip" data-go="settings" aria-label="Réglages">⚙️</button>
  </header>
  <section class="mapcard" aria-label="Le Grand Tour du colporteur">
    <div class="cart"><b>Le Grand Tour</b><small>${dc}/6 étapes · ${dc ? 'le Censeur recule…' : 'de Paris à Saint-Pétersbourg'}</small></div>
    ${mapSvg}
    ${nb}
  </section>
  ${dc === 0 ? `<section class="hero"><p class="story">Ton sac est plein de livres interdits. <b>Six villes d’Europe</b> t’attendent : à chaque étape réussie, tu reçois un <b>sceau</b> et ton carrosse avance. Touche aussi les <b>villes avec un « ? »</b> pour découvrir leurs secrets.</p>${esBlock('Tu saco está lleno de libros prohibidos. <b>Seis ciudades de Europa</b> te esperan: en cada etapa superada recibes un <b>sello</b> y tu carruaje avanza. Toca también las <b>ciudades con «?»</b> para descubrir sus secretos.')}</section>` : ''}
  ${due ? `<section class="today" aria-label="Aujourd’hui"><h2>Aujourd’hui</h2><div class="tdo"><button class="btn big" data-go="review"><span class="bi">📬</span><span><b>Le courrier du jour</b><small>${Math.min(due, 10)} question${due > 1 ? 's' : ''} à revoir · 4 min · bonus ✒️</small></span></button></div></section>` : (dc ? '<section class="today"><div class="okday">✅ Courrier du jour livré. Reviens demain !</div></section>' : '')}
  <section aria-label="Les étapes"><h2 class="h2s">Les étapes</h2><ol class="steps">${steps}</ol></section>
  <section class="tools" aria-label="Outils">
    <button class="tool ${censOpen() ? '' : 'locked'}" data-go="${censOpen() ? 'censeur' : 'locked-cens'}"><span>✂️</span><b>Défi du Censeur</b><small>${censOpen() ? (S.cens.best ? 'Record : ' + S.cens.best : 'Vrai ou faux ? 60 s') : 'Après l’étape 2'}</small></button>
    <button class="tool ${examOpen() ? '' : 'locked'}" data-go="${examOpen() ? 'exam' : 'locked-exam'}"><span>📝</span><b>Examen blanc</b><small>${last ? 'Dernière note : ' + last.note + '/20' : examOpen() ? 'Noté sur 20' : 'Après les 6 étapes'}</small></button>
    <button class="tool" data-go="fiche"><span>📜</span><b>Ma fiche</b><small>Tout le cours, à imprimer</small></button>
    <button class="tool" data-go="plan"><span>🗓️</span><b>Plan sur 7 jours</b><small>Un peu chaque jour</small></button>
    <button class="tool" data-go="parents"><span>👨‍👩‍👦</span><b>${S.pl === 'fr' ? 'Espace parents' : 'Para padres'}</b><small>${S.pl === 'fr' ? 'Progrès et conseils' : 'Progreso y consejos'}</small></button>
    <button class="tool" data-go="cover"><span>🏮</span><b>La rue de Paris</b><small>Revoir la couverture</small></button>
  </section>`, 'home');
  bindEs(APP());
  $$('[data-go]', APP()).forEach(b => b.onclick = () => route(b.dataset.go));
  $('#mus').onclick = () => { S.music = !S.music; save(); musicSync(); };
  const svg = $('.voy-map', APP());
  const act = (el, fn) => { el.addEventListener('click', fn); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }); };
  $$('.city', svg).forEach(g => act(g, () => { const id = g.dataset.city; if (id === 'exam') return route(examOpen() ? 'exam' : 'locked-exam'); const i = D.MISSIONS.findIndex(m => m.id === id); route(unlocked(i) ? 'brief:' + id : 'locked'); }));
  $$('.curio', svg).forEach(g => act(g, () => curio(+g.dataset.curio)));
  if (tr) { V.sfx.on = !!S.sound; setTimeout(() => V.travel(svg, tr.from, tr.to, () => {
      const node = svg.querySelector(`.city[data-city="${tr.to}"]`); if (node) { const [x, y] = V.fx.center(node); V.fx.burst(x, y, 22); }
      V.sfx.coin(); toast(`🐎 Tu arrives à ${V.CITIES[tr.to].nom} !`); }), 500); }
  if (opts.confetti) { V.fx.confetti(120); beep('big'); }
}
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.classList.add('out'), 2400); setTimeout(() => d.remove(), 3000); }
function curio(i) {
  const c = V.CURIO[i]; S.curio = S.curio || {}; const nouv = !S.curio[c.k]; S.curio[c.k] = 1; if (nouv) { S.xp += 5; save(); V.sfx.coin(); }
  modal(`<div class="factcard"><div class="fico" aria-hidden="true">📜</div><h2>${esc(c.nom)}</h2><p>${esc(c.fr)}</p>${esBlock(esc(c.es))}${nouv ? '<p class="small">+5 ✒️ pour ta curiosité !</p>' : ''}</div>`, [{ t: 'Merci !', cls: 'gold' }]);
}
function lanternSvg(lit) {
  return `<svg viewBox="0 0 40 56"><defs><radialGradient id="g${lit ? 1 : 0}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${lit ? '#fff3c4' : '#4a5470'}"/><stop offset=".6" stop-color="${lit ? '#ffc861' : '#2c3550'}"/><stop offset="1" stop-color="${lit ? '#e8902a' : '#222a40'}"/></radialGradient></defs>
  <path d="M20 2v6" stroke="#2b2117" stroke-width="3" stroke-linecap="round"/><path d="M9 12h22l-3-4H12z" fill="#2b2117"/>
  <path d="M10 12h20l-2 30H12z" fill="url(#g${lit ? 1 : 0})" stroke="#2b2117" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M20 12v30M15 12l-1 30M25 12l1 30" stroke="#2b2117" stroke-width="1.2" opacity=".55"/>
  <path d="M8 42h24l-4 6H12z" fill="#2b2117"/>${lit ? '<ellipse class="flame" cx="20" cy="29" rx="3.2" ry="6" fill="#fffbe6"/>' : ''}</svg>`;
}

function route(r) {
  if (r === 'home') return home();
  if (r === 'cover') return cover();
  if (r === 'locked') return modal('<p>🔒 Le carrosse va d’étape en étape : termine d’abord l’étape précédente.</p>' + esBlock('El carruaje va de etapa en etapa: termina primero la etapa anterior.'), [{ t: 'D’accord', cls: 'gold' }]);
  if (r === 'locked-exam') return modal('<p>📝 L’examen blanc t’attend à Paris, à la fin du voyage (après les six étapes).</p>' + esBlock('El examen de prueba te espera en París, al final del viaje (después de las seis etapas).'), [{ t: 'D’accord', cls: 'gold' }]);
  if (r === 'locked-cens') return modal('<p>✂️ Le Censeur t’attend après l’étape 2 (Ferney).</p>' + esBlock('El Censor te espera después de la etapa 2 (Ferney).'), [{ t: 'D’accord', cls: 'gold' }]);
  if (r.startsWith('mission:')) return mission(r.slice(8));
  if (r.startsWith('brief:')) return brief(r.slice(6));
  if (r === 'review') { const qs = reviewSet(); if (!qs.length) return home(); return startRun('review', qs, {}); }
  if (r === 'exam') return startExam();
  if (r === 'censeur') return censeur();
  if (r === 'fiche') return fiche();
  if (r === 'plan') return plan();
  if (r === 'parents') return parents();
  if (r === 'settings') return settings();
}

/* ================================================================ PORTADA */
function cover() {
  VIEW = 'cover'; const dc = doneCount();
  paint(`<section class="hero-scene cover-scene">${window.LUM_ART.scene(dc, { censeur: true, sx: 790, label: 'Paris, 1750 : le colporteur et ses livres interdits, les six lanternes de la rue, et le Censeur avec ses ciseaux' })}
    <div class="plate big"><p class="kicker">Histoire · 4e · L’Europe des Lumières</p><h1>Le Colporteur des Lumières</h1></div></section>
  <section class="cover-card">
    <p class="pitch">Paris, 1750. Le <b>Censeur</b> veut éteindre toutes les idées nouvelles. Toi, jeune <b>colporteur</b>, tu fais circuler les livres interdits de Voltaire, Montesquieu et Rousseau. <b>Voyage en carrosse de Paris à Saint-Pétersbourg</b> et rallume les Lumières dans toute l’Europe avant l’examen !</p>
    ${esBlock('París, 1750. El <b>Censor</b> quiere apagar todas las ideas nuevas. Tú, joven <b>buhonero</b>, haces circular los libros prohibidos de Voltaire, Montesquieu y Rousseau. <b>¡Viaja en carruaje de París a San Petersburgo</b> y vuelve a encender las Luces en toda Europa antes del examen!')}
    <ul class="badges"><li>🗺️ 6 étapes en Europe</li><li>🏅 Sceaux et étoiles</li><li>📬 Courrier du jour</li><li>🎵 Musique d’époque</li><li>📝 Examen blanc sur 20</li><li lang="es">🇪🇸 Ayuda en español</li></ul>
    <div class="row center"><button class="btn gold big-cta" id="start" data-focus>${S.intro ? 'Continuer l’aventure →' : 'Commencer l’aventure →'}</button></div>
    <p class="cover-par"><button class="linkb" id="par" lang="${S.pl === 'fr' ? 'fr' : 'es'}">${S.pl === 'fr' ? 'Vous êtes parent ? Voir le suivi' : '¿Eres madre o padre? Mira el seguimiento'}</button></p>
  </section>`, 'cover');
  bindEs(APP());
  $('#start').onclick = () => (S.intro ? home() : intro(0));
  $('#par').onclick = parents;
}

/* ================================================================ INTRODUCTION */
const INTRO = [
  { t: 'Ton métier : colporteur', ico: '🌙', fr: 'Paris, 1750. Tu es un jeune <b>colporteur</b> : tu vas de rue en rue avec un sac rempli de livres… dont certains sont <b>interdits</b>.', es: 'París, 1750. Eres un joven <b>buhonero</b> (vendedor ambulante): vas de calle en calle con un saco lleno de libros… algunos de ellos <b>prohibidos</b>.' },
  { t: 'Ton ennemi : le Censeur', ico: '✂️', fr: 'Le <b>Censeur</b> veut éteindre toutes les idées nouvelles : il coupe, il interdit, il fait brûler les livres. Chaque <b>mission</b> que tu réussis rallume une lanterne de Paris et le fait reculer.', es: 'El <b>Censor</b> quiere apagar todas las ideas nuevas: corta, prohíbe y manda quemar los libros. Cada <b>misión</b> que superas vuelve a encender un farol de París y lo hace retroceder.' },
  { t: 'Six étapes à travers l’Europe', ico: '🧭', fr: 'Ton voyage : <b>six villes</b>, de Paris à Saint-Pétersbourg. Chaque étape dure environ <b>8 minutes</b> et rallume une lanterne. Reviens <b>un peu chaque jour</b> : le « courrier du jour » te repose les questions ratées, juste quand il faut.', es: 'Tu viaje: <b>seis ciudades</b>, de París a San Petersburgo. Cada etapa dura unos <b>8 minutos</b> y enciende un farol. Vuelve <b>un poco cada día</b>: el «correo del día» te repite las preguntas que fallaste justo cuando toca.' },
  { t: 'Le secret du colporteur', ico: '👆', fr: 'Un conseil de colporteur : <b>lis toujours la question jusqu’au bout</b>. Parfois, avant de répondre, tu devras toucher le <b>mot qui peut te piéger</b>.', es: 'Un consejo de buhonero: <b>lee siempre la pregunta hasta el final</b>. A veces, antes de responder, tendrás que tocar la <b>palabra que te puede hacer caer en la trampa</b>.' }
];
function intro(i) {
  i = i || 0; const s = INTRO[i];
  paint(`<div class="sheet scene intro">
    <div class="shead"><button class="x" id="quit" aria-label="Retour à la couverture">✕</button><div><small>Présentation · ${i + 1}/${INTRO.length}</small><h2>${esc(s.t)}</h2></div></div>
    <div class="vigw">${window.LUM_ART.vignette(i)}</div>
    <div class="dots" aria-hidden="true">${INTRO.map((x, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>
    <p class="sfr">${s.fr} ${sayBtn(s.fr)}</p>${esBlock(s.es)}
    <div class="row">${i > 0 ? '<button class="btn" id="pv">← Retour</button>' : ''}<button class="btn gold" id="nx" data-focus>${i < INTRO.length - 1 ? 'Suivant →' : 'C’est parti ! 🕯️'}</button></div></div>`, 'scene');
  $('#quit').onclick = cover; if ($('#pv')) $('#pv').onclick = () => intro(i - 1);
  bindEs(APP()); bindSay(APP());
  $('#nx').onclick = () => { if (i < INTRO.length - 1) intro(i + 1); else { S.intro = true; save(); home(); } };
}

/* ================================================================ BRIEFING d'une étape */
function brief(id) {
  const m = D.MISSIONS.find(x => x.id === id); if (!m) return home(); VIEW = 'brief'; const c = V.CITIES[id], idx = D.MISSIONS.indexOf(m) + 1, st = S.m[id];
  V.sfx.on = !!S.sound; V.sfx.page();
  paint(`<div class="sheet brief"><div class="bwrap">${V.banner(id)}</div>
    <div class="shead"><button class="x" id="quit" aria-label="Retour à la carte">✕</button><div><small>Étape ${idx}/6 · ${esc(c.nom)}, ${c.an}</small><h2 class="host">${esc(m.titre)}</h2></div></div>
    <p class="sfr">${c.fr} ${sayBtn(c.fr)}</p>${esBlock(c.es)}
    <h3>Dans cette étape</h3><ul class="objs">${c.obj.map(o => `<li>${esc(o)}</li>`).join('')}</ul>
    <div class="rewards"><span>🏅 Sceau de ${esc(c.nom)}</span><span>★★★ à gagner</span><span>✒️ ${st && st.done ? 'plumes bonus' : 'jusqu’à 200 plumes'}</span><span>⏱️ ~8 min</span></div>
    ${st && st.done ? `<p class="small">Déjà réussie avec ${'★'.repeat(st.stars)}${'☆'.repeat(3 - st.stars)}. Rejoue pour gagner plus d’étoiles !</p>` : ''}
    <div class="row"><button class="btn" id="back">← La carte</button><button class="btn gold big-cta" id="go" data-focus>${st && st.done ? 'Rejouer l’étape' : 'En avant !'} 🐎</button></div></div>`, 'scene');
  bindEs(APP()); bindSay(APP());
  $('#quit').onclick = () => home(); $('#back').onclick = () => home(); $('#go').onclick = () => mission(id, 0);
}

/* ================================================================ MISSION : scènes */
function mission(id, k) {
  const m = D.MISSIONS.find(x => x.id === id); if (!m) return home(); k = k || 0; VIEW = 'scene';
  const s = m.scenes[k], n = m.scenes.length, idx = D.MISSIONS.indexOf(m) + 1;
  const c = V.CITIES[id]; if (k > 0) { V.sfx.on = !!S.sound; V.sfx.page(); }
  paint(`<div class="sheet scene"><div class="bwrap">${V.banner(id)}</div>
    <div class="medico" aria-hidden="true"><span>${s.ico}</span></div>
    <div class="shead"><button class="x" id="quit" aria-label="Retour à la carte">✕</button><div><small>Étape ${idx} · ${esc(c.nom)} · leçon ${k + 1}/${n}</small><h2>${esc(m.titre)}${s.an ? ` <span class="year">${s.an}</span>` : ''}</h2></div></div>
    <div class="dots" aria-hidden="true">${m.scenes.map((x, j) => `<i class="${j <= k ? 'on' : ''}"></i>`).join('')}</div>
    <p class="sfr">${s.fr} ${sayBtn(s.fr)}</p>${esBlock(s.es)}
    ${s.astuce ? `<div class="astuce"><b>💡 Astuce</b> ${esc(s.astuce)}${esBlock(esc(s.astuceEs || ''))}</div>` : ''}
    <div class="row">${k > 0 ? '<button class="btn" id="pv">← Retour</button>' : ''}<button class="btn gold" id="nx" data-focus>${k < n - 1 ? 'Suivant →' : 'Aux défis ! ⚔️'}</button></div>
    <p class="hint">Lis chaque carte <b>à voix haute</b> : on retient mieux ce qu’on dit.</p></div>`, 'scene');
  bindEs(APP()); bindSay(APP());
  $('#quit').onclick = () => home();
  if ($('#pv')) $('#pv').onclick = () => mission(id, k - 1);
  $('#nx').onclick = () => { if (k < n - 1) mission(id, k + 1); else startRun('mission', shuffleMission(m.qs), { mid: id }); };
}
/* les questions de rédaction toujours à la fin ; le reste mélangé mais les « relier » et « ranger » pas collés */
function shuffleMission(qs) { const w = qs.filter(q => q.t === 'write'), o = shuffle(qs.filter(q => q.t !== 'write')); return o.concat(w); }

/* ================================================================ EXERCICES (moteur commun) */
let RUN = null;
function startRun(mode, qs, meta) {
  RUN = { mode, queue: qs.map(q => ({ q, retry: false })), i: 0, total: qs.length, first: {}, xp: 0, meta: meta || {}, exam: [], combo: 0, bestCombo: 0, rank0: rank(S.xp)[2] };
  V.sfx.on = !!S.sound;
  VIEW = 'run'; showItem();
}
function card(id) { return S.cards[id] || (S.cards[id] = { b: 0, due: today(), ok: 0, ko: 0, kwOk: 0 }); }
function leitner(q, ok) {
  const c = card(q.id);
  if (ok) { c.ok++; c.b = Math.min(4, c.b + 1); c.due = addDays(INT[c.b]); }
  else { c.ko++; c.b = 0; c.due = today(); }
}
function head() {
  const done = Object.keys(RUN.first).length, pct = Math.round(100 * done / RUN.total);
  const title = RUN.mode === 'mission' ? `Étape ${D.MISSIONS.findIndex(m => m.id === RUN.meta.mid) + 1}` : RUN.mode === 'review' ? 'Courrier du jour' : 'Examen blanc';
  const mult = RUN.combo >= 6 ? 3 : RUN.combo >= 3 ? 2 : 1;
  return `<div class="rhead"><button class="x" id="quit" aria-label="Quitter">✕</button><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${RUN.total}" aria-valuenow="${done}" aria-label="${title}"><i style="width:${pct}%"></i><span class="car" style="left:${Math.max(3, Math.min(97, pct))}%" aria-hidden="true"><svg viewBox="-36 -26 72 48">${V.carriage(1)}</svg></span></div><span class="cnt">${Math.min(done + 1, RUN.total)}/${RUN.total}</span></div>
  ${RUN.mode === 'exam' ? '' : `<div class="hud" aria-live="polite"><span>✒️ +${RUN.xp}</span>${mult > 1 ? `<span class="combo">🔥 Série ×${mult}</span>` : RUN.combo > 0 ? `<span>🔥 ${RUN.combo}</span>` : ''}</div>`}`;
}
function bindQuit() {
  $('#quit').onclick = () => modal(`<p>Quitter ${RUN.mode === 'exam' ? 'l’examen' : 'la mission'} ? Tes réponses déjà données sont gardées pour la révision.</p>`, [{ t: 'Continuer', cls: '' }, { t: 'Quitter', cls: 'gold', fn: () => { save(); home(); } }]);
}
function qHead(q, tappable) {
  const title = tappable ? kwText(q) : `${esc(q.q)}`;
  return `<div class="qtop"><span class="qtag">${tagOf(q)}</span>${sayBtn(q.q)}</div><h2 class="q" id="qq">${title}</h2>${tappable ? '' : esBlock(esc(q.es))}`;
}
const TAGS = { qcm: 'Choisis', vf: 'Vrai ou faux ?', year: 'Écris l’année', order: 'Remets dans l’ordre', match: 'Relie', sort: 'Range dans le tableau', write: 'Rédige' };
const tagOf = q => (q.retry ? '↻ On revient dessus · ' : '') + TAGS[q.t];

function showItem() {
  if (RUN.i >= RUN.queue.length) return finishRun();
  const it = RUN.queue[RUN.i], q = it.q; RUN.cur = { q, retry: it.retry, done: false };
  const needKw = q.kw && RUN.mode !== 'exam' && !it.retry && (card(q.id).kwOk || 0) < 2;
  if (needKw) return showKw(q);
  showAnswer(q, it.retry);
}

/* ---- étape « mot-clé » : lire attentivement ---- */
function chunks(text) { return text.split(/(\s+)/); }
function chunkKeys(ch) { return norm(ch).split(/['\s\-]+/).map(x => x.replace(/[^a-z0-9]/g, '')).filter(Boolean); }
function kwText(q) {
  return chunks(q.q).map((ch, i) => { if (/^\s+$/.test(ch)) return ch; const k = chunkKeys(ch); return k.length ? `<button class="kw" data-i="${i}">${esc(ch)}</button>` : esc(ch); }).join('');
}
function showKw(q) {
  paint(`${head()}<div class="sheet qcard" data-qid="${q.id}"><div class="kwhelp">👆 <b>Avant de répondre :</b> touche le <b>mot qui peut te piéger</b> si tu lis trop vite.</div>${esBlock('Antes de responder: toca la <b>palabra que te puede hacer caer en la trampa</b> si lees demasiado rápido.')}
    ${qHead(q, true)}<div id="kwfb" aria-live="polite"></div></div>`, 'run');
  bindQuit(); bindEs(APP()); bindSay(APP());
  const parts = chunks(q.q), keys = q.kw.map(norm);
  const isKey = i => chunkKeys(parts[i]).some(k => keys.includes(k));
  let done = false;
  $$('.kw', APP()).forEach(b => b.onclick = () => {
    if (done) return; done = true; const ok = isKey(+b.dataset.i); const c = card(q.id);
    $$('.kw', APP()).forEach(x => { if (isKey(+x.dataset.i)) x.classList.add('key'); x.disabled = true; });
    if (ok) { b.classList.add('good'); S.kw.ok++; c.kwOk = (c.kwOk || 0) + 1; beep(true); }
    else { b.classList.add('bad'); S.kw.ko++; c.kwOk = 0; beep(false); }
    save();
    const keyWords = parts.filter((p, i) => !/^\s+$/.test(p) && isKey(i)).map(p => '« ' + esc(p.replace(/[?!.,;:]+$/, '')) + ' »').join(' ou ');
    $('#kwfb').innerHTML = `<p class="fb ${ok ? 'ok' : 'ko'}">${ok ? '👀 Bien vu ! C’est ce mot qui change la réponse.' : `Le mot piège était ${keyWords}. Si on le rate, on répond à une autre question !`}</p><div class="row"><button class="btn gold" id="go" data-focus>Je réponds →</button></div>`;
    $('#go').onclick = () => showAnswer(q, false); setTimeout(() => $('#go').focus(), 30);
  });
}

/* ---- réponse selon le type ---- */
function showAnswer(q, retry) {
  const exam = RUN.mode === 'exam';
  let body = '';
  if (q.t === 'qcm') {
    RUN.cur.opts = shuffle(q.a.map((t, i) => ({ t, i })));
    body = `<div class="opts">${RUN.cur.opts.map((o, k) => `<button class="opt" data-k="${k}"><span class="n">${k + 1}</span>${esc(o.t)}</button>`).join('')}</div>`;
  } else if (q.t === 'vf') {
    body = `<div class="opts two"><button class="opt" data-v="1"><span class="n">V</span>Vrai</button><button class="opt" data-v="0"><span class="n">F</span>Faux</button></div>`;
  } else if (q.t === 'year') {
    body = `<form class="yearf" id="yf" autocomplete="off"><input id="yin" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="Ex. 1700" aria-label="Année" data-focus><button class="btn gold">Vérifier</button></form>`;
  } else if (q.t === 'order') {
    RUN.cur.pool = shuffle(q.items.map((x, i) => i)); RUN.cur.pick = [];
    body = `<div class="order"><ol class="picked" id="picked" aria-label="Ton ordre"></ol><div class="pool" id="pool"></div><div class="row"><button class="btn" id="undo">↶ Annuler</button><button class="btn gold" id="chk" disabled>Vérifier</button></div></div>`;
  } else if (q.t === 'match') {
    RUN.cur.L = shuffle(q.pairs.map((p, i) => i)); RUN.cur.R = shuffle(q.pairs.map((p, i) => i)); RUN.cur.link = {}; RUN.cur.sel = null;
    body = `<p class="sub">Touche un mot à gauche, puis sa définition à droite.</p><div class="match"><div class="mcol" id="ml"></div><div class="mcol" id="mr"></div></div><div class="row"><button class="btn gold" id="chk" disabled>Vérifier</button></div>`;
  } else if (q.t === 'sort') {
    RUN.cur.items = shuffle(q.items.map((x, i) => i)); RUN.cur.put = {};
    body = `<div class="sort">${RUN.cur.items.map(i => `<div class="srow" data-i="${i}"><span>${esc(q.items[i][0])}</span><div class="seg" role="group" aria-label="${esc(q.items[i][0])}">${q.cols.map((c, ci) => `<button data-c="${ci}" aria-pressed="false">${ci === 0 ? '👑' : '💡'} ${esc(c)}</button>`).join('')}</div></div>`).join('')}</div><div class="row"><button class="btn gold" id="chk" disabled>Vérifier</button></div>`;
  } else if (q.t === 'write') {
    RUN.cur.tries = 0;
    body = `<p class="sub">Écris comme à l’examen : des phrases complètes, avec des dates et des noms.</p><textarea id="wt" rows="6" placeholder="Écris ta réponse ici…" aria-label="Ta réponse" data-focus>${esc(RUN.cur.text || '')}</textarea><div class="row"><span class="wc" id="wc"></span><button class="btn gold" id="chk">Vérifier</button></div>`;
  }
  paint(`${head()}<div class="sheet qcard" data-qid="${q.id}">${qHead(Object.assign({}, q, { retry }), false)}${body}<div id="fb" aria-live="polite"></div></div>`, 'run');
  bindQuit(); bindEs(APP()); bindSay(APP());
  const finish = (ok, detail) => onAnswered(q, ok, detail);

  if (q.t === 'qcm') {
    const pick = k => { if (RUN.cur.done) return; const o = RUN.cur.opts[k]; const ok = o.i === q.ok;
      $$('.opt', APP()).forEach((b, j) => { b.disabled = true; if (RUN.cur.opts[j].i === q.ok && !exam) b.classList.add('good'); });
      $$('.opt', APP())[k].classList.add(exam ? 'chosen' : ok ? 'good' : 'bad'); finish(ok, o.t); };
    $$('.opt', APP()).forEach((b, k) => b.onclick = () => pick(k)); RUN.cur.key = e => { const n = +e.key; if (n >= 1 && n <= RUN.cur.opts.length) pick(n - 1); };
  } else if (q.t === 'vf') {
    const pick = v => { if (RUN.cur.done) return; const ok = v === q.ok; $$('.opt', APP()).forEach(b => { b.disabled = true; if ((b.dataset.v === '1') === q.ok && !exam) b.classList.add('good'); });
      $(`.opt[data-v="${v ? 1 : 0}"]`, APP()).classList.add(exam ? 'chosen' : ok ? 'good' : 'bad'); finish(ok, v ? 'Vrai' : 'Faux'); };
    $$('.opt', APP()).forEach(b => b.onclick = () => pick(b.dataset.v === '1')); RUN.cur.key = e => { const k = e.key.toLowerCase(); if (k === 'v') pick(true); if (k === 'f') pick(false); };
  } else if (q.t === 'year') {
    $('#yf').onsubmit = e => { e.preventDefault(); if (RUN.cur.done) return; const v = parseInt($('#yin').value, 10); if (!v) { $('#yin').focus(); return; }
      const ok = v === q.ok; $('#yin').disabled = true; $('#yin').classList.add(exam ? 'chosen' : ok ? 'good' : 'bad'); $('#yf button').disabled = true; finish(ok, String(v)); };
  } else if (q.t === 'order') {
    const draw = () => {
      $('#picked').innerHTML = RUN.cur.pick.map((i, k) => `<li><button class="chipb on" data-i="${i}"><span class="n">${k + 1}</span>${esc(q.items[i][0])}</button></li>`).join('') || '<li class="ph">Touche les éléments dans l’ordre, du plus ancien au plus récent…</li>';
      $('#pool').innerHTML = RUN.cur.pool.filter(i => !RUN.cur.pick.includes(i)).map(i => `<button class="chipb" data-i="${i}">${esc(q.items[i][0])}</button>`).join('');
      $$('#pool .chipb', APP()).forEach(b => b.onclick = () => { if (RUN.cur.done) return; RUN.cur.pick.push(+b.dataset.i); draw(); });
      $$('#picked .chipb', APP()).forEach(b => b.onclick = () => { if (RUN.cur.done) return; RUN.cur.pick = RUN.cur.pick.filter(x => x !== +b.dataset.i); draw(); });
      $('#chk').disabled = RUN.cur.pick.length !== q.items.length;
    };
    draw(); $('#undo').onclick = () => { if (RUN.cur.done) return; RUN.cur.pick.pop(); draw(); };
    $('#chk').onclick = () => { if (RUN.cur.done) return; const order = q.items.map((x, i) => i).sort((a, b) => q.items[a][1] - q.items[b][1]);
      const ok = RUN.cur.pick.every((i, k) => q.items[i][1] === q.items[order[k]][1]);
      if (!exam) $$('#picked li', APP()).forEach((li, k) => { const i = RUN.cur.pick[k]; li.classList.add(q.items[i][1] === q.items[order[k]][1] ? 'good' : 'bad'); li.querySelector('.chipb').insertAdjacentHTML('beforeend', ` <em>${q.items[i][1]}</em>`); });
      $('#undo').disabled = true; $('#chk').disabled = true; finish(ok, RUN.cur.pick.map(i => q.items[i][0]).join(' → ')); };
  } else if (q.t === 'match') {
    const COLORS = ['#e8a33d', '#5fb0e8', '#9b7be0', '#56c08a', '#e06a8f'];
    const draw = () => {
      const lk = RUN.cur.link, used = Object.values(lk);
      $('#ml').innerHTML = RUN.cur.L.map(i => { const ci = Object.keys(lk).indexOf(String(i)); return `<button class="mb ${RUN.cur.sel === i ? 'sel' : ''} ${lk[i] !== undefined ? 'on' : ''}" data-l="${i}" style="${lk[i] !== undefined ? '--c:' + COLORS[ci % 5] : ''}">${esc(q.pairs[i][0])}</button>`; }).join('');
      $('#mr').innerHTML = RUN.cur.R.map(j => { const li = Object.keys(lk).find(k => lk[k] === j); const ci = li === undefined ? -1 : Object.keys(lk).indexOf(li); return `<button class="mb r ${used.includes(j) ? 'on' : ''}" data-r="${j}" style="${ci >= 0 ? '--c:' + COLORS[ci % 5] : ''}">${esc(q.pairs[j][1])}</button>`; }).join('');
      $$('#ml .mb', APP()).forEach(b => b.onclick = () => { if (RUN.cur.done) return; const i = +b.dataset.l; if (lk[i] !== undefined) delete lk[i]; RUN.cur.sel = i; draw(); });
      $$('#mr .mb', APP()).forEach(b => b.onclick = () => { if (RUN.cur.done) return; const j = +b.dataset.r; const owner = Object.keys(lk).find(k => lk[k] === j);
        if (RUN.cur.sel === null) { if (owner !== undefined) { delete lk[owner]; draw(); } else { const m = $('#ml'); m.classList.remove('nudge'); void m.offsetWidth; m.classList.add('nudge'); } return; }
        if (owner !== undefined) delete lk[owner]; lk[RUN.cur.sel] = j; RUN.cur.sel = RUN.cur.L.find(x => lk[x] === undefined); if (RUN.cur.sel === undefined) RUN.cur.sel = null; draw(); });
      $('#chk').disabled = Object.keys(lk).length !== q.pairs.length;
    };
    RUN.cur.sel = RUN.cur.L[0]; draw();
    $('#chk').onclick = () => { if (RUN.cur.done) return; const lk = RUN.cur.link; const ok = q.pairs.every((p, i) => lk[i] === i);
      if (!exam) { $$('#ml .mb', APP()).forEach(b => { const i = +b.dataset.l; b.classList.add(lk[i] === i ? 'good' : 'bad'); }); }
      $('#chk').disabled = true; finish(ok, Object.keys(lk).map(i => q.pairs[i][0] + ' → ' + q.pairs[lk[i]][1]).join(' ; ')); };
  } else if (q.t === 'sort') {
    $$('.srow', APP()).forEach(r => $$('button', r).forEach(b => b.onclick = () => { if (RUN.cur.done) return; const i = +r.dataset.i; RUN.cur.put[i] = +b.dataset.c;
      $$('button', r).forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('#chk').disabled = Object.keys(RUN.cur.put).length !== q.items.length; }));
    $('#chk').onclick = () => { if (RUN.cur.done) return; const ok = q.items.every((x, i) => RUN.cur.put[i] === x[1]);
      if (!exam) $$('.srow', APP()).forEach(r => { const i = +r.dataset.i; r.classList.add(RUN.cur.put[i] === q.items[i][1] ? 'good' : 'bad'); });
      $$('.srow button', APP()).forEach(b => b.disabled = true); $('#chk').disabled = true;
      finish(ok, q.items.map((x, i) => x[0] + ' → ' + q.cols[RUN.cur.put[i]]).join(' ; ')); };
  } else if (q.t === 'write') {
    const wc = () => { const n = ($('#wt').value.trim().match(/\S+/g) || []).length; $('#wc').textContent = n + ' mot' + (n > 1 ? 's' : ''); };
    $('#wt').oninput = wc; wc();
    $('#chk').onclick = () => {
      const txt = $('#wt').value.trim(); RUN.cur.text = txt;
      if ((txt.match(/\S+/g) || []).length < 8) { $('#fb').innerHTML = '<p class="fb ko">Écris au moins une ou deux vraies phrases (8 mots minimum).</p>'; $('#wt').focus(); return; }
      const g = gradeWrite(q, txt); RUN.cur.tries++;
      if (exam) { $('#wt').disabled = true; $('#chk').disabled = true; RUN.cur.wpts = Math.min(4, Math.round(4 * g.found / q.min)); return finish(g.pass, txt, g); }
      writeFeedback(q, g);
    };
  }
}
function gradeWrite(q, txt) {
  const t = norm(txt); const res = q.kws.map(([lab, vars]) => ({ lab, ok: vars.some(v => t.includes(norm(v))) }));
  const found = res.filter(r => r.ok).length; return { res, found, pass: found >= q.min };
}
function writeFeedback(q, g) {
  const first = RUN.cur.tries === 1, final = g.pass || !first;
  $('#fb').innerHTML = `<div class="wres"><p class="fb ${g.pass ? 'ok' : 'ko'}">${g.pass ? `Très bien ! Tu as ${g.found} éléments importants sur ${q.kws.length}.` : `Il te manque des éléments : ${g.found} sur ${q.kws.length} (il en faut ${q.min}).`}</p>
    <ul class="checks">${g.res.map(r => `<li class="${r.ok ? 'y' : 'n'}">${r.ok ? '✓' : '✗'} ${esc(r.lab)}</li>`).join('')}</ul>
    ${final ? `<div class="model"><b>Une bonne réponse :</b><p>${esc(q.model)}</p>${esBlock(esc(q.mes))}<p class="small">Compare avec la tienne : qu’est-ce que tu ajouterais ?</p></div>
      <div class="row"><button class="btn gold" id="cont" data-focus>Continuer →</button></div>`
    : `<div class="row"><button class="btn" id="see">Voir la correction</button><button class="btn gold" id="again" data-focus>Je complète ma réponse ✍️</button></div>`}</div>`;
  bindEs($('#fb'));
  if (first) { leitner(q, g.pass); RUN.first[q.id] = g.pass; RUN.xp += g.pass ? 15 : 0; save(); beep(g.pass); }
  else if (g.pass) RUN.xp += 6;
  if (final) { RUN.cur.done = true; const qc = $('.qcard'); if (qc) qc.dataset.answered = '1'; $('#chk').disabled = true; $('#wt').readOnly = true; $('#cont').onclick = next; setTimeout(() => $('#cont').focus(), 30); }
  else {
    $('#again').onclick = () => { $('#fb').innerHTML = ''; $('#wt').focus(); };
    $('#see').onclick = () => { RUN.cur.tries = 2; writeFeedback(q, g); };
  }
}
function correctText(q) {
  if (q.t === 'qcm') return q.a[q.ok];
  if (q.t === 'vf') return q.ok ? 'Vrai' : 'Faux';
  if (q.t === 'year') return String(q.ok);
  if (q.t === 'order') return q.items.slice().sort((a, b) => a[1] - b[1]).map(x => `${x[0]} (${x[1]})`).join(' → ');
  if (q.t === 'match') return q.pairs.map(p => `${p[0]} → ${p[1]}`).join(' ; ');
  if (q.t === 'sort') return q.cols.map((c, ci) => `${c} : ${q.items.filter(x => x[1] === ci).map(x => x[0]).join(', ')}`).join(' — ');
  if (q.t === 'write') return q.model;
  return '';
}
function onAnswered(q, ok, given, g) {
  RUN.cur.done = true; RUN.cur.key = null; const qc = $('.qcard'); if (qc) qc.dataset.answered = '1';
  const first = RUN.first[q.id] === undefined;
  let gain = 0;
  if (first) { RUN.first[q.id] = ok; leitner(q, ok); if (ok) { RUN.combo++; RUN.bestCombo = Math.max(RUN.bestCombo, RUN.combo); gain = 10 * (RUN.combo >= 6 ? 3 : RUN.combo >= 3 ? 2 : 1); } else RUN.combo = 0; }
  else if (ok) gain = 4;
  RUN.xp += gain; save();
  if (RUN.mode === 'exam') { RUN.exam.push({ q, ok, given, g, pts: q.t === 'write' ? RUN.cur.wpts : ok ? 1 : 0 }); return setTimeout(next, 250); }
  beep(ok, RUN.combo);
  const qc2 = $('.qcard'), src = $('.opt.good, .opt.bad, #yin, #chk', qc2) || qc2;
  if (ok) { const [x, y] = V.fx.center(src); V.fx.burst(x, y, RUN.combo >= 3 ? 22 : 12); if (gain) V.fx.float(x, y - 10, `+${gain} ✒️`, RUN.combo >= 3 ? 'big' : '');
    if (first && (RUN.combo === 3 || RUN.combo === 6)) { V.sfx.combo(RUN.combo === 6 ? 5 : 0); setTimeout(() => V.fx.float(innerWidth / 2, innerHeight * .35, RUN.combo === 6 ? '🔥 SÉRIE ×3 !' : '🔥 SÉRIE ×2 !', 'big'), 250); } }
  else V.fx.shake(qc2);
  const hd = $('.hud'); if (hd) { const mult = RUN.combo >= 6 ? 3 : RUN.combo >= 3 ? 2 : 1; hd.innerHTML = `<span>✒️ +${RUN.xp}</span>${mult > 1 ? `<span class="combo">🔥 Série ×${mult}</span>` : RUN.combo > 0 ? `<span>🔥 ${RUN.combo}</span>` : ''}`; }
  if (!ok && !RUN.queue[RUN.i].retry && q.t !== 'write') RUN.queue.push({ q, retry: true });
  const praise = RUN.combo >= 6 ? 'Imbattable !' : RUN.combo >= 3 ? 'Quelle série !' : ['Bravo !', 'Exact !', 'Parfait !', 'Bien joué !', 'Oui !'][Math.floor(Math.random() * 5)];
  $('#fb').innerHTML = `<div class="fbx ${ok ? 'ok' : 'ko'}"><p class="fb ${ok ? 'ok' : 'ko'}">${ok ? '✓ ' + praise : '✗ Pas tout à fait.'}</p>
    ${ok ? '' : `<p class="right"><b>Bonne réponse :</b> ${esc(correctText(q))}</p>`}<p class="why">${esc(q.why)}</p>${esBlock(esc(q.wes))}
    ${!ok && q.t !== 'write' && !RUN.queue[RUN.i].retry ? '<p class="small">↻ On reviendra sur cette question à la fin.</p>' : ''}
    <div class="row"><button class="btn gold" id="cont" data-focus>Continuer →</button></div></div>`;
  bindEs($('#fb'));
  $('#cont').onclick = next; setTimeout(() => { $('#cont').focus(); $('#fb').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 40);
}
function next() { RUN.i++; showItem(); }
document.addEventListener('keydown', e => {
  if (VIEW !== 'run' || !RUN || !RUN.cur || document.querySelector('.modal')) return;
  if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (!RUN.cur.done && RUN.cur.key) RUN.cur.key(e);
});

/* ---- fin de série ---- */
function sealSvg(letter) {
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 6 C72 10 78 4 88 12 C96 18 108 20 110 32 C113 44 118 52 112 64 C108 76 114 86 104 96 C94 104 86 114 72 112 C60 112 50 118 40 110 C28 104 16 102 12 90 C8 78 2 68 8 56 C12 44 6 32 16 22 C26 12 46 4 60 6Z" fill="#a8321f" stroke="#6e1d10" stroke-width="3"/>
    <circle cx="60" cy="60" r="38" fill="none" stroke="#e8836f" stroke-width="3" opacity=".7"/><circle cx="60" cy="60" r="31" fill="#b93a25"/>
    <text x="60" y="76" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="44" fill="#f6c7b8">${letter}</text>
    <path d="M30 40 q10 -12 22 -14" stroke="#ffd8cc" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"/></svg>`;
}
function finishRun() {
  const ids = Object.keys(RUN.first), good = ids.filter(k => RUN.first[k]).length, acc = ids.length ? good / ids.length : 0;
  if (RUN.mode === 'exam') return finishExam();
  V.sfx.on = !!S.sound;
  if (RUN.mode !== 'mission') {
    RUN.xp += 15; const xp0 = S.xp; S.xp += RUN.xp; save(); beep('big'); V.fx.confetti(50);
    paint(`<div class="sheet result"><div class="big-lamp" aria-hidden="true">📬</div><h2>Courrier livré !</h2>
      <p class="stars">${good} sur ${ids.length} du premier coup. Les questions ratées reviendront demain.</p>
      <div class="tally"><span>✒️ <b id="cnt">${xp0}</b></span>${RUN.bestCombo >= 3 ? `<span>🔥 série de ${RUN.bestCombo}</span>` : ''}</div>
      <div class="row"><button class="btn gold" id="home" data-focus>Retour à la carte</button></div></div>`, 'result');
    V.fx.count($('#cnt'), xp0, S.xp, 1100); $('#home').onclick = () => home(); return rankCheck();
  }
  const m = D.MISSIONS.find(x => x.id === RUN.meta.mid), idx = D.MISSIONS.indexOf(m), c = V.CITIES[m.id];
  const stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : 1, prev = S.m[m.id] || {}, firstTime = !prev.done;
  const newStars = Math.max(0, stars - (prev.stars || 0));
  RUN.xp += (firstTime ? 30 : 10) + newStars * 10;
  S.m[m.id] = { done: 1, stars: Math.max(stars, prev.stars || 0), best: Math.max(acc, prev.best || 0), at: Date.now(), n: (prev.n || 0) + 1 };
  const xp0 = S.xp; S.xp += RUN.xp; save();
  const nextM = D.MISSIONS[idx + 1], dc = doneCount();
  const go = firstTime && nextM ? `En route vers ${V.CITIES[nextM.id].nom} ! 🐎` : firstTime && !nextM ? 'Retour à Paris pour l’examen ! 🏁' : 'Retour à la carte';
  const msg = stars === 3 ? 'Parfait ! Le Censeur n’a rien pu faire.' : stars === 2 ? 'Très bien ! Une étoile de plus en rejouant ?' : 'Étape réussie ! Rejoue-la plus tard pour gagner des étoiles.';
  paint(`<div class="sheet result"><div class="bwrap">${V.banner(m.id)}</div>
    <div class="seal" id="seal">${sealSvg(c.init)}</div>
    <h2>${firstTime ? `Sceau de ${esc(c.nom)} obtenu !` : `Étape ${idx + 1} rejouée`}</h2>
    <div class="bigstars" aria-label="${stars} étoile${stars > 1 ? 's' : ''} sur 3">${[0, 1, 2].map(k => `<i data-k="${k}">★</i>`).join('')}</div>
    <p class="stars">${esc(msg)}</p>
    <div class="tally"><span>✒️ <b id="cnt">${xp0}</b></span><span>✅ ${good}/${ids.length} du premier coup</span>${RUN.bestCombo >= 3 ? `<span>🔥 série de ${RUN.bestCombo}</span>` : ''}</div>
    ${dc === 2 && m.id === 'm2' && firstTime ? '<p class="fb ok">✂️ Nouveau : le Défi du Censeur est ouvert !</p>' : ''}
    ${dc === 6 && firstTime ? '<p class="fb ok">📝 Les six sceaux sont à toi : l’examen blanc t’attend à Paris !</p>' : ''}
    <div class="teach"><b>🗣️ Le défi du colporteur</b><p>Explique à quelqu’un chez toi, <b>en 3 phrases et sans regarder</b>, ce que tu viens d’apprendre. Expliquer, c’est la meilleure façon de retenir !</p>${esBlock('Explica a alguien en casa, <b>en 3 frases y sin mirar</b>, lo que acabas de aprender. ¡Explicar es la mejor manera de recordar!')}</div>
    <div class="row center"><button class="btn gold big-cta" id="home" data-focus>${go}</button></div></div>`, 'result');
  bindEs(APP());
  const reduce = V.reduce();
  setTimeout(() => { const sl = $('#seal'); if (sl) { sl.classList.add('stamp'); V.sfx.stamp(); setTimeout(() => { const [x, y] = V.fx.center(sl); V.fx.burst(x, y, 26, ['#a8321f', '#e8836f', '#f2b84b']); }, 300); } }, reduce ? 0 : 350);
  [0, 1, 2].forEach(k => setTimeout(() => { const st = $(`.bigstars i[data-k="${k}"]`); if (st && k < stars) { st.classList.add('on'); V.sfx.star(k); } }, reduce ? 0 : 1000 + k * 380));
  setTimeout(() => { V.fx.count($('#cnt'), xp0, S.xp, 1200); V.sfx.coin(); if (stars === 3 || (firstTime && !nextM)) V.fx.confetti(110); if (firstTime) beep('big'); }, reduce ? 0 : 1000 + stars * 380 + 200);
  $('#home').onclick = () => { if (firstTime && nextM) home({ travel: { from: m.id, to: nextM.id } }); else home({ confetti: firstTime && !nextM }); };
  rankCheck(2200);
}
/* subida de rango: una ventana de celebración */
function rankCheck(delay) {
  const r = rank(S.xp); if (!RUN || r[2] === RUN.rank0) return; RUN.rank0 = r[2];
  setTimeout(() => { V.sfx.fanfare(); V.fx.confetti(70);
    modal(`<div class="rankup"><h2>Nouveau rang !</h2><div class="rbig" aria-hidden="true">${r[1]}</div><p><b>${esc(r[2])}</b></p>${esBlock('Nuevo rango: <b>' + esc(r[3]) + '</b>')}<p class="small">Ta lumière grandit : continue à faire circuler les idées !</p></div>`, [{ t: 'Super !', cls: 'gold' }]); }, delay || 600);
}

/* ================================================================ EXAMEN BLANC */
function startExam() {
  if (!examOpen()) return route('locked-exam');
  const per = { m1: 3, m2: 3, m3: 3, m4: 2, m5: 3, m6: 2 };
  let qs = [];
  D.MISSIONS.forEach(m => { qs = qs.concat(shuffle(m.qs.filter(q => q.t !== 'write')).slice(0, per[m.id])); });
  const writes = D.MISSIONS.map(m => m.qs.find(q => q.t === 'write'));
  const w = writes.slice().sort((a, b) => ((S.cards[a.id] || { b: 0 }).b - (S.cards[b.id] || { b: 0 }).b) || (Math.random() - 0.5))[0];
  modal(`<h2>📝 Examen blanc</h2><p>16 questions (1 point chacune) et une rédaction (4 points) : <b>une note sur 20</b>, comme en classe.</p><p>Pas de correction pendant l’examen : tout est expliqué à la fin. Prends ton temps et <b>lis chaque question jusqu’au bout</b>.</p>${esBlock('16 preguntas (1 punto cada una) y una redacción (4 puntos): <b>una nota sobre 20</b>. No hay corrección durante el examen: todo se explica al final.')}`,
    [{ t: 'Plus tard' }, { t: 'Commencer', cls: 'gold', fn: () => startRun('exam', shuffle(qs).concat([w]), {}) }]);
}
function finishExam() {
  const pts = RUN.exam.reduce((a, x) => a + (x.pts || 0), 0), note = Math.min(20, pts);
  S.exam.push({ at: Date.now(), note }); RUN.xp += note * 3; S.xp += RUN.xp; save(); beep('big'); if (note >= 16) V.fx.confetti(140); rankCheck(1500);
  const wrong = RUN.exam.filter(x => x.q.t === 'write' ? x.pts < 4 : !x.ok);
  const msg = note >= 16 ? 'Excellent ! Tu es prêt·e pour le vrai contrôle.' : note >= 12 ? 'Bien ! Revois les erreurs ci-dessous, puis refais la révision du jour.' : 'Pas de panique : revois les erreurs, refais les missions où tu as le moins d’étoiles, et retente demain.';
  paint(`<div class="sheet result exam">
    <h2>Examen blanc</h2><p class="note"><b>${note}</b>/20</p><p>${esc(msg)}</p><p class="xpg">+${RUN.xp} ✒️ plumes</p>
    ${wrong.length ? `<h3>À revoir (${wrong.length})</h3><ol class="corr">${wrong.map(x => `<li><p class="cq">${esc(x.q.q)}</p>
      ${x.q.t === 'write' ? `<p class="small">Rédaction : ${x.pts}/4 · éléments présents ${x.g ? x.g.found : 0}/${x.q.kws.length}</p><ul class="checks">${(x.g ? x.g.res : []).map(r => `<li class="${r.ok ? 'y' : 'n'}">${r.ok ? '✓' : '✗'} ${esc(r.lab)}</li>`).join('')}</ul>` : `<p class="small">Ta réponse : ${esc(x.given)}</p>`}
      <p class="right"><b>${x.q.t === 'write' ? 'Une bonne réponse' : 'Bonne réponse'} :</b> ${esc(correctText(x.q))}</p><p class="why">${esc(x.q.why || '')}</p></li>`).join('')}</ol>` : '<p class="fb ok">Aucune erreur. Bravo !</p>'}
    <div class="row"><button class="btn gold" id="home" data-focus>Retour à la carte</button></div></div>`, 'result');
  $('#home').onclick = () => home();
}

/* ================================================================ DÉFI DU CENSEUR */
function censeur() {
  VIEW = 'cens';
  paint(`<div class="sheet cens">
    <div class="shead"><button class="x" id="quit" aria-label="Retour">✕</button><div><small>Défi</small><h2>✂️ Le Censeur</h2></div></div>
    <p>Le Censeur affirme des choses… <b>vraies ou fausses ?</b> Tu as <b>60 secondes</b>. Chaque bonne réponse le fait reculer ; 5 d’affilée = bonus !</p>
    ${esBlock('El Censor afirma cosas… ¿verdaderas o falsas? Tienes <b>60 segundos</b>. Cada respuesta correcta lo hace retroceder; ¡5 seguidas = bonus!')}
    <p class="small">Sur ordinateur : touche ← pour Vrai et → pour Faux.</p>
    ${S.cens.best ? `<p>Ton record : <b>${S.cens.best}</b></p>` : ''}
    <div class="row"><button class="btn gold" id="go" data-focus>Je relève le défi !</button></div></div>`, 'cens');
  bindEs(APP()); $('#quit').onclick = () => home(); $('#go').onclick = censRun;
}
function censRun() {
  VIEW = 'cens';
  const pool = shuffle(D.CENSEUR.map((x, i) => i)); let k = 0, score = 0, streak = 0, t = 60, lock = false; const errs = [];
  paint(`<div class="sheet cens play"><div class="chud"><span class="timer" id="tm" role="timer" aria-live="off">60</span><span class="sc">Score <b id="sc">0</b></span><span class="stk" id="stk"></span></div>
    <div class="cstate" id="cs" aria-live="polite"><p class="cq" id="cq"></p><p class="es" id="ces" lang="es" ${S.esMode === 'toujours' ? '' : 'hidden'}></p></div>
    <div class="opts two big"><button class="opt" id="bv"><span class="n">←</span>Vrai</button><button class="opt" id="bf"><span class="n">→</span>Faux</button></div>
    ${S.esMode === 'demande' ? '<button class="esbtn" id="cesb" lang="es">ES · Ayuda en español</button>' : ''}</div>`, 'cens');
  const show = () => { const i = pool[k % pool.length]; $('#cq').textContent = D.CENSEUR[i][0]; $('#ces').textContent = D.CENSEUR_ES[i]; $('#cs').className = 'cstate'; };
  if ($('#cesb')) $('#cesb').onclick = () => { $('#ces').hidden = !$('#ces').hidden; if (!$('#ces').hidden) S.esUsed++; };
  const ans = v => {
    if (lock || t <= 0) return; const i = pool[k % pool.length], ok = D.CENSEUR[i][1] === v;
    if (ok) { score++; streak++; if (streak % 5 === 0) { score++; $('#stk').textContent = '🔥 bonus !'; } else $('#stk').textContent = streak > 1 ? '🔥 ' + streak : ''; beep(true); $('#cs').className = 'cstate good'; }
    else { streak = 0; $('#stk').textContent = ''; errs.push(i); beep(false); $('#cs').className = 'cstate bad'; $('#cq').textContent = `${D.CENSEUR[i][1] ? 'VRAI' : 'FAUX'} : ${D.CENSEUR[i][0]}`; }
    $('#sc').textContent = score; k++; lock = true; setTimeout(() => { lock = false; if (t > 0) show(); }, ok ? 280 : 1300);
  };
  $('#bv').onclick = () => ans(true); $('#bf').onclick = () => ans(false);
  const key = e => { if (e.key === 'ArrowLeft') ans(true); if (e.key === 'ArrowRight') ans(false); };
  document.addEventListener('keydown', key);
  show();
  const iv = setInterval(() => {
    if (VIEW !== 'cens' || !$('#tm')) { clearInterval(iv); document.removeEventListener('keydown', key); return; }
    t--; $('#tm').textContent = t; if (t <= 10) $('#tm').classList.add('low');
    if (t <= 0) { clearInterval(iv); document.removeEventListener('keydown', key); censEnd(score, errs); }
  }, 1000);
}
function censEnd(score, errs) {
  const rec = score > S.cens.best; S.cens.best = Math.max(S.cens.best, score); S.cens.plays++; S.xp += score * 2; save(); beep('big');
  const uniq = Array.from(new Set(errs));
  paint(`<div class="sheet result cens">
    <h2>${score >= 15 ? 'Le Censeur s’enfuit !' : score >= 8 ? 'Le Censeur recule !' : 'Le Censeur résiste…'}</h2>
    <p class="note"><b>${score}</b> points${rec ? ' · nouveau record ! 🏆' : ''}</p><p class="xpg">+${score * 2} ✒️ plumes</p>
    ${uniq.length ? `<h3>Les pièges à retenir</h3><ul class="corr">${uniq.map(i => `<li><b>${D.CENSEUR[i][1] ? 'VRAI' : 'FAUX'}</b> : ${esc(D.CENSEUR[i][0])}</li>`).join('')}</ul>` : '<p class="fb ok">Aucune erreur !</p>'}
    <div class="row"><button class="btn" id="again">Rejouer</button><button class="btn gold" id="home" data-focus>Retour</button></div></div>`, 'result');
  $('#again').onclick = censRun; $('#home').onclick = () => home();
}

/* ================================================================ FICHE */
function fiche() {
  VIEW = 'fiche'; const F = D.FICHE;
  paint(`<div class="sheet fiche">
    <div class="shead"><button class="x" id="quit" aria-label="Retour">✕</button><div><small>Tout le cours</small><h2>📜 Ma fiche · L’Europe des Lumières</h2></div><button class="btn small" id="print">🖨️ Imprimer</button></div>
    <h3>1. Définition</h3><p class="def">${esc(F.definition)}</p>
    <h3>2. Chronologie</h3><table><thead><tr><th>Qui / quoi</th><th>Dates</th><th>À retenir</th></tr></thead><tbody>${F.chrono.map(r => `<tr><td><b>${esc(r[0])}</b></td><td class="nw">${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table>
    <p class="small">Repère : Voltaire et Rousseau meurent la même année, en 1778.</p>
    <h3>3. La vie de Voltaire</h3><table><tbody>${F.voltaire.map(r => `<tr><td class="nw"><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table>
    <h3>4. Vocabulaire</h3><dl class="voc">${F.vocab.map(v => `<div><dt>${esc(v[0])}</dt><dd>${esc(v[1])}${S.esMode !== 'non' ? `<span class="es" lang="es">${esc(v[2])}</span>` : ''}</dd></div>`).join('')}</dl>
    <h3>5. Les idées des philosophes</h3><table><tbody>${F.idees.map(r => `<tr><td class="nw"><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table>
    <h3>6. La diffusion des idées</h3><p>${esc(F.diffusion)}</p>
    <h3>7. Monarchie absolue ↔ Lumières</h3><table class="cmp"><thead><tr><th>👑 Monarchie absolue</th><th>💡 Lumières</th></tr></thead><tbody>${F.tableau.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table>
    <div class="row noprint"><button class="btn gold" id="home">Retour à la carte</button></div></div>`, 'fiche');
  $('#quit').onclick = () => home(); $('#home').onclick = () => home(); $('#print').onclick = () => window.print();
}

/* ================================================================ PLAN */
function plan() {
  VIEW = 'plan';
  const doneDay = j => { const need = { 1: ['m1', 'm2'], 2: ['m3'], 3: ['m4'], 4: ['m5'], 5: ['m6'] }[j]; if (need) return need.every(id => S.m[id] && S.m[id].done); if (j === 6) return S.cens.plays > 0; if (j === 7) return S.exam.length > 0; return false; };
  paint(`<div class="sheet plan">
    <div class="shead"><button class="x" id="quit" aria-label="Retour">✕</button><div><small>Avant l’examen</small><h2>🗓️ Mon plan sur 7 jours</h2></div></div>
    <p>Mieux vaut <b>15 minutes chaque jour</b> qu’une heure la veille : le cerveau retient ce qu’on revoit plusieurs fois, à quelques jours d’écart.</p>
    ${esBlock('Mejor <b>15 minutos cada día</b> que una hora la víspera: el cerebro retiene lo que se repasa varias veces, con unos días de separación.')}
    <ol class="days">${D.PLAN.map(p => `<li class="${doneDay(p.j) ? 'done' : ''}"><span class="dn">J${p.j}</span><div><b>${esc(p.fr)}</b>${esBlock(esc(p.es))}</div><span class="ck" aria-label="${doneDay(p.j) ? 'fait' : 'à faire'}">${doneDay(p.j) ? '✅' : '⬜'}</span></li>`).join('')}</ol>
    <p class="small">Chaque jour : commence par la <b>Révision du jour</b> si elle apparaît, puis fais la mission prévue.</p>
    <div class="row"><button class="btn gold" id="home">Retour</button></div></div>`, 'plan');
  bindEs(APP()); $('#quit').onclick = () => home(); $('#home').onclick = () => home();
}

/* ================================================================ PARENTS */
const PT = {
  es: { t: 'Para padres', intro: 'Cómo va el repaso de «L’Europe des Lumières» (Historia, 4e). El contenido está en francés, como en el examen; las ayudas en español son opcionales.',
    miss: 'Misiones', comp: 'Dominio por apartado de la ficha', time: 'Tiempo de estudio', days: 'Días con estudio', total: 'Total', kw: 'Lectura atenta (palabra clave)', kwT: 'Antes de algunas preguntas tiene que tocar la palabra clave. Mide si lee la pregunta hasta el final.',
    weak: 'Preguntas que más le cuestan', exam: 'Exámenes de prueba', cens: 'Desafío del Censor (récord)', es: 'Ayudas en español usadas', none: 'Aún no hay datos.', print: 'Imprimir', back: 'Volver',
    tips: 'Cómo ayudarle', tipsL: ['Pídele que te explique en 3 frases lo que ha aprendido, sin mirar (aunque no domines el tema, puedes seguirlo con la ficha delante).', 'Mejor 15 minutos cada día que una hora la víspera. Empezad siempre por el «Repaso del día» si aparece.', 'La víspera: releer la ficha y hacer el Desafío del Censor. Nada nuevo.', 'Si se equivoca por no leer bien, señálalo con calma: es una habilidad que se entrena.'],
    mastery: 'dominado', ofq: 'preguntas', note: 'nota', min: 'min', stars: 'estrellas', reset: 'Borrar el progreso', resetQ: '¿Borrar todo el progreso de este juego en este aparato? No se puede deshacer.', yes: 'Sí, borrar', no: 'Cancelar' },
  fr: { t: 'Espace parents', intro: 'Où en est la révision de « L’Europe des Lumières » (Histoire, 4e).',
    miss: 'Missions', comp: 'Maîtrise par partie de la fiche', time: 'Temps de travail', days: 'Jours de travail', total: 'Total', kw: 'Lecture attentive (mot-clé)', kwT: 'Avant certaines questions, il faut toucher le mot-clé : cela montre si la question est lue jusqu’au bout.',
    weak: 'Questions les plus difficiles', exam: 'Examens blancs', cens: 'Défi du Censeur (record)', es: 'Aides en espagnol utilisées', none: 'Pas encore de données.', print: 'Imprimer', back: 'Retour',
    tips: 'Comment l’aider', tipsL: ['Demandez-lui d’expliquer en 3 phrases, sans regarder, ce qu’il ou elle vient d’apprendre.', 'Mieux vaut 15 minutes par jour qu’une heure la veille. Commencer par la « Révision du jour » quand elle apparaît.', 'La veille : relire la fiche et faire le Défi du Censeur. Rien de nouveau.', 'Si l’erreur vient d’une lecture trop rapide, le signaler calmement : cela s’entraîne.'],
    mastery: 'maîtrisé', ofq: 'questions', note: 'note', min: 'min', stars: 'étoiles', reset: 'Effacer la progression', resetQ: 'Effacer toute la progression de ce jeu sur cet appareil ? C’est définitif.', yes: 'Oui, effacer', no: 'Annuler' }
};
function parents() {
  VIEW = 'parents'; const T = PT[S.pl] || PT.es; const L = S.pl === 'fr' ? 'fr' : 'es';
  const comp = D.COMPS.map(c => {
    const qs = Object.values(ALLQ).filter(q => q.c === c.id), seen = qs.filter(q => S.cards[q.id]);
    const score = qs.length ? qs.reduce((a, q) => a + (S.cards[q.id] ? Math.min(S.cards[q.id].b, 3) / 3 : 0), 0) / qs.length : 0;
    return { c, pct: Math.round(score * 100), seen: seen.length, n: qs.length };
  });
  const weak = Object.keys(S.cards).filter(id => ALLQ[id] && S.cards[id].ko > 0).sort((a, b) => (S.cards[b].ko - S.cards[b].ok * 0.5) - (S.cards[a].ko - S.cards[a].ok * 0.5)).slice(0, 6);
  const days = Object.keys(S.days).sort(), tot = days.reduce((a, d) => a + S.days[d], 0);
  const kwn = S.kw.ok + S.kw.ko;
  paint(`<div class="sheet parents" lang="${L}">
    <div class="shead"><button class="x" id="quit" aria-label="${T.back}">✕</button><div><small>Le Colporteur des Lumières</small><h2>👨‍👩‍👦 ${T.t}</h2></div><button class="btn small" id="print">🖨️ ${T.print}</button></div>
    <p>${T.intro}</p>
    <div class="kpis"><div><b>${doneCount()}/6</b><span>${T.miss}</span></div><div><b>${Math.round(tot / 60)} ${T.min}</b><span>${T.time}</span></div><div><b>${days.filter(d => S.days[d] >= 60).length}</b><span>${T.days}</span></div><div><b>${S.exam.length ? S.exam[S.exam.length - 1].note + '/20' : '—'}</b><span>${T.exam}</span></div></div>
    <h3>${T.comp}</h3><ul class="bars">${comp.map(x => `<li><span>${esc(x.c[L])}</span><div class="pb"><i style="width:${x.pct}%"></i></div><b>${x.pct}%</b></li>`).join('')}</ul>
    <h3>${T.miss}</h3><ul class="mlist">${D.MISSIONS.map((m, i) => { const st = S.m[m.id]; return `<li>${i + 1}. ${esc(L === 'fr' ? m.titre : m.es)} — ${st ? '★'.repeat(st.stars) + '☆'.repeat(3 - st.stars) + ' · ' + Math.round(st.best * 100) + '%' : '—'}</li>`; }).join('')}</ul>
    <h3>${T.kw}</h3><p>${kwn ? `<b>${Math.round(100 * S.kw.ok / kwn)}%</b> (${S.kw.ok}/${kwn})` : T.none} <span class="small">${T.kwT}</span></p>
    <h3>${T.weak}</h3>${weak.length ? `<ol>${weak.map(id => `<li>${esc(ALLQ[id].q)}<br><span class="small">${esc(ALLQ[id].es)} · ✗ ${S.cards[id].ko} · ✓ ${S.cards[id].ok}</span></li>`).join('')}</ol>` : `<p>${T.none}</p>`}
    <h3>${T.exam}</h3><p>${S.exam.length ? S.exam.map(e => `${new Date(e.at).toLocaleDateString(L === 'fr' ? 'fr-FR' : 'es-ES')} : <b>${e.note}/20</b>`).join(' · ') : T.none}</p>
    <p>${T.cens}: <b>${S.cens.best || 0}</b> · ${T.es}: <b>${S.esUsed}</b></p>
    <h3>${T.days}</h3><p class="small">${days.length ? days.slice(-10).map(d => `${d.slice(8)}/${d.slice(5, 7)} : ${Math.round(S.days[d] / 60)} ${T.min}`).join(' · ') : T.none}</p>
    <h3>${T.tips}</h3><ul>${T.tipsL.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <div class="row noprint"><button class="btn" id="lang">${L === 'fr' ? 'Ver en español' : 'Voir en français'}</button><button class="btn danger" id="reset">${T.reset}</button><button class="btn gold" id="home">${T.back}</button></div></div>`, 'parents');
  $('#quit').onclick = () => home(); $('#home').onclick = () => home(); $('#print').onclick = () => window.print();
  $('#lang').onclick = () => { S.pl = L === 'fr' ? 'es' : 'fr'; save(); parents(); };
  $('#reset').onclick = () => modal(`<p>${T.resetQ}</p>`, [{ t: T.no }, { t: T.yes, cls: 'danger', fn: () => { const pl = S.pl; S = nouveau(); S.pl = pl; S.intro = true; save(); home(); } }]);
}

/* ================================================================ RÉGLAGES */
function settings() {
  const m = modal(`<h2>⚙️ Réglages</h2>
    <p><b>Aide en espagnol</b> <span class="small">(Ayuda en español)</span></p>
    <div class="seg" id="esm">${[['demande', 'À la demande'], ['toujours', 'Toujours visible'], ['non', 'Désactivée']].map(([v, t]) => `<button data-v="${v}" aria-pressed="${S.esMode === v}">${t}</button>`).join('')}</div>
    <p><b>Bruitages</b></p><div class="seg" id="snd"><button data-v="1" aria-pressed="${S.sound}">Activés</button><button data-v="0" aria-pressed="${!S.sound}">Coupés</button></div>
    <p><b>Musique</b></p><div class="seg" id="mz"><button data-v="1" aria-pressed="${!!S.music}">Activée</button><button data-v="0" aria-pressed="${!S.music}">Coupée</button></div>
    <p class="small">La progression est enregistrée sur cet appareil. · Version 2.0 beta</p>`, [{ t: 'Revoir la présentation', fn: cover }, { t: 'Fermer', cls: 'gold', fn: home }]);
  $$('#esm button', m).forEach(b => b.onclick = () => { S.esMode = b.dataset.v; save(); $$('#esm button', m).forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
  $$('#snd button', m).forEach(b => b.onclick = () => { S.sound = b.dataset.v === '1'; V.sfx.on = S.sound; save(); $$('#snd button', m).forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
  $$('#mz button', m).forEach(b => b.onclick = () => { S.music = b.dataset.v === '1'; save(); musicSync(); $$('#mz button', m).forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
}

/* ================================================================ départ */
window.addEventListener('storage', e => { if (e.key === KEY && VIEW === 'home') { S = load(); home(); } });
window.__LUM = { get S() { return S; }, set S(v) { S = v; }, route, home, ALLQ, D, gradeWrite, norm, chunkKeys, KEY, save, load: () => { S = load(); } };
if (S.intro) home(); else cover();
})();
