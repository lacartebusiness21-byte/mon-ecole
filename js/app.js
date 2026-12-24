const $=s=>document.querySelector(s),app=$('#app');
const CLASSES=['Petite section','Moyenne section','Grande section','CI','CP','CE1','CE2','CM1','CM2'];
const AZ=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
// Contenu de démonstration, à adapter au programme officiel
const MODULES={alphabet:['Mon alphabet',[...AZ,...AZ.map(c=>c.toLowerCase())]],
 chiffres:['Les chiffres',Array.from({length:10},(_,i)=>''+i)],
 nombres:['Les nombres',Array.from({length:100},(_,i)=>''+(i+1))],
 syllabes:['Les syllabes',['ma','pa','la','ta','mi','pi','li','mo','po','lu']],
 mots:['Mes premiers mots',['papa','mama','lit','sac','vélo','lune','école']]};
let P=null;
const photo=n=>`<div class="photo"><img src="photos/${n}.jpg" alt="" onerror="this.remove()"></div>`;
const tuile=(go,n,t)=>`<button class="tile" data-go="${go}">${photo(n)}<span>${t}</span></button>`;
const esc=s=>s.replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const V={
 async home(){const l=await DB.all();app.innerHTML=photo('accueil')+`<h1>Qui apprend aujourd’hui ?</h1>
  <div class="row">${l.map(p=>`<button class="p" data-p="${p.id}">${esc(p.nom)}, ${p.classe}</button>`).join('')}</div>
  <div class="row"><input id="nom" placeholder="Prénom" maxlength="20"><select id="cl">${CLASSES.map(c=>`<option>${c}`).join('')}</select><button id="add">Créer le profil</button></div>`;
  app.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{P=l.find(p=>p.id==b.dataset.p);$('#who').textContent=P.nom;V.menu()});
  $('#add').onclick=async()=>{const nom=$('#nom').value.trim();if(!nom)return $('#nom').focus();await DB.save({id:Date.now(),nom,classe:$('#cl').value,res:{},voix:false});V.home()}},
 menu(){if(!P)return V.home();const pre=P.classe.includes('section');
  app.innerHTML=`<div class="grid">${Object.entries(MODULES).filter(([k])=>!pre||k=='alphabet'||k=='chiffres').map(([k,[t]])=>tuile('liste:'+k,k,t)).join('')}${tuile('jeu','audio','Écoute et trouve')}</div>`},
 liste(k){if(!P)return V.home();const[t,l]=MODULES[k];app.innerHTML=`<h1>${t}</h1><div class="grid s">${l.map((c,i)=>`<button data-go="lecon:${k}:${i}" class="${P.res[c]?.best>=70?'done':''}">${c}</button>`).join('')}</div>`},
 lecon(k,i){i=+i;const l=MODULES[k][1],c=l[i];
  app.innerHTML=`<div class="row"><button id="e">Écouter</button><button id="s">Ralentir</button><button id="r">À ton tour</button></div>
  ${/^\d$/.test(c)?`<p id="msg" aria-label="${c} objets">${'● '.repeat(+c)}</p>`:''}<canvas aria-label="Écris ${c}"></canvas><p id="msg" class="m" role="status"></p>
  <div class="row"><button id="u">Annuler</button><button id="x">Effacer</button><button id="g">Modèle</button><button class="p" id="v">Vérifier</button><button id="n">Suivant</button></div>`;
  const h=Cahier($('canvas'),c),msg=t=>{$('.m').textContent=t;Voix.dire(t)},res=()=>P.res[c]||={best:0,essais:0,oral:0};
  $('#e').onclick=()=>Voix.dire(c);$('#s').onclick=()=>Voix.dire(c,true);Voix.dire(c);
  $('#u').onclick=h.annuler;$('#x').onclick=h.effacer;$('#g').onclick=h.guide;
  $('#n').onclick=()=>V.lecon(k,(i+1)%l.length);
  $('#v').onclick=async()=>{const n=h.noter();if(n===null)return msg('Écris d’abord.');const r=res();r.essais++;r.best=Math.max(r.best,n);await DB.save(P);
   msg(n>=75?'Excellent travail !':n>=55?'Très bien, continue !':'Essaie encore !')};
  $('#r').onclick=async()=>{if(!P.voix||!Voix.Rec||!navigator.onLine){msg('Répète à voix haute.');return}
   try{speechSynthesis.cancel();$('.m').textContent='Parle maintenant';const a=await Voix.ecouter(),t=c.toLowerCase();
    if(a.some(s=>s===t||s==='lettre '+t)){res().oral++;await DB.save(P);msg('Bravo, tu as réussi !')}
    else{msg('Écoute encore.');setTimeout(()=>Voix.dire(c,true),1500)}}catch(e){msg('Je n’ai pas entendu. Recommence.')}}},
 jeu(){if(!P)return V.home();const l=[...AZ].sort(()=>Math.random()-.5).slice(0,P.classe.includes('section')?3:6),b=l[Math.random()*l.length|0];
  app.innerHTML=`<div class="row"><button class="p" id="e">Écouter</button></div><div class="grid s">${l.map(c=>`<button>${c}</button>`).join('')}</div><p id="msg" role="status"></p>`;
  $('#e').onclick=()=>Voix.dire(b);Voix.dire(b);
  app.querySelectorAll('.grid button').forEach(x=>x.onclick=()=>{const ok=x.textContent==b,t=ok?'Bravo !':'Essaie encore !';$('#msg').textContent=t;Voix.dire(t);if(ok)setTimeout(V.jeu,1500)})},
 async parent(){const a=7+Math.random()*3|0,b=6+Math.random()*4|0;if(+prompt(`Adultes : combien font ${a} × ${b} ?`)!==a*b)return;
  const l=await DB.all();app.innerHTML=photo('parent')+l.map(p=>{const r=Object.entries(p.res),ok=r.filter(([,v])=>v.best>=70).map(([c])=>c),non=r.filter(([,v])=>v.best<70).map(([c])=>c);
  return`<h2>${esc(p.nom)}, ${p.classe}</h2><p>Maîtrisés : ${ok.join(' ')||'aucun pour l’instant'}<br>À améliorer : ${non.join(' ')||'rien'}<br>Réponses orales réussies : ${r.reduce((s,[,v])=>s+v.oral,0)}</p>
  <label><input type="checkbox" data-v="${p.id}" ${p.voix?'checked':''}> Autoriser le micro (le navigateur peut envoyer la voix à un service en ligne)</label>`}).join('')||'<p>Créez un profil depuis l’accueil.</p>';
  app.querySelectorAll('[data-v]').forEach(i=>i.onchange=async()=>{const p=l.find(p=>p.id==i.dataset.v);p.voix=i.checked;await DB.save(p);if(P?.id==p.id)P=p})}
};
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(!g)return;let[v,...a]=g.dataset.go.split(':');if(v=='home'&&P)v='menu';if(g.closest('header')&&v=='menu'&&app.querySelector('.tile'))v='home';V[v](...a)});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
V.home();
