/* ================== MOTEUR DU JEU ==================
   Clé de sauvegarde : atlas-nombres-4e-v1 (la Station de Curionaut la lit : ne pas la changer sans migration). */
const $=s=>document.querySelector(s);
const REG=Object.fromEntries(REGIONS.map(r=>[r.id,r]));
const KEY='atlas-nombres-4e-v1';
const def=()=>({name:'',xp:0,stars:{},badges:{},carnet:{},sound:true,voice:false,right:0,bestCombo:0,last:'prop',intro:false});
let S;try{S=Object.assign(def(),JSON.parse(localStorage.getItem(KEY))||{})}catch(e){S=def()}
const save=()=>{S.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let G=null;
const LVN={1:'Apprenti',2:'Explorateur',3:'Gardien de l’île'};
const LVD={1:'Les bases, pas à pas.',2:'Des problèmes plus variés.',3:'Le gardien : 3 cœurs seulement !'};
const RANKS=[[0,'Mousse de l’Atlas'],[150,'Apprenti cartographe'],[400,'Cartographe'],[800,'Navigateur'],[1400,'Explorateur'],[2200,'Maître de l’Atlas']];
const BADGES=[['premier','Premier cap','Termine ta première mission.'],['serie5','Main sûre','5 bonnes réponses d’affilée du premier coup.'],['serie10','Boussole infaillible','10 bonnes réponses d’affilée du premier coup.'],
 ['parfait','Sans une rature','Termine une mission sans erreur ni indice.'],['gardien','Vainqueur d’un gardien','Réussis un niveau Gardien (niveau 3).'],['carnet','Devoirs bouclés','Termine les 6 exercices du carnet.'],
 ['proportia','Maître de Proportia','3 étoiles aux 3 niveaux de Proportia.'],['explorateur','Grand explorateur','Au moins 1 étoile sur chacune des 8 îles.'],['cent','Cent énigmes','100 bonnes réponses au total.'],['atlas','L’Atlas redessiné','3 étoiles partout.']];
const PRAISE=['Bravo !','Excellent !','Exactement !','Bien vu !','Superbe calcul !','Parfait, la carte se redessine !'];
const TRY=['Pas encore…','Presque, on vérifie ensemble.','Hmm, regardons de plus près.'];
const TIPS=['Lis l’énoncé jusqu’au bout avant de calculer.','Repère d’abord ce qu’on te demande, puis les données utiles.','Une unité est demandée ? Vérifie-la avant de valider.','Prends ton temps : bien lire vaut mieux que répondre vite.','Le bouton « Données clés » surligne ce qui compte.'];
const STORY=n=>[`Il y a longtemps, les cartographes de l’Atlas des Nombres dessinaient le monde avec des calculs justes.`,
 `Mais le Grand Brouillard est arrivé. Il efface tout ce qui est faux, flou… ou mal lu.`,
 `Huit îles ont disparu sous la brume. Pour les faire réapparaître, il faut résoudre leurs énigmes.`,
 `Je suis Mira, chouette cartographe. ${n}, je t’accompagne. Ma règle d’or : lis chaque énoncé jusqu’au bout avant de répondre.`,
 `Commençons par l’Île de Proportia : tes exercices de la semaine t’attendent dans le Carnet de devoirs.`];

function show(id){speechStop();document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));window.scrollTo(0,0)}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2800)}
const owl=c=>`<svg class="${c||''}" viewBox="0 0 120 130" aria-hidden="true"><use href="#owl"/></svg>`;
const starsH=(n,m=3)=>`<span class="stars" aria-label="${n} étoile${n>1?'s':''} sur ${m}">${Array.from({length:m},(_,i)=>`<svg class="${i<n?'on':''}"><use href="#star"/></svg>`).join('')}</span>`;
function rank(){let i=0;RANKS.forEach((r,j)=>{if(S.xp>=r[0])i=j});const nx=RANKS[i+1];return {name:RANKS[i][1],pct:nx?(S.xp-RANKS[i][0])/(nx[0]-RANKS[i][0]):1,next:nx}}
const islandStars=id=>[1,2,3].reduce((a,l)=>a+(S.stars[id+l]||0),0);
function award(id){if(S.badges[id])return;S.badges[id]=Date.now();if(G)G.newB.push(id)}

