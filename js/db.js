const DB={open(){return this.p||=new Promise((ok,ko)=>{const r=indexedDB.open('mon-ecole',1);
r.onupgradeneeded=()=>r.result.createObjectStore('profils',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)})},
async run(mode,fn){const d=await this.open();return new Promise((ok,ko)=>{const t=d.transaction('profils',mode),q=fn(t.objectStore('profils'));
t.oncomplete=()=>ok(q.result);t.onerror=()=>ko(t.error)})},
all(){return this.run('readonly',s=>s.getAll())},save(p){return this.run('readwrite',s=>s.put(p))}};
