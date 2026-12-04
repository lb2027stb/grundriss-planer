/* ======================= Tabelle: alle Objekte der Etage bearbeiten (Strg+E) ======================= */
let tblTab='room',tblSort=null,tblFilter='',tblOpen=false;
const TBL_TABS=[['room','Räume'],['wall','Wände'],['opening','Türen & Fenster'],['item','Möbel'],['text','Texte']];
const OP_NAMES={door:'Tür',window:'Fenster',opening:'Durchgang'};
// Hilfsdaten je Etage (Wandnummern, angrenzende Räume)
function tblCtx(fl){const nr=new Map(),adj=new Map();fl.walls.forEach((w,i)=>{nr.set(w.id,i+1);adj.set(w.id,new Set());});
 for(const r of fl.rooms){if(!r.pts||r.pts.length<3)continue;for(let i=0;i<r.pts.length;i++)for(const a of edgeWalls(fl,r,i))adj.get(a.w.id)?.add(r.name||'Raum');}
 const roomAt=p=>{const r=fl.rooms.find(r=>r.pts&&r.pts.length>2&&pointInPoly(p,r.pts));return r?r.name:'–';};
 return{nr,adj:id=>[...(adj.get(id)||[])].join(' · ')||'außen / frei',roomAt};}
const cmN=v=>v==null||v===''?'':(+v).toLocaleString('de-DE',{maximumFractionDigits:1,useGrouping:false}), mN=v=>(v/100).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:false});
// Spalten: k = Schlüssel (wie im Eigenschaften-Feld), t = Feldart, g = Anzeige, v = Sortierwert, ap = eigene Übernahme
function tblCols(type,fl,C){
 const num=(k,l,u,g,o={})=>Object.assign({k,l,u,t:'num',g},o),ro=(k,l,g,o={})=>Object.assign({k,l,t:'ro',g},o);
 switch(type){
  case 'room':return[
   {k:'name',l:'Bezeichnung',t:'txt',g:o=>o.name,list:'roomNames'},
   num('rw','Breite','m',o=>isRect(o)&&!o.free?mN(rbbox(o.pts).maxX-rbbox(o.pts).minX):'',{dis:o=>!isRect(o)||o.free,v:o=>rbbox(o.pts).maxX-rbbox(o.pts).minX}),
   num('rh','Tiefe','m',o=>isRect(o)&&!o.free?mN(rbbox(o.pts).maxY-rbbox(o.pts).minY):'',{dis:o=>!isRect(o)||o.free,v:o=>rbbox(o.pts).maxY-rbbox(o.pts).minY}),
   ro('area','Fläche m²',o=>fmt(roomWfl(fl,o).area),{v:o=>roomWfl(fl,o).area,ra:1,sum:o=>roomWfl(fl,o).area}),
   {k:'factor',l:'Anrechnung',t:'sel',opts:[[100,'100 %'],[50,'50 %'],[25,'25 % (Balkon)'],[0,'0 %']],g:o=>o.factor??100},
   ro('wfl','Wohnfl. m²',o=>fmt(roomWfl(fl,o).wfl),{v:o=>roomWfl(fl,o).wfl,ra:1,sum:o=>roomWfl(fl,o).wfl}),
   ro('per','Umfang m',o=>fmt(perimeter(o.pts)/100),{v:o=>perimeter(o.pts),ra:1}),
   {k:'color',l:'Farbe',t:'color',g:o=>o.color||'#e5e7eb',ap:(o,v)=>{o.color=v;}}];
  case 'wall':return[
   ro('nr','Nr.',o=>'W'+C.nr.get(o.id),{v:o=>C.nr.get(o.id)}),
   ro('lage','Liegt an',o=>C.adj(o.id)),
   num('len','Länge','m',o=>mN(wallLen(o)),{v:o=>wallLen(o)}),
   num('t','Stärke','cm',o=>cmN(o.t)),
   num('wh','Höhe','cm',o=>cmN(o.h),{ph:()=>fmtN(fl.h||250),v:o=>o.h||fl.h||250}),
   {k:'slopeOn',l:'Dachschräge',t:'chk',g:o=>!!o.slope},
   num('knee','Kniestock','cm',o=>o.slope?cmN(o.slope.knee):'',{dis:o=>!o.slope,v:o=>o.slope?o.slope.knee:-1}),
   num('pitch','Neigung','°',o=>o.slope?cmN(o.slope.pitch):'',{dis:o=>!o.slope,v:o=>o.slope?o.slope.pitch:-1}),
   ro('ops','Öffnungen',o=>{const n=fl.openings.filter(x=>x.wallId===o.id).length;return n?String(n):'';},{v:o=>fl.openings.filter(x=>x.wallId===o.id).length,ra:1})];
  case 'opening':return[
   ro('art','Art',o=>OP_NAMES[o.type]||o.type),
   ro('wand','Wand',o=>'W'+(C.nr.get(o.wallId)||'?'),{v:o=>C.nr.get(o.wallId)||0}),
   ro('lage','Zwischen',o=>C.adj(o.wallId)),
   num('w','Breite','cm',o=>cmN(o.w)),
   num('d','Abstand','cm',o=>cmN(o.d),{tip:'Abstand vom Wandanfang'}),
   num('oh','Höhe','cm',o=>cmN(o.oh)),
   num('sill','Brüstung','cm',o=>o.type==='window'?cmN(o.sill):'',{dis:o=>o.type!=='window',v:o=>o.type==='window'?o.sill:-1}),
   {k:'flip',l:'Anschlag',t:'sel',opts:[[0,'links'],[1,'rechts']],g:o=>o.flip?1:0,dis:o=>o.type!=='door',ap:(o,v)=>{o.flip=v==='1';}},
   {k:'side',l:'Öffnet nach',t:'sel',opts:[[1,'Seite A'],[-1,'Seite B']],g:o=>o.side||1,dis:o=>o.type!=='door',ap:(o,v)=>{o.side=+v||1;}}];
  case 'item':return[
   {k:'label',l:'Bezeichnung',t:'txt',g:o=>o.label},
   ro('art','Art',o=>(KIND[o.kind]||{}).name||o.kind),
   ro('raum','Raum',o=>C.roomAt(o)),
   num('w','Breite','cm',o=>cmN(o.w)),num('h','Tiefe','cm',o=>cmN(o.h)),num('rot','Drehung','°',o=>cmN(o.rot||0)),
   num('hz','Höhe','cm',o=>cmN(o.hz)),num('z','über Boden','cm',o=>cmN(o.z||0)),
   num('x','X','cm',o=>cmN(o.x),{ap:(o,v)=>{const n=parseNum(v);if(!isNaN(n))o.x=n;}}),
   num('y','Y','cm',o=>cmN(o.y),{ap:(o,v)=>{const n=parseNum(v);if(!isNaN(n))o.y=n;}})];
  case 'text':return[
   {k:'text',l:'Text',t:'txt',g:o=>o.text,wide:1},num('size','Schriftgröße','',o=>cmN(o.size)),ro('raum','Raum',o=>C.roomAt(o))];
 }}