/* ---------- son & voix ---------- */
let AC=null;
function snd(t){if(!S.sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();
 const seq={ok:[[660,.09],[880,.14]],bad:[[196,.12],[165,.18]],win:[[523,.12],[659,.12],[784,.12],[1047,.3]],combo:[[784,.07],[988,.07],[1175,.14]],click:[[600,.04]]}[t]||[];
 let at=AC.currentTime;seq.forEach(([fq,d])=>{const o=AC.createOscillator(),g=AC.createGain();o.type=t==='bad'?'square':'triangle';o.frequency.value=fq;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(t==='bad'?.06:.16,at+.012);g.gain.exponentialRampToValueAtTime(.0001,at+d);o.connect(g).connect(AC.destination);o.start(at);o.stop(at+d+.03);at+=d*.92})}catch(e){}}
function speechStop(){try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}}
function say(txt){try{const ss=window.speechSynthesis;if(!ss){toast('La lecture vocale n’est pas disponible sur ce navigateur.');return}ss.cancel();const u=new SpeechSynthesisUtterance(txt);u.lang='fr-FR';u.rate=.93;const v=ss.getVoices().find(v=>/^fr/i.test(v.lang));if(v)u.voice=v;ss.speak(u)}catch(e){}}
function readable(el){const c=el.cloneNode(true);c.querySelectorAll('svg,.calc').forEach(x=>x.remove());c.querySelectorAll('.fr').forEach(x=>{x.textContent=` ${x.children[0].textContent} sur ${x.children[1].textContent} `});
 c.querySelectorAll('sup').forEach(x=>{x.textContent=x.textContent==='2'?' au carré ':` puissance ${x.textContent} `});c.querySelectorAll('td,th,.prog>div').forEach(x=>x.append(' ; '));
 return c.textContent.replace(/−/g,' moins ').replace(/×/g,' fois ').replace(/÷/g,' divisé par ').replace(/²/g,' au carré ').replace(/√/g,' racine de ').replace(/\?/g,' ? ').replace(/\s+/g,' ').trim()}

/* ---------- fenêtre ---------- */
let lastFocus=null;
function modal(html){lastFocus=document.activeElement;$('#mBody').innerHTML=html;$('#modal').hidden=false;$('#mClose').focus()}
function closeModal(){$('#modal').hidden=true;speechStop();if(lastFocus&&lastFocus.focus)lastFocus.focus()}
$('#mClose').onclick=closeModal;$('#modal').onclick=e=>{if(e.target.id==='modal')closeModal()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal').hidden)closeModal()});
function rappel(id){const r=REG[id];modal(`<h2 id="mTitle">Rappel — ${r.name}</h2>${r.rappel}<div class="actions"><button class="btn alt" id="mSay">Écouter le rappel</button></div>`);$('#mSay').onclick=()=>say(readable($('#mBody')).replace(/^Rappel/,'Rappel de cours'))}

/* ---------- titre & histoire ---------- */
function initTitle(){if(S.name){$('#nameIn').value=S.name;$('#startBtn').textContent='Continuer l’aventure';$('#contLine').textContent=`Partie sauvegardée sur cet appareil : ${S.xp} XP · ${REGIONS.reduce((a,r)=>a+islandStars(r.id),0)} étoiles.`}}
$('#nameForm').onsubmit=e=>{e.preventDefault();snd('click');S.name=($('#nameIn').value.trim()||'Explorateur').slice(0,20);save();if(!S.intro)story();else{renderMap();show('s-map')}};
let iStep=0,iTimer=null,iFull='';
function story(){iStep=0;show('s-intro');tell()}
function tell(){const L=STORY(S.name);iFull=L[iStep];$('#introDots').innerHTML=L.map((_,i)=>`<i class="${i<=iStep?'on':''}"></i>`).join('');const p=$('#introTxt');clearInterval(iTimer);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){p.textContent=iFull}else{let k=0;p.textContent='';iTimer=setInterval(()=>{k+=2;p.textContent=iFull.slice(0,k);if(k>=iFull.length)clearInterval(iTimer)},28)}
 $('#introNext').textContent=iStep===L.length-1?'Voir la carte':'Suivant';if(S.voice)say(iFull)}
