/* ======================= Maus & Touch ======================= */
const ptrs=new Map();let pinch=null,pinchCool=false,pendingTap=null;
const mq=q=>window.matchMedia(q).matches;
const sheetMode=()=>mq('(max-width: 900px)');
const phoneMode=()=>mq('(max-width: 760px)');
const coarse=()=>mq('(pointer: coarse)');
const tolPx=()=>touchMode?24:12;
const DEFER=['wall','dim','door','window','opening','place','text','erase','calib'];
const floorJSON=()=>JSON.stringify(F());
function startPan(e,extra={}){drag={mode:'pan',sx:e.clientX,sy:e.clientY,vx:view.x,vy:view.y,moved:false,...extra};svg.classList.add('c-pan');}
svg.addEventListener('contextmenu',e=>e.preventDefault());
svg.addEventListener('pointerdown',e=>{
 const wasTouch=touchMode;touchMode=e.pointerType==='touch';if(wasTouch!==touchMode){renderToolOpts();renderOverlay();}
 ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 try{svg.setPointerCapture(e.pointerId);}catch(_){}
 if(ptrs.size===2){startPinch();return;}
 if(ptrs.size>2||pinch||pinchCool)return;
 const p=toWorld(e);mouse=p;mods={shiftKey:e.shiftKey,altKey:e.altKey};
 if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
 document.body.classList.remove('menu');
 if(phoneMode())closeSheet();
 if(e.button===1||spaceDown){e.preventDefault();startPan(e);return;}
 if(e.button===2){startPan(e,{right:true});return;}
 if(touchMode&&DEFER.includes(tool)){pendingTap={id:e.pointerId};renderOverlay();return;}
 toolAction(e,p,e.target.closest('[data-id]'),false);
});
function rightClick(){if(draft){draft=null;lenBuf='';renderToolOpts();renderOverlay();}else if(tool!=='select')setTool('select');}
function startPinch(){
 if(drag){if(drag.moved&&!['pan','rect','marquee'].includes(drag.mode)){restore(undoStack.pop());renderContent();renderProps();updateAreas();}drag=null;}
 pendingTap=null;svg.classList.remove('c-pan');
 const [a,b]=[...ptrs.values()];const r=svg.getBoundingClientRect();
 pinch={d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),cx:(a.x+b.x)/2-r.left,cy:(a.y+b.y)/2-r.top,v:{...view}};renderOverlay();}
function pinchMove(){const [a,b]=[...ptrs.values()];const r=svg.getBoundingClientRect();
 const d=Math.hypot(a.x-b.x,a.y-b.y),cx=(a.x+b.x)/2-r.left,cy=(a.y+b.y)/2-r.top,P=pinch;
 const s=clamp(P.v.s*d/P.d,0.04,8),wx=(P.cx-P.v.x)/P.v.s,wy=(P.cy-P.v.y)/P.v.s;view.s=s;view.x=cx-wx*s;view.y=cy-wy*s;applyView();renderOverlay();}
function softHit(p){const tl=22/view.s,fl=F();
 for(const it of [...fl.items].reverse()){const r=(it.rot||0)*Math.PI/180,vx=p.x-it.x,vy=p.y-it.y;const lx=vx*Math.cos(r)+vy*Math.sin(r),ly=-vx*Math.sin(r)+vy*Math.cos(r);
  if(Math.abs(lx)<=it.w/2+tl*.5&&Math.abs(ly)<=it.h/2+tl*.5)return{type:'item',id:it.id};}
 for(const d of fl.dims){const nw=nearestWall(p,tl,[{x1:d.x1,y1:d.y1,x2:d.x2,y2:d.y2,t:0}]);if(nw)return{type:'dim',id:d.id};}
 const nw=nearestWall(p,tl);if(nw){const op=fl.openings.find(o=>o.wallId===nw.w.id&&Math.abs(o.d-nw.along)<=o.w/2+tl*.3);return op?{type:'opening',id:op.id}:{type:'wall',id:nw.w.id};}
 return null;}
