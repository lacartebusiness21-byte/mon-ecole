const C='mon-ecole-v1',F=['./','index.html','css/style.css','js/db.js','js/audio.js','js/trace.js','js/app.js','manifest.json','icons/192.png','icons/512.png'];
const PH=['accueil','alphabet','chiffres','nombres','syllabes','mots','audio','parent'].map(n=>`photos/${n}.jpg`);
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(async c=>{await c.addAll(F);await Promise.allSettled(PH.map(p=>c.add(p)))})));
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r})))});