function endStory(){clearInterval(iTimer);S.intro=true;save();renderMap();show('s-map')}
$('#introNext').onclick=()=>{const p=$('#introTxt');if(p.textContent.length<iFull.length){clearInterval(iTimer);p.textContent=iFull;return}if(iStep<STORY('').length-1){iStep++;tell()}else endStory()};
$('#introSkip').onclick=endStory;$('#introSay').onclick=()=>say(iFull);

/* ---------- carte ---------- */
function blob(cx,cy,r,seed){const n=11,pts=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,rr=r*(.84+.13*Math.sin(seed*1.7+i*2.3)+.07*Math.cos(seed*.9+i*4.1));pts.push([(cx+Math.cos(a)*rr*1.22).toFixed(1),(cy+Math.sin(a)*rr*.86).toFixed(1)])}
 const mid=(p,q)=>[((+p[0]+ +q[0])/2).toFixed(1),((+p[1]+ +q[1])/2).toFixed(1)];let d=`M${mid(pts[0],pts[1])}`;for(let i=1;i<=n;i++){const p=pts[i%n];d+=` Q${p} ${mid(p,pts[(i+1)%n])}`}return d+'Z'}
function renderMap(){
 const rk=rank();$('#pName').textContent=S.name||'Explorateur';$('#pRank').textContent=`${rk.name} · ${S.xp} XP${rk.next?` (prochain grade à ${rk.next[0]})`:''}`;$('#pXp').style.width=Math.round(rk.pct*100)+'%';
 $('#tSound').setAttribute('aria-pressed',S.sound);$('#tVoice').setAttribute('aria-pressed',S.voice);
 const tot=REGIONS.reduce((a,r)=>a+islandStars(r.id),0),cd=CARNET.filter(e=>S.carnet[e.id]).length;
 $('#mapStats').textContent=`${tot} / ${REGIONS.length*9} étoiles · ${Object.keys(S.badges).length} trophée${Object.keys(S.badges).length>1?'s':''}`;
 $('#carnetLine').textContent=cd?`${cd} exercice${cd>1?'s':''} sur ${CARNET.length} terminé${cd>1?'s':''}. Continue !`:'Les exercices de ta fiche sur la proportionnalité, avec indices et corrections.';
 let g=`<defs><radialGradient id="fogG"><stop offset="0" stop-color="#eef7f8"/><stop offset=".55" stop-color="#dcecee" stop-opacity=".92"/><stop offset="1" stop-color="#dcecee" stop-opacity="0"/></radialGradient></defs>`;
 g+=`<g fill="none" stroke="#9fe3ea" stroke-width="3" stroke-linecap="round" opacity=".35">${[[60,60],[560,250],[300,300],[930,520],[720,560],[480,560],[960,260],[40,330]].map(([x,y])=>`<path d="M${x} ${y}q12-9 24 0t24 0"/>`).join('')}</g>`;
 g+=`<path d="M${REGIONS.map(r=>`${r.x} ${r.y}`).join(' L')}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round" opacity=".45"/>`;
 REGIONS.forEach((r,i)=>{const st=islandStars(r.id),fog=(.8*(1-st/9)).toFixed(2);
  g+=`<g class="isl" tabindex="0" role="button" data-id="${r.id}" aria-label="${r.name}, ${st} étoiles sur 9">
<path d="${blob(r.x,r.y+9,r.r,i)}" fill="#05313a" opacity=".45"/><path class="sandb" d="${blob(r.x,r.y,r.r,i)}" fill="#f5e2b0"/><path d="${blob(r.x,r.y-5,r.r*.7,i+5)}" fill="${r.col}"/>
<text x="${r.x}" y="${r.y+r.r*.13}" text-anchor="middle" font-size="${Math.round(r.r*.42)}" font-weight="700" fill="#fff">${r.sym}</text>
<ellipse class="fog" cx="${r.x}" cy="${r.y}" rx="${r.r*1.55}" ry="${r.r*1.15}" fill="url(#fogG)" opacity="${fog}"/>
<text x="${r.x}" y="${r.y+r.r*.86+24}" text-anchor="middle" font-size="19" font-weight="600" fill="#fff">${r.name}</text>
<text x="${r.x}" y="${r.y+r.r*.86+46}" text-anchor="middle" font-size="16" fill="#ffd96a">★ ${st}/9</text></g>`});
 const b=REG[S.last]||REG.prop;g+=`<g class="boat" transform="translate(${b.x+b.r*1.05} ${b.y-b.r*.55})" aria-hidden="true"><path d="M-22 6h44l-8 12h-28z" fill="#7a4b2c"/><path d="M0 6V-30" stroke="#5a371f" stroke-width="3"/><path d="M2-28l20 26H2z" fill="#fff"/><path d="M-2-24l-16 22h16z" fill="#ff6b3d"/></g>`;
 $('#map').innerHTML=g;
 $('#map').querySelectorAll('.isl').forEach(el=>{el.onclick=()=>openRegion(el.dataset.id);el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openRegion(el.dataset.id)}}});
 $('#ilist').innerHTML=REGIONS.map(r=>`<button class="icard" data-id="${r.id}"><span class="sym" style="background:${r.col}">${r.sym}</span><span><b>${r.name}</b><small>${[1,2,3].map(l=>starsH(S.stars[r.id+l]||0)).join(' ')}</small></span></button>`).join('');
 $('#ilist').querySelectorAll('.icard').forEach(el=>el.onclick=()=>openRegion(el.dataset.id));
}
function openRegion(id){const r=REG[id];snd('click');S.last=id;save();renderMap();const n=r.n||6;
 const lv=[1,2,3].map(l=>{const st=S.stars[id+l]||0,lock=l>1&&!(S.stars[id+(l-1)]>0);return `<button class="lvl" data-l="${l}" ${lock?'disabled':''}><span><b>Niveau ${l} — ${LVN[l]}</b><small>${lock?`Gagne 1 étoile au niveau ${l-1} pour débloquer.`:`${LVD[l]} ${n} questions.`}</small></span>${starsH(st)}</button>`}).join('');
 modal(`<h2 id="mTitle">${r.name}</h2><div class="mira">${owl()}<div>${r.intro}</div></div><div class="lvls">${lv}</div><div class="actions"><button class="btn alt" id="mRappel">Rappel de cours</button>${id==='prop'?'<button class="btn" id="mCarnet">Carnet de devoirs</button>':''}</div>`);
 $('#mBody').querySelectorAll('.lvl').forEach(b=>b.onclick=()=>{closeModal();startMission(id,+b.dataset.l)});
 $('#mRappel').onclick=()=>rappel(id);if($('#mCarnet'))$('#mCarnet').onclick=openCarnet;
}
function openCarnet(){snd('click');modal(`<h2 id="mTitle">Carnet de devoirs</h2><div class="mira">${owl()}<div>Ce sont les exercices de ta fiche, avec leurs vrais nombres. Fais-les dans l’ordre que tu veux. Si tu bloques : indice, puis correction.</div></div>
<div class="exl">${CARNET.map(e=>`<button class="lvl" data-e="${e.id}"><span><b>${e.title}</b><small>${e.sum} · ${e.qs.length} question${e.qs.length>1?'s':''}</small></span><span style="font-weight:700;color:${S.carnet[e.id]===2?'#16935f':S.carnet[e.id]?'#c58a00':'#9ab'}">${S.carnet[e.id]===2?'Réussi':S.carnet[e.id]?'Fait':'À faire'}</span></button>`).join('')}</div>`);
 $('#mBody').querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{closeModal();startCarnet(b.dataset.e)})}
