/* ======================= Darstellung 2D ======================= */
function openingMarkup(o,w,attrs=''){
 const ang=Math.atan2(w.y2-w.y1,w.x2-w.x1)*180/Math.PI,t=w.t,x0=o.d-o.w/2,x1=o.d+o.w/2,K='#1f2937';
 let g=`<g ${attrs} transform="translate(${w.x1} ${w.y1}) rotate(${ang})">`;
 g+=`<rect x="${x0}" y="${-t/2-1}" width="${o.w}" height="${t+2}" fill="#fff"/>`;
 g+=`<line x1="${x0}" y1="${-t/2}" x2="${x0}" y2="${t/2}" stroke="${K}" stroke-width="2"/><line x1="${x1}" y1="${-t/2}" x2="${x1}" y2="${t/2}" stroke="${K}" stroke-width="2"/>`;
 if(o.type==='window'){g+=`<rect x="${x0}" y="${-t/2}" width="${o.w}" height="${t}" fill="#e0f2fe" stroke="${K}" stroke-width="1.5"/><line x1="${x0}" y1="${-t/6}" x2="${x1}" y2="${-t/6}" stroke="${K}" stroke-width="1.2"/><line x1="${x0}" y1="${t/6}" x2="${x1}" y2="${t/6}" stroke="${K}" stroke-width="1.2"/>`;}
 else if(o.type==='door'){const sd=o.side||1,hx=o.flip?x1:x0,ox=o.flip?x0:x1,fy=sd*t/2,ey=sd*(t/2+o.w);
  const cross=0*0-(ey-fy)*(ox-hx);const sw=cross>0?1:0;
  g+=`<line x1="${hx}" y1="${fy}" x2="${hx}" y2="${ey}" stroke="${K}" stroke-width="3"/><path d="M${hx} ${ey}A${o.w} ${o.w} 0 0 ${sw} ${ox} ${fy}" fill="none" stroke="${K}" stroke-width="1.3" stroke-dasharray="6 4"/>`;}
 else{g+=`<line x1="${x0}" y1="0" x2="${x1}" y2="0" stroke="#9ca3af" stroke-width="1" stroke-dasharray="4 4"/>`;}
 return g+'</g>';}
function dimMarkup(d,attrs=''){
 const dx=d.x2-d.x1,dy=d.y2-d.y1,L=Math.hypot(dx,dy);if(L<1)return'';const ux=dx/L,uy=dy/L,nx=-uy,ny=ux,o=d.off||0;
 const a={x:d.x1+nx*o,y:d.y1+ny*o},b={x:d.x2+nx*o,y:d.y2+ny*o},K='#334155',sg=o>=0?1:-1;
 let ang=Math.atan2(dy,dx)*180/Math.PI;if(ang>90||ang<=-90)ang+=180;
 const tk=(p)=>`<line x1="${p.x-(ux+nx)*7}" y1="${p.y-(uy+ny)*7}" x2="${p.x+(ux+nx)*7}" y2="${p.y+(uy+ny)*7}" stroke="${K}" stroke-width="2"/>`;
 const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;let tnx=nx,tny=ny;if(tny>0||(Math.abs(tny)<1e-9&&tnx>0)){tnx=-tnx;tny=-tny;}
 let s=`<g ${attrs}>`;
 if(Math.abs(o)>1)s+=`<line x1="${d.x1}" y1="${d.y1}" x2="${a.x+nx*6*sg}" y2="${a.y+ny*6*sg}" stroke="${K}" stroke-width="1"/><line x1="${d.x2}" y1="${d.y2}" x2="${b.x+nx*6*sg}" y2="${b.y+ny*6*sg}" stroke="${K}" stroke-width="1"/>`;
 s+=`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${K}" stroke-width="1.3"/>${tk(a)}${tk(b)}`;
 s+=`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="transparent" stroke-width="16"/>`;
 s+=`<text x="${mx+tnx*10}" y="${my+tny*10}" font-size="16" fill="${K}" text-anchor="middle" stroke="#fff" stroke-width="4" paint-order="stroke" transform="rotate(${ang} ${mx+tnx*10} ${my+tny*10})">${fmt(L/100)} m</text>`;
 return s+'</g>';}
