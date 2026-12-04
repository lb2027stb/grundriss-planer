/* ======================= Etagen ======================= */
function renderFloors(){$('#floors').innerHTML=doc.floors.map((f,i)=>`<button class="fl ${i===doc.cur?'on':''}" data-i="${i}" title="Doppelklick = umbenennen">${esc(f.name)}</button>`).join('')+`<button class="fl add" data-i="add" title="Etage hinzufügen">+<span class="flt"> Etage</span></button>`;}
$('#floors').addEventListener('click',e=>{const b=e.target.closest('.fl');if(!b)return;if(b.dataset.i==='add')return addFloor();const i=+b.dataset.i;if(i===doc.cur)return;doc.cur=i;sel=null;msel=[];draft=null;refreshAll();if(!mode3d)fitView();});
$('#floors').addEventListener('dblclick',e=>{const b=e.target.closest('.fl');if(!b||b.dataset.i==='add')return;const f=doc.floors[+b.dataset.i];const n=prompt('Name der Etage:',f.name);if(n){pushUndo();f.name=n.trim()||f.name;refreshAll();}});
function addFloor(){const sug=['Erdgeschoss','Obergeschoss','Dachgeschoss','Kellergeschoss','2. Obergeschoss'].find(n=>!doc.floors.some(f=>f.name===n))||'Etage '+(doc.floors.length+1);
 const n=prompt('Name der neuen Etage:',sug);if(n===null)return;const copy=F().walls.length&&confirm('Wände der aktuellen Etage als Vorlage übernehmen?\n\nOK = Wände übernehmen\nAbbrechen = leere Etage');
 pushUndo();const f=newFloor(n.trim()||sug);f.h=F().h;if(copy)f.walls=F().walls.map(w=>({...w,id:uid(),slope:null}));doc.floors.push(f);doc.cur=doc.floors.length-1;sel=null;msel=[];refreshAll();}

