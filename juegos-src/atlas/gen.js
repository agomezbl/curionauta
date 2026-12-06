/* ================== OUTILS ================== */
const R=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const RNZ=(a,b)=>{let x=0;while(x===0)x=R(a,b);return x};
const P=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rd=(x,d=2)=>{const m=10**d;return Math.round((x+(x>=0?1:-1)*1e-9)*m)/m};
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a||1};
function f(x){
  if(typeof x!=='number')return String(x);
  x=Number(x.toPrecision(12));if(Object.is(x,-0))x=0;
  const neg=x<0;let s=String(Math.abs(x));
  if(/e/.test(s))s=Math.abs(x).toFixed(12).replace(/\.?0+$/,'');
  let [i,d]=s.split('.');
  if(i.length>4)i=i.replace(/\B(?=(\d{3})+(?!\d))/g,' ');
  return (neg?'−':'')+i+(d?','+d:'');
}
const K=s=>`<span class="k">${s}</span>`;          // donnée clé
const A=s=>`<span class="qq">${s}</span>`;         // ce qu’on cherche
const FR=(n,d)=>`<span class="fr"><span>${f(n)}</span><span>${f(d)}</span></span>`;
const FRs=(n,d)=>n<0?'−'+FR(-n,d):FR(n,d);
const pr=x=>x<0?`(${f(x)})`:f(x);
const pw=(b,e)=>`${b}<sup>${f(e)}</sup>`;
const eur=x=>`${f(x)} €`;
const X2='x<sup>2</sup>';
function TB(rows){return `<table class="pt">${rows.map(r=>`<tr><th>${r[0]}</th>${r.slice(1).map(v=>`<td>${v===null?'<b class="miss">?</b>':(typeof v==='number'?f(v):v)}</td>`).join('')}</tr>`).join('')}</table>`}
function poly(t){let s='';t.forEach(([c,v])=>{if(!c)return;const a=Math.abs(c);const body=(v&&a===1)?v:f(a)+(v||'');s+=s?(c<0?' − ':' + ')+body:(c<0?'−':'')+body});return s||'0'}
const fx=(n,d)=>{if(d<0){n=-n;d=-d}const g=gcd(n,d);return {n:n/g,d:d/g}};
const fxS=o=>o.d===1?f(o.n):FRs(o.n,o.d);
const tm=t=>{const h=Math.floor(t/60),m=t%60;return h?`${h} h${m?` ${m} min`:''}`:`${m} min`};
function uniq(correct,cands,n=3){const out=[],seen=new Set([correct]);for(const c of cands){if(!seen.has(c)){seen.add(c);out.push(c)}if(out.length===n)break}return out}
function MC(q,correct,wrong,o={}){return Object.assign({q,type:'choice',choices:[correct,...wrong],ans:0},o)}

/* ================== FIGURES SVG ================== */
function GRAPH(o){
  const {xmax,ymax,xs,ys,fn,xl,yl}=o,xend=o.xend??xmax;
  const W=400,H=260,L=46,B=38,T=26,Rt=20,pw_=W-L-Rt,ph=H-B-T;
  const X=x=>+(L+x/xmax*pw_).toFixed(1),Y=y=>+(H-B-y/ymax*ph).toFixed(1);
  const nx=Math.round(xmax/xs),every=nx>12?2:1;
  let g=`<svg class="graph" viewBox="0 0 ${W} ${H}" role="img" aria-label="Graphique">`;
  for(let i=0;i<=nx;i++){const x=i*xs;g+=`<line class="gl" x1="${X(x)}" y1="${Y(0)}" x2="${X(x)}" y2="${Y(ymax)}"/>`;if(i%every===0)g+=`<text class="gt" x="${X(x)}" y="${H-B+15}" text-anchor="middle">${f(rd(x,4))}</text>`}
  const ny=Math.round(ymax/ys);
  for(let i=0;i<=ny;i++){const y=i*ys;g+=`<line class="gl" x1="${X(0)}" y1="${Y(y)}" x2="${X(xmax)}" y2="${Y(y)}"/><text class="gt" x="${L-6}" y="${Y(y)+4}" text-anchor="end">${f(rd(y,4))}</text>`}
  g+=`<path class="ax" d="M${X(0)} ${Y(0)}H${X(xmax)+10}M${X(0)} ${Y(0)}V${Y(ymax)-12}"/>`;
  let d='';for(let i=0;i<=120;i++){const x=xend*i/120,y=fn(x);if(y>ymax+1e-9||y<0)continue;d+=(d?'L':'M')+X(x)+' '+Y(y)}
  g+=`<path class="cv" d="${d}"/>`;
  g+=`<text class="gal" x="${W-4}" y="${H-4}" text-anchor="end">${xl}</text><text class="gal" x="6" y="14">${yl}</text></svg>`;
  return `<div class="figbox">${g}</div>`;
}
function TRI(n,lab){
  return `<div class="figbox"><svg class="tri" viewBox="0 0 380 240" role="img" aria-label="Triangle rectangle en ${n[0]}"><polygon class="tp" points="70,200 70,46 320,200"/><path class="ra" d="M70 182h18v18"/>
<text class="tv" x="50" y="218">${n[0]}</text><text class="tv" x="52" y="44">${n[1]}</text><text class="tv" x="328" y="218">${n[2]}</text>
<text class="ts" x="60" y="128" text-anchor="end">${lab.AB}</text><text class="ts" x="195" y="226" text-anchor="middle">${lab.AC}</text><text class="ts" x="204" y="112">${lab.BC}</text></svg></div>`;
}
const NAMES=[['A','B','C'],['R','S','T'],['E','F','G'],['M','N','P'],['K','L','J'],['D','E','F']];
const TRIPLES=[[3,4,5],[6,8,10],[5,12,13],[8,15,17],[9,12,15],[7,24,25],[12,16,20],[20,21,29],[15,20,25]];

/* ================== PROPORTIONNALITÉ ================== */
function pTab(){
  const k=P([1.5,2,2.5,3,4,5,0.5,1.2,0.8]),xs=shuf([2,3,4,5,6,8,10,12]).slice(0,4).sort((a,b)=>a-b);
  const ys=xs.map(x=>rd(x*k,2)),prop=Math.random()<.5;
  if(!prop){const i=R(1,3);ys[i]=rd(ys[i]+P([1,2,0.5,-0.5]),2)}
  const qs=xs.map((x,i)=>f(rd(ys[i]/x,3)));
  return MC(`Voici un tableau de valeurs :${TB([['Grandeur A',...xs],['Grandeur B',...ys.map(y=>K(f(y)))]])}${A('Est-ce un tableau de proportionnalité ?')}`,
    prop?'Oui : on multiplie toujours par le même nombre':'Non : on ne multiplie pas toujours par le même nombre',
    [prop?'Non : on ne multiplie pas toujours par le même nombre':'Oui : on multiplie toujours par le même nombre'],
    {hints:['Divise chaque nombre de la 2e ligne par le nombre placé au-dessus de lui.',`Premiers quotients : ${f(ys[0])} ÷ ${f(xs[0])} = ${qs[0]} et ${f(ys[1])} ÷ ${f(xs[1])} = ${qs[1]}. Continue avec les autres colonnes.`],
     sol:`Quotients : ${xs.map((x,i)=>`${f(ys[i])} ÷ ${f(x)} = ${qs[i]}`).join(' ; ')}. ${prop?`Ils sont tous égaux à ${f(k)} : c’est un tableau de proportionnalité de coefficient ${f(k)}.`:'Ils ne sont pas tous égaux : ce n’est pas un tableau de proportionnalité.'}`});
}
function pCoef(){
  const k=P([2,3,4,5,6,1.5,2.5,0.5,0.4]),xs=shuf([2,4,5,6,8,10,12,20]).slice(0,3).sort((a,b)=>a-b),ys=xs.map(x=>rd(x*k,2));
  return {q:`Ce tableau est un tableau de proportionnalité :${TB([['Ligne 1',...xs.map(x=>K(f(x)))],['Ligne 2',...ys.map(y=>K(f(y)))]])}${A('Quel nombre multiplie la ligne 1 pour obtenir la ligne 2 ?')}`,type:'num',ans:k,
    hints:['Le coefficient de proportionnalité s’obtient en divisant un nombre de la ligne 2 par le nombre au-dessus.',`Calcule ${f(ys[0])} ÷ ${f(xs[0])}.`],
    sol:`${f(ys[0])} ÷ ${f(xs[0])} = ${f(k)}. Vérification : ${f(xs[1])} × ${f(k)} = ${f(ys[1])}. Le coefficient est ${f(k)}.`};
}
function pMiss(lv){
  let x1,y1,x2,k;
  if(lv===1){k=R(2,9);x1=R(2,6);x2=R(3,12);if(x2===x1)x2++}
  else{k=P([1.5,2.5,1.2,0.75,1.25,3.5,0.6]);x1=P([2,4,8,10,12]);x2=P([3,5,6,14,16,20]);if(x2===x1)x2=x1+2}
  y1=rd(x1*k,4);const y2=rd(x2*k,4),inv=Math.random()<.35;
  const rows=inv?[['Quantité',K(f(x1)),null],['Prix (€)',K(f(y1)),K(f(y2))]]:[['Quantité',K(f(x1)),K(f(x2))],['Prix (€)',K(f(y1)),null]];
  return {q:`Le prix est proportionnel à la quantité.${TB(rows)}${A('Quel nombre doit remplacer le point d’interrogation ?')}`,type:'num',ans:inv?x2:y2,
    hints:[lv===1?'Cherche par quel nombre on multiplie la 1re ligne pour obtenir la 2e.':'Utilise le produit en croix : les produits « en diagonale » sont égaux.',
      inv?`Le coefficient est ${f(y1)} ÷ ${f(x1)} = ${f(k)}. On cherche donc le nombre qui, multiplié par ${f(k)}, donne ${f(y2)}.`:`? = ${f(x2)} × ${f(y1)} ÷ ${f(x1)}.`],
    sol:inv?`? = ${f(y2)} × ${f(x1)} ÷ ${f(y1)} = ${f(x2)}.`:`? = ${f(x2)} × ${f(y1)} ÷ ${f(x1)} = ${f(y2)}.`};
}
const pMiss1=()=>pMiss(1),pMiss2=()=>pMiss(2);
function pUnit(){
  const [nom,p]=P([['cahiers',1.6],['croissants',1.1],['stylos',0.9],['places de cinéma',7.5],['tickets de bus',1.7],['kg de pommes',2.4],['litres de jus',1.8]]);
  const n1=R(2,6);let n2=R(3,12);if(n2===n1)n2+=2;
  return {q:`${K(`${n1} ${nom}`)} coûtent ${K(eur(rd(n1*p,2)))}. Le prix est proportionnel à la quantité. ${A(`Combien coûtent ${n2} ${nom} ?`)}`,type:'num',ans:rd(n2*p,2),unit:'€',
    hints:['Passe par l’unité : cherche d’abord le prix pour 1.',`Pour 1 : ${eur(rd(n1*p,2))} ÷ ${n1} = ${eur(p)}.`],
    sol:`Prix pour 1 : ${f(rd(n1*p,2))} ÷ ${n1} = ${f(p)} €. Pour ${n2} : ${n2} × ${f(p)} = ${eur(rd(n2*p,2))}.`};
}
const SITU=[
  ['le prix payé pour de l’essence et le nombre de litres achetés',1,'prix = prix d’un litre × nombre de litres.'],
  ['le périmètre d’un carré et la longueur de son côté',1,'périmètre = 4 × côté.'],
  ['la taille d’un enfant et son âge',0,'un enfant ne grandit pas toujours de la même façon, et la taille ne double pas quand l’âge double.'],
  ['l’aire d’un carré et la longueur de son côté',0,'si le côté double, l’aire est multipliée par 4 (aire = côté × côté).'],
  ['la longueur d’un cercle et son diamètre',1,'longueur = π × diamètre.'],
  ['la note à un contrôle et le temps passé à réviser',0,'aucun coefficient fixe ne relie les deux.'],
  ['la masse de farine et le nombre de gâteaux identiques préparés',1,'chaque gâteau demande la même masse de farine.'],
  ['le prix d’une course en taxi (prise en charge fixe + prix au km) et la distance',0,'pour 0 km, on paie déjà la prise en charge.'],
  ['la distance parcourue à vitesse constante et la durée du trajet',1,'distance = vitesse × durée.'],
  ['la température extérieure et l’heure de la journée',0,'la température monte puis redescend.'],
  ['le nombre de roues et le nombre de vélos',1,'nombre de roues = 2 × nombre de vélos.'],
  ['le prix total d’un abonnement (10 € par mois + 3 € par film) et le nombre de films',0,'avec 0 film, on paie déjà 10 €.'],
  ['la masse d’une personne et son âge',0,'à l’âge adulte, la masse ne suit plus l’âge.'],
  ['la quantité de peinture et la surface de mur à peindre',1,'chaque m² demande la même quantité de peinture.']];