function slopeMarkup(fl,w){const s=w.slope;if(!s)return'';const fh=fl.h||250,K=s.knee??100,t=Math.tan((s.pitch||45)*Math.PI/180)||1,sd=s.side||1;
 const u=wdir(w),n={x:-u.y*sd,y:u.x*sd};let ang=Math.atan2(u.y,u.x)*180/Math.PI;if(ang>90||ang<=-90)ang+=180;let out='';
 for(const lvl of[100,200]){if(K>=lvl||lvl>fh)continue;const off=w.t/2+(lvl-K)/t;const a={x:w.x1+n.x*off,y:w.y1+n.y*off},b={x:w.x2+n.x*off,y:w.y2+n.y*off};
  out+=`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#c2410c" stroke-width="1.6" stroke-dasharray="12 7"/>`;
  const m={x:a.x+(b.x-a.x)*.18,y:a.y+(b.y-a.y)*.18};out+=`<text x="${m.x}" y="${m.y-4}" font-size="13" fill="#c2410c" text-anchor="middle" stroke="#fff" stroke-width="3" paint-order="stroke" transform="rotate(${ang} ${m.x} ${m.y})">h = ${fmt(lvl/100)} m</text>`;}
 // Schraffur-Hinweis am Wandfuß
 const a={x:w.x1+n.x*w.t/2,y:w.y1+n.y*w.t/2},b={x:w.x2+n.x*w.t/2,y:w.y2+n.y*w.t/2};
 out+=`<line x1="${a.x+n.x*4}" y1="${a.y+n.y*4}" x2="${b.x+n.x*4}" y2="${b.y+n.y*4}" stroke="#c2410c" stroke-width="3" stroke-opacity=".5"/>`;
 return out;}