function openBadges(){modal(`<h2 id="mTitle">Trophées</h2><p>Meilleure série : ${S.bestCombo} bonnes réponses d’affilée · ${S.right} bonnes réponses au total.</p>${BADGES.map(([id,t,d])=>`<div class="badge ${S.badges[id]?'on':''}"><i>${S.badges[id]?'★':'?'}</i><div><b>${t}</b><small>${d}</small></div></div>`).join('')}`)}
$('#openCarnet').onclick=openCarnet;$('#tBadges').onclick=openBadges;$('#tStory').onclick=story;
$('#tSound').onclick=()=>{S.sound=!S.sound;save();renderMap();snd('click')};
$('#tVoice').onclick=()=>{S.voice=!S.voice;save();renderMap();toast(S.voice?'Les énoncés seront lus à voix haute.':'Lecture automatique désactivée.')};

/* ---------- mission ---------- */
function startMission(id,l){const r=REG[id],n=r.n||6,main=shuf(r.g[l]),low=l>1?shuf(r.g[l-1]):[],nMain=l===1?n:Math.ceil(n*.7),gens=[];
 for(let i=0;i<n-nMain;i++)gens.push(low[i%low.length]);for(let i=0;i<nMain;i++)gens.push(main[i%main.length]);
 G={mode:'mission',id,l,qs:gens.map(g=>g()),i:0,pts:0,bonus:0,res:[],hearts:l===3?3:0,combo:0,newB:[]};show('s-play');showQ()}
