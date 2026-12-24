function Cahier(cv,car){
 const N=520,x=cv.getContext('2d');cv.width=cv.height=N;let traits=[],cur=null,guide=true;
 const glyphe=(c,style,dash)=>{c.font=`${car.length>2?170:car.length>1?270:390}px Andika,sans-serif`;c.textAlign='center';c.textBaseline='middle';
  if(dash){c.setLineDash([8,9]);c.lineWidth=3;c.strokeStyle=style;c.strokeText(car,N/2,N/2);c.setLineDash([])}else{c.fillStyle=style;c.fillText(car,N/2,N/2)}};
 const lignes=(c,w,col)=>{c.lineCap=c.lineJoin='round';c.lineWidth=w;c.strokeStyle=col;for(const t of traits){c.beginPath();c.moveTo(...t[0]);for(const p of t)c.lineTo(...p);c.stroke()}};
 const draw=()=>{x.clearRect(0,0,N,N);if(guide)glyphe(x,'#8a9bc8',true);lignes(x,14,'#1d3a8a')};
 const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*N/r.width,(e.clientY-r.top)*N/r.height]};
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);cur=[pos(e)];traits.push(cur);draw()};
 cv.onpointermove=e=>{if(cur){cur.push(pos(e));draw()}};
 cv.onpointerup=cv.onpointercancel=()=>cur=null;
 const masque=f=>{const c=document.createElement('canvas');c.width=c.height=N;const k=c.getContext('2d',{willReadFrequently:true});f(k);return k.getImageData(0,0,N,N).data};
 draw();document.fonts.ready.then(draw);
 return{effacer(){traits=[];draw()},annuler(){traits.pop();draw()},guide(){guide=!guide;draw()},
  noter(){if(!traits.length)return null;
   const modele=masque(k=>glyphe(k,'#000')),large=masque(k=>{glyphe(k,'#000');k.font=k.font;k.lineWidth=44;k.strokeText(car,N/2,N/2)});
   const fin=masque(k=>lignes(k,8,'#000')),gros=masque(k=>lignes(k,52,'#000'));
   let m=0,couv=0,u=0,ok=0;for(let i=3;i<modele.length;i+=4){if(modele[i]>128){m++;if(gros[i]>128)couv++}if(fin[i]>128){u++;if(large[i]>128)ok++}}
   return Math.round(100*Math.min(couv/m,ok/(u||1)))}};
}