function tblEl(){let el=$('#tbl');if(el)return el;
 el=document.createElement('div');el.id='tbl';el.className='hidden';
 el.innerHTML=`<div class="tgrip" title="Höhe ändern"></div><div class="tbh"><b class="tt-t">Tabelle</b><select id="tblFloor" title="Etage"></select><div class="seg" id="tblTabs"></div>
  <input id="tblFind" type="search" placeholder="Filtern …"><span class="grow"></span><span class="tip" id="tblHint">Tab / Enter = weiter · Spaltenkopf = sortieren</span><button class="b" id="tblClose" title="Tabelle schließen (Esc)">Schließen</button></div>
  <div class="twrap"><table class="tt"></table></div>`;
 $('#stage').appendChild(el);
 const h=+localStorage.getItem('grundriss-planer-tblh');if(h)el.style.height=h+'px';
 el.querySelector('#tblTabs').addEventListener('click',e=>{const b=e.target.closest('[data-tt]');if(!b)return;tblTab=b.dataset.tt;tblSort=null;renderTable();});
 el.querySelector('#tblFloor').addEventListener('change',e=>{doc.cur=+e.target.value;sel=null;msel=[];refreshAll();fitView();});
 el.querySelector('#tblFind').addEventListener('input',e=>{tblFilter=e.target.value.trim().toLowerCase();renderTable();});
 el.querySelector('#tblClose').addEventListener('click',()=>toggleTable(false));
 const tb=el.querySelector('table');
 tb.addEventListener('click',e=>{const th=e.target.closest('th[data-k]');if(th){const k=th.dataset.k;tblSort=tblSort&&tblSort.k===k?{k,d:-tblSort.d}:{k,d:1};renderTable();return;}
  const a=e.target.closest('[data-ta]');if(!a)return;const id=a.closest('tr').dataset.id;
  if(a.dataset.ta==='del'){setSelection([{type:tblTab,id}]);deleteSel();}
  else if(a.dataset.ta==='show'){setSelection([{type:tblTab,id}]);tblCenter(id);}});
 tb.addEventListener('focusin',e=>{const tr=e.target.closest('tr[data-id]');if(tr&&!(sel&&sel.id===tr.dataset.id))setSelection([{type:tblTab,id:tr.dataset.id}]);});
 tb.addEventListener('change',e=>{const f=e.target;if(!f.dataset.k)return;tblApply(f.closest('tr').dataset.id,f.dataset.k,f.type==='checkbox'?f.checked:f.value);});
 tb.addEventListener('keydown',e=>{const f=e.target;if(!f.dataset||!f.dataset.k)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();f.blur();return;}
  const dir=e.key==='Enter'?(e.shiftKey?-1:1):e.key==='ArrowDown'&&f.tagName!=='SELECT'?1:e.key==='ArrowUp'&&f.tagName!=='SELECT'?-1:0;if(!dir)return;
  e.preventDefault();e.stopPropagation();const rows=[...tb.querySelectorAll('tbody tr')],i=rows.indexOf(f.closest('tr'));
  const nx=rows[i+dir]&&rows[i+dir].querySelector(`[data-k="${f.dataset.k}"]:not([disabled])`);
  if(nx){nx.focus();nx.select&&nx.select();}else f.blur();});
 // Höhe ziehen
 el.querySelector('.tgrip').addEventListener('pointerdown',e=>{e.preventDefault();const y0=e.clientY,h0=el.offsetHeight,max=$('#stage').clientHeight-60;
  const mv=ev=>{el.style.height=clamp(h0+(y0-ev.clientY),140,max)+'px';},up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);localStorage.setItem('grundriss-planer-tblh',el.offsetHeight);};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);});
 return el;}