function startCarnet(eid){const ex=CARNET.find(e=>e.id===eid);G={mode:'carnet',id:'prop',ex,l:0,qs:ex.qs,i:0,pts:0,bonus:0,res:[],hearts:0,combo:0,newB:[]};show('s-play');showQ()}
function renderTop(){const n=G.qs.length;$('#pDots').innerHTML=Array.from({length:n},(_,i)=>`<i class="${G.res[i]||''} ${i===G.i?'cur':''}"></i>`).join('');
 $('#pHearts').innerHTML=G.l===3&&G.mode==='mission'?[0,1,2].map(i=>`<svg class="${i<G.hearts?'':'off'}"><use href="#heart"/></svg>`).join(''):'';
 const c=$('#pCombo');c.hidden=G.combo<2;c.textContent=`Série ×${G.combo}`}
function setKeys(on){$('#qcard').classList.toggle('show-keys',on);$('#bKeys').setAttribute('aria-pressed',on)}
function bubble(cls,title,body){return `<div class="fb">${owl('m')}<div class="bubble ${cls}">${title?`<b class="t">${title}</b>`:''}${body||''}</div></div>`}
function showQ(){const q=G.qs[G.i];G.q=q;G.fails=0;G.hint=0;G.done=false;G.dis=new Set();const r=REG[G.id];
 $('#pTitle').textContent=G.mode==='carnet'?G.ex.title:r.name;
 $('#pSub').textContent=G.mode==='carnet'?`Carnet de devoirs · question ${G.i+1} sur ${G.qs.length}`:`Niveau ${G.l} — ${LVN[G.l]} · question ${G.i+1} sur ${G.qs.length}`;
 renderTop();setKeys(false);$('#bHint').disabled=false;$('#qcalc').hidden=!q.calc;$('#qctx').innerHTML=q.ctx||'';$('#qtxt').innerHTML=q.q;
 const inp=(i,lab)=>`<input class="inp" id="in${i}" inputmode="text" autocomplete="off" spellcheck="false" aria-label="${lab}" placeholder="${q.type==='frac'?'ex. : 3/4':'Ta réponse'}">`;
 let h='';
 if(q.type==='choice'){const ord=q.keep?q.choices.map((_,i)=>i):shuf(q.choices.map((_,i)=>i));h=`<div class="choices">${ord.map(i=>`<button type="button" class="ch" data-i="${i}">${q.choices[i]}</button>`).join('')}</div>`}
 else if(q.type==='multi')h=`<div class="fields">${q.fields.map((fd,i)=>`<label>${fd.label}<span class="ln">${inp(i,fd.label)}<span class="unit">${fd.unit||''}</span></span></label>`).join('')}</div><button class="btn" type="submit">Valider</button>`;
 else h=`${q.pre?`<span class="pre">${q.pre}</span>`:''}${inp(0,'Ta réponse')}<span class="unit">${q.unit||''}</span><button class="btn" type="submit">Valider</button>`;
 $('#ans').innerHTML=h;$('#ans').querySelectorAll('.ch').forEach(b=>b.onclick=()=>pick(b));
 $('#fb').innerHTML=bubble('','',P(TIPS));
 const first=$('#in0');if(first&&matchMedia('(pointer:fine)').matches)first.focus();
 if(S.voice)say(readable($('#qread')));
}
function parseNum(s){s=String(s).trim().replace(/[\s  ]/g,'').replace(/[−–—]/g,'-').replace(/,/g,'.').replace(/[^0-9.\-\/]/g,'');if(!s)return NaN;
 if(s.includes('/')){const [a,b,c]=s.split('/');if(c!==undefined||!/^-?\d+(\.\d+)?$/.test(a)||!/^-?\d+(\.\d+)?$/.test(b)||+b===0)return NaN;return +a/+b}
 return /^-?(\d+\.?\d*|\.\d+)$/.test(s)?+s:NaN}