function pSitu(){
  const [t,ok,why]=P(SITU);
  return MC(`On compare ${K(t)}. ${A('Ces deux grandeurs sont-elles proportionnelles ?')}`,ok?'Oui, elles sont proportionnelles':'Non, elles ne sont pas proportionnelles',[ok?'Non, elles ne sont pas proportionnelles':'Oui, elles sont proportionnelles'],
    {hints:['Attention au piège « plus… plus… » : ça ne suffit pas ! Il faut qu’on passe de l’une à l’autre en multipliant toujours par le même nombre.','Demande-toi : si l’une double, est-ce que l’autre double forcément ? Et si l’une vaut 0, l’autre vaut-elle 0 ?'],
     sol:`${ok?'Oui':'Non'} : ${why}`,keep:true});
}
function pRecette(){
  const [plat,ing,u,uni]=P([['crêpes','farine',P([25,30,40,50]),'g'],['crêpes','lait',P([5,10,12.5]),'cL'],['gâteau au chocolat','chocolat',P([25,30,40]),'g'],['clafoutis','sucre',P([15,20,25]),'g'],['quiche','crème',P([5,7.5,10]),'cL']]);
  const p=P([4,6,8]);let q=P([2,3,5,10,12]);if(q===p)q=10;
  return {q:`Une recette de ${plat} pour ${K(`${p} personnes`)} demande ${K(`${f(u*p)} ${uni} de ${ing}`)}. ${A(`Quelle quantité de ${ing} faut-il pour ${q} personnes ?`)}`,type:'num',ans:rd(u*q,3),unit:uni,
    hints:['Calcule d’abord la quantité pour 1 personne.',`Pour 1 personne : ${f(u*p)} ÷ ${p} = ${f(u)} ${uni}.`],
    sol:`Pour 1 personne : ${f(u*p)} ÷ ${p} = ${f(u)} ${uni}. Pour ${q} : ${q} × ${f(u)} = ${f(rd(u*q,3))} ${uni}.`};
}
function pEchelle(){
  const n=P([25000,50000,100000,200000,500000,1000000]),d=P([2,3,4,5,6,7,8,1.5,2.5,3.5]);
  const km=n>=100000,uni=km?'km':'m',real=km?d*n/100000:d*n/100,per=km?n/100000:n/100;
  const h1=`À l’échelle 1/${f(n)}, 1 cm sur la carte représente ${f(n)} cm en réalité, soit ${f(per)} ${uni}.`;
  if(Math.random()<.5)return {q:`Une carte est à l’échelle ${K(`1/${f(n)}`)}. Deux villages y sont séparés de ${K(`${f(d)} cm`)}. ${A(`Quelle est la distance réelle, en ${uni} ?`)}`,type:'num',ans:real,unit:uni,
    hints:[h1,`Il y a ${f(d)} cm sur la carte : ${f(d)} × ${f(per)} = ?`],sol:`${f(d)} × ${f(n)} = ${f(d*n)} cm = ${f(real)} ${uni}.`};
  return {q:`Deux villes sont à ${K(`${f(real)} ${uni}`)} l’une de l’autre. ${A(`À quelle distance, en cm, seront-elles sur une carte à l’échelle 1/${f(n)} ?`)}`,type:'num',ans:d,unit:'cm',
    hints:[h1,`Combien de fois ${f(per)} ${uni} dans ${f(real)} ${uni} ? Calcule ${f(real)} ÷ ${f(per)}.`],sol:`1 cm ↔ ${f(per)} ${uni}, donc ${f(real)} ÷ ${f(per)} = ${f(d)} cm.`};
}
function pPct(){
  if(Math.random()<.5){
    const p=P([10,20,25,50,5,15,30,75,40]);let N;do{N=R(2,30)*10}while((N*p)%100);
    return {q:`Calcule ${K(`${p} %`)} de ${K(f(N))}. ${A(`Combien vaut ${p} % de ${f(N)} ?`)}`,type:'num',ans:N*p/100,
      hints:[`Prendre ${p} %, c’est multiplier par ${p} puis diviser par 100.`,`${p} × ${f(N)} ÷ 100 = ?`],sol:`${p} × ${f(N)} ÷ 100 = ${f(N*p/100)}.`};
  }
  const N=P([20,25,40,50,200]),p=P([10,20,30,40,60,75,80,25,35]);if((N*p)%100)return pPct();const m=N*p/100;
  const [qui,grp]=P([['filles','une classe de','élèves'],['demi-pensionnaires','un collège de','élèves'],['votants pour Léa','un vote de','votants']].map(x=>[x[0],`${x[1]} ${N} ${x[2]}`]));
  return {q:`Dans ${K(grp)}, il y a ${K(`${m} ${qui}`)}. ${A(`Quel pourcentage cela représente-t-il ?`)}`,type:'num',ans:p,unit:'%',
    hints:['Pourcentage = partie ÷ total × 100.',`Calcule ${m} ÷ ${N} × 100.`],sol:`${m} ÷ ${N} = ${f(m/N)}, et ${f(m/N)} × 100 = ${p} %.`};
}
function pGraphProp(){
  const t=P(['prop','aff','cour']),a=P([2,3,4,1.5]),b0=P([4,6,8]);
  const fn=t==='prop'?x=>a*x:t==='aff'?x=>a*x+b0:x=>0.4*x*x;
  const ymax=t==='cour'?40:Math.ceil((fn(10)+1)/5)*5;
  const c=['Oui : c’est une droite qui passe par l’origine','Non : c’est une droite, mais elle ne passe pas par l’origine','Non : ce n’est pas une droite'];
  const i=t==='prop'?0:t==='aff'?1:2;
  return MC(`${GRAPH({xmax:10,ymax,xs:1,ys:5,fn,xl:'Grandeur x',yl:'Grandeur y'})}${A('Ce graphique représente-t-il une situation de proportionnalité ?')}`,c[i],c.filter((_,j)=>j!==i),
    {hints:['Une situation de proportionnalité se reconnaît à deux conditions sur le graphique.','Il faut : 1) une droite, 2) qui passe par l’origine (le point (0 ; 0)).'],sol:`Proportionnalité ⇔ droite passant par l’origine. Ici : ${c[i].replace(/^(Oui|Non) : /,'')}.`});
}
function pGraphLire(){
  const [a,xl,yl,ty,tx,uy]=P([[2,'Masse (kg)','Prix (€)','le prix','la masse','€'],[3,'Durée (h)','Distance (km)','la distance','la durée','km'],[5,'Nombre de tickets','Prix (€)','le prix','le nombre de tickets','€'],[1.5,'Volume (L)','Masse (kg)','la masse','le volume','kg']]);
  const x=R(2,9);
  return {q:`${GRAPH({xmax:10,ymax:a*10,xs:1,ys:a,fn:v=>a*v,xl,yl})}Ce graphique représente ${ty} en fonction de ${tx}. ${A(`Lis la valeur de y quand x vaut ${K(f(x))}.`)}`,type:'num',ans:a*x,unit:uy,
    hints:[`Pars de ${f(x)} sur l’axe horizontal, monte jusqu’à la droite, puis va à gauche lire sur l’axe vertical.`,`Chaque carreau vertical vaut ${f(a)} ${uy}.`],sol:`Pour x = ${f(x)}, on lit y = ${f(a*x)} ${uy}.`};
}
function pFrais(){
  const p=P([4.5,3.2,6,2.5,12,4.9]),F=P([5,6,8,3.5,4]),n1=P([2,4,5]),n2=P([10,12,20]);
  const nom=P(['livres','cartes de jeu','DVD','places de concert']);
  return {q:`Sur un site, chaque article coûte ${K(eur(p))} et la livraison coûte ${K(eur(F))}, quel que soit le nombre d’articles achetés (${nom}). ${A('Calcule le montant payé :')}`,type:'multi',
    fields:[{label:`pour ${n1} ${nom}`,ans:rd(n1*p+F,2),unit:'€'},{label:`pour ${n2} ${nom}`,ans:rd(n2*p+F,2),unit:'€'}],
    hints:['Montant = prix des articles + livraison. N’oublie pas la livraison !',`Pour ${n1} : ${n1} × ${f(p)} + ${f(F)}.`],
    sol:`${n1} × ${f(p)} + ${f(F)} = ${eur(rd(n1*p+F,2))} ; ${n2} × ${f(p)} + ${f(F)} = ${eur(rd(n2*p+F,2))}.`};
}
function pFraisProp(){
  const p=P([4.5,3.2,6,2.5]),F=P([5,6,8]),m1=rd(2*p+F,2),m2=rd(10*p+F,2);
  return MC(`Chaque article coûte ${K(eur(p))}, plus ${K(`${eur(F)} de livraison`)} par commande. 2 articles coûtent ${eur(m1)} ; 10 articles coûtent ${eur(m2)}. ${A('Le prix payé est-il proportionnel au nombre d’articles ?')}`,
    'Non : les quotients prix ÷ nombre d’articles ne sont pas égaux',['Oui : plus on achète d’articles, plus on paie','Oui : le prix augmente toujours de la même façon'],
    {hints:['« Plus… plus… » ne suffit pas pour dire qu’il y a proportionnalité.',`Calcule ${f(m1)} ÷ 2 et ${f(m2)} ÷ 10 : obtiens-tu le même nombre ?`],
     sol:`${f(m1)} ÷ 2 = ${f(rd(m1/2,3))} et ${f(m2)} ÷ 10 = ${f(rd(m2/10,3))}. Les quotients sont différents (à cause de la livraison fixe) : ce n’est pas proportionnel.`});
}
function pVitesse(){
  const t=R(0,2);
  if(t===0){const v=P([60,72,80,90,120,48]),m=P([15,20,30,40,45,90]);
    return {q:`Une voiture roule à la vitesse constante de ${K(`${v} km/h`)} pendant ${K(tm(m))}. ${A('Quelle distance parcourt-elle ?')}`,type:'num',ans:rd(v*m/60,2),unit:'km',calc:true,
      hints:['La distance est proportionnelle à la durée : en 60 min, elle fait '+v+' km.',`En 1 min : ${v} ÷ 60 km. Multiplie ensuite par ${m}.`],sol:`${v} × ${m} ÷ 60 = ${f(rd(v*m/60,2))} km.`}}
  if(t===1){const v=P([60,90,120,80]),m=P([20,30,40,45,50,75,90]);const d=v*m/60;
    return {q:`Un train roule à ${K(`${v} km/h`)}. ${A(`Combien de minutes lui faut-il pour parcourir ${K(`${f(d)} km`)} ?`)}`,type:'num',ans:m,unit:'min',calc:true,
      hints:[`À ${v} km/h, le train parcourt ${v} km en 60 min.`,`Produit en croix : durée = ${f(d)} × 60 ÷ ${v}.`],sol:`${f(d)} × 60 ÷ ${v} = ${m} min.`}}
  const m=P([30,90,120,150,45]),v=P([40,60,80,100,12,16]),d=v*m/60;
  return {q:`Un cycliste parcourt ${K(`${f(d)} km`)} en ${K(tm(m))}. ${A('Quelle est sa vitesse moyenne en km/h ?')}`,type:'num',ans:v,unit:'km/h',calc:true,
    hints:['Une vitesse en km/h, c’est la distance parcourue en 1 heure (60 min).',`${tm(m)} = ${f(m/60)} h. Calcule ${f(d)} ÷ ${f(m/60)}.`],sol:`${f(d)} ÷ ${f(m/60)} = ${v} km/h.`};
}
function pEchTrouve(){
  const n=P([25000,50000,100000,200000,250000,500000,1000000,2000000]),d=P([1,2,3,4,5]);const real=d*n/100000;
  return {q:`Sur une carte, ${K(`${d} cm`)} représentent ${K(`${f(real)} km`)} en réalité. ${A('Quelle est l’échelle de la carte ?')} Elle s’écrit 1/n : écris le nombre n.`,type:'num',ans:n,pre:'1 /',calc:true,
    hints:['L’échelle compare deux longueurs dans la même unité : convertis les km en cm (1 km = 100 000 cm).',`${f(real)} km = ${f(real*100000)} cm. Ensuite, combien de cm réels pour 1 cm de carte ?`],
    sol:`${f(real)} km = ${f(real*100000)} cm ; ${f(real*100000)} ÷ ${d} = ${f(n)}. L’échelle est 1/${f(n)}.`};
}
function pVar(){
  const Pr=P([40,60,80,120,25,250,45,30]),p=P([10,20,25,30,15,5,50]),up=Math.random()<.4,c=up?1+p/100:1-p/100;
  return {q:`Un article coûte ${K(eur(Pr))}. Son prix ${up?'augmente':'baisse'} de ${K(`${p} %`)}. ${A('Quel est son nouveau prix ?')}`,type:'num',ans:rd(Pr*c,2),unit:'€',calc:true,
    hints:[`${up?'Augmenter':'Baisser'} de ${p} %, c’est multiplier par 1 ${up?'+':'−'} ${p}/100 = ${f(c)}.`,`Calcule ${f(Pr)} × ${f(c)}.`],
    sol:`${p} % de ${f(Pr)} = ${f(rd(Pr*p/100,2))} €. Nouveau prix : ${f(Pr)} ${up?'+':'−'} ${f(rd(Pr*p/100,2))} = ${eur(rd(Pr*c,2))} (ou ${f(Pr)} × ${f(c)}).`};
}
function pProg(){
  const a=P([2,3,4,5,1.5,2.5]),b=P([1,2,3,4,0.5,1.5]),t=R(0,3);
  const lines=[['Ajouter '+f(b),'Multiplier par '+f(a),'Soustraire '+f(a*b)],['Soustraire '+f(b),'Multiplier par '+f(a),'Ajouter '+f(a*b)],['Ajouter '+f(b),'Multiplier par '+f(a)],['Multiplier par '+f(a),'Ajouter '+f(b)]][t];
  const fn=[x=>(x+b)*a-a*b,x=>(x-b)*a+a*b,x=>(x+b)*a,x=>x*a+b][t],prop=t<2;
  const expr=[`(x + ${f(b)}) × ${f(a)} − ${f(a*b)} = ${f(a)}x + ${f(a*b)} − ${f(a*b)} = ${f(a)}x`,`(x − ${f(b)}) × ${f(a)} + ${f(a*b)} = ${f(a)}x − ${f(a*b)} + ${f(a*b)} = ${f(a)}x`,`(x + ${f(b)}) × ${f(a)} = ${f(a)}x + ${f(a*b)}`,`${f(a)}x + ${f(b)}`][t];
  const prog=`<div class="prog"><div>Choisir un nombre</div>${lines.map(l=>`<div>${K(l)}</div>`).join('')}</div>`;
  if(Math.random()<.4){const x=R(2,9);return {q:`Voici un programme de calcul :${prog}${A(`Quel résultat obtient-on en choisissant ${x} ?`)}`,type:'num',ans:rd(fn(x),4),calc:true,
    hints:['Applique les étapes une par une, dans l’ordre.',`Première étape avec ${x} : ${lines[0].toLowerCase()}.`],sol:`Avec x = ${x} : ${expr.split(' = ').pop().replace(/x/g,` × ${x}`)} = ${f(rd(fn(x),4))}.`}}
  return MC(`Voici un programme de calcul :${prog}${A('Le résultat est-il proportionnel au nombre choisi au départ ?')}`,
    prop?`Oui : le résultat est toujours égal à ${f(a)} × le nombre choisi`:'Non : le résultat n’est pas toujours un même multiple du nombre choisi',
    [prop?'Non : le résultat n’est pas toujours un même multiple du nombre choisi':`Oui : le résultat est toujours égal à ${f(a)} × le nombre choisi`],
    {hints:['Teste avec 1 puis avec 2 : si le nombre double, le résultat double-t-il ?','Appelle x le nombre choisi et écris l’expression, puis développe-la.'],sol:`Avec x : ${expr}. ${prop?`Le résultat vaut toujours ${f(a)}x : c’est proportionnel (coefficient ${f(a)}).`:'Il reste un nombre ajouté : ce n’est pas de la forme k × x, donc pas proportionnel.'}`,keep:true});
}
function pKmh(){
  if(Math.random()<.5){const v=P([36,54,72,90,108,130,50]);return {q:`Convertis ${K(`${v} km/h`)} en ${A('m/s')}, arrondi au dixième.`,type:'num',ans:rd(v/3.6,1),tol:.051,unit:'m/s',calc:true,
    hints:['1 km/h = 1 000 m en 3 600 s. On divise donc par 3,6.',`Calcule ${v} ÷ 3,6.`],sol:`${v} ÷ 3,6 ≈ ${f(rd(v/3.6,1))} m/s.`}}
  const v=P([5,10,15,20,25,30]);return {q:`Un guépard court à ${K(`${v} m/s`)}. ${A('Quelle est sa vitesse en km/h ?')}`,type:'num',ans:v*3.6,unit:'km/h',calc:true,
    hints:['En 1 s il fait '+v+' m ; en 1 h (3 600 s) il fait 3 600 fois plus.','Pour passer des m/s aux km/h, on multiplie par 3,6.'],sol:`${v} × 3,6 = ${f(v*3.6)} km/h.`};
}