function toggleTable(on){const el=tblEl();tblOpen=on??!tblOpen;el.classList.toggle('hidden',!tblOpen);document.body.classList.toggle('tblon',tblOpen);
 if(tblOpen){if(mode3d)setView('2d');if(sel&&TBL_TABS.some(t=>t[0]===sel.type))tblTab=sel.type;renderTable();const f=el.querySelector('tbody [data-k]:not([disabled])');if(f)f.focus();}}
function tblApply(id,k,raw){const fl=F(),o=fl[COLL[tblTab]].find(x=>x.id===id);if(!o)return;
 const col=tblCols(tblTab,fl,tblCtx(fl)).find(c=>c.k===k);if(!col)return;
 pendingSnap=null;pushUndo();sel={type:tblTab,id};msel=[];
 if(col.ap){col.ap(o,raw);commit();}else applyProp(k,raw);
 renderProps();}
function tblCenter(id){const fl=F(),o=fl[COLL[tblTab]].find(x=>x.id===id);if(!o)return;let p;
 if(tblTab==='wall')p={x:(o.x1+o.x2)/2,y:(o.y1+o.y2)/2};else if(tblTab==='room')p=labelPos(o);
 else if(tblTab==='opening'){const w=wallById(fl,o.wallId);if(!w)return;const L=wallLen(w)||1;p={x:w.x1+(w.x2-w.x1)*o.d/L,y:w.y1+(w.y2-w.y1)*o.d/L};}else p={x:o.x,y:o.y};
 const r=svg.getBoundingClientRect(),vis=r.height-tblEl().offsetHeight;view.x=r.width/2-p.x*view.s;view.y=Math.max(vis,120)/2-p.y*view.s;applyView();renderOverlay();}
