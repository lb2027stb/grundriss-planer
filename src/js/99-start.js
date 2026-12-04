/* ======================= Start ======================= */
buildUI();
(async()=>{let first=true;
 try{idb=await idbOpen();}catch(e){console.warn('IndexedDB nicht verfügbar – nutze localStorage',e);idb=null;}
 try{if(idb){let list=await listProjects();const old=localStorage.getItem(STORE);
   if(old){// Übernahme aus der früheren Version (localStorage)
    const d=normalizeDoc(JSON.parse(old));if(!list.some(p=>p.id===d.id)){await rq(st('projects','readwrite').put(projRec(d)));list=await listProjects();}
    try{localStorage.setItem(STORE+'-uebernommen',old);localStorage.removeItem(STORE);}catch(e){}}
   const cid=localStorage.getItem(CUR_KEY);const r=(cid&&list.find(p=>p.id===cid))||list[0];
   if(r){doc=normalizeDoc(JSON.parse(r.data));first=false;}}
  else{const s=localStorage.getItem(STORE);if(s){doc=normalizeDoc(JSON.parse(s));first=false;}}}
 catch(e){console.error(e);}
 refreshAll();setTool('select');
 requestAnimationFrame(()=>{fitView();if(first)openModal();});})();
// Als App installierbar (nur über https:// bzw. localhost, nicht beim Öffnen als Datei)
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(e=>console.warn('Service Worker',e)));