/* ================== RELATIFS ================== */
function rAdd(){
  const a=RNZ(-15,15),b=RNZ(-15,15),op=P(['+','−']),ans=op==='+'?a+b:a-b,e=`${f(a)} ${op} ${pr(b)}`;
  const same=(a<0)===(b<0);
  return {q:`Calcule : ${K(e)}`,type:'num',ans,
    hints:op==='−'?['Soustraire un nombre, c’est ajouter son opposé.',`${e} = ${f(a)} + ${pr(-b)}`]:[same?'Même signe : on ajoute les distances à zéro et on garde ce signe.':'Signes différents : on soustrait les distances à zéro et on garde le signe du nombre le plus loin de zéro.',`Distances à zéro : ${Math.abs(a)} et ${Math.abs(b)}.`],
    sol:`${e} = ${f(ans)}`};
}
function rTemp(){
  if(Math.random()<.5){const t1=R(-12,4),d=R(3,15)*P([1,-1]);return {q:`À 6 h, le thermomètre indique ${K(`${f(t1)} °C`)}. Ensuite, la température ${K(`${d>0?'monte':'baisse'} de ${Math.abs(d)} °C`)}. ${A('Quelle température fait-il alors ?')}`,type:'num',ans:t1+d,unit:'°C',
    hints:[d>0?'Monter, c’est ajouter.':'Baisser, c’est soustraire.',`Calcule ${f(t1)} ${d>0?'+':'−'} ${Math.abs(d)}.`],sol:`${f(t1)} ${d>0?'+':'−'} ${Math.abs(d)} = ${f(t1+d)} °C.`}}
  const t1=R(-15,-1),t2=R(1,12);return {q:`La nuit, il fait ${K(`${f(t1)} °C`)} ; l’après-midi, ${K(`${f(t2)} °C`)}. ${A('Quel est l’écart de température ?')}`,type:'num',ans:t2-t1,unit:'°C',
    hints:['L’écart, c’est la plus grande valeur moins la plus petite.',`Calcule ${f(t2)} − ${pr(t1)}, soit ${f(t2)} + ${-t1}.`],sol:`${f(t2)} − ${pr(t1)} = ${f(t2)} + ${-t1} = ${t2-t1} °C.`};
}
function rMul(){
  const a=RNZ(-12,12),b=RNZ(-12,12),div=Math.random()<.4;const e=div?`${f(a*b)} ÷ ${pr(b)}`:`${f(a)} × ${pr(b)}`,ans=div?a:a*b;
  return {q:`Calcule : ${K(e)}`,type:'num',ans,hints:['Règle des signes : même signe → positif ; signes différents → négatif.',`Signe du résultat : ${ans<0?'négatif':'positif'}. Calcule ensuite ${div?`${Math.abs(a*b)} ÷ ${Math.abs(b)}`:`${Math.abs(a)} × ${Math.abs(b)}`}.`],sol:`${e} = ${f(ans)}`};
}
function rSign(){
  const n=R(3,4),fs=Array.from({length:n},()=>RNZ(-5,5));const ans=fs.reduce((a,b)=>a*b,1),neg=fs.filter(x=>x<0).length,e=fs.map(pr).join(' × ');
  return {q:`Calcule : ${K(e)}`,type:'num',ans,hints:['Compte les facteurs négatifs : nombre pair → résultat positif ; impair → négatif.',`Il y a ${neg} facteur${neg>1?'s':''} négatif${neg>1?'s':''} : le résultat est ${neg%2?'négatif':'positif'}.`],sol:`${e} = ${f(ans)}`};
}
function rPrio(){
  const a=RNZ(-9,9),b=RNZ(-9,9),c=RNZ(-6,6),d=RNZ(-6,6),t=R(0,3);
  const [e,ans,s1]=[[`${f(a)} + ${pr(b)} × ${pr(c)}`,a+b*c,`${pr(b)} × ${pr(c)} = ${f(b*c)}`],[`${f(a)} − ${pr(b)} × ${pr(c)}`,a-b*c,`${pr(b)} × ${pr(c)} = ${f(b*c)}`],[`(${f(a)} + ${pr(b)}) × ${pr(c)}`,(a+b)*c,`${f(a)} + ${pr(b)} = ${f(a+b)}`],[`${f(a)} × ${pr(b)} − ${pr(c)} × ${pr(d)}`,a*b-c*d,`${f(a)} × ${pr(b)} = ${f(a*b)} et ${pr(c)} × ${pr(d)} = ${f(c*d)}`]][t];
  return {q:`Calcule : ${K(e)}`,type:'num',ans,hints:['Priorités : d’abord les parenthèses, puis × et ÷, enfin + et −.',`Première étape : ${s1}.`],sol:`${e} : ${s1}, puis on obtient ${f(ans)}.`};
}