const near=(v,a,tol)=>Math.abs(v-a)<=(tol??Math.max(1e-9,Math.abs(a)*1e-9));
function slip(v,a){if(!a)return '';if(near(v,-a))return 'Attention au signe !';for(const m of [10,100,1000,100000])if(near(v,a*m,Math.abs(a*m)*1e-6)||near(v,a/m,Math.abs(a/m)*1e-6))return 'Attention aux unités ou à la virgule !';return ''}
$('#ansForm').onsubmit=e=>{e.preventDefault();check()};
function check(){if(!G||G.done)return;const q=G.q;
 if(q.type==='multi'){const vals=q.fields.map((_,i)=>parseNum($('#in'+i).value));if(vals.some(isNaN)){toast('Remplis chaque case avec un nombre.');return}
  const ok=q.fields.map((fd,i)=>near(vals[i],fd.ans,fd.tol));q.fields.forEach((_,i)=>{const el=$('#in'+i);el.classList.toggle('ok',ok[i]);el.classList.toggle('ko',!ok[i])});
  const nb=ok.filter(x=>!x).length;verdict(!nb,nb?`${nb} case${nb>1?'s':''} à corriger (en rouge).`:'');return}
 const raw=$('#in0').value,v=parseNum(raw);if(isNaN(v)){toast(q.type==='frac'?'Écris une fraction, par exemple 3/4, ou un nombre entier.':'Écris un nombre (avec une virgule si besoin).');return}
 const target=q.type==='frac'?q.ans.n/q.ans.d:q.ans;let ok=near(v,target,q.tol),msg='';
 if(ok&&q.type==='frac'&&q.irr&&raw.includes('/')){const [a,b]=raw.split('/').map(parseNum);if(gcd(Math.round(a),Math.round(b))!==1){ok=false;msg='C’est la bonne valeur, mais la fraction n’est pas encore simplifiée au maximum.'}}
 if(!ok&&!msg)msg=slip(v,target);
 const el=$('#in0');el.classList.toggle('ok',ok);el.classList.toggle('ko',!ok);verdict(ok,msg)}
