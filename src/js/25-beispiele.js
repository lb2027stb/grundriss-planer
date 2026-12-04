/* ======================= Beispielwohnungen (Vorlagen zum Anpassen) ======================= */
// build.py setzt hier den Inhalt von beispiele/*.grundriss.json ein
const BEISPIELE=/*@@BEISPIELE@@*/[];
const exTitle=d=>d.name.replace(/^Beispiel \d+\s*[–-]\s*/,'');
function exampleDocs(){return BEISPIELE.map(d=>clone(d)).concat([buildSample()]);}
function miniPlan(fl){const W=fl.walls.filter(w=>wallLen(w)>1);if(!W.length)return'';
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const xs=[];W.forEach(w=>{x0=Math.min(x0,w.x1,w.x2);y0=Math.min(y0,w.y1,w.y2);x1=Math.max(x1,w.x1,w.x2);y1=Math.max(y1,w.y1,w.y2);});
 fl.rooms.forEach(r=>r.pts.forEach(p=>{x0=Math.min(x0,p.x);y0=Math.min(y0,p.y);x1=Math.max(x1,p.x);y1=Math.max(y1,p.y);}));
 const m=40;return `<svg class="pthumb" viewBox="${x0-m} ${y0-m} ${x1-x0+2*m} ${y1-y0+2*m}" preserveAspectRatio="xMidYMid meet">`+
  fl.rooms.map(r=>`<polygon points="${r.pts.map(p=>p.x+','+p.y).join(' ')}" fill="${r.color}" opacity=".7"/>`).join('')+
  W.map(w=>`<line x1="${w.x1}" y1="${w.y1}" x2="${w.x2}" y2="${w.y2}" stroke="#334155" stroke-width="${w.t}" stroke-linecap="square"/>`).join('')+`</svg>`;}
function openExamples(){
 const list=exampleDocs();
 $('#pmBody').innerHTML=`<p class="sub" style="margin:0 0 12px">Wählen Sie eine Wohnung, die Ihrer möglichst ähnlich ist, und passen Sie sie an: Wände und Raumecken ziehen, Maße eintippen, Türen und Möbel verschieben oder löschen. Es entsteht ein <b>neues Projekt</b> – Ihre bisherigen Pläne bleiben erhalten.</p><div class="plist">`+
  list.map((d,i)=>{const fl=d.floors[0];const wfl=d.floors.reduce((s,f)=>s+f.rooms.reduce((a,r)=>a+roomWfl(f,r).wfl,0),0);
   const slope=d.floors.some(f=>f.walls.some(w=>w.slope)),balk=d.floors.some(f=>f.rooms.some(r=>(r.factor??100)<100&&r.factor>0));
   const info=[`${fmt(wfl)} m² Wohnfläche`,`${fl.rooms.length} Räume`,d.floors.length>1?d.floors.length+' Etagen':'',balk?'Balkon':'',slope?'Dachschräge':''].filter(Boolean).join(' · ');
   return `<div class="pi ex">${miniPlan(fl)}<div class="pn"><b>${esc(i<BEISPIELE.length?exTitle(d):'Einfamilienhaus (Erdgeschoss mit Dach)')}</b><span>${info}</span></div>
   <div class="pa"><button class="b pri" data-ex="${i}">Damit beginnen</button></div></div>`;}).join('')+`</div>`;
 $('#pmTitle').textContent='Mit einem Beispiel beginnen';closeModal();$('#pmodal').classList.remove('hidden');}
async function startExample(i){const list=exampleDocs(),d=list[i];if(!d)return;
 d.id=uid();d.name=i<BEISPIELE.length?'Meine '+exTitle(d):'Mein Haus';d.meta=Object.assign({},d.meta,{addr:'',client:'',author:''});
 closeProjects();closeModal();
 if(!idb){const has=doc.floors.some(f=>f.walls.length||f.rooms.length||f.items.length);
  if(has&&!confirm('Beispiel laden? Ihr aktueller Plan wird ersetzt (Rückgängig ist möglich).'))return;
  pushUndo();doc=normalizeDoc(d);sel=null;msel=[];draft=null;refreshAll();fitView();return;}
 await persistNow();loadDoc(d,'Beispiel als neues Projekt angelegt – jetzt anpassen');persistNow(true);}