/* ================== FRACTIONS ================== */
function fSimp(){
  let d=R(2,9),n;do{n=R(1,2*d)}while(gcd(n,d)!==1||n===d);const m=R(2,7);
  return {q:`${A('Simplifie au maximum')} la fraction ${K(FR(n*m,d*m))}`,type:'frac',ans:{n,d},irr:true,
    hints:['Cherche un nombre qui divise à la fois le numérateur et le dénominateur.',`${n*m} et ${d*m} sont tous les deux divisibles par ${m}.`],sol:`${FR(n*m,d*m)} = ${FR(n*m/m,d*m/m)} car on divise en haut et en bas par ${m}. ${FR(n,d)} est irréductible.`};
}
function fSame(){
  const d=R(3,12),op=P(['+','−']);let a=R(1,d+4),b=R(1,d);if(op==='−'&&b>=a)[a,b]=[b+1,a];const r=fx(op==='+'?a+b:a-b,d);
  return {q:`Calcule : ${K(`${FR(a,d)} ${op} ${FR(b,d)}`)}`,type:'frac',ans:r,hints:['Même dénominateur : on garde le dénominateur et on calcule avec les numérateurs.',`Numérateur : ${a} ${op} ${b}.`],sol:`${FR(a,d)} ${op} ${FR(b,d)} = ${FR(op==='+'?a+b:a-b,d)}${r.d!==d?` = ${fxS(r)}`:''}`};
}
function fAdd(){
  let b,d;if(Math.random()<.5){b=R(2,5);d=b*R(2,4)}else{b=P([2,3,4,5]);do{d=P([3,5,7])}while(d===b)}
  let a=R(1,2*b-1);if(a%b===0)a++;const c=R(1,d-1),op=P(['+','−']),L=b*d/gcd(b,d),A1=a*L/b,C1=c*L/d,num=op==='+'?A1+C1:A1-C1,r=fx(num,L);
  return {q:`Calcule : ${K(`${FR(a,b)} ${op} ${FR(c,d)}`)}`,type:'frac',ans:r,hints:['Mets les deux fractions au même dénominateur avant d’ajouter ou de soustraire.',`Dénominateur commun : ${L}. ${FR(a,b)} = ${FR(A1,L)} et ${FR(c,d)} = ${FR(C1,L)}.`],
    sol:`${FR(A1,L)} ${op} ${FR(C1,L)} = ${FRs(num,L)}${r.d!==L?` = ${fxS(r)}`:''}`};
}
function fMul(){
  const a=RNZ(-7,9),b=R(2,9),c=R(1,9),d=R(2,9),r=fx(a*c,b*d);
  return {q:`Calcule : ${K(`${FRs(a,b)} × ${FR(c,d)}`)}`,type:'frac',ans:r,hints:['On multiplie les numérateurs entre eux et les dénominateurs entre eux.',`Numérateur : ${f(a)} × ${c} ; dénominateur : ${b} × ${d}.`],sol:`${FRs(a,b)} × ${FR(c,d)} = ${FRs(a*c,b*d)}${r.d!==b*d?` = ${fxS(r)}`:''}`};
}
function fOf(){
  const d=P([3,4,5,6,8]),n=R(1,d-1),N=d*R(3,10),[qui,de]=P([['élèves','sont demi-pensionnaires'],['billes','sont bleues'],['pages','sont déjà lues'],['km','sont faits à vélo']]);
  return {q:`Les ${K(FR(n,d))} des ${K(`${N} ${qui}`)} ${de}. ${A('Combien cela fait-il ?')}`,type:'num',ans:n*N/d,unit:qui,hints:[`Prendre ${n}/${d} d’un nombre : on le divise par ${d}, puis on multiplie par ${n}.`,`${N} ÷ ${d} = ${N/d}.`],sol:`${N} ÷ ${d} × ${n} = ${n*N/d} ${qui}.`};
}
function fDiv(){
  const a=R(1,9),b=R(2,9),c=R(1,9),d=R(2,9),r=fx(a*d,b*c);
  return {q:`Calcule : ${K(`${FR(a,b)} ÷ ${FR(c,d)}`)}`,type:'frac',ans:r,hints:['Diviser par une fraction, c’est multiplier par son inverse.',`${FR(a,b)} ÷ ${FR(c,d)} = ${FR(a,b)} × ${FR(d,c)}.`],sol:`${FR(a,b)} × ${FR(d,c)} = ${FR(a*d,b*c)}${r.d!==b*c||r.n!==a*d?` = ${fxS(r)}`:''}`};
}
function fPrio(){
  const a=R(1,5),b=P([2,3,4,6]),c=R(1,5),d=R(2,5),e=R(1,5),g=R(2,5);const pm=fx(c*e,d*g),L=b*pm.d/gcd(b,pm.d),num=a*L/b+pm.n*L/pm.d,r=fx(num,L);
  return {q:`Calcule : ${K(`${FR(a,b)} + ${FR(c,d)} × ${FR(e,g)}`)}`,type:'frac',ans:r,hints:['La multiplication est prioritaire sur l’addition.',`${FR(c,d)} × ${FR(e,g)} = ${fxS(pm)}. Ajoute ensuite ${FR(a,b)}.`],sol:`${FR(a,b)} + ${fxS(pm)} = ${fxS(r)}`};
}

/* ================== PUISSANCES ================== */
function wPow(){
  const a=P([2,3,4,5,-2,-3,10]),n=a===10?R(2,6):Math.abs(a)<=3?R(2,5):R(2,3),b=a<0?`(${f(a)})`:f(a);
  return {q:`Calcule : ${K(pw(b,n))}`,type:'num',ans:a**n,hints:[`${pw(b,n)} = ${b} multiplié par lui-même : ${n} facteurs.`,`${Array(n).fill(b).join(' × ')}`],sol:`${pw(b,n)} = ${Array(n).fill(b).join(' × ')} = ${f(a**n)}`};
}
function w10(){
  const n=R(2,7);return {q:`${A('Écris en écriture décimale')} : ${K(pw('10',n))}`,type:'num',ans:10**n,hints:['10 puissance n (n positif) : un 1 suivi de n zéros.',`Ici : un 1 suivi de ${n} zéros.`],sol:`${pw('10',n)} = ${f(10**n)}`};
}
function wRule(){
  const a=RNZ(-4,8),b=RNZ(-4,8),t=R(0,2);
  const [e,ans,h]=[[`${pw('10',a)} × ${pw('10',b)}`,a+b,'Pour un produit, on ajoute les exposants.'],[`${FR('10<sup>'+f(a)+'</sup>','10<sup>'+f(b)+'</sup>')}`,a-b,'Pour un quotient, on soustrait les exposants (haut − bas).'],[`(${pw('10',a)})<sup>${Math.abs(b)}</sup>`,a*Math.abs(b),'Puissance d’une puissance : on multiplie les exposants.']][t];
  return {q:`Complète : ${K(e)} = 10<sup>?</sup>. ${A('Écris l’exposant.')}`,type:'num',ans,hints:[h,t===0?`${f(a)} + ${pr(b)}`:t===1?`${f(a)} − ${pr(b)}`:`${f(a)} × ${Math.abs(b)}`],sol:`${e} = ${pw('10',ans)}`};
}
function wNeg(){
  const n=R(1,5);if(Math.random()<.5)return {q:`${A('Écris en écriture décimale')} : ${K(pw('10',-n))}`,type:'num',ans:10**-n,tol:1e-12,hints:['10 puissance −n = 1 ÷ 10 puissance n.',`Le 1 se trouve au ${n}e rang après la virgule.`],sol:`${pw('10',-n)} = ${f(10**-n)}`};
  return {q:`Complète : ${K(f(10**-n))} = 10<sup>?</sup>. ${A('Écris l’exposant.')}`,type:'num',ans:-n,hints:['Pour les nombres inférieurs à 1, l’exposant est négatif.',`Compte à quel rang après la virgule se trouve le 1.`],sol:`${f(10**-n)} = ${pw('10',-n)}`};
}
function wSci(){
  const m=Math.random()<.5?R(11,99)/10:R(101,999)/100,e=P([-4,-3,-2,3,4,5,6,7,8]),N=Number((m*10**e).toPrecision(10));
  return {q:`${A('Écris en notation scientifique')} a × 10<sup>n</sup> le nombre ${K(f(N))}`,type:'multi',fields:[{label:'a (entre 1 et 10)',ans:m,tol:1e-9},{label:'n (exposant)',ans:e}],
    hints:['En notation scientifique, a a un seul chiffre non nul avant la virgule.',`a = ${f(m)}. De combien de rangs faut-il déplacer la virgule ?`],sol:`${f(N)} = ${f(m)} × ${pw('10',e)}`};
}
function wSciProd(){
  let a,b;do{a=P([1.2,1.5,2,2.5,3,4]);b=P([1.5,2,3,4,2.5])}while(a*b>=10);const m=R(-3,8),n=R(-3,8);
  return {q:`Calcule et donne le résultat en notation scientifique : ${K(`(${f(a)} × ${pw('10',m)}) × (${f(b)} × ${pw('10',n)})`)}`,type:'multi',fields:[{label:'a',ans:rd(a*b,4),tol:1e-9},{label:'n (exposant)',ans:m+n}],
    hints:['Regroupe : (nombres ensemble) × (puissances de 10 ensemble).',`${f(a)} × ${f(b)} = ${f(rd(a*b,4))} et ${pw('10',m)} × ${pw('10',n)} = ${pw('10',m+n)}.`],sol:`= ${f(rd(a*b,4))} × ${pw('10',m+n)}`};
}