function buildMarkup(fl,ex){
 let s='';const fi=doc.floors.indexOf(fl);
 if(fl.bg&&doc.images[fl.bg.img]){const b=fl.bg;s+=`<image ${ex?'':'data-type="bg" data-id="bg"'} href="${doc.images[b.img]}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.w*b.ar}" opacity="${b.op}" preserveAspectRatio="none" ${b.locked||ex?'pointer-events="none"':''}/>`;}
 if(!ex&&doc.opts.showBelow&&fi>0){const bl=doc.floors[fi-1];s+=`<g pointer-events="none" opacity=".18">`+bl.walls.map(w=>`<line x1="${w.x1}" y1="${w.y1}" x2="${w.x2}" y2="${w.y2}" stroke="#475569" stroke-width="${w.t}" stroke-linecap="square"/>`).join('')+'</g>';}
 for(const r of fl.rooms)s+=`<polygon ${ex?'':`data-type="room" data-id="${r.id}"`} points="${r.pts.map(p=>p.x+','+p.y).join(' ')}" fill="${r.color}" fill-opacity="0.55"/>`;
 s+=`<g pointer-events="none">${fl.walls.map(w=>slopeMarkup(fl,w)).join('')}</g>`;
 let a='',b='';
 for(const w of fl.walls){const L=`x1="${w.x1}" y1="${w.y1}" x2="${w.x2}" y2="${w.y2}"`;a+=`<line ${ex?'':`data-type="wall" data-id="${w.id}"`} ${L} stroke="#1f2937" stroke-width="${w.t}" stroke-linecap="square"/>`;if(w.t>8)b+=`<line ${L} stroke="#8d97a5" stroke-width="${w.t-4}" stroke-linecap="square"/>`;}
 s+=a+`<g pointer-events="none">${b}</g>`;
 for(const o of fl.openings){const w=wallById(fl,o.wallId);if(w)s+=openingMarkup(o,w,ex?'':`data-type="opening" data-id="${o.id}"`);}
 for(const it of fl.items)s+=`<g ${ex?'':`data-type="item" data-id="${it.id}"`} transform="translate(${it.x} ${it.y}) rotate(${it.rot||0})">${shape(it.kind,it.w,it.h,it)}</g>`;
 for(const d of fl.dims)s+=dimMarkup(d,ex?'':`data-type="dim" data-id="${d.id}"`);
 if(doc.opts.autoDims)s+=autoDimsMarkup(fl);
 if(doc.opts.showDims){let t='';const placed=[];
  // Wandlängen: bevorzugt oben/links der Wand; überlappt die Beschriftung eine andere, auf die Gegenseite ausweichen, sonst weglassen
  const segD=(p,W)=>{const ex=W.x2-W.x1,ey=W.y2-W.y1,L2=ex*ex+ey*ey||1e-9,t=clamp(((p.x-W.x1)*ex+(p.y-W.y1)*ey)/L2,0,1);return Math.hypot(W.x1+ex*t-p.x,W.y1+ey*t-p.y);};
  const onWall=(b,self,ux,uy)=>{const pts=[-.5,0,.5].map(f=>({x:b.x+ux*b.len*f,y:b.y+uy*b.len*f}));return fl.walls.some(W=>W!==self&&pts.some(p=>segD(p,W)<W.t/2+7));};
  const hit=b=>placed.some(p=>Math.abs(p.x-b.x)<(p.w+b.w)/2&&Math.abs(p.y-b.y)<(p.h+b.h)/2);
  for(const w of fl.walls){const L=wallLen(w);if(L<30)continue;const ux=(w.x2-w.x1)/L,uy=(w.y2-w.y1)/L;let nx=-uy,ny=ux;if(ny>0||(Math.abs(ny)<1e-9&&nx>0)){nx=-nx;ny=-ny;}
   const txt=fmt(L/100),tw=txt.length*8.4+6,th=17,hor=Math.abs(ux)>=Math.abs(uy),off=w.t/2+12;let ang=Math.atan2(uy,ux)*180/Math.PI;if(ang>90||ang<=-90)ang+=180;
   for(const sd of[1,-1]){const b={x:(w.x1+w.x2)/2+nx*off*sd,y:(w.y1+w.y2)/2+ny*off*sd,w:hor?tw:th,h:hor?th:tw,len:tw};if(hit(b)||onWall(b,w,ux,uy))continue;placed.push(b);
    t+=`<text x="${b.x}" y="${b.y}" font-size="14" fill="#64748b" text-anchor="middle" dominant-baseline="middle" stroke="#fff" stroke-width="3" paint-order="stroke" transform="rotate(${ang} ${b.x} ${b.y})">${txt}</text>`;break;}}
  s+=`<g class="wdims" pointer-events="none">${t}</g>`;}
 let lb='';for(const r of fl.rooms){const c=labelPos(r),W=roomWfl(fl,r);
  const extra=(r.factor??100)!==100?` (${r.factor} %)`:W.red>0.005?` · Wfl. ${fmt(W.wfl)}`:'';
  lb+=`<text x="${c.x}" y="${c.y-4}" font-size="22" font-weight="600" fill="#1f2937" text-anchor="middle" stroke="#fff" stroke-width="5" stroke-opacity=".7" paint-order="stroke">${esc(r.name)}</text><text x="${c.x}" y="${c.y+20}" font-size="17" fill="#374151" text-anchor="middle" stroke="#fff" stroke-width="5" stroke-opacity=".7" paint-order="stroke">${fmt(W.area)} m²${extra}</text>`;}
 s+=`<g pointer-events="none">${lb}</g>`;
 for(const t of fl.texts)s+=`<text ${ex?'':`data-type="text" data-id="${t.id}"`} x="${t.x}" y="${t.y}" font-size="${t.size}" fill="#111827" text-anchor="middle" stroke="#fff" stroke-width="4" paint-order="stroke">${esc(t.text)}</text>`;
 return s;}
const content=$('#content'),overlay=$('#overlay'),svg=$('#svg'),world=$('#world');
function renderContent(){content.innerHTML=buildMarkup(F(),false);renderNorth();$('#grid').style.display=doc.opts.showGrid?'':'none';}