function pick(b){if(G.done)return;const i=+b.dataset.i;if(i===G.q.ans){b.classList.add('ok');verdict(true)}else{b.classList.add('ko');b.disabled=true;G.dis.add(i);if(G.q.choices.length-G.dis.size<=1)G.fails=2;verdict(false)}}
function ansText(q){if(q.type==='choice')return q.choices[q.ans];if(q.type==='frac')return fxS(q.ans);if(q.type==='multi')return q.fields.map(fd=>`${fd.label} : ${f(fd.ans)} ${fd.unit||''}`).join(' ; ');return `${q.pre?q.pre+' ':''}${f(q.ans)} ${q.unit||''}`}
function floatPts(t){const d=document.createElement('div');d.className='pts';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),1000)}
const nextBtn=()=>`<div class="actions"><button class="btn" type="button" id="nextBtn">${G.i<G.qs.length-1&&!(G.l===3&&G.hearts<=0&&G.mode==='mission')?'Question suivante':'Voir le bilan'}</button></div>`;
function lock(){$('#ans').querySelectorAll('input,button').forEach(x=>{if(x.tagName==='INPUT')x.readOnly=true;else x.disabled=true})}
function hintsHTML(){return G.q.hints.slice(0,G.hint).map((h,i)=>`<div style="margin-top:6px"><b>Indice ${i+1} :</b> ${h}</div>`).join('')}
function verdict(ok,msg){const q=G.q;
 if(ok){const lv=Math.min(Math.max(G.fails,G.hint),2),pts=[10,6,3][lv];G.pts+=pts;G.res[G.i]=lv?'mid':'ok';G.done=true;S.right++;
  if(!lv){G.combo++;if(G.combo>S.bestCombo)S.bestCombo=G.combo;if([3,5,8,12].includes(G.combo)){G.bonus+=5;snd('combo');toast(`Série de ${G.combo} ! +5 XP`)}else snd('ok')}else{G.combo=0;snd('ok')}
  if(G.combo>=5)award('serie5');if(G.combo>=10)award('serie10');if(S.right>=100)award('cent');save();
  floatPts('+'+pts);lock();$('#fb').innerHTML=bubble('ok',P(PRAISE)+(lv?' (avec un peu d’aide)':''),`<div><b>Correction :</b> ${q.sol}</div>`)+nextBtn();
 }else{G.fails++;G.combo=0;const c=$('#qcard');c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake');snd('bad');
  if(G.fails<3){G.hint=Math.max(G.hint,G.fails);setKeys(true);
   $('#fb').innerHTML=bubble('ko',`${P(TRY)} ${msg||''}`,`${G.fails===1?'<div>Relis l’énoncé : les <b>données</b> sont surlignées en jaune, <b>ce qu’on te demande</b> en bleu.</div>':''}${hintsHTML()}`);
   const i0=$('#in0');if(i0&&q.type!=='choice'){i0.select()}
  }else{G.done=true;G.res[G.i]='ko';if(G.l===3&&G.mode==='mission')G.hearts--;lock();setKeys(true);
   $('#ans').querySelectorAll('.ch').forEach(b=>{if(+b.dataset.i===q.ans)b.classList.add('ok')});
   $('#fb').innerHTML=bubble('sol',`La bonne réponse : ${ansText(q)}`,`<div><b>Correction :</b> ${q.sol}</div>${G.l===3&&G.mode==='mission'?`<div style="margin-top:6px">Le gardien te prend un cœur. Il t’en reste ${G.hearts}.</div>`:''}`)+nextBtn()}
 }
 const nb=$('#nextBtn');if(nb){nb.onclick=next;nb.focus()}renderTop()}
$('#bHint').onclick=()=>{if(!G||G.done)return;if(G.hint>=2){toast('Plus d’indice : essaie, sinon la correction s’affichera.');return}G.hint++;setKeys(true);$('#fb').innerHTML=bubble('ko','Un coup de pouce',hintsHTML());if(G.hint>=2)$('#bHint').disabled=true};
$('#bKeys').onclick=()=>setKeys(!$('#qcard').classList.contains('show-keys'));
$('#bSay').onclick=()=>say(readable($('#qread')));
$('#bRappel').onclick=()=>rappel(G.id);
$('#quitBtn').onclick=()=>{modal(`<h2 id="mTitle">Quitter la mission ?</h2><p>Les points de cette mission ne seront pas comptés.</p><div class="actions"><button class="btn" id="qYes">Oui, retour à la carte</button><button class="btn alt" id="qNo">Non, je continue</button></div>`);$('#qYes').onclick=()=>{closeModal();G=null;renderMap();show('s-map')};$('#qNo').onclick=closeModal};
function next(){if(G.mode==='mission'&&G.l===3&&G.hearts<=0)return end();if(G.i<G.qs.length-1){G.i++;showQ();window.scrollTo({top:0,behavior:'smooth'})}else end()}

