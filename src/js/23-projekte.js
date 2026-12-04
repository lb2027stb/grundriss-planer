/* ======================= Projekte & Speicher (IndexedDB) ======================= */
// Alle Pläne liegen in der IndexedDB des Browsers (deutlich mehr Platz als localStorage).
// Zu jedem Projekt werden automatisch bis zu 10 Sicherungskopien angelegt (höchstens alle 10 Minuten).
const DBN='grundriss-planer',CUR_KEY='grundriss-planer-aktuell',BACKUP_EVERY=10*60*1000,BACKUP_KEEP=10;
let idb=null;const lastBackup={};
const rq=r=>new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
const st=(name,mode='readonly')=>idb.transaction(name,mode).objectStore(name);
function idbOpen(){return new Promise((res,rej)=>{if(!window.indexedDB)return rej(new Error('IndexedDB nicht verfügbar'));
 const r=indexedDB.open(DBN,1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('projects',{keyPath:'id'});const v=d.createObjectStore('versions',{keyPath:'key',autoIncrement:true});v.createIndex('pid','pid');};
 r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error('blockiert'));});}
const projRec=d=>({id:d.id,name:d.name,updated:Date.now(),floors:d.floors.length,wfl:d.floors.reduce((s,f)=>s+sums(f).ws,0),data:JSON.stringify(d)});
const listProjects=async()=>idb?(await rq(st('projects').getAll())).sort((a,b)=>b.updated-a.updated):[];
const getProject=id=>rq(st('projects').get(id));
const setSaved=t=>{const e=$('#saved');if(e)e.textContent=t;};
async function persistNow(force){clearTimeout(saveT);const rec=projRec(doc);
 try{if(idb){await rq(st('projects','readwrite').put(rec));await maybeBackup(rec,force);}else localStorage.setItem(STORE,rec.data);
  try{localStorage.setItem(CUR_KEY,doc.id);}catch(e){}
  setSaved('Automatisch gespeichert '+new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}));}
 catch(e){console.error(e);setSaved(e&&e.name==='QuotaExceededError'?'⚠ Browserspeicher voll – bitte als Datei speichern':'⚠ Automatisches Speichern nicht möglich – bitte als Datei speichern');}}
async function maybeBackup(rec,force){const now=Date.now();if(!force&&now-(lastBackup[rec.id]||0)<BACKUP_EVERY)return;lastBackup[rec.id]=now;
 await rq(st('versions','readwrite').add({pid:rec.id,t:now,name:rec.name,data:rec.data}));
 const all=(await rq(st('versions').index('pid').getAll(rec.id))).sort((a,b)=>b.t-a.t);
 if(all.length>BACKUP_KEEP){const s=st('versions','readwrite');all.slice(BACKUP_KEEP).forEach(v=>s.delete(v.key));}}
function loadDoc(d,msg){doc=normalizeDoc(d);undoStack=[];redoStack=[];sel=null;msel=[];draft=null;activeH=null;if(mode3d&&T3)T3.fitted=false;refreshAll();fitView();if(msg)toast(msg);}
async function newProject(){
 if(!idb){if(!confirm('Neuen, leeren Plan beginnen?\nDer aktuelle Plan wird verworfen (vorher ggf. „Speichern“).'))return;pushUndo();doc=newDoc();sel=null;msel=[];draft=null;refreshAll();fitView();return;}
 await persistNow();loadDoc(newDoc(),'Neuer Plan angelegt – der bisherige bleibt unter „Projekte“ erhalten');}
async function openProject(id){if(id===doc.id){closeProjects();return;}await persistNow();const r=await getProject(id);if(!r)return;closeProjects();loadDoc(JSON.parse(r.data),'Geöffnet: '+r.name);}
// Datei-Import: als Projekt übernehmen
async function importDoc(d){d=normalizeDoc(d);
 if(idb){const ex=await getProject(d.id);
  if(ex&&!confirm(`Das Projekt „${ex.name}“ ist bereits vorhanden.\n\nOK = mit dem Inhalt der Datei überschreiben (eine Sicherungskopie bleibt erhalten)\nAbbrechen = als Kopie öffnen`)){d.id=uid();d.name+=' (Kopie)';}
  else if(ex){await maybeBackup(ex,true);}
  await persistNow();}
 loadDoc(d,'Plan geladen: '+d.name);persistNow(true);}