/* ================== CALCUL LITTÉRAL ================== */
function lSub(){
  const a=RNZ(-9,9),b=R(-9,9),x=RNZ(-5,6),e=poly([[a,'x'],[b,'']]);
  return {q:`On donne ${K(`A = ${e}`)}. ${A(`Calcule A pour ${K(`x = ${f(x)}`)}.`)}`,type:'num',ans:a*x+b,hints:[`Remplace x par ${pr(x)}. Attention : ${f(a)}x veut dire ${f(a)} × x.`,`A = ${f(a)} × ${pr(x)}${b?` ${b<0?'−':'+'} ${Math.abs(b)}`:''}`],sol:`A = ${f(a)} × ${pr(x)}${b?` ${b<0?'−':'+'} ${Math.abs(b)}`:''} = ${f(a*x+b)}`};
}
function lSub2(){
  const a=RNZ(-4,4),b=R(-6,6),c=R(-9,9),x=RNZ(-4,4),v=a*x*x+b*x+c,e=poly([[a,X2],[b,'x'],[c,'']]);
  return {q:`On donne ${K(`B = ${e}`)}. ${A(`Calcule B pour ${K(`x = ${f(x)}`)}.`)}`,type:'num',ans:v,hints:[`x<sup>2</sup> = x × x. Pour x = ${f(x)} : ${pr(x)}<sup>2</sup> = ${x*x} (toujours positif !).`,`B = ${f(a)} × ${x*x}${b?` + ${pr(b)} × ${pr(x)}`:''}${c?` + ${pr(c)}`:''}`],sol:`B = ${f(a)} × ${x*x}${b?` + ${pr(b)} × ${pr(x)}`:''}${c?` + ${pr(c)}`:''} = ${f(v)}`};
}
function lRed(){
  const a=R(2,9),b=RNZ(-9,9),c=RNZ(-8,8),d=RNZ(-9,9),e=poly([[a,'x'],[b,''],[c,'x'],[d,'']]),ok=poly([[a+c,'x'],[b+d,'']]);
  return MC(`${A('Réduis')} l’expression ${K(e)}`,ok,uniq(ok,shuf([poly([[a-c,'x'],[b+d,'']]),poly([[a+b+c+d,'x']]),poly([[a+c,'x'],[b-d,'']]),poly([[a+c,X2],[b+d,'']]),poly([[a+c+1,'x'],[b+d,'']])])),
    {hints:['On regroupe les termes en x entre eux, et les nombres entre eux.',`Termes en x : ${poly([[a,'x'],[c,'x']])} ; nombres : ${poly([[b,''],[d,'']])}.`],sol:`${poly([[a,'x'],[c,'x']])} = ${poly([[a+c,'x']])} et ${poly([[b,''],[d,'']])} = ${f(b+d)}, donc ${e} = ${ok}.`});
}
function lDev(){
  const k=RNZ(-7,7),a=R(1,6),b=RNZ(-9,9),kk=Math.abs(k)===1?3*k:k,e=`${f(kk)}(${poly([[a,'x'],[b,'']])})`,ok=poly([[kk*a,'x'],[kk*b,'']]);
  return MC(`${A('Développe')} : ${K(e)}`,ok,uniq(ok,shuf([poly([[kk*a,'x'],[b,'']]),poly([[kk*a,'x'],[-kk*b,'']]),poly([[kk+a,'x'],[kk*b,'']]),poly([[a,'x'],[kk*b,'']]),poly([[kk*a+kk*b,'x']])])),
    {hints:['k(a + b) = k × a + k × b : on multiplie chaque terme de la parenthèse.',`${f(kk)} × ${f(a)}x = ${poly([[kk*a,'x']])} et ${f(kk)} × ${pr(b)} = ${f(kk*b)}.`],sol:`${e} = ${ok}`});
}
function lDouble(){
  const a=R(1,3),c=R(1,3),b=RNZ(-6,6),d=RNZ(-6,6),e=`(${poly([[a,'x'],[b,'']])})(${poly([[c,'x'],[d,'']])})`,ok=poly([[a*c,X2],[a*d+b*c,'x'],[b*d,'']]);
  return MC(`${A('Développe et réduis')} : ${K(e)}`,ok,uniq(ok,shuf([poly([[a*c,X2],[b*d,'']]),poly([[a*c,X2],[a*d-b*c,'x'],[b*d,'']]),poly([[a*c,X2],[a*d+b*c,'x'],[b+d,'']]),poly([[a+c,'x'],[b*d,'']]),poly([[a*c,X2],[a*d+b*c+1,'x'],[-b*d,'']])])),
    {hints:['Double distributivité : (a + b)(c + d) = ac + ad + bc + bd. Chaque terme de la 1re parenthèse multiplie chaque terme de la 2e.',`On obtient ${poly([[a*c,X2],[a*d,'x'],[b*c,'x'],[b*d,'']])}. Il reste à réduire les termes en x.`],sol:`${e} = ${poly([[a*c,X2],[a*d,'x'],[b*c,'x'],[b*d,'']])} = ${ok}`});
}
function lTest(){
  const t=R(-3,5);let a,c;do{a=RNZ(-5,6);c=RNZ(-5,6)}while(a===c);const b=R(-9,9),ok=Math.random()<.5,d=(a-c)*t+b+(ok?0:P([1,2,-1,3]));
  const L=a*t+b,Rr=c*t+d,eq=`${poly([[a,'x'],[b,'']])} = ${poly([[c,'x'],[d,'']])}`;
  return MC(`L’égalité ${K(eq)} est-elle vraie pour ${K(`x = ${f(t)}`)} ? ${A('Choisis la bonne réponse.')}`,ok?'Oui, elle est vraie':'Non, elle est fausse',[ok?'Non, elle est fausse':'Oui, elle est vraie'],
    {hints:['Calcule séparément le membre de gauche et le membre de droite en remplaçant x.',`À gauche : ${f(a)} × ${pr(t)} + ${pr(b)} = ${f(L)}.`],sol:`À gauche : ${f(L)} ; à droite : ${f(c)} × ${pr(t)} + ${pr(d)} = ${f(Rr)}. ${ok?'Les deux sont égaux : l’égalité est vraie.':'Ils sont différents : l’égalité est fausse.'}`,keep:true});
}

/* ================== ÉQUATIONS ================== */
function eAdd(){const a=R(2,20),s=R(-10,20),plus=Math.random()<.5,eq=plus?`x + ${a} = ${f(s+a)}`:`x − ${a} = ${f(s-a)}`;
  return {q:`${A('Résous')} l’équation ${K(eq)}`,type:'num',ans:s,pre:'x =',hints:[plus?`Soustrais ${a} des deux côtés.`:`Ajoute ${a} des deux côtés.`,plus?`x = ${f(s+a)} − ${a}`:`x = ${f(s-a)} + ${a}`],sol:`x = ${f(s)}. Vérification : ${f(s)} ${plus?'+':'−'} ${a} = ${f(plus?s+a:s-a)}.`}}
function eMul(){const a=RNZ(-9,9),aa=Math.abs(a)===1?5*a:a,s=R(-9,12),eq=`${poly([[aa,'x']])} = ${f(aa*s)}`;
  return {q:`${A('Résous')} l’équation ${K(eq)}`,type:'num',ans:s,pre:'x =',hints:[`${f(aa)}x veut dire ${f(aa)} × x : divise les deux côtés par ${f(aa)}.`,`x = ${f(aa*s)} ÷ ${pr(aa)}`],sol:`x = ${f(aa*s)} ÷ ${pr(aa)} = ${f(s)}`}}
function eAff(){let a=RNZ(-9,9);if(Math.abs(a)===1)a=3;const b=RNZ(-15,15),s=R(-8,10),c=a*s+b,eq=`${poly([[a,'x'],[b,'']])} = ${f(c)}`;
  return {q:`${A('Résous')} l’équation ${K(eq)}`,type:'num',ans:s,pre:'x =',hints:[`D’abord, enlève le ${f(b)} : ${b>0?'soustrais':'ajoute'} ${Math.abs(b)} des deux côtés.`,`${poly([[a,'x']])} = ${f(c-b)}, puis divise par ${f(a)}.`],sol:`${poly([[a,'x']])} = ${f(c)} ${b>0?'−':'+'} ${Math.abs(b)} = ${f(c-b)}, donc x = ${f(c-b)} ÷ ${pr(a)} = ${f(s)}.`}}
function eTwo(){let a,c;do{a=RNZ(-6,9);c=RNZ(-6,9)}while(a===c);const s=R(-6,8),b=R(-12,12),d=(a-c)*s+b,eq=`${poly([[a,'x'],[b,'']])} = ${poly([[c,'x'],[d,'']])}`;
  return {q:`${A('Résous')} l’équation ${K(eq)}`,type:'num',ans:s,pre:'x =',hints:[`Regroupe les x à gauche : ${c>0?'soustrais':'ajoute'} ${poly([[Math.abs(c),'x']])} des deux côtés.`,`${poly([[a-c,'x'],[b,'']])} = ${f(d)}`],sol:`${poly([[a-c,'x'],[b,'']])} = ${f(d)} ⇒ ${poly([[a-c,'x']])} = ${f(d-b)} ⇒ x = ${f(s)}.`}}
function eProb(){
  const t=R(0,2);
  if(t===0){const a=R(2,9),b=R(1,15),s=R(2,15),c=a*s+b;return {q:`« Je pense à un nombre. Je le ${K(`multiplie par ${a}`)}, puis ${K(`j’ajoute ${b}`)}. J’obtiens ${K(f(c))}. » ${A('Quel est ce nombre ?')}`,type:'num',ans:s,
    hints:['Appelle x le nombre : écris l’équation.',`${a}x + ${b} = ${c}`],sol:`${a}x + ${b} = ${c} ⇒ ${a}x = ${c-b} ⇒ x = ${s}.`}}
  if(t===1){const s=R(5,15),k=R(2,9),T=2*s+k;return {q:`Léa a ${K(`${k} ans de plus`)} que son frère. À eux deux, ils ont ${K(`${T} ans`)}. ${A('Quel âge a son frère ?')}`,type:'num',ans:s,unit:'ans',
    hints:['Appelle x l’âge du frère. Léa a alors x + '+k+' ans.',`x + (x + ${k}) = ${T}, soit 2x + ${k} = ${T}.`],sol:`2x + ${k} = ${T} ⇒ 2x = ${T-k} ⇒ x = ${s} ans.`}}
  const x=R(2,15),a=R(1,8),Pm=2*(2*x+a);return {q:`Un rectangle a pour longueur ${K(`x + ${a}`)} cm et pour largeur ${K('x cm')}. Son périmètre vaut ${K(`${Pm} cm`)}. ${A('Que vaut x ?')}`,type:'num',ans:x,unit:'cm',
    hints:['Périmètre = 2 × (longueur + largeur).',`2 × (x + ${a} + x) = ${Pm}, soit 4x + ${2*a} = ${Pm}.`],sol:`4x + ${2*a} = ${Pm} ⇒ 4x = ${Pm-2*a} ⇒ x = ${x} cm.`};
}