/* ---------- bilan ---------- */
function end(){const n=G.qs.length,first=G.res.filter(x=>x==='ok').length,good=G.res.filter(x=>x==='ok'||x==='mid').length;let st=0,title,mira,acts;
 if(G.mode==='carnet'){S.carnet[G.ex.id]=Math.max(S.carnet[G.ex.id]||0,good===n?2:1);if(CARNET.every(e=>S.carnet[e.id]))award('carnet');
  const idx=CARNET.indexOf(G.ex),nx=CARNET[idx+1];title=good===n?'Exercice réussi !':'Exercice terminé';
  mira=good===n?'Tout est juste. Si tu as eu besoin d’indices, refais l’exercice demain sans aide : c’est comme ça qu’on retient.':'Relis les corrections, puis recommence l’exercice : la deuxième fois, vise zéro indice.';
  acts=`<button class="btn" id="rAgain">Refaire l’exercice</button>${nx?`<button class="btn alt" id="rNext">Exercice suivant</button>`:''}<button class="btn ghost" id="rMap">Carnet et carte</button>`;
 }else{const ratio=G.pts/(10*n),dead=G.l===3&&G.hearts<=0;st=dead?0:ratio>=.9?3:ratio>=.7?2:ratio>=.4?1:0;const k=G.id+G.l,prev=S.stars[k]||0;S.stars[k]=Math.max(prev,st);
  award('premier');if(first===n)award('parfait');if(G.l===3&&st>0)award('gardien');
  if([1,2,3].every(l=>S.stars['prop'+l]===3))award('proportia');if(REGIONS.every(r=>islandStars(r.id)>0))award('explorateur');if(REGIONS.every(r=>islandStars(r.id)===9))award('atlas');
  title=dead?'Le gardien t’a repoussé…':st===3?'Île redessinée !':st?'Mission accomplie':'Le brouillard résiste…';
  mira=dead?'Pas grave : révise le rappel de cours, puis retente ta chance. Le gardien n’aime pas les lectures trop rapides.':st===3?`Magnifique travail, ${S.name}. Le brouillard recule !`:G.res.filter(x=>x==='ko').length>=2?'Astuce : avant de répondre, active « Données clés » et relis la question en bleu. Beaucoup d’erreurs viennent d’une lecture trop rapide.':'Joli parcours. Rejoue la mission pour décrocher plus d’étoiles !';
  const can=G.l<3&&S.stars[G.id+G.l]>0;acts=`<button class="btn" id="rAgain">Rejouer</button>${can?`<button class="btn alt" id="rNext">Niveau ${G.l+1}</button>`:''}<button class="btn ghost" id="rMap">Retour à la carte</button>`}
 const gain=G.pts+G.bonus+st*20;S.xp+=gain;save();if(st||G.mode==='carnet')snd('win');
 $('#resBox').innerHTML=`<h2>${title}</h2>${G.mode==='mission'?`<div class="bigstars">${[0,1,2].map(i=>`<svg class="${i<st?'on':''}"><use href="#star"/></svg>`).join('')}</div>`:''}
<div class="rgrid"><div><b>${first}/${n}</b><span>justes du premier coup</span></div><div><b>${good}/${n}</b><span>trouvées au total</span></div><div><b>+${gain}</b><span>XP gagnés</span></div></div>
<div class="say">${owl()}<div>${mira}</div></div>${G.newB.length?`<p style="margin:14px 0 4px">Nouveaux trophées :</p><div class="newb">${G.newB.map(id=>`<span>${BADGES.find(b=>b[0]===id)[1]}</span>`).join('')}</div>`:''}<div class="actions">${acts}</div>`;
 show('s-result');const g=G;
 $('#rAgain').onclick=()=>g.mode==='carnet'?startCarnet(g.ex.id):startMission(g.id,g.l);
 if($('#rNext'))$('#rNext').onclick=()=>g.mode==='carnet'?startCarnet(CARNET[CARNET.indexOf(g.ex)+1].id):startMission(g.id,g.l+1);
 $('#rMap').onclick=()=>{G=null;renderMap();show('s-map');if(g.mode==='carnet')openCarnet()};
}
initTitle();
window.__ATLAS={get G(){return G},get S(){return S}};   // solo para las pruebas automáticas