function renderTable(){if(!tblOpen)return;const el=tblEl(),fl=F(),C=tblCtx(fl),cols=tblCols(tblTab,fl,C);
 el.querySelector('#tblFloor').innerHTML=doc.floors.map((f,i)=>`<option value="${i}" ${i===doc.cur?'selected':''}>${esc(f.name)}</option>`).join('');
 el.querySelector('#tblTabs').innerHTML=TBL_TABS.map(([k,l])=>`<button data-tt="${k}" class="${k===tblTab?'on':''}">${l} <span class="u">${fl[COLL[k]].length}</span></button>`).join('');
 let list=fl[COLL[tblTab]].slice();
 const txt=(c,o)=>{const v=c.g(o);return c.opts?(c.opts.find(x=>String(x[0])===String(v))||['',''])[1]:String(v??'');};
 if(tblFilter)list=list.filter(o=>cols.some(c=>txt(c,o).toLowerCase().includes(tblFilter)));
 if(tblSort){const c=cols.find(c=>c.k===tblSort.k);if(c){const sv=o=>c.v?c.v(o):(c.t==='num'?parseNum(c.g(o)):txt(c,o).toLowerCase());
  list.sort((a,b)=>{const x=sv(a),y=sv(b);return (typeof x==='number'&&typeof y==='number'?(x||0)-(y||0):String(x).localeCompare(String(y),'de',{numeric:true}))*tblSort.d;});}}
 // Fokus merken
 const ae=document.activeElement,keep=ae&&el.contains(ae)&&ae.dataset.k?{id:ae.closest('tr').dataset.id,k:ae.dataset.k,s:ae.selectionStart,e:ae.selectionEnd}:null;
 const selIds=new Set(selList().map(s=>s.id));
 const cell=(c,o)=>{const dis=c.dis&&c.dis(o)?'disabled':'';
  if(c.t==='ro')return`<td class="ro ${c.ra?'ra':''}">${esc(c.g(o))}</td>`;
  if(c.t==='chk')return`<td class="ce"><input type="checkbox" data-k="${c.k}" ${c.g(o)?'checked':''} ${dis}></td>`;
  if(c.t==='color')return`<td class="ce"><input type="color" data-k="${c.k}" value="${esc(c.g(o))}"></td>`;
  if(c.t==='sel')return`<td><select data-k="${c.k}" ${dis}>${c.opts.map(([v,l])=>`<option value="${v}" ${String(v)===String(c.g(o))?'selected':''}>${l}</option>`).join('')}</select></td>`;
  return`<td><input type="text" data-k="${c.k}" class="${c.t==='num'?'n':''} ${c.wide?'w':''}" value="${esc(c.g(o))}" ${c.list?`list="${c.list}"`:''} ${c.ph?`placeholder="${esc(c.ph())}"`:''} ${dis} spellcheck="false" autocomplete="off"></td>`;};
 const sums=cols.filter(c=>c.sum);
 el.querySelector('table').innerHTML=`<thead><tr><th class="act"></th>${cols.map(c=>`<th data-k="${c.k}" class="${c.t==='num'||c.ra?'ra':''}" ${c.tip?`title="${c.tip}"`:''}>${c.l}${c.u?` <span class="u">${c.u}</span>`:''}${tblSort&&tblSort.k===c.k?(tblSort.d>0?' ▲':' ▼'):''}</th>`).join('')}<th class="act"></th></tr></thead>`+
  `<tbody>${list.map(o=>`<tr data-id="${o.id}" class="${selIds.has(o.id)?'on':''}"><td class="act"><button data-ta="show" title="Im Plan zeigen">⌖</button></td>${cols.map(c=>cell(c,o)).join('')}<td class="act"><button data-ta="del" title="Löschen">✕</button></td></tr>`).join('')||`<tr><td></td><td colspan="${cols.length}" class="ro">Keine Einträge${tblFilter?' für diesen Filter':' auf dieser Etage'}.</td><td></td></tr>`}</tbody>`+
  (sums.length&&list.length?`<tfoot><tr><td></td>${cols.map((c,i)=>`<td class="${c.sum?'ra':''}">${c.sum?fmt(list.reduce((s,o)=>s+c.sum(o),0)):i===0?'Summe ('+list.length+')':''}</td>`).join('')}<td></td></tr></tfoot>`:'');
 if(keep){const f=el.querySelector(`tr[data-id="${keep.id}"] [data-k="${keep.k}"]`);if(f){f.focus({preventScroll:true});try{if(keep.s!=null)f.setSelectionRange(keep.s,keep.e);}catch(_){}}}}
// Tabelle aktuell halten, wenn im Plan gearbeitet wird
{let raf=0;const later=()=>{if(tblOpen&&!raf)raf=requestAnimationFrame(()=>{raf=0;renderTable();});};
 const c0=commit;commit=function(){c0();later();};
 const r0=refreshAll;refreshAll=function(){r0();later();};
 const s0=setSelection;setSelection=function(l){s0(l);if(tblOpen){const ids=new Set(selList().map(s=>s.id));$('#tbl').querySelectorAll('tbody tr').forEach(tr=>tr.classList.toggle('on',ids.has(tr.dataset.id)));}};}