/* ================== PYTHAGORE ================== */
function yHyp(){
  let [a,b,c]=P(TRIPLES.slice(0,5));const k=c<=13?P([1,1,2]):1;a*=k;b*=k;c*=k;if(Math.random()<.5)[a,b]=[b,a];const n=P(NAMES);
  return {q:`${TRI(n,{AB:`${a} cm`,AC:`${b} cm`,BC:'?'})}Le triangle ${n.join('')} est ${K(`rectangle en ${n[0]}`)}, avec ${K(`${n[0]}${n[1]} = ${a} cm`)} et ${K(`${n[0]}${n[2]} = ${b} cm`)}. ${A(`Calcule ${n[1]}${n[2]}.`)}`,type:'num',ans:c,unit:'cm',
    hints:[`L’hypoténuse ${n[1]}${n[2]} est opposée à l’angle droit : ${n[1]}${n[2]}² = ${n[0]}${n[1]}² + ${n[0]}${n[2]}².`,`${n[1]}${n[2]}² = ${a*a} + ${b*b} = ${c*c}. Quel nombre au carré donne ${c*c} ?`],sol:`${n[1]}${n[2]}² = ${a}² + ${b}² = ${c*c}, donc ${n[1]}${n[2]} = √${c*c} = ${c} cm.`};
}
function yLeg(){
  const n=P(NAMES);let a,c,ans,tol,calc=false;
  if(Math.random()<.5){const t=P(TRIPLES);a=t[0];c=t[2];ans=t[1]}else{c=R(8,20);a=R(3,c-2);ans=rd(Math.sqrt(c*c-a*a),1);tol=.051;calc=true}
  return {q:`${TRI(n,{AB:`${a} cm`,AC:'?',BC:`${c} cm`})}Le triangle ${n.join('')} est ${K(`rectangle en ${n[0]}`)}, avec ${K(`${n[1]}${n[2]} = ${c} cm`)} et ${K(`${n[0]}${n[1]} = ${a} cm`)}. ${A(`Calcule ${n[0]}${n[2]}${calc?', arrondi au dixième':''}.`)}`,type:'num',ans,tol,unit:'cm',calc,
    hints:[`Ici on cherche un côté de l’angle droit : ${n[0]}${n[2]}² = ${n[1]}${n[2]}² − ${n[0]}${n[1]}² (on soustrait !).`,`${n[0]}${n[2]}² = ${c*c} − ${a*a} = ${c*c-a*a}.`],sol:`${n[0]}${n[2]}² = ${c*c} − ${a*a} = ${c*c-a*a}, donc ${n[0]}${n[2]} = √${c*c-a*a} ${calc?'≈':'='} ${f(ans)} cm.`};
}
function yHypDec(){
  const n=P(NAMES);let a,b;do{a=R(3,15);b=R(3,15)}while(Number.isInteger(Math.sqrt(a*a+b*b)));const ans=rd(Math.sqrt(a*a+b*b),1);
  return {q:`${TRI(n,{AB:`${a} m`,AC:`${b} m`,BC:'?'})}${n.join('')} est ${K(`rectangle en ${n[0]}`)} ; ${K(`${n[0]}${n[1]} = ${a} m`)}, ${K(`${n[0]}${n[2]} = ${b} m`)}. ${A(`Calcule ${n[1]}${n[2]}, arrondi au dixième.`)}`,type:'num',ans,tol:.051,unit:'m',calc:true,
    hints:[`${n[1]}${n[2]}² = ${n[0]}${n[1]}² + ${n[0]}${n[2]}².`,`${n[1]}${n[2]}² = ${a*a+b*b}. Utilise la touche √ de la calculatrice.`],sol:`${n[1]}${n[2]} = √${a*a+b*b} ≈ ${f(ans)} m.`};
}
function yRec(){
  const t=P(TRIPLES.slice(0,6)),k=P([1,1.5,2,0.5,3]),ok=Math.random()<.5;let s=t.map(v=>v*k);if(!ok)s[P([0,2])]+=P([0.5,1]);
  const n=P(NAMES),sides=shuf([[n[0]+n[1],s[0]],[n[0]+n[2],s[1]],[n[1]+n[2],s[2]]]),big=sides.reduce((m,x)=>x[1]>m[1]?x:m),oth=sides.filter(x=>x!==big);
  const B2=rd(big[1]**2,4),S2=rd(oth[0][1]**2+oth[1][1]**2,4);
  return MC(`Le triangle ${n.join('')} a pour côtés ${sides.map(([nm,v])=>K(`${nm} = ${f(v)} cm`)).join(', ')}. ${A('Ce triangle est-il rectangle ?')}`,B2===S2?'Oui, il est rectangle':'Non, il n’est pas rectangle',[B2===S2?'Non, il n’est pas rectangle':'Oui, il est rectangle'],
    {calc:true,hints:['Repère le plus grand côté : compare son carré à la somme des carrés des deux autres.',`Le plus grand côté est ${big[0]} : ${big[0]}² = ${f(B2)}.`],sol:`${big[0]}² = ${f(B2)} et ${oth[0][0]}² + ${oth[1][0]}² = ${f(S2)}. ${B2===S2?`Égalité : d’après la réciproque du théorème de Pythagore, le triangle est rectangle (l’angle droit est opposé à ${big[0]}).`:'Pas d’égalité : d’après le théorème de Pythagore (sa contraposée), le triangle n’est pas rectangle.'}`,keep:true});
}
function yReal(){
  if(Math.random()<.5){const L=P([3,3.5,4,5,6]),d=P([0.8,1,1.2,1.5,2]),h=rd(Math.sqrt(L*L-d*d),1);
    return {q:`Une échelle de ${K(`${f(L)} m`)} est posée contre un mur vertical. Son pied est à ${K(`${f(d)} m`)} du mur. ${A('À quelle hauteur arrive le haut de l’échelle ?')} Arrondis au dixième.`,type:'num',ans:h,tol:.051,unit:'m',calc:true,
      hints:['Le mur, le sol et l’échelle forment un triangle rectangle. L’échelle est l’hypoténuse.',`hauteur² = ${f(L)}² − ${f(d)}² = ${f(rd(L*L-d*d,4))}.`],sol:`hauteur = √${f(rd(L*L-d*d,4))} ≈ ${f(h)} m.`}}
  const w=P([64,80,96,112]),h=w*9/16,dg=rd(Math.sqrt(w*w+h*h),1);
  return {q:`Un écran rectangulaire mesure ${K(`${w} cm`)} de large et ${K(`${h} cm`)} de haut. ${A('Quelle est la longueur de sa diagonale ?')} Arrondis au dixième.`,type:'num',ans:dg,tol:.051,unit:'cm',calc:true,
    hints:['La diagonale coupe le rectangle en deux triangles rectangles : elle est l’hypoténuse.',`diagonale² = ${w}² + ${h}² = ${w*w+h*h}.`],sol:`diagonale = √${w*w+h*h} ≈ ${f(dg)} cm.`};
}

/* ================== STATISTIQUES & PROBABILITÉS ================== */
function sMoy(){
  const n=R(5,7),v=Array.from({length:n},()=>R(6,19)),s=v.reduce((a,b)=>a+b,0),m=s/n,ex=Number.isInteger(m*10);
  return {q:`Voici les notes de Sacha : ${K(v.join(' ; '))}. ${A(`Calcule sa moyenne${ex?'':', arrondie au dixième'}.`)}`,type:'num',ans:rd(m,1),tol:ex?1e-9:.051,calc:true,
    hints:['Moyenne = somme des valeurs ÷ nombre de valeurs.',`Somme : ${s}. Nombre de notes : ${n}.`],sol:`${s} ÷ ${n} ${ex?'=':'≈'} ${f(rd(m,1))}`};
}
function sEt(){
  const v=Array.from({length:R(6,8)},()=>R(-8,18)),mx=Math.max(...v),mn=Math.min(...v);
  return {q:`Températures relevées à midi pendant une semaine (°C) : ${K(v.map(f).join(' ; '))}. ${A('Quelle est l’étendue de cette série ?')}`,type:'num',ans:mx-mn,unit:'°C',hints:['Étendue = plus grande valeur − plus petite valeur.',`Plus grande : ${f(mx)} ; plus petite : ${f(mn)}.`],sol:`${f(mx)} − ${pr(mn)} = ${mx-mn} °C.`};
}
function sMed(){
  const n=P([7,8,9]),v=Array.from({length:n},()=>R(1,20)),s=v.slice().sort((a,b)=>a-b),med=n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2;
  return {q:`Nombre de livres lus cette année par ${n} élèves : ${K(v.join(' ; '))}. ${A('Quelle est la médiane de cette série ?')}`,type:'num',ans:med,
    hints:['Range d’abord les valeurs dans l’ordre croissant.',`Rangées : ${s.join(' ; ')}. ${n%2?`Il y a ${n} valeurs : la médiane est la ${(n+1)/2}e.`:`Il y a ${n} valeurs : la médiane est entre la ${n/2}e et la ${n/2+1}e.`}`],
    sol:`Série rangée : ${s.join(' ; ')}. Médiane : ${n%2?f(med):`(${s[n/2-1]} + ${s[n/2]}) ÷ 2 = ${f(med)}`}.`};
}
function sPond(){
  const vals=shuf([8,10,12,14,16,18]).slice(0,4).sort((a,b)=>a-b),eff=vals.map(()=>R(1,6)),N=eff.reduce((a,b)=>a+b,0),S=vals.reduce((a,v,i)=>a+v*eff[i],0),m=S/N,ex=Number.isInteger(m*10);
  return {q:`Notes d’un contrôle dans une classe :${TB([['Note',...vals.map(v=>K(v))],['Effectif',...eff.map(e=>K(e))]])}${A(`Calcule la moyenne de la classe${ex?'':', arrondie au dixième'}.`)}`,type:'num',ans:rd(m,1),tol:ex?1e-9:.051,calc:true,
    hints:['Moyenne pondérée : (note × effectif) pour chaque colonne, on additionne, puis on divise par l’effectif total.',`Somme des produits : ${S}. Effectif total : ${N}.`],sol:`${vals.map((v,i)=>`${v}×${eff[i]}`).join(' + ')} = ${S} ; ${S} ÷ ${N} ${ex?'=':'≈'} ${f(rd(m,1))}`};
}
function sProb(){
  const t=R(0,2);
  if(t===0){const r=R(1,6),b=R(1,6),v=R(1,5),T=r+b+v,c=R(0,3);
    const [lab,num]=[[`rouge`,r],[`bleue`,b],[`verte`,v],[`qui ne soit pas bleue`,r+v]][c];
    return {q:`Une urne contient ${K(`${r} boules rouges`)}, ${K(`${b} boules bleues`)} et ${K(`${v} boules vertes`)}. On tire une boule au hasard. ${A(`Quelle est la probabilité d’obtenir une boule ${lab} ?`)}`,type:'frac',ans:fx(num,T),
      hints:['Probabilité = nombre de cas favorables ÷ nombre total de cas.',`Il y a ${T} boules en tout et ${num} cas favorables.`],sol:`P = ${FR(num,T)}${gcd(num,T)>1?` = ${fxS(fx(num,T))}`:''}`}}
  if(t===1){const [ev,fav]=P([['un nombre pair',3],['un multiple de 3',2],['un nombre strictement supérieur à 4',2],['un nombre premier',3],['un nombre inférieur ou égal à 2',2],['un 6',1]]);
    return {q:`On lance un dé équilibré à ${K('6 faces')}. ${A(`Quelle est la probabilité d’obtenir ${K(ev)} ?`)}`,type:'frac',ans:fx(fav,6),hints:['Liste les issues favorables parmi 1, 2, 3, 4, 5, 6.',`Il y a ${fav} issue${fav>1?'s':''} favorable${fav>1?'s':''} sur 6.`],sol:`P = ${FR(fav,6)}${gcd(fav,6)>1?` = ${fxS(fx(fav,6))}`:''}`}}
  const p=P([0.35,0.2,0.45,0.15,0.6,0.72]);
  return {q:`La probabilité qu’il pleuve demain est ${K(f(p))}. ${A('Quelle est la probabilité qu’il ne pleuve pas ?')}`,type:'num',ans:rd(1-p,2),hints:['Un événement et son contraire ont des probabilités dont la somme vaut 1.',`Calcule 1 − ${f(p)}.`],sol:`1 − ${f(p)} = ${f(rd(1-p,2))}`};
}

