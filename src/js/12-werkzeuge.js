/* ======================= Werkzeuge ======================= */
function setTool(t){
 if(mode3d)setView('2d');
 if(t==='furn'){$('#dLib').open=true;if(sheetMode()){openSheet();$('#sheetTitle').textContent='Möbel';}$('#dLib').scrollIntoView({behavior:'smooth'});toast(coarse()?'Möbel antippen, dann auf den Plan tippen':'Möbel anklicken oder auf den Plan ziehen');return;}
 if(phoneMode())closeSheet();
 tool=t;draft=null;lenBuf='';if(t!=='place'){placeKind=null;}
 if(t!=='select'&&t!=='place'){sel=null;msel=[];activeH=null;renderProps();}
 document.querySelectorAll('.tb').forEach(b=>b.classList.toggle('on',b.dataset.t===t||(t==='place'&&b.dataset.t==='furn')));
 document.querySelectorAll('.ci').forEach(c=>c.classList.toggle('on',t==='place'&&c.dataset.k===placeKind));
 svg.className.baseVal=t==='select'?'c-select':t==='erase'?'c-erase':'c-draw';
 renderToolOpts();renderOverlay();
}
function renderToolOpts(){
 const o=doc.opts;let s='';
 const selOpt=(id,list,v)=>`<select id="${id}">${list.map(([n,l])=>`<option value="${n}" ${Math.abs(n-v)<0.01?'selected':''}>${l}</option>`).join('')}${list.some(([n])=>Math.abs(n-v)<0.01)?'':`<option selected value="${v}">${fmtN(v)} cm</option>`}</select>`;
 if(tool==='select'&&(coarse()||touchMode))s=`<button class="b tog ${multiMode?'on':''}" id="oMulti"><i></i>Mehrfachauswahl</button><button class="b" id="oAll">Alles</button>`;
 if(tool==='wall')s=`<label>Wandtyp ${selOpt('oWall',WALL_TYPES,o.wallT)}</label>`+
  `<span class="lenctl${draft?'':' off'}"><input type="text" id="oLen" inputmode="decimal" placeholder="Länge m" title="Länge in Metern, z. B. 3,5" style="width:96px"><button class="b ic" data-dir="r" title="Länge nach rechts">→</button><button class="b ic" data-dir="d" title="Länge nach unten">↓</button><button class="b ic" data-dir="l" title="Länge nach links">←</button><button class="b ic" data-dir="u" title="Länge nach oben">↑</button></span><button class="b" id="oDone" ${draft?'':'disabled'}>Fertig</button>`;
 if(tool==='room')s=`<label><input type="checkbox" id="oAuto" ${o.autoWalls?'checked':''}> Beim Rechteck Wände erzeugen</label>`+`<label>Wandtyp ${selOpt('oWall',WALL_TYPES,o.wallT)}</label>`;
 if(tool==='door')s=`<label>Breite ${selOpt('oDoor',DOOR_W,o.doorW)}</label>`;
 if(tool==='window')s=`<label>Breite ${selOpt('oWin',WIN_W,o.winW)}</label>`;
 if(tool==='opening')s=`<label>Breite <input type="text" id="oOpen" value="${fmtN(o.openW)}" style="width:70px"> cm</label>`;
 if(tool==='place'&&placeKind)s=`<b>${esc(KIND[placeKind].name)}</b><button class="b" id="oRot">⟳ Drehen</button><button class="b" id="oCancel">Abbrechen</button>`;
 if(tool==='dim'||tool==='calib')s=`<button class="b" id="oCancel">Abbrechen</button>`;
 const h=(coarse()||touchMode?HINTS_T[tool]:null)||HINTS[tool]||'';
 $('#topt').innerHTML=s+(h?`<span class="hint">${h}</span>`:'');
}
$('#topt').addEventListener('change',e=>{const t=e.target,o=doc.opts;
 if(t.id==='oWall')o.wallT=+t.value;if(t.id==='oAuto')o.autoWalls=t.checked;if(t.id==='oDoor')o.doorW=+t.value;if(t.id==='oWin')o.winW=+t.value;
 if(t.id==='oOpen'){const v=parseNum(t.value);if(v>0)o.openW=v;}if(t.id==='oLen')return;save();t.blur();renderOverlay();});
const DIRS={r:{x:1,y:0},l:{x:-1,y:0},u:{x:0,y:-1},d:{x:0,y:1}};
$('#topt').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.dir){const i=$('#oLen');if(!draft){toast('Zuerst den Startpunkt der Wand setzen');return;}if(!i.value.trim()){toast('Bitte zuerst die Länge eingeben (z. B. 3,5)');i.focus();return;}
  lenBuf=i.value.trim();applyLen(DIRS[b.dataset.dir]);i.value='';return;}
 if(b.id==='oDone'){draft=null;lenBuf='';renderToolOpts();renderOverlay();}
 if(b.id==='oRot'){placeRot=(placeRot+90)%360;renderOverlay();}
 if(b.id==='oCancel')setTool('select');
 if(b.id==='oMulti'){multiMode=!multiMode;renderToolOpts();toast(multiMode?'Mehrfachauswahl an: Elemente antippen oder Rahmen ziehen':'Mehrfachauswahl aus');}
 if(b.id==='oAll')selectAll();});
$('#topt').addEventListener('keydown',e=>{if(e.target.id==='oLen'&&e.key==='Enter'){e.preventDefault();e.stopPropagation();if(!draft){toast('Zuerst den Startpunkt der Wand setzen');return;}lenBuf=e.target.value.trim();applyLen();e.target.value='';}});

function openingPreview(p){const nw=nearestWall(p,(touchMode?30:20)/view.s);if(!nw)return null;const w=nw.w,L=wallLen(w);
 const ow=tool==='door'?doc.opts.doorW:tool==='window'?doc.opts.winW:doc.opts.openW;if(L<ow+2)return{err:'short'};
 const d=clamp(Math.round(nw.along/5)*5,ow/2,L-ow/2);const cr=(w.x2-w.x1)*(p.y-nw.y)-(w.y2-w.y1)*(p.x-nw.x);
 return opDefaults({id:'pv',type:tool,wallId:w.id,d,w:ow,side:cr>=0?1:-1,flip:nw.along>d});}