/* ---------- Dialog „Projekte“ ---------- */
const pm=()=>$('#pmodal');
function closeProjects(){pm().classList.add('hidden');}
const dt=t=>new Date(t).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
async function openProjects(){
 if(!idb){toast('Die Projektverwaltung ist in diesem Browser nicht verfügbar. Bitte Pläne als Datei speichern.',5000);return;}
 await persistNow();const list=await listProjects();
 $('#pmBody').innerHTML=`<div class="plist">`+list.map(p=>`<div class="pi ${p.id===doc.id?'cur':''}" data-id="${p.id}">
   <div class="pn"><b>${esc(p.name)}</b>${p.id===doc.id?'<em>geöffnet</em>':''}<span>${p.floors} ${p.floors===1?'Etage':'Etagen'} · ${fmt(p.wfl||0)} m² Wohnfläche · geändert ${dt(p.updated)}</span></div>
   <div class="pa"><button class="b ${p.id===doc.id?'':'pri'}" data-pa="open">${p.id===doc.id?'Weiter bearbeiten':'Öffnen'}</button><button class="b" data-pa="dup">Kopie</button><button class="b" data-pa="ver">Sicherungen</button><button class="b danger" data-pa="del">Löschen</button></div></div>`).join('')+`</div><div class="mbtns" style="justify-content:flex-start"><button class="b" id="pmEx">+ Neues Projekt aus Beispielwohnung …</button></div>`+
  `<p class="tip">Alle Projekte werden automatisch in diesem Browser gespeichert. Zusätzlich legt das Programm bis zu ${BACKUP_KEEP} Sicherungskopien je Projekt an. Zum Weitergeben oder als Datensicherung: „Speichern“ (Datei).</p>`;
 $('#pmTitle').textContent='Projekte';pm().classList.remove('hidden');}
async function showVersions(id){const p=await getProject(id);const v=(await rq(st('versions').index('pid').getAll(id))).sort((a,b)=>b.t-a.t);
 $('#pmTitle').textContent='Sicherungen – '+(p?p.name:'');
 $('#pmBody').innerHTML=(v.length?`<div class="plist">`+v.map(x=>`<div class="pi" data-key="${x.key}" data-pid="${id}"><div class="pn"><b>${dt(x.t)}</b><span>${esc(x.name)}</span></div><div class="pa"><button class="b pri" data-pa="restore">Wiederherstellen</button></div></div>`).join('')+`</div>`
  :`<p class="tip">Noch keine Sicherungskopien vorhanden.</p>`)+`<div class="btns"><button class="b" data-pa="back">← Zurück zur Projektliste</button></div>`;}
async function projAction(a,el){const id=el&&el.dataset.id;
 if(a==='back')return openProjects();
 if(a==='open')return openProject(id);
 if(a==='ver')return showVersions(id);
 if(a==='dup'){const r=await getProject(id);const d=JSON.parse(r.data);d.id=uid();d.name=r.name+' (Kopie)';await rq(st('projects','readwrite').put(projRec(normalizeDoc(d))));return openProjects();}
 if(a==='del'){const r=await getProject(id);if(!confirm(`Projekt „${r.name}“ endgültig löschen?\nAuch seine Sicherungskopien werden gelöscht. Das lässt sich nicht rückgängig machen.`))return;
  await rq(st('projects','readwrite').delete(id));const vs=await rq(st('versions').index('pid').getAllKeys(id));const s=st('versions','readwrite');vs.forEach(k=>s.delete(k));
  if(id===doc.id){const rest=await listProjects();if(rest.length)loadDoc(JSON.parse(rest[0].data),'Geöffnet: '+rest[0].name);else loadDoc(newDoc());}
  return openProjects();}
 if(a==='restore'){const key=+el.dataset.key,pid=el.dataset.pid;const v=await rq(st('versions').get(key));if(!v)return;
  if(!confirm(`Stand vom ${dt(v.t)} wiederherstellen?\nDer aktuelle Stand wird vorher als Sicherung abgelegt.`))return;
  if(pid===doc.id)await persistNow(true);else{const cur=await getProject(pid);if(cur)await maybeBackup(cur,true);}
  await persistNow();closeProjects();loadDoc(JSON.parse(v.data),'Stand vom '+dt(v.t)+' wiederhergestellt');persistNow();}}

/* ---------- Bilder verkleinern (spart Speicher) ---------- */
function scaleImage(src,max=2400,quality=0.85){return new Promise((res,rej)=>{const img=new Image();img.onload=()=>{const k=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
 const w=Math.round(img.naturalWidth*k),h=Math.round(img.naturalHeight*k),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(img,0,0,w,h);
 let url=c.toDataURL('image/jpeg',quality);if(typeof src==='string'&&src.length<url.length&&k===1)url=src;res({url,w,h});};img.onerror=()=>rej(new Error('Bild nicht lesbar'));img.src=src;});}
