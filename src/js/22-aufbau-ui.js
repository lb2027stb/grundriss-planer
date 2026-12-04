/* ======================= Aufbau UI ======================= */
function buildUI(){
 document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));
 $('#tools').innerHTML=TOOLS.map(t=>t?`<button class="tb" data-t="${t[0]}" title="${t[1]} (${t[2]})">${icon(t[0])}<span>${t[1]}</span><kbd>${t[2]}</kbd></button>`:'<div class="tsep"></div>').join('');
 $('#tools').addEventListener('click',e=>{const b=e.target.closest('.tb');if(b)setTool(b.dataset.t);});
 const tl=$('#tools'),tEnd=()=>tl.classList.toggle('end',tl.scrollLeft+tl.clientWidth>=tl.scrollWidth-4);tl.addEventListener('scroll',tEnd,{passive:true});window.addEventListener('resize',tEnd);requestAnimationFrame(tEnd);
 renderLib();
 $('#lib').addEventListener('click',e=>{const del=e.target.closest('[data-del]');
  if(del){e.stopPropagation();const t=userTpl().find(x=>x.id===del.dataset.del);if(t&&confirm(`Eigene Vorlage „${t.name}“ löschen?`))setUserTpl(userTpl().filter(x=>x.id!==t.id));return;}
  const c=e.target.closest('.ci');if(!c||!KIND[c.dataset.k])return;if(mode3d)setView('2d');placeKind=c.dataset.k;placeRot=0;sel=null;msel=[];renderProps();setTool('place');
  if(sheetMode()){closeSheet();toast(`Tippen Sie auf den Plan, um „${KIND[placeKind].name}“ zu platzieren`);}});
 $('#lib').addEventListener('dragstart',e=>{const c=e.target.closest('.ci');if(c){e.dataTransfer.setData('text/plain',c.dataset.k);e.dataTransfer.effectAllowed='copy';}});
 $('#stage').addEventListener('dragover',e=>{e.preventDefault();e.dataTransfer.dropEffect='copy';});
 $('#stage').addEventListener('drop',e=>{e.preventDefault();if(mode3d)return;const k=e.dataTransfer.getData('text/plain');if(KIND[k]){placeRot=0;placeItem(k,toWorld(e),false);}});
 $('#selbar').addEventListener('click',e=>{const b=e.target.closest('[data-sa]');if(!b)return;const a=b.dataset.sa;
  if(a==='sheet'){if(document.body.classList.contains('sheet'))closeSheet();else{$('#dProps').open=true;openSheet();$('#side').scrollTop=0;}}
  else if(a==='rot')rotateSel(90);else if(a==='dup')duplicateSel();else if(a==='del')deleteSel();else if(a==='clear')setSelection([]);});
 $('#sheetClose').addEventListener('click',closeSheet);
 $('#menuBtn').addEventListener('click',e=>{e.stopPropagation();document.body.classList.toggle('menu');});
 document.addEventListener('click',e=>{if(!e.target.closest('#menu,#menuBtn'))document.body.classList.remove('menu');});
 $('#roomNames').innerHTML=ROOM_NAMES.map(n=>`<option value="${n}">`).join('');
 document.querySelector('header').addEventListener('click',e=>{const b=e.target.closest('[data-cmd]');if(!b)return;
  ({new:newProject,proj:openProjects,
    open:openFile,save:saveFile,csv:exportCSV,undo,redo,zin:()=>zoomBtn(1.25),zout:()=>zoomBtn(0.8),fit:fitView,png:exportPNG,svg:exportSVGFile,print:printPlan,help:openModal})[b.dataset.cmd]();
  document.body.classList.remove('menu');});
 $('#snapGrid').addEventListener('change',e=>{doc.opts.snapGrid=e.target.checked;save();});
 $('#snapObj').addEventListener('change',e=>{doc.opts.snapObj=e.target.checked;save();});
 $('#mStart').addEventListener('click',closeModal);
 $('#mSample').addEventListener('click',()=>{const hasContent=doc.floors.some(f=>f.walls.length||f.rooms.length||f.items.length);
  if(hasContent&&!confirm('Beispiel laden? Ihr aktueller Plan wird ersetzt (Rückgängig ist möglich).'))return;pushUndo();doc=buildSample();sel=null;msel=[];closeModal();refreshAll();fitView();});
 window.addEventListener('resize',()=>renderOverlay());
 $('#pmodal').addEventListener('click',e=>{if(e.target.id==='pmodal'||e.target.closest('#pmClose'))return closeProjects();const b=e.target.closest('[data-pa]');if(b)projAction(b.dataset.pa,b.closest('.pi'));});
}
function openModal(){$('#modal').classList.remove('hidden');}
function closeModal(){$('#modal').classList.add('hidden');}
let toastT=null;function toast(m,ms=2800){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),ms);}
function refreshAll(){$('#snapGrid').checked=doc.opts.snapGrid;$('#snapObj').checked=doc.opts.snapObj;renderContent();renderProps();renderFloors();updateAreas();renderToolOpts();applyView();renderOverlay();save();schedule3D();}