/* ================== ÎLES ================== */
const REGIONS=[
 {id:'prop',name:'Île de Proportia',sym:'×k',col:'#ff8a3d',x:200,y:180,r:100,n:8,
  intro:'Ici, tout est question de rapports : recettes, cartes, prix, vitesses… Retiens bien : « plus… plus… » ne suffit jamais pour parler de proportionnalité !',
  g:{1:[pTab,pCoef,pMiss1,pUnit,pSitu],2:[pMiss2,pRecette,pEchelle,pPct,pGraphProp,pGraphLire,pFrais,pFraisProp],3:[pVitesse,pEchTrouve,pVar,pProg,pKmh]},
  rappel:`<h3>Reconnaître la proportionnalité</h3><p>Deux grandeurs sont <b>proportionnelles</b> quand on obtient les valeurs de l’une en multipliant celles de l’autre <b>toujours par le même nombre</b> : le <b>coefficient de proportionnalité</b>.</p>
<ul><li><b>Tableau</b> : tous les quotients (ligne 2 ÷ ligne 1) sont égaux.</li><li><b>Graphique</b> : une <b>droite qui passe par l’origine</b>.</li><li><b>Piège</b> : « plus il y en a, plus ça coûte » ne prouve rien (frais de livraison, prise en charge du taxi…).</li></ul>
<h3>Calculer une quatrième proportionnelle</h3><p><b>Produit en croix</b> : si 4 → 6 et 10 → ?, alors ? = 10 × 6 ÷ 4 = 15. Ou bien passe par l’unité : pour 1, on a 6 ÷ 4 = 1,5.</p>
<h3>Échelles, pourcentages, vitesses</h3><ul><li>Échelle = distance sur la carte ÷ distance réelle (<b>même unité</b>). 1/100 000 : 1 cm ↔ 1 km.</li><li>p % de N = N × p ÷ 100. Baisser de p % : × (1 − p/100).</li><li>Distance = vitesse × durée. km/h → m/s : ÷ 3,6.</li></ul>`},
 {id:'rel',name:'Archipel des Relatifs',sym:'±',col:'#3ec1d3',x:470,y:105,r:62,
  intro:'Sur cet archipel, il fait parfois très froid : les nombres négatifs sont partout. Attention aux signes !',
  g:{1:[rAdd,rTemp],2:[rMul,rSign],3:[rPrio]},
  rappel:`<h3>Additionner, soustraire</h3><ul><li>Même signe : on ajoute les distances à zéro, on garde le signe. (−3) + (−5) = −8.</li><li>Signes différents : on soustrait les distances, on garde le signe du plus loin de zéro. (−7) + 4 = −3.</li><li>Soustraire, c’est ajouter l’opposé : 5 − (−2) = 5 + 2 = 7.</li></ul>
<h3>Multiplier, diviser</h3><p>Même signe → <b>positif</b> ; signes différents → <b>négatif</b>. Avec plusieurs facteurs : nombre pair de négatifs → positif.</p><h3>Priorités</h3><p>Parenthèses, puis × et ÷, puis + et −.</p>`},
 {id:'frac',name:'Vallée des Fractions',sym:'¾',col:'#a77bff',x:700,y:150,r:64,
  intro:'Dans la Vallée, on partage tout en parts égales. Simplifie dès que tu peux, c’est la règle des bergers.',
  g:{1:[fSimp,fSame,fOf],2:[fAdd,fMul],3:[fDiv,fPrio]},
  rappel:`<h3>Simplifier</h3><p>On divise le numérateur et le dénominateur par le même nombre : 12/18 = 2/3 (÷ 6).</p><h3>Additionner, soustraire</h3><p>Il faut le <b>même dénominateur</b> : 1/4 + 2/3 = 3/12 + 8/12 = 11/12.</p>
<h3>Multiplier, diviser</h3><ul><li>Produit : numérateurs ensemble, dénominateurs ensemble : 2/3 × 5/7 = 10/21.</li><li>Diviser par une fraction = multiplier par son inverse : 2/3 ÷ 4/5 = 2/3 × 5/4.</li></ul><h3>Fraction d’une quantité</h3><p>3/4 de 28 = 28 ÷ 4 × 3 = 21.</p><p>Écris tes réponses sous la forme <b>a/b</b>, par exemple 3/4.</p>`},
 {id:'puis',name:'Pic des Puissances',sym:'10ⁿ',col:'#ff5c8a',x:880,y:120,r:56,
  intro:'Au sommet du Pic, les nombres deviennent gigantesques… ou minuscules. Les puissances de 10 sont ta corde d’escalade.',
  g:{1:[wPow,w10],2:[wRule,wNeg],3:[wSci,wSciProd]},
  rappel:`<h3>Définition</h3><p>a<sup>n</sup> = a × a × … × a (n facteurs). (−2)<sup>3</sup> = −8 ; (−2)<sup>2</sup> = 4.</p><h3>Puissances de 10</h3><ul><li>10<sup>4</sup> = 10 000 ; 10<sup>−3</sup> = 0,001.</li><li>10<sup>a</sup> × 10<sup>b</sup> = 10<sup>a+b</sup> ; 10<sup>a</sup> ÷ 10<sup>b</sup> = 10<sup>a−b</sup> ; (10<sup>a</sup>)<sup>b</sup> = 10<sup>a×b</sup>.</li></ul>
<h3>Notation scientifique</h3><p>a × 10<sup>n</sup> avec 1 ≤ a &lt; 10. Ex. : 45 300 = 4,53 × 10<sup>4</sup> ; 0,0072 = 7,2 × 10<sup>−3</sup>.</p>`},
 {id:'lit',name:'Forêt Littérale',sym:'3x',col:'#4cc36b',x:840,y:380,r:64,
  intro:'Dans la Forêt, les nombres se cachent derrière des lettres. Remplace, développe, réduis : c’est comme ça qu’on trouve le chemin.',
  g:{1:[lSub,lRed],2:[lDev,lSub2],3:[lDouble,lTest]},
  rappel:`<h3>Substituer</h3><p>Pour x = −2 : 3x + 5 = 3 × (−2) + 5 = −1. Attention : x² = x × x, donc (−2)² = 4.</p><h3>Réduire</h3><p>On regroupe les termes en x et les nombres : 5x + 3 − 2x + 7 = 3x + 10.</p>
<h3>Développer</h3><ul><li>k(a + b) = ka + kb : 3(2x − 4) = 6x − 12.</li><li>(a + b)(c + d) = ac + ad + bc + bd : (x + 2)(x − 3) = x² − 3x + 2x − 6 = x² − x − 6.</li></ul><h3>Tester une égalité</h3><p>On calcule séparément chaque membre avec la valeur donnée.</p>`},
 {id:'equ',name:'Temple des Équations',sym:'x=?',col:'#ffc93c',x:610,y:420,r:64,
  intro:'Le Temple garde l’équilibre : ce que tu fais d’un côté de la balance, tu dois le faire de l’autre.',
  g:{1:[eAdd,eMul],2:[eAff],3:[eTwo,eProb]},
  rappel:`<h3>Le principe de la balance</h3><p>On peut ajouter, soustraire, multiplier ou diviser (par un nombre non nul) <b>les deux membres</b> par le même nombre.</p>
<h3>Méthode</h3><ol><li>Regrouper les x d’un côté, les nombres de l’autre.</li><li>Diviser par le nombre devant x.</li><li>Vérifier en remplaçant.</li></ol><p>Ex. : 3x + 5 = x − 7 ⇒ 2x + 5 = −7 ⇒ 2x = −12 ⇒ x = −6.</p><h3>Mettre en équation</h3><p>Choisis l’inconnue (x = …), traduis l’énoncé, résous, puis réponds par une phrase.</p>`},
 {id:'pyth',name:'Désert de Pythagore',sym:'c²',col:'#e0a050',x:370,y:440,r:66,
  intro:'Les bâtisseurs du désert construisaient leurs angles droits avec une simple corde à nœuds. À toi de retrouver leur secret.',
  g:{1:[yHyp],2:[yLeg,yHypDec],3:[yRec,yReal]},
  rappel:`<h3>Théorème de Pythagore</h3><p>Si ABC est rectangle en A, alors <b>BC² = AB² + AC²</b> (BC, opposé à l’angle droit, est l’<b>hypoténuse</b>, le plus grand côté).</p>
<ul><li>Chercher l’hypoténuse : on <b>additionne</b> les carrés, puis √.</li><li>Chercher un autre côté : AC² = BC² − AB² (on <b>soustrait</b>).</li></ul><h3>Réciproque</h3><p>Si le carré du plus grand côté est égal à la somme des carrés des deux autres, le triangle est rectangle. Sinon, il ne l’est pas.</p>`},
 {id:'stat',name:'Port des Statistiques',sym:'Σ',col:'#5aa9ff',x:150,y:450,r:58,
  intro:'Au Port, on compte les bateaux, les poissons et les chances de beau temps. Les données racontent toujours une histoire.',
  g:{1:[sMoy,sEt],2:[sMed,sPond],3:[sProb]},
  rappel:`<h3>Moyenne, médiane, étendue</h3><ul><li><b>Moyenne</b> = somme des valeurs ÷ nombre de valeurs (pondérée : on tient compte des effectifs).</li><li><b>Médiane</b> : on range les valeurs ; elle partage la série en deux moitiés de même effectif.</li><li><b>Étendue</b> = plus grande − plus petite valeur.</li></ul>
<h3>Probabilités</h3><p>Quand les issues sont équiprobables : P = nombre de cas favorables ÷ nombre total de cas. Une probabilité est entre 0 et 1. P(non A) = 1 − P(A).</p>`}
];