function toolAction(e,p,tgt,deferred){
 switch(tool){
  case 'select':return selectDown(e,p,tgt);
  case 'wall':{const from=draft?draft.last:null;const q=snapPt(p,{from});if(!draft){draft={first:q,last:{x:q.x,y:q.y}};renderOverlay();return;}addChainPoint(q);return;}
  case 'room':{const a=snapG(p);drag={mode:'rect',a,b:a,sx:e.clientX,sy:e.clientY};return;}
  case 'door':case 'window':case 'opening':{const pv=openingPreview(p);if(!pv){toast('Bitte direkt auf eine Wand klicken');return;}if(pv.err){toast('Die Wand ist zu kurz für diese Breite');return;}
   pushUndo();F().openings.push({...pv,id:uid()});commit();return;}
  case 'dim':{const q=snapPt(p,{from:draft?draft.first:null});if(!draft){draft={first:q};renderOverlay();return;}
   if(Math.hypot(q.x-draft.first.x,q.y-draft.first.y)<5)return;pushUndo();const d={id:uid(),x1:draft.first.x,y1:draft.first.y,x2:q.x,y2:q.y,off:0};F().dims.push(d);draft=null;commit();return;}
  case 'text':{const q=snapG(p);pushUndo();const t={id:uid(),x:q.x,y:q.y,text:'Beschriftung',size:24};F().texts.push(t);sel={type:'text',id:t.id};setTool('select');commit();renderProps();focusProp('text');return;}
  case 'place':{placeItem(placeKind,p,e.shiftKey);return;}
  case 'erase':if(tgt&&tgt.dataset.type!=='bg'){sel={type:tgt.dataset.type,id:tgt.dataset.id};msel=[];deleteSel();}else if(!deferred)startPan(e);return;
  case 'calib':{if(!draft){draft={first:p};renderOverlay();return;}calibrate(draft.first,p);draft=null;setTool('select');return;}
 }
}
function selectDown(e,p,tgt){
 let info=tgt?{type:tgt.dataset.type,id:tgt.dataset.id,h:tgt.dataset.h}:null;
 if(touchMode&&(!info||(info.type==='room'&&info.h===undefined))){const s=softHit(p);if(s)info=s;}
 if(info&&info.type==='bg'&&(!F().bg||F().bg.locked))info=null;
 const add=e.ctrlKey||e.metaKey||e.shiftKey||(touchMode&&multiMode);
 const base={start:p,sx:e.clientX,sy:e.clientY,moved:false};
 // Griff eines ausgewählten Elements
 if(info&&info.h!==undefined){sel={type:info.type,id:info.id};msel=[];activeH=info.h;const o=getSel();
  drag={...base,mode:'handle',type:info.type,h:info.h,id:info.id,orig:floorJSON(),origObj:clone(o)};
  if(info.type==='wall'&&(info.h==='1'||info.h==='2'))drag.rooms=attachedRooms(F(),[info.id,...joinedEnds(o,info.h).map(j=>j.w.id)]);
  renderOverlay();renderProps();return;}
 // Raumfläche oder leere Fläche
 if(!info||info.type==='room'){
  if(info&&!add&&!msel.length&&sel&&sel.type==='room'&&sel.id===info.id){activeH=null;drag={...base,mode:'roommove',id:info.id,orig:floorJSON()};renderOverlay();return;}
  if(info&&!add&&msel.length&&isSel('room',info.id)){drag={...base,mode:'group',orig:floorJSON()};return;}
  if(touchMode&&!multiMode){startPan(e,{click:info});return;}
  drag={...base,mode:'marquee',a:p,b:p,add,click:info};return;}
 // Element
 if(add){toggleSel({type:info.type,id:info.id});return;}
 if(msel.length&&isSel(info.type,info.id)){drag={...base,mode:'group',orig:floorJSON()};return;}
 setSelection([info]);const o=getSel();if(!o)return;
 drag={...base,mode:'move',type:info.type,id:info.id,orig:floorJSON(),origObj:clone(o)};
}
svg.addEventListener('pointermove',e=>{
 if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pinch){if(ptrs.size>=2)pinchMove();return;}
 if(pinchCool)return;
 if(e.pointerType==='touch'&&!ptrs.has(e.pointerId))return;
 const p=toWorld(e);mouse=p;mods={shiftKey:e.shiftKey,altKey:e.altKey};
 $('#coords').textContent=`X ${fmt(p.x/100)} m · Y ${fmt(p.y/100)} m`;
 if(pendingTap){renderOverlay();return;}
 if(drag){dragMove(e,p);return;}
 if(tool!=='select'&&tool!=='erase')renderOverlay();
});
svg.addEventListener('pointerleave',e=>{if(!drag&&e.pointerType!=='touch'){mouse=null;renderOverlay();}});
function dragMove(e,p){
 const dist=Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy);
 if(drag.mode==='pan'){if(dist>4)drag.moved=true;view.x=drag.vx+e.clientX-drag.sx;view.y=drag.vy+e.clientY-drag.sy;applyView();if(tool==='wall'&&lenBuf)renderOverlay();return;}
 if(drag.mode==='rect'){drag.b=snapG(p);renderOverlay();return;}
 if(drag.mode==='marquee'){if(dist>4)drag.moved=true;drag.b=p;renderOverlay();return;}
 if(!drag.moved){if(dist<(touchMode?8:3))return;drag.moved=true;pushUndo();}
 const g=doc.opts.snapGrid&&!e.altKey?doc.grid:0;const sn=v=>g?Math.round(v/g)*g:r1(v);
 let dx=p.x-drag.start.x,dy=p.y-drag.start.y;drag.snap=null;const D={x:sn(dx),y:sn(dy)};
 const orig=()=>JSON.parse(drag.orig);
 if(drag.mode==='group'){setFloor(opGroup(orig(),msel,D));}
 else if(drag.mode==='roommove'){const fl=opRoomMove(orig(),drag.id,D);if(fl)setFloor(fl);}
 else if(drag.mode==='handle'){const O=drag.origObj;
  if(drag.type==='room'){const R=O,h=drag.h,i=+h.slice(1);let fl=null;
   if(h[0]==='e'){const gg=edgeGeom(R,i);fl=opEdges(orig(),R.id,[{i,a:sn(dx*gg.nrm.x+dy*gg.nrm.y)}]);}
   else if(R.free)fl=opFreeVertex(orig(),R.id,i,D);
   else fl=opCorner(orig(),R.id,i,D,e.shiftKey);
   if(fl&&roomValid(fl,R.id))setFloor(fl);}
  else if(drag.type==='wall'){const fl=orig(),w=wallById(fl,drag.id),j=joinedEnds(w,drag.h,fl);const ex=new Set([w.id,...j.map(x=>x.w.id)]);const q=snapPt(p,{exclude:ex,m:e});
   w['x'+drag.h]=q.x;w['y'+drag.h]=q.y;j.forEach(x=>{x.w['x'+x.e]=q.x;x.w['y'+x.e]=q.y;});setFloor(fl);drag.snap=q;}
  else if(drag.type==='item'){const o=getSel();
   if(drag.h==='rot'){let a=Math.atan2(p.y-o.y,p.x-o.x)*180/Math.PI+90;a=e.shiftKey?Math.round(a):Math.round(a/15)*15;o.rot=((a%360)+360)%360;}
   else{const r=(o.rot||0)*Math.PI/180,vx=p.x-o.x,vy=p.y-o.y;const lx=vx*Math.cos(r)+vy*Math.sin(r),ly=-vx*Math.sin(r)+vy*Math.cos(r);const s5=v=>e.altKey?r1(v):Math.round(v/5)*5;o.w=Math.max(10,s5(2*Math.abs(lx)));o.h=Math.max(10,s5(2*Math.abs(ly)));}}
  else if(drag.type==='dim'){const o=getSel(),q=snapPt(p,{m:e});o['x'+drag.h]=q.x;o['y'+drag.h]=q.y;drag.snap=q;}}
 else if(drag.mode==='move'){const O=drag.origObj,o=getSel();
  switch(drag.type){
   case 'wall':{const u=wdir(O),n={x:-u.y,y:u.x};const a=sn(dx*n.x+dy*n.y);setFloor(opWallMove(orig(),O.id,{x:n.x*a,y:n.y*a}));break;}
   case 'opening':{const nw=nearestWall(p,60/view.s);if(nw&&o){const L=wallLen(nw.w);if(L>=o.w+2){o.wallId=nw.w.id;o.d=clamp(Math.round(nw.along/5)*5,o.w/2,L-o.w/2);}}break;}
   case 'item':{const s5=v=>g?Math.round(v/5)*5:r1(v);o.x=s5(O.x+dx);o.y=s5(O.y+dy);break;}
   case 'text':o.x=r1(O.x+dx);o.y=r1(O.y+dy);break;
   case 'dim':o.x1=O.x1+D.x;o.y1=O.y1+D.y;o.x2=O.x2+D.x;o.y2=O.y2+D.y;break;
   case 'bg':o.x=r1(O.x+dx);o.y=r1(O.y+dy);break;}}
 renderContent();renderOverlay();
}
function endPointer(e,cancel){
 ptrs.delete(e.pointerId);
 if(pinch){if(ptrs.size<2){pinch=null;pinchCool=ptrs.size>0;}return;}
 if(pinchCool){if(!ptrs.size)pinchCool=false;return;}
 svg.classList.remove('c-pan');
 if(pendingTap&&pendingTap.id===e.pointerId){pendingTap=null;if(cancel){renderOverlay();return;}
  const p=toWorld(e);mouse=p;const el=document.elementFromPoint(e.clientX,e.clientY);const tgt=el&&el.closest?el.closest('[data-id]'):null;
  toolAction(e,p,tgt,true);renderOverlay();return;}
 if(!drag)return;const d=drag;drag=null;
 if(cancel){if(d.moved&&!['pan','rect','marquee'].includes(d.mode)){restore(undoStack.pop());refreshAll();}renderOverlay();return;}
 if(d.mode==='pan'){if(!d.moved){if(d.right)rightClick();else if(tool==='select'){if(d.click)setSelection([d.click]);else if(!(touchMode&&multiMode))setSelection([]);}}renderOverlay();return;}
 if(d.mode==='marquee'){finishMarquee(d);return;}
 if(d.mode==='rect'){finishRect(e,d);renderOverlay();return;}
 if(d.moved){if(d.mode==='handle'&&d.type==='wall'&&d.rooms&&d.rooms.length)redetectRooms(d.rooms);commit();renderProps();}
 renderOverlay();
}
svg.addEventListener('pointerup',e=>endPointer(e,false));
svg.addEventListener('pointercancel',e=>endPointer(e,true));
svg.addEventListener('dblclick',e=>{
 if(tool==='wall'){draft=null;lenBuf='';renderToolOpts();renderOverlay();return;}
 if(tool==='select'&&sel){if(sel.type==='room')focusProp('name');if(sel.type==='text')focusProp('text');if(sel.type==='item')focusProp('label');}
});
svg.addEventListener('wheel',e=>{e.preventDefault();const r=svg.getBoundingClientRect();zoomAt(e.clientX-r.left,e.clientY-r.top,Math.exp(-e.deltaY*0.0015));},{passive:false});
document.addEventListener('gesturestart',e=>e.preventDefault());

