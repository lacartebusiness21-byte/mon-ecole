const Voix={
 dire(t,lent){if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);
  u.lang='fr-FR';u.rate=lent?.5:.85;speechSynthesis.speak(u)},
 Rec:window.SpeechRecognition||window.webkitSpeechRecognition,
 ecouter(){return new Promise((ok,ko)=>{const r=new this.Rec();r.lang='fr-FR';r.maxAlternatives=5;
  r.onresult=e=>ok([...e.results[0]].map(a=>a.transcript.toLowerCase().trim()));r.onerror=e=>ko(e.error);r.onend=()=>ko('silence');r.start()})}
};