function renderOverlay(){
 const fl=F(),k=1/view.s,hs=(touchMode?11:6)*k,sw=2*k,A='#2563eb';let s='';
 const hdl=(x,y,type,id,h)=>{const on=activeH===String(h)&&sel&&sel.id===id;return`<circle class="hdl" cx="${x}" cy="${y}" r="${hs}" fill="${on?A:'#fff'}" stroke="${A}" stroke-width="${sw}" data-type="${type}" data-id="${id}" data-h="${h}"/>`;};
 const sq=(x,y,type,id,h)=>{const on=activeH===String(h)&&sel&&sel.id===id,z=hs*.85;return`<rect class="hdl" x="${x-z}" y="${y-z}" width="${2*z}" height="${2*z}" rx="${z*.3}" fill="${on?A:'#fff'}" stroke="${A}" stroke-width="${sw}" data-type="${type}" data-id="${id}" data-h="${h}"/>`;};
 const tag=(x,y,txt,col='#1e3a8a')=>`<text x="${x}" y="${y}" font-size="${13*k}" font-weight="600" text-anchor="middle" fill="${col}" stroke="#fff" stroke-width="${4*k}" paint-order="stroke" pointer-events="none">${txt}</text>`;
 const pill=(x,y,txt,ang=0)=>{const w=(txt.length*7.4+14)*k,h=20*k;return`<g transform="translate(${x} ${y}) rotate(${ang})" pointer-events="none"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${h/2}" fill="#fff" stroke="${A}" stroke-width="${1.3*k}"/><text x="0" y="${4.6*k}" font-size="${13*k}" font-weight="600" text-anchor="middle" fill="${A}">${txt}</text></g>`;};
 const marker=q=>{const c=q.snap==='end'?'#16a34a':q.snap==='wall'?'#ea580c':A;return`<g pointer-events="none"><circle cx="${q.x}" cy="${q.y}" r="${5*k}" fill="none" stroke="${c}" stroke-width="${sw}"/><line x1="${q.x-10*k}" y1="${q.y}" x2="${q.x+10*k}" y2="${q.y}" stroke="${c}" stroke-width="${k}"/><line x1="${q.x}" y1="${q.y-10*k}" x2="${q.x}" y2="${q.y+10*k}" stroke="${c}" stroke-width="${k}"/></g>`;};
 const hl=(t,o)=>{switch(t){
  case 'wall':return`<line x1="${o.x1}" y1="${o.y1}" x2="${o.x2}" y2="${o.y2}" stroke="${A}" stroke-opacity=".35" stroke-width="${o.t+8*k}" stroke-linecap="square" pointer-events="none"/>`;
  case 'room':return`<polygon points="${o.pts.map(p=>p.x+','+p.y).join(' ')}" fill="${A}" fill-opacity=".07" stroke="${A}" stroke-width="${3*k}" pointer-events="none"/>`;
  case 'opening':{const w=wallById(fl,o.wallId);if(!w)return'';const ang=Math.atan2(w.y2-w.y1,w.x2-w.x1)*180/Math.PI;return`<g transform="translate(${w.x1} ${w.y1}) rotate(${ang})" pointer-events="none"><rect x="${o.d-o.w/2}" y="${-w.t/2-5*k}" width="${o.w}" height="${w.t+10*k}" fill="${A}" fill-opacity=".12" stroke="${A}" stroke-width="${sw}"/></g>`;}
  case 'item':return`<g transform="translate(${o.x} ${o.y}) rotate(${o.rot||0})" pointer-events="none"><rect x="${-o.w/2}" y="${-o.h/2}" width="${o.w}" height="${o.h}" fill="${A}" fill-opacity=".06" stroke="${A}" stroke-width="${sw}" stroke-dasharray="${6*k} ${4*k}"/></g>`;
  case 'text':{const w=Math.max(20,String(o.text).length*o.size*.56);return`<rect x="${o.x-w/2-4*k}" y="${o.y-o.size*.85}" width="${w+8*k}" height="${o.size*1.15}" fill="none" stroke="${A}" stroke-width="${sw}" stroke-dasharray="${5*k} ${3*k}" pointer-events="none"/>`;}
  case 'dim':return`<line x1="${o.x1}" y1="${o.y1}" x2="${o.x2}" y2="${o.y2}" stroke="${A}" stroke-opacity=".4" stroke-width="${8*k}" pointer-events="none"/>`;
  case 'bg':return`<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.w*o.ar}" fill="none" stroke="${A}" stroke-width="${sw}" stroke-dasharray="${8*k} ${4*k}" pointer-events="none"/>`;}return'';};
 if(msel.length){msel.forEach(m=>{const o=getObj(m);if(o)s+=hl(m.type,o);});}
 const o=getSel();
 if(sel&&!o)sel=null;
 // Bei ausgewähltem Raum die grauen Wandlängen ausblenden – der Raum zeigt seine eigenen Innenmaße
 svg.classList.toggle('roomsel',!!(o&&sel&&sel.type==='room'));
 if(o){s+=hl(sel.type,o);switch(sel.type){
  case 'wall':s+=tag((o.x1+o.x2)/2,(o.y1+o.y2)/2+4*k,fmt(wallLen(o)/100)+' m')+hdl(o.x1,o.y1,'wall',o.id,'1')+hdl(o.x2,o.y2,'wall',o.id,'2');break;
  case 'room':{const n=o.pts.length;
   for(let i=0;i<n;i++){const g=edgeGeom(o,i);s+=`<line x1="${g.P.x}" y1="${g.P.y}" x2="${g.Q.x}" y2="${g.Q.y}" stroke="transparent" stroke-width="${(touchMode?26:14)*k}" data-type="room" data-id="${o.id}" data-h="e${i}" class="hdl" style="cursor:${Math.abs(g.nrm.x)>.7?'ew-resize':Math.abs(g.nrm.y)>.7?'ns-resize':'move'}"/>`;
    // Innenmaß als Plakette parallel zur Kante, mit Abstand zum Ziehgriff in der Kantenmitte
    const m={x:(g.P.x+g.Q.x)/2,y:(g.P.y+g.Q.y)/2},off=hs+16*k;let ti={x:m.x+g.nrm.x*off,y:m.y+g.nrm.y*off};if(!pointInPoly(ti,o.pts))ti={x:m.x-g.nrm.x*off,y:m.y-g.nrm.y*off};
    if(g.L*view.s>70){let ang=Math.atan2(g.u.y,g.u.x)*180/Math.PI;if(ang>90||ang<=-90)ang+=180;s+=pill(ti.x,ti.y,fmt(g.L/100)+' m',ang);}}
   for(let i=0;i<n;i++){const g=edgeGeom(o,i);if(g.L*view.s>34)s+=sq((g.P.x+g.Q.x)/2,(g.P.y+g.Q.y)/2,'room',o.id,'e'+i);}
   o.pts.forEach((p,i)=>s+=hdl(p.x,p.y,'room',o.id,'v'+i));break;}
  case 'item':s+=`<g transform="translate(${o.x} ${o.y}) rotate(${o.rot||0})"><line x1="0" y1="${-o.h/2}" x2="0" y2="${-o.h/2-26*k}" stroke="${A}" stroke-width="${sw}" pointer-events="none"/>${hdl(0,-o.h/2-26*k,'item',o.id,'rot')}<rect class="hdl" x="${o.w/2-hs}" y="${o.h/2-hs}" width="${2*hs}" height="${2*hs}" fill="#fff" stroke="${A}" stroke-width="${sw}" data-type="item" data-id="${o.id}" data-h="rs" style="cursor:nwse-resize"/></g>`;break;
  case 'dim':s+=hdl(o.x1,o.y1,'dim',o.id,'1')+hdl(o.x2,o.y2,'dim',o.id,'2');break;
 }}
 if(drag&&drag.mode==='marquee'&&drag.moved){const a=drag.a,b=drag.b;s+=`<rect x="${Math.min(a.x,b.x)}" y="${Math.min(a.y,b.y)}" width="${Math.abs(a.x-b.x)}" height="${Math.abs(a.y-b.y)}" fill="${A}" fill-opacity=".08" stroke="${A}" stroke-width="${1.5*k}" stroke-dasharray="${6*k} ${4*k}" pointer-events="none"/>`;}
 if(drag&&drag.snap)s+=marker(drag.snap);
 if(drag&&drag.type==='room'&&drag.moved&&o){const b=rbbox(o.pts);s+=tag((b.minX+b.maxX)/2,(b.minY+b.maxY)/2+40*k,`${fmt((b.maxX-b.minX)/100)} × ${fmt((b.maxY-b.minY)/100)} m · ${fmt(polyArea(o.pts))} m²`,'#2563eb');}
 const m=mouse;
 if(m&&(!drag||drag.mode==='rect')){
  if(tool==='wall'){const from=draft?draft.last:null;const q=snapPt(m,{from});
   if(draft){let end=q;const cm=lenToCm(lenBuf);if(cm){let dx=q.x-from.x,dy=q.y-from.y,L=Math.hypot(dx,dy);if(L<0.01){dx=1;dy=0;L=1;}end={x:from.x+dx/L*cm,y:from.y+dy/L*cm};}
    const L=Math.hypot(end.x-from.x,end.y-from.y);
    s+=`<line x1="${from.x}" y1="${from.y}" x2="${end.x}" y2="${end.y}" stroke="${A}" stroke-opacity=".35" stroke-width="${doc.opts.wallT}" stroke-linecap="square" pointer-events="none"/><line x1="${from.x}" y1="${from.y}" x2="${end.x}" y2="${end.y}" stroke="${A}" stroke-width="${1.5*k}" stroke-dasharray="${6*k} ${4*k}" pointer-events="none"/>`;
    s+=tag((from.x+end.x)/2,(from.y+end.y)/2-14*k,fmt(L/100)+' m');}
   s+=marker(q);}
  else if(tool==='room'){if(drag&&drag.mode==='rect'){const a=drag.a,b=drag.b,x=Math.min(a.x,b.x),y=Math.min(a.y,b.y),w=Math.abs(a.x-b.x),h=Math.abs(a.y-b.y);
    s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${A}" fill-opacity=".08" stroke="${A}" stroke-width="${sw}" stroke-dasharray="${6*k} ${4*k}" pointer-events="none"/>`+tag(x+w/2,y-8*k,fmt(w/100)+' m')+tag(x-8*k,y+h/2,fmt(h/100)+' m')+tag(x+w/2,y+h/2,fmt(w*h/10000)+' m²','#2563eb');}
   else s+=marker(snapG(m));}
  else if(tool==='door'||tool==='window'||tool==='opening'){const pv=openingPreview(m);if(pv&&!pv.err){const w=wallById(fl,pv.wallId);s+=`<g opacity=".75" pointer-events="none">${openingMarkup(pv,w)}</g>`+tag(m.x,m.y-16*k,fmtN(pv.w)+' cm');}}
  else if(tool==='dim'){const q=snapPt(m,{from:draft?draft.first:null});if(draft){const L=Math.hypot(q.x-draft.first.x,q.y-draft.first.y);s+=`<line x1="${draft.first.x}" y1="${draft.first.y}" x2="${q.x}" y2="${q.y}" stroke="#334155" stroke-width="${1.5*k}" pointer-events="none"/>`+tag((q.x+draft.first.x)/2,(q.y+draft.first.y)/2-10*k,fmt(L/100)+' m');}s+=marker(q);}
  else if(tool==='place'&&placeKind){const d=KIND[placeKind],p=snapG(m,doc.opts.snapGrid&&!mods.altKey?5:0);s+=`<g opacity=".6" pointer-events="none" transform="translate(${p.x} ${p.y}) rotate(${placeRot})">${shape(d.base||placeKind,d.w,d.h)}</g>`;}
  else if(tool==='calib'&&draft){s+=`<line x1="${draft.first.x}" y1="${draft.first.y}" x2="${m.x}" y2="${m.y}" stroke="#dc2626" stroke-width="${2*k}" pointer-events="none"/>`+marker({...draft.first,snap:'end'});}
 }
 overlay.innerHTML=s;
 const lb=$('#lenbox');if(tool==='wall'&&draft&&lenBuf&&mouse){const sx=mouse.x*view.s+view.x,sy=mouse.y*view.s+view.y;lb.style.display='block';lb.style.left=(sx+16)+'px';lb.style.top=(sy+14)+'px';const cm=lenToCm(lenBuf);lb.textContent=`Länge: ${lenBuf}  →  ${fmt(cm/100)} m  ↵`;}else lb.style.display='none';
 const lc=document.querySelector('#topt .lenctl');if(lc)lc.classList.toggle('off',!draft);const od=$('#oDone');if(od)od.disabled=!draft;
}
function lenToCm(b){if(!b)return 0;const v=parseNum(b);if(!(v>0))return 0;return v<=50?v*100:v;}