function finishMarquee(d){
 if(!d.moved){if(d.click){if(d.add)toggleSel(d.click);else setSelection([d.click]);}else if(!d.add)setSelection([]);return;}
 const x0=Math.min(d.a.x,d.b.x),x1=Math.max(d.a.x,d.b.x),y0=Math.min(d.a.y,d.b.y),y1=Math.max(d.a.y,d.b.y);const In=(x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1;
 const fl=F(),l=d.add?selList().slice():[];
 fl.walls.forEach(w=>{if(In(w.x1,w.y1)&&In(w.x2,w.y2))l.push({type:'wall',id:w.id});});
 fl.rooms.forEach(r=>{if(r.pts.every(p=>In(p.x,p.y)))l.push({type:'room',id:r.id});});
 fl.openings.forEach(o=>{const w=wallById(fl,o.wallId);if(!w||(In(w.x1,w.y1)&&In(w.x2,w.y2)))return;const u=wdir(w);if(In(w.x1+u.x*o.d,w.y1+u.y*o.d))l.push({type:'opening',id:o.id});});
 fl.items.forEach(i=>{if(In(i.x,i.y))l.push({type:'item',id:i.id});});
 fl.texts.forEach(t=>{if(In(t.x,t.y))l.push({type:'text',id:t.id});});
 fl.dims.forEach(m=>{if(In(m.x1,m.y1)&&In(m.x2,m.y2))l.push({type:'dim',id:m.id});});
 setSelection(l);if(selList().length>1)toast(`${selList().length} Elemente ausgewählt – ziehen oder Pfeiltasten zum Verschieben`);}
function selectAll(){if(tool!=='select')setTool('select');const fl=F(),l=[];fl.walls.forEach(w=>l.push({type:'wall',id:w.id}));fl.rooms.forEach(r=>l.push({type:'room',id:r.id}));
 fl.items.forEach(i=>l.push({type:'item',id:i.id}));fl.texts.forEach(t=>l.push({type:'text',id:t.id}));fl.dims.forEach(d=>l.push({type:'dim',id:d.id}));setSelection(l);}

function addChainPoint(q){const from=draft.last;if(Math.hypot(q.x-from.x,q.y-from.y)<1)return;
 pushUndo();F().walls.push({id:uid(),x1:from.x,y1:from.y,x2:q.x,y2:q.y,t:doc.opts.wallT});draft.last={x:q.x,y:q.y};lenBuf='';commit();
 const closed=Math.hypot(q.x-draft.first.x,q.y-draft.first.y)<0.5;
 if(closed||q.snap==='end'||q.snap==='wall'){draft=null;
  if(closed)toast(`Wandzug geschlossen ✓ – Tipp: Mit „Raum“ in die Fläche ${coarse()?'tippen':'klicken'}, um sie zu berechnen.`,4200);}
 renderOverlay();}
function applyLen(dir){const cm=lenToCm(lenBuf);if(!cm||!draft){lenBuf='';renderOverlay();return;}const from=draft.last;let dx,dy;
 if(dir){dx=dir.x;dy=dir.y;}else{const q=snapPt(mouse||{x:from.x+100,y:from.y},{from});dx=q.x-from.x;dy=q.y-from.y;}
 let L=Math.hypot(dx,dy);if(L<0.01){dx=1;dy=0;L=1;}
 addChainPoint({x:r1(from.x+dx/L*cm),y:r1(from.y+dy/L*cm),snap:'typed'});}
function finishRect(e,d){
 const moved=Math.hypot(e.clientX-d.sx,e.clientY-d.sy)>(touchMode?10:5);const a=d.a,b=d.b;
 if(!moved){const pt=toWorld(e);const ex=F().rooms.find(r=>pointInPoly(pt,r.pts));
  if(ex){sel={type:'room',id:ex.id};msel=[];renderProps();renderOverlay();updateAreas();toast('Dieser Raum existiert bereits – er wurde ausgewählt.');return;}
  const r=detectRoom(pt);if(r.pts){pushUndo();addRoom(r.pts,pt);commit();toast(`Raum erkannt: ${fmt(polyArea(r.pts))} m²`);focusProp('name');}
  else toast(r.err==='wall'?'Sie haben auf eine Wand geklickt – bitte in die freie Fläche klicken.':'Kein geschlossener Raum gefunden. Schließen Sie die Wände oder ziehen Sie ein Rechteck auf.',4200);return;}
 const x0=Math.min(a.x,b.x),x1=Math.max(a.x,b.x),y0=Math.min(a.y,b.y),y1=Math.max(a.y,b.y);
 if(x1-x0<30||y1-y0<30){toast('Rechteck ist zu klein');return;}
 pushUndo();const rect=[{x:x0,y:y0},{x:x1,y:y0},{x:x1,y:y1},{x:x0,y:y1}];let pts=rect;
 if(doc.opts.autoWalls){const fl=F();const t=doc.opts.wallT;
  const has=(p,q)=>fl.walls.some(w=>(Math.hypot(w.x1-p.x,w.y1-p.y)<1&&Math.hypot(w.x2-q.x,w.y2-q.y)<1)||(Math.hypot(w.x1-q.x,w.y1-q.y)<1&&Math.hypot(w.x2-p.x,w.y2-p.y)<1));
  for(let i=0;i<4;i++){const p=rect[i],q=rect[(i+1)%4];if(!has(p,q))fl.walls.push({id:uid(),x1:p.x,y1:p.y,x2:q.x,y2:q.y,t});}
  const r=detectRoom({x:(x0+x1)/2,y:(y0+y1)/2});pts=r.pts||rect.map((p,i)=>({x:p.x+(i===0||i===3?t/2:-t/2),y:p.y+(i<2?t/2:-t/2)}));}
 addRoom(pts,{x:(x0+x1)/2,y:(y0+y1)/2});commit();focusProp('name');}
function addRoom(pts,seed){const fl=F();const n=fl.rooms.length;const r={id:uid(),name:'Raum '+(n+1),pts,seed,color:PALETTE[n%PALETTE.length],factor:100,free:false};fl.rooms.push(r);sel={type:'room',id:r.id};msel=[];activeH=null;renderProps();}
function placeItem(kind,p,keep){const d=KIND[kind];if(!d)return;const q=snapG(p,doc.opts.snapGrid&&!mods.altKey?5:0);pushUndo();
 const base=d.base||kind;// eigene Vorlagen (u_…) verweisen auf ein Grund-Objekt
 const it={id:uid(),kind:base,label:d.name,x:q.x,y:q.y,w:d.w,h:d.h,rot:placeRot,hz:d.hz??(base==='treppe'?(F().h+F().slab):(H3[base]||100)),z:d.z??(Z0[base]||0)};F().items.push(it);sel={type:'item',id:it.id};msel=[];
 if(!keep)setTool('select');commit();renderProps();}
function focusProp(k){if(sheetMode()){$('#dProps').open=true;openSheet();$('#side').scrollTop=0;return;}setTimeout(()=>{const i=document.querySelector(`#props [data-k="${k}"]`);if(i){$('#dProps').open=true;i.focus();i.select&&i.select();}},30);}

