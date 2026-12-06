/* =====================================================================
   Le Colporteur des Lumières · illustrations (SVG dessinés à la main, sans images externes)
   - LUM_ART.scene(lit, opts) : la rue de Paris la nuit, ses 6 lanternes (allumées selon la progression),
     les toits, Notre-Dame, la lune et le colporteur avec son sac de livres.
   - LUM_ART.colporteur(), LUM_ART.censeur() : les deux personnages.
   - LUM_ART.vignette(n) : les images de la présentation.
   ===================================================================== */
window.LUM_ART = (function () {
'use strict';
let uid = 0;
const rnd = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

/* -------- le colporteur : tricorne, manteau, sac à dos plein de livres, bâton -------- */
function colporteur(x, y, s, id) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="colp">
    <g class="walk">
      <path d="M92 196 L84 248 L72 252 L72 258 L96 258 L98 200Z" fill="#0b0f1d"/>
      <path d="M110 196 L124 246 L120 258 L144 258 L142 252 L132 246 L118 198Z" fill="#0b0f1d"/>
    </g>
    <rect x="118" y="86" width="52" height="84" rx="7" fill="#5a3a22" stroke="#0b0f1d" stroke-width="4"/>
    <rect x="124" y="72" width="12" height="20" fill="#b5442f" stroke="#0b0f1d" stroke-width="2.5"/>
    <rect x="137" y="66" width="12" height="26" fill="#2f6aa8" stroke="#0b0f1d" stroke-width="2.5"/>
    <rect x="150" y="76" width="12" height="16" fill="#2c7d50" stroke="#0b0f1d" stroke-width="2.5"/>
    <path d="M122 112h44M122 140h44" stroke="#0b0f1d" stroke-width="3"/>
    <path d="M70 108 Q100 96 128 108 L140 204 Q100 214 60 204Z" fill="#1c2747" stroke="#0b0f1d" stroke-width="4" stroke-linejoin="round"/>
    <path d="M100 104 L100 204" stroke="#0b0f1d" stroke-width="2" opacity=".6"/>
    <circle cx="96" cy="136" r="2.5" fill="#e9c46a"/><circle cx="96" cy="152" r="2.5" fill="#e9c46a"/><circle cx="96" cy="168" r="2.5" fill="#e9c46a"/>
    <path d="M74 118 Q60 160 66 178" stroke="#1c2747" stroke-width="16" stroke-linecap="round" fill="none"/>
    <path d="M74 118 Q60 160 66 178" stroke="#0b0f1d" stroke-width="20" stroke-linecap="round" fill="none" opacity=".25"/>
    <path d="M64 176 L44 258" stroke="#6b4a2c" stroke-width="6" stroke-linecap="round"/>
    <circle cx="66" cy="178" r="8" fill="#e8b98f" stroke="#0b0f1d" stroke-width="3"/>
    <path d="M86 100 Q96 108 108 100" fill="#f1e6cf" stroke="#0b0f1d" stroke-width="2.5"/>
    <circle cx="97" cy="82" r="17" fill="#e8b98f" stroke="#0b0f1d" stroke-width="4"/>
    <circle cx="91" cy="82" r="2.2" fill="#0b0f1d"/><path d="M86 90 Q90 93 94 90" stroke="#0b0f1d" stroke-width="2" fill="none"/>
    <path d="M70 72 Q97 46 126 70 Q110 62 97 66 Q84 62 70 72Z" fill="#141a30" stroke="#0b0f1d" stroke-width="4" stroke-linejoin="round"/>
    <path d="M70 72 Q97 78 126 70" stroke="#e9c46a" stroke-width="2.5" fill="none"/>
  </g></g>`;
}

/* -------- le Censeur : grand, perruque, manteau noir, énormes ciseaux -------- */
function censeur(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})" class="cens-fig">
    <path d="M70 250 L78 120 Q100 104 122 120 L132 250Z" fill="#1a0f14" stroke="#0b0f1d" stroke-width="4" stroke-linejoin="round"/>
    <path d="M86 126 L100 250 L114 126" fill="#3a1820" stroke="#0b0f1d" stroke-width="2"/>
    <path d="M92 112 Q100 122 108 112" fill="#f1e6cf" stroke="#0b0f1d" stroke-width="2.5"/>
    <path d="M78 74 Q66 96 72 116 Q78 104 84 100Z M122 74 Q134 96 128 116 Q122 104 116 100Z" fill="#d9d3c4" stroke="#0b0f1d" stroke-width="3"/>
    <circle cx="100" cy="88" r="20" fill="#d8b7a0" stroke="#0b0f1d" stroke-width="4"/>
    <path d="M80 82 Q100 56 120 82 Q112 70 100 70 Q88 70 80 82Z" fill="#d9d3c4" stroke="#0b0f1d" stroke-width="3"/>
    <path d="M88 86 l7 3 M112 86 l-7 3" stroke="#0b0f1d" stroke-width="3" stroke-linecap="round"/>
    <circle cx="93" cy="92" r="2.2" fill="#0b0f1d"/><circle cx="107" cy="92" r="2.2" fill="#0b0f1d"/>
    <path d="M92 102 Q100 98 108 102" stroke="#0b0f1d" stroke-width="2.5" fill="none"/>
    <path d="M122 132 Q148 150 150 168" stroke="#1a0f14" stroke-width="16" stroke-linecap="round" fill="none"/>
    <g transform="translate(150 168) rotate(-30)">
      <circle cx="-10" cy="10" r="11" fill="none" stroke="#c9ced8" stroke-width="5"/><circle cx="12" cy="12" r="11" fill="none" stroke="#c9ced8" stroke-width="5"/>
      <path d="M-2 0 L52 -46 L56 -40 L6 4Z M4 2 L62 -26 L62 -19 L10 8Z" fill="#e2e6ee" stroke="#0b0f1d" stroke-width="2.5" stroke-linejoin="round"/>
    </g>
  </g>`;
}

function lantern(x, y, lit, i, p, ignite) {
  return `<g class="post ${lit ? 'on' : ''} ${ignite ? 'ignite' : ''}" style="--d:${(i * 0.37).toFixed(2)}s">
    ${lit ? `<ellipse cx="${x}" cy="${y + 196}" rx="70" ry="13" fill="url(#${p}pool)"/><circle cx="${x}" cy="${y + 24}" r="62" fill="url(#${p}halo)" class="halo"/>` : ''}
    <rect x="${x - 3.5}" y="${y + 40}" width="7" height="156" fill="#0b0f1d"/>
    <path d="M${x - 14} ${y + 196} h28 l-4 -8 h-20z" fill="#0b0f1d"/>
    <path d="M${x} ${y + 40} q0 -6 16 -6" stroke="#0b0f1d" stroke-width="3" fill="none"/>
    <path d="M${x - 15} ${y + 4} L${x + 15} ${y + 4} L${x + 11} ${y + 38} L${x - 11} ${y + 38}Z" fill="${lit ? '#ffd36e' : '#2a3352'}" stroke="#0b0f1d" stroke-width="3" stroke-linejoin="round"/>
    ${lit ? `<ellipse cx="${x}" cy="${y + 24}" rx="4.5" ry="8" fill="#fffbe6" class="flame"/>` : ''}
    <path d="M${x} ${y + 4} V${y + 38}" stroke="#0b0f1d" stroke-width="1.5" opacity=".6"/>
    <path d="M${x - 18} ${y + 4} L${x} ${y - 10} L${x + 18} ${y + 4}Z" fill="#0b0f1d"/>
    <circle cx="${x}" cy="${y - 13}" r="3.5" fill="#0b0f1d"/>
    <text x="${x}" y="${y + 70}" text-anchor="middle" class="pn">${i + 1}</text>
  </g>`;
}

/* -------- la grande scène : rue de Paris, 1750 -------- */
function scene(lit, opts) {
  opts = opts || {}; const p = 'ls' + (++uid) + '-'; const R = rnd(42); const dawn = Math.max(0, Math.min(6, lit)) / 6;
  let stars = ''; for (let i = 0; i < 70; i++) stars += `<circle cx="${(R() * 1000).toFixed(0)}" cy="${(R() * 250).toFixed(0)}" r="${[0.9, 1.2, 1.6, 2.1][Math.floor(R() * 4)]}" style="--d:${(R() * 4).toFixed(2)}s" class="tw"/>`;
  // toits du fond (gris bleu) et maisons de devant (noires) avec fenêtres
  const far = [], near = []; let x = -20;
  while (x < 1020) { const w = 50 + R() * 60, h = 70 + R() * 70; far.push(`M${x.toFixed(0)} 360 V${(360 - h).toFixed(0)} l${(w * 0.18).toFixed(0)} -16 h${(w * 0.64).toFixed(0)} l${(w * 0.18).toFixed(0)} 16 V360Z`); x += w; }
  let wins = ''; x = -30;
  while (x < 1030) {
    const w = 80 + R() * 70, h = 110 + R() * 70, top = 430 - h;
    near.push(`M${x.toFixed(0)} 440 V${top.toFixed(0)} L${(x + w * 0.15).toFixed(0)} ${(top - 26).toFixed(0)} H${(x + w * 0.85).toFixed(0)} L${(x + w).toFixed(0)} ${top.toFixed(0)} V440Z`);
    near.push(`M${(x + w * 0.62).toFixed(0)} ${(top - 26).toFixed(0)} v-18 h12 v18Z`);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const wx = x + w * (0.18 + c * 0.26), wy = top + 14 + r * 34; if (wy > 410) continue;
      const on = R() < 0.18 + dawn * 0.45;
      wins += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="${(w * 0.14).toFixed(0)}" height="20" rx="2" fill="${on ? '#ffcf6b' : '#1b2340'}" ${on ? 'class="win"' : ''}/>`;
    }
    x += w + 6;
  }
  const posts = [250, 350, 450, 550, 650, 750].map((px, i) => lantern(px, 260, i < lit, i, p, i === opts.ignite)).join('');
  return `<svg class="scene-svg" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${opts.label || 'Une rue de Paris la nuit, en 1750, avec six lanternes'}">
  <defs>
    <linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1226"/><stop offset=".6" stop-color="#1d2a55"/><stop offset="1" stop-color="#3a3f6e"/></linearGradient>
    <linearGradient id="${p}dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6c87c4" stop-opacity="0"/><stop offset=".7" stop-color="#f2a65a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity=".8"/></linearGradient>
    <radialGradient id="${p}halo"><stop offset="0" stop-color="#ffd98a" stop-opacity=".75"/><stop offset=".45" stop-color="#ffb84b" stop-opacity=".22"/><stop offset="1" stop-color="#ffb84b" stop-opacity="0"/></radialGradient>
    <radialGradient id="${p}pool"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
    <radialGradient id="${p}moon"><stop offset=".6" stop-color="#fff6d8"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient>
    <linearGradient id="${p}road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232a44"/><stop offset="1" stop-color="#11162a"/></linearGradient>
    <pattern id="${p}cob" width="34" height="14" patternUnits="userSpaceOnUse"><path d="M0 13 H34 M17 0 V13 M0 0 V0" stroke="#2c3556" stroke-width="2" fill="none"/></pattern>
  </defs>
  <rect width="1000" height="560" fill="url(#${p}sky)"/>
  <rect width="1000" height="560" fill="url(#${p}dawn)" opacity="${(dawn * 0.9).toFixed(2)}"/>
  <g fill="#fffbe6" class="stars" opacity="${(1 - dawn * 0.6).toFixed(2)}">${stars}</g>
  <circle cx="842" cy="96" r="58" fill="url(#${p}moon)" opacity=".5"/><circle cx="842" cy="96" r="34" fill="#fff6d8"/><circle cx="858" cy="86" r="30" fill="#18224a" opacity="${(0.92 - dawn * 0.5).toFixed(2)}"/>
  <path d="${far.join(' ')}" fill="#2b3563" opacity=".9"/>
  <g fill="#232c55"><path d="M560 360 V222 H598 V196 h6 V180 h6 v16 h6 V222 H636 V360Z M660 360 V222 H698 V196 h6 V180 h6 v16 h6 V222 H736 V360Z M636 360 V262 Q648 232 660 262 V360Z"/><circle cx="648" cy="290" r="10" fill="#3a4680"/></g>
  <path d="${near.join(' ')}" fill="#0e1328"/>
  ${wins}
  <rect y="436" width="1000" height="124" fill="url(#${p}road)"/><rect y="436" width="1000" height="124" fill="url(#${p}cob)" opacity=".6"/>
  <path d="M0 436 H1000" stroke="#3a4472" stroke-width="3"/>
  ${posts}
  ${opts.noHero ? '' : colporteur(opts.cx || 452, 344, 0.8, p)}
  ${opts.censeur ? censeur(opts.sx || 800, 318, 0.88) : ''}
</svg>`;
}

/* -------- vignettes de la présentation -------- */
function frame(inner, label) { return `<svg class="vig" viewBox="0 0 400 260" role="img" aria-label="${label}">${inner}</svg>`; }
function vignette(n) {
  const p = 'vg' + (++uid) + '-';
  const bg = `<defs><linearGradient id="${p}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121a36"/><stop offset="1" stop-color="#2a3160"/></linearGradient>
    <radialGradient id="${p}h"><stop offset="0" stop-color="#ffd98a" stop-opacity=".7"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>
    <rect width="400" height="260" rx="18" fill="url(#${p}b)"/>`;
  if (n === 0) return frame(`${bg}<circle cx="330" cy="54" r="22" fill="#fff6d8"/><circle cx="341" cy="47" r="19" fill="#141c3c"/>
    <path d="M0 200 V120 l20 -14 h50 l20 14 V200Z M96 200 V96 l16 -18 h60 l16 18 V200Z M300 200 V110 l18 -14 h52 l18 14 V200Z" fill="#0e1328"/>
    <rect x="120" y="108" width="14" height="18" fill="#ffcf6b"/><rect x="150" y="140" width="14" height="18" fill="#ffcf6b"/><rect x="330" y="126" width="14" height="18" fill="#1b2340"/>
    <rect y="200" width="400" height="60" fill="#161c33"/><circle cx="250" cy="92" r="46" fill="url(#${p}h)"/>
    <rect x="247" y="104" width="6" height="96" fill="#0b0f1d"/><path d="M238 76 h24 l-3 28 h-18z" fill="#ffd36e" stroke="#0b0f1d" stroke-width="3"/><path d="M235 76 L250 64 L265 76Z" fill="#0b0f1d"/>
    ${colporteur(40, 40, 0.78)}`, 'Le colporteur marche la nuit dans Paris avec son sac de livres');
  if (n === 1) return frame(`${bg}<rect y="200" width="400" height="60" fill="#161c33"/>
    ${censeur(40, -4, 0.82)}
    <g transform="translate(220 120) rotate(-6)"><rect width="140" height="96" rx="6" fill="#f1e6cf" stroke="#0b0f1d" stroke-width="4"/><path d="M70 0 V96" stroke="#0b0f1d" stroke-width="3"/>
      <path d="M14 22h44M14 36h44M14 50h36M82 22h44M82 36h44M82 50h30" stroke="#8b7a60" stroke-width="3"/>
      <g transform="translate(70 62) rotate(-14)"><rect x="-56" y="-16" width="112" height="32" rx="4" fill="none" stroke="#b5442f" stroke-width="4"/><text x="0" y="8" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="21" fill="#b5442f">INTERDIT</text></g></g>`, 'Le Censeur et ses ciseaux, à côté d’un livre tamponné « interdit »');
  if (n === 2) { let l = ''; for (let i = 0; i < 6; i++) { const x = 52 + i * 59, on = i < 3;
      l += `${on ? `<circle cx="${x}" cy="86" r="30" fill="url(#${p}h)"/>` : ''}<rect x="${x - 3}" y="104" width="6" height="70" fill="#0b0f1d"/><path d="M${x - 12} 72 h24 l-3 30 h-18z" fill="${on ? '#ffd36e' : '#2a3352'}" stroke="#0b0f1d" stroke-width="3"/><path d="M${x - 15} 72 L${x} 60 L${x + 15} 72Z" fill="#0b0f1d"/><text x="${x}" y="196" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="18" fill="${on ? '#ffd98a' : '#7f8bb3'}">${i + 1}</text>`; }
    return frame(`${bg}${l}<g transform="translate(118 212)"><rect width="164" height="34" rx="17" fill="#f2b84b"/><text x="82" y="23" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="17" fill="#2b2117">8 min · chaque jour</text></g>`, 'Six lanternes : chaque mission en allume une'); }
  return frame(`${bg}<rect x="40" y="70" width="320" height="86" rx="14" fill="#f7efdc"/>
    <text x="64" y="122" font-family="Georgia,serif" font-size="25" font-weight="700" fill="#2b2117">Voltaire est-il</text>
    <rect x="236" y="96" width="62" height="36" rx="6" fill="#ffe08a"/><text x="242" y="122" font-family="Georgia,serif" font-size="25" font-weight="700" fill="#2b2117">mort</text>
    <text x="304" y="122" font-family="Georgia,serif" font-size="25" font-weight="700" fill="#2b2117">?</text>
    <g transform="translate(268 112)"><circle r="44" fill="#ffffff" fill-opacity=".12" stroke="#f2b84b" stroke-width="8"/><path d="M30 32 L70 78" stroke="#f2b84b" stroke-width="14" stroke-linecap="round"/></g>
    <text x="200" y="210" text-anchor="middle" font-family="Georgia,serif" font-size="19" fill="#ffd98a">né ? mort ? exilé ? Lis jusqu’au bout !</text>`, 'Une loupe sur le mot « mort » de la question');
}

return { scene, colporteur: (x, y, s) => colporteur(x || 0, y || 0, s || 1), censeur: (x, y, s) => censeur(x || 0, y || 0, s || 1), vignette };
})();