/* ================== CARNET DE DEVOIRS (exercices de la fiche) ================== */
const OPT=(c,i)=>({choices:c,ans:i,type:'choice',keep:true});
const RECETTE=`<div class="card-recette"><b>Tarte au citron — ingrédients pour ${K('8 personnes')}</b><div class="cols"><div><i>Pâte sablée</i><br>250 g de farine<br>125 g de beurre<br>70 g de sucre<br>2 jaunes d’œufs<br>5 cL d’eau<br>1 pincée de sel</div><div><i>Crème au citron</i><br>2 citrons non traités<br>110 g de sucre<br>2 œufs + 2 jaunes<br>20 cL de crème fraîche<br>1 pincée de sel<br><i>Meringue</i><br>4 blancs d’œufs<br>${K('150 g de sucre glace')}</div></div></div>`;
const SCALEBAR=`<div class="figbox"><svg viewBox="0 0 300 80" class="scalebar" role="img" aria-label="Échelle graphique : 50 km"><text x="150" y="30" text-anchor="middle">50 km</text><path d="M60 40v14h180v-14"/><text x="150" y="74" text-anchor="middle" class="small">ce segment mesure 2 cm sur la carte</text></svg></div>`;
const reactionGraph=()=>GRAPH({xmax:120,ymax:25,xs:10,ys:5,fn:v=>v/3.6,xend:90,xl:'Vitesse (km/h)',yl:'Distance de réaction (m)'});
const CARNET=[
 {id:'ex7',title:'Exercice 7 — Proportionnelles ou pas ?',sum:'Six situations : dire si les grandeurs sont proportionnelles et justifier.',qs:[
  Object.assign({q:`a. ${K('Le temps joué')} à un match de football et ${K('le nombre de buts marqués')}. ${A('Sont-ils proportionnels ?')}`,hints:['« Plus on joue, plus on marque » : est-ce toujours vrai ? Et toujours dans le même rapport ?','Un match de 90 minutes peut finir 0 à 0…'],sol:'Non : on peut jouer 90 minutes sans marquer, ou marquer 3 buts en 10 minutes. Aucun coefficient fixe.'},OPT(['Oui : plus le match dure, plus on marque de buts','Non : aucun nombre fixe ne permet de passer du temps aux buts (un match peut finir 0 à 0)'],1)),
  Object.assign({q:`b. ${K('Le prix payé')} à la pompe et ${K('la quantité d’essence')} mise dans le réservoir. ${A('Sont-ils proportionnels ?')}`,hints:['À une même pompe, le prix d’un litre est affiché et ne change pas pendant que tu te sers.','Si tu prends 2 fois plus de litres, tu paies…'],sol:'Oui : prix = prix d’un litre × nombre de litres. Le coefficient est le prix au litre.'},OPT(['Oui : prix payé = prix d’un litre × nombre de litres','Non : le prix change d’une station à l’autre'],0)),
  Object.assign({q:`c. ${K('Le temps de cuisson')} d’un cookie et ${K('le nombre de cookies')}. ${A('Sont-ils proportionnels ?')}`,hints:['Imagine une plaque avec 6 cookies, puis une plaque avec 12 cookies.','Les 12 cookies mettent-ils 2 fois plus de temps à cuire ?'],sol:'Non : sur une même plaque, 6 ou 12 cookies cuisent à peu près en même temps (10 à 12 min).'},OPT(['Oui : il faut plus de temps pour cuire plus de cookies','Non : 6 ou 12 cookies sur une plaque cuisent à peu près le même temps'],1)),
  Object.assign({q:`d. ${K('La pointure')} d’une personne et ${K('son âge')}. ${A('Sont-ils proportionnels ?')}`,hints:['À 40 ans, chausse-t-on du 2 fois plus grand qu’à 20 ans ?','Les pieds arrêtent de grandir à l’âge adulte.'],sol:'Non : la pointure cesse d’augmenter à l’âge adulte ; à 40 ans on ne chausse pas 2 fois plus grand qu’à 20 ans.'},OPT(['Oui : on grandit avec l’âge, donc les pieds aussi','Non : la pointure n’augmente plus à l’âge adulte, il n’y a pas de coefficient fixe'],1)),
  Object.assign({q:`e. ${K('La longueur d’un cercle')} et ${K('son diamètre')}. ${A('Sont-ils proportionnels ?')}`,hints:['Rappelle-toi la formule du périmètre d’un cercle.','Périmètre = π × diamètre.'],sol:'Oui : longueur = π × diamètre. Le coefficient de proportionnalité est π ≈ 3,14.'},OPT(['Oui : longueur = π × diamètre','Non : un cercle est rond, ce n’est pas une droite'],0)),
  Object.assign({q:`f. ${K('Le nombre de pages')} d’un livre et ${K('son prix')}. ${A('Sont-ils proportionnels ?')}`,hints:['Deux livres de 300 pages coûtent-ils toujours le même prix ?','Pense à un livre de poche et à un beau livre illustré.'],sol:'Non : deux livres de même nombre de pages peuvent avoir des prix très différents (poche, illustré…).'},OPT(['Oui : un livre plus épais coûte plus cher','Non : deux livres de même nombre de pages peuvent coûter des prix différents'],1))]},
 {id:'ex21',title:'Exercice 21 — La commande de livres',sum:'Livres à 4,90 € + 6 € de livraison : calculer et dire si c’est proportionnel.',qs:[
  {ctx:`Le collège commande des livres sur Internet. ${K('Chaque livre coûte 4,90 €')}. ${K('La livraison est de 6 €')} quel que soit le nombre de livres achetés.`,q:`a. ${A('Quel sera le montant payé si le collège achète :')}`,type:'multi',fields:[{label:'10 livres',ans:55,unit:'€'},{label:'25 livres',ans:128.5,unit:'€'}],
   hints:['Montant = prix des livres + livraison.','Pour 10 livres : 10 × 4,90 + 6.'],sol:'10 × 4,90 + 6 = 49 + 6 = 55 €. 25 × 4,90 + 6 = 122,50 + 6 = 128,50 €.'},
  Object.assign({ctx:`Chaque livre coûte ${K('4,90 €')} ; livraison ${K('6 €')}. 10 livres → 55 € ; 25 livres → 128,50 €.`,q:`b. ${A('Le prix payé est-il proportionnel au nombre de livres achetés ?')}`,hints:['Calcule le prix payé divisé par le nombre de livres pour 10 livres, puis pour 25 livres.','55 ÷ 10 = 5,5. Et 128,5 ÷ 25 = ?'],
   sol:'Non : 55 ÷ 10 = 5,5 et 128,5 ÷ 25 = 5,14. Les quotients sont différents, à cause des 6 € de livraison (pour 0 livre, on paierait déjà 6 €).'},OPT(['Oui : plus on achète de livres, plus on paie','Non : 55 ÷ 10 = 5,5 et 128,5 ÷ 25 = 5,14 ne sont pas égaux (à cause de la livraison)'],1))]},
 {id:'ex35',title:'Exercice 35 — Le programme de calcul',sum:'Soustraire 2,1, multiplier par 3,5, ajouter 7,35 : proportionnel ?',qs:[
  {ctx:`<div class="prog"><div>Choisir un nombre</div><div>${K('Soustraire 2,1')}</div><div>${K('Multiplier par 3,5')}</div><div>${K('Ajouter 7,35')}</div></div>`,q:`${A('Quel résultat obtient-on en choisissant 4 ?')}`,type:'num',ans:14,calc:true,hints:['Fais les étapes dans l’ordre : 4 − 2,1 = ?','4 − 2,1 = 1,9 ; 1,9 × 3,5 = 6,65 ; puis ajoute 7,35.'],sol:'4 − 2,1 = 1,9 ; 1,9 × 3,5 = 6,65 ; 6,65 + 7,35 = 14.'},
  {ctx:`<div class="prog"><div>Choisir un nombre</div><div>Soustraire 2,1</div><div>Multiplier par 3,5</div><div>Ajouter 7,35</div></div>`,q:`${A('Et en choisissant 10 ?')}`,type:'num',ans:35,calc:true,hints:['10 − 2,1 = 7,9.','7,9 × 3,5 = 27,65 ; puis ajoute 7,35.'],sol:'10 − 2,1 = 7,9 ; 7,9 × 3,5 = 27,65 ; 27,65 + 7,35 = 35. Remarque : 14 = 3,5 × 4 et 35 = 3,5 × 10…'},
  Object.assign({ctx:`<div class="prog"><div>Choisir un nombre</div><div>Soustraire 2,1</div><div>Multiplier par 3,5</div><div>Ajouter 7,35</div></div>Avec 4 on obtient ${K('14')} ; avec 10 on obtient ${K('35')}.`,q:`${A('Le résultat obtenu est-il proportionnel au nombre choisi au départ ?')}`,
   hints:['Compare 14 ÷ 4 et 35 ÷ 10.','Avec x : (x − 2,1) × 3,5 + 7,35. Développe : 3,5 × 2,1 = 7,35…'],sol:'(x − 2,1) × 3,5 + 7,35 = 3,5x − 7,35 + 7,35 = 3,5x. Le résultat vaut toujours 3,5 × le nombre choisi : il est proportionnel (coefficient 3,5).'},OPT(['Oui : le résultat est toujours égal à 3,5 × le nombre choisi','Non : on soustrait puis on ajoute, donc ce n’est pas proportionnel'],0))]},
 {id:'ex75',title:'Exercice 75 — La tarte au citron',sum:'Adapter une recette pour 8 personnes à 10 puis à 3 personnes.',qs:[
  {ctx:RECETTE,q:`a. Antoine veut faire la tarte pour ${K('10 personnes')}. ${A('Quelle quantité de chaque ingrédient de la pâte sablée doit-il utiliser ?')}`,type:'multi',calc:true,
   fields:[{label:'farine',ans:312.5,unit:'g'},{label:'beurre',ans:156.25,unit:'g'},{label:'sucre',ans:87.5,unit:'g'},{label:'jaunes d’œufs',ans:2.5,unit:''},{label:'eau',ans:6.25,unit:'cL'}],
   hints:['La recette est prévue pour 8 personnes. Pour 10 personnes, par combien faut-il multiplier ?','10 ÷ 8 = 1,25. Multiplie chaque quantité par 1,25 (sauf la pincée de sel !).'],
   sol:'On multiplie par 10 ÷ 8 = 1,25 : farine 312,5 g ; beurre 156,25 g ; sucre 87,5 g ; 2,5 jaunes d’œufs (en pratique 2 ou 3) ; eau 6,25 cL.'},
  {ctx:RECETTE,q:`b. Alice invite ${K('deux amis')} à goûter. ${A('Pour 3 personnes, quelle quantité de sucre glace doit-elle utiliser pour la meringue ?')}`,type:'num',ans:56.25,unit:'g',calc:true,
   hints:['Alice + 2 amis = 3 personnes. La recette donne 150 g de sucre glace pour 8 personnes.','Pour 1 personne : 150 ÷ 8 = 18,75 g.'],sol:'150 ÷ 8 = 18,75 g pour 1 personne ; 18,75 × 3 = 56,25 g pour 3 personnes.'}]},
 {id:'exg',title:'Le graphique — Distance de réaction',sum:'Lire un graphique, reconnaître la proportionnalité, compléter un tableau.',qs:[
  {ctx:`${reactionGraph()}Le graphique représente la distance de réaction d’un conducteur sur route sèche en fonction de la vitesse.`,q:`a. ${A('Quelle est la distance de réaction pour un véhicule roulant à 90 km/h ?')}`,type:'num',ans:25,unit:'m',
   hints:['Pars de 90 sur l’axe horizontal et monte jusqu’à la droite.','Lis ensuite la valeur sur l’axe vertical : chaque carreau vaut 5 m.'],sol:'À 90 km/h, on lit 25 m.'},
  Object.assign({ctx:reactionGraph(),q:`b. ${A('La distance de réaction est-elle proportionnelle à la vitesse ?')}`,hints:['Regarde la forme de la courbe et son point de départ.','Est-ce une droite ? Passe-t-elle par le point (0 ; 0) ?'],sol:'Oui : la représentation graphique est une droite qui passe par l’origine.'},OPT(['Oui : c’est une droite qui passe par l’origine','Non : la droite monte, donc ce n’est pas proportionnel'],0)),
  {ctx:`La distance de réaction est égale au ${K('quotient de la vitesse par 3,6')}.${TB([['Vitesse (km/h)',0,50,90,130],['Distance de réaction (m)',null,null,null,null]])}`,q:`c. ${A('Complète la deuxième ligne')} (arrondis au dixième).`,type:'multi',calc:true,
   fields:[{label:'0 km/h',ans:0,unit:'m'},{label:'50 km/h',ans:13.9,tol:.051,unit:'m'},{label:'90 km/h',ans:25,unit:'m'},{label:'130 km/h',ans:36.1,tol:.051,unit:'m'}],
   hints:['Pour chaque vitesse, divise par 3,6.','50 ÷ 3,6 ≈ 13,89 : arrondi au dixième, 13,9.'],sol:'0 ÷ 3,6 = 0 ; 50 ÷ 3,6 ≈ 13,9 ; 90 ÷ 3,6 = 25 ; 130 ÷ 3,6 ≈ 36,1.'}]},
 {id:'exc',title:'La carte — Toulouse, Bordeaux, Marseille',sum:'Échelle graphique de 50 km : trouver l’échelle et les distances.',qs:[
  {ctx:`Au bas d’une carte, on trouve ce schéma :${SCALEBAR}`,q:`1) ${A('Quelle est l’échelle de cette carte ?')} Elle s’écrit 1/n : écris n.`,type:'num',ans:2500000,pre:'1 /',calc:true,
   hints:['2 cm sur la carte représentent 50 km en réalité. Combien de km pour 1 cm ?','1 cm ↔ 25 km = 2 500 000 cm (1 km = 100 000 cm).'],sol:'2 cm ↔ 50 km, donc 1 cm ↔ 25 km = 2 500 000 cm. L’échelle est 1/2 500 000.'},
  {ctx:SCALEBAR,q:`2) Sur la carte, Toulouse et Bordeaux sont à ${K('8,5 cm')} l’une de l’autre. ${A('Quelle est la distance réelle Toulouse–Bordeaux ?')}`,type:'num',ans:212.5,unit:'km',calc:true,
   hints:['1 cm sur la carte représente 25 km.','8,5 × 25 = ?'],sol:'8,5 × 25 = 212,5 km.'},
  {ctx:SCALEBAR,q:`3) En réalité, Toulouse et Marseille sont à ${K('450 km')} l’une de l’autre. ${A('À quelle distance cela correspond-il sur la carte ?')}`,type:'num',ans:18,unit:'cm',
   hints:['1 cm représente 25 km : combien de fois 25 km dans 450 km ?','450 ÷ 25 = ?'],sol:'450 ÷ 25 = 18 cm.'}]}
];
if(typeof module!=='undefined')module.exports={REGIONS,CARNET,f,rd};
