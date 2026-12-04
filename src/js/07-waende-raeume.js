/* ======================= Wände & Räume gemeinsam verändern ======================= */
function wdir(w){const L=wallLen(w)||1;return{x:(w.x2-w.x1)/L,y:(w.y2-w.y1)/L};}
const parallel=(a,b)=>{const u=wdir(a),v=wdir(b);return Math.abs(u.x*v.y-u.y*v.x)<0.02;};
function segHas(w,E,tol=0.6){const ex=w.x2-w.x1,ey=w.y2-w.y1,L2=ex*ex+ey*ey;if(L2<1e-6)return false;const t=((E.x-w.x1)*ex+(E.y-w.y1)*ey)/L2;if(t<-0.002||t>1.002)return false;return Math.hypot(w.x1+ex*t-E.x,w.y1+ey*t-E.y)<tol;}
function lineX(p,u,q,v){const den=u.x*v.y-u.y*v.x;if(Math.abs(den)<1e-9)return null;const t=((q.x-p.x)*v.y-(q.y-p.y)*v.x)/den;return{x:p.x+u.x*t,y:p.y+u.y*t};}
// Welche Wände begrenzen Kante i eines Raumes (außen, parallel, Abstand = halbe Wandstärke)?
function edgeWalls(fl,R,i){const g=edgeGeom(R,i),res=[];
 for(const W of fl.walls){if(wallLen(W)<1)continue;const v=wdir(W);if(Math.abs(g.u.x*v.y-g.u.y*v.x)>0.02)continue;
  const sd=(W.x1-g.P.x)*g.nrm.x+(W.y1-g.P.y)*g.nrm.y;if(Math.abs(Math.abs(sd)-W.t/2)>2.5)continue;
  const a1=(W.x1-g.P.x)*g.u.x+(W.y1-g.P.y)*g.u.y,a2=(W.x2-g.P.x)*g.u.x+(W.y2-g.P.y)*g.u.y,lo=Math.min(a1,a2),hi=Math.max(a1,a2);
  if(Math.min(hi,g.L)-Math.max(lo,0)<5)continue;
  const s=Math.sign(sd)||1,m={x:(g.P.x+g.Q.x)/2-g.nrm.x*s*3,y:(g.P.y+g.Q.y)/2-g.nrm.y*s*3};if(!pointInPoly(m,R.pts))continue;
  res.push({w:W,owned:lo>=-W.t-3&&hi<=g.L+W.t+3});}
 return res;}
// Kern: Wände verschieben (wd: Map wallId -> Verschiebung), angeschlossene Wände strecken, Räume folgen
function transformFloor(orig,wd,opt={}){
 const fl=clone(orig),ex=opt.rooms||new Set(),dOf=id=>wd.get(id)||null;
 orig.walls.forEach((X,ix)=>{const nX=fl.walls[ix],dX=dOf(X.id),uX=wdir(X);
  for(const k of['1','2']){const E={x:X['x'+k],y:X['y'+k]};let cons=null,cm=false;
   for(const W of orig.walls){if(W===X||parallel(W,X)||!segHas(W,E))continue;if(dOf(W.id)){cons=W;cm=true;break;}if(!cons)cons=W;}
   const d=dX||ZERO;let N={x:E.x+d.x,y:E.y+d.y};
   if(cons&&(cm||dX)){const dW=dOf(cons.id)||ZERO;N=lineX(N,uX,{x:cons.x1+dW.x,y:cons.y1+dW.y},wdir(cons))||N;}
   nX['x'+k]=r1(N.x);nX['y'+k]=r1(N.y);}});
 // Versatz-Wand einfügen, wenn eine fortlaufende Wand zurückbleibt
 orig.walls.forEach((X,ix)=>{const dX=dOf(X.id);if(!dX||Math.hypot(dX.x,dX.y)<0.5)return;const nX=fl.walls[ix];
  for(const k of['1','2']){const P={x:X['x'+k],y:X['y'+k]},Q={x:nX['x'+k],y:nX['y'+k]};if(Math.hypot(Q.x-P.x,Q.y-P.y)<1)continue;
   const stay=orig.walls.some((Y,iy)=>Y!==X&&!dOf(Y.id)&&parallel(X,Y)&&['1','2'].some(e=>Math.hypot(Y['x'+e]-P.x,Y['y'+e]-P.y)<0.6&&Math.hypot(fl.walls[iy]['x'+e]-P.x,fl.walls[iy]['y'+e]-P.y)<0.6));
   if(!stay)continue;if(fl.walls.some(Z=>segHas(Z,P,1)&&segHas(Z,Q,1)))continue;
   fl.walls.push({id:uid(),x1:P.x,y1:P.y,x2:Q.x,y2:Q.y,t:X.t,h:X.h??null});}});
 // Öffnungen behalten ihre absolute Lage
 fl.openings.forEach(o=>{const X=orig.walls.find(w=>w.id===o.wallId),nX=fl.walls.find(w=>w.id===o.wallId);if(!X||!nX)return;const u=wdir(X),d=dOf(X.id)||ZERO,nu=wdir(nX);
  const C={x:X.x1+u.x*o.d+d.x,y:X.y1+u.y*o.d+d.y};o.d=r1((C.x-nX.x1)*nu.x+(C.y-nX.y1)*nu.y);});
 // Räume, deren Kanten an verschobenen Wänden liegen, folgen
 orig.rooms.forEach((R,ir)=>{if(ex.has(R.id))return;const n=R.pts.length,mv=R.pts.map(()=>({x:0,y:0}));let any=false;
  for(let i=0;i<n;i++){const m=edgeWalls(orig,R,i).find(a=>dOf(a.w.id));if(!m)continue;const d=dOf(m.w.id),g=edgeGeom(R,i),a=d.x*g.nrm.x+d.y*g.nrm.y;if(Math.abs(a)<1e-6)continue;any=true;
   for(const j of[i,(i+1)%n]){mv[j].x+=g.nrm.x*a;mv[j].y+=g.nrm.y*a;}}
  if(any)fl.rooms[ir].pts=R.pts.map((p,j)=>({x:r1(p.x+mv[j].x),y:r1(p.y+mv[j].y)}));});
 return fl;}
// Kanten eines Raumes senkrecht verschieben (edges: [{i,a}], a = Betrag entlang der Kantennormalen)
function opEdges(orig,rid,edges){const R=orig.rooms.find(r=>r.id===rid);if(!R)return null;const wd=new Map(),manual=[];
 for(const {i,a} of edges){if(!a)continue;const g=edgeGeom(R,i),att=edgeWalls(orig,R,i);
  if(att.length)att.forEach(x=>{const p=wd.get(x.w.id)||ZERO;wd.set(x.w.id,{x:p.x+g.nrm.x*a,y:p.y+g.nrm.y*a});});
  else manual.push({i,v:{x:g.nrm.x*a,y:g.nrm.y*a}});}
 const fl=transformFloor(orig,wd);const nr=fl.rooms.find(r=>r.id===rid),n=nr.pts.length;
 manual.forEach(({i,v})=>{for(const j of[i,(i+1)%n]){nr.pts[j]={x:r1(nr.pts[j].x+v.x),y:r1(nr.pts[j].y+v.y)};}});
 return fl;}
function opCorner(orig,rid,i,D,keepRatio){const R=orig.rooms.find(r=>r.id===rid);if(!R)return null;const n=R.pts.length;
 if(keepRatio){const b=rbbox(R.pts),v=R.pts[i],opp={x:v.x<(b.minX+b.maxX)/2?b.maxX:b.minX,y:v.y<(b.minY+b.maxY)/2?b.maxY:b.minY},g={x:v.x-opp.x,y:v.y-opp.y},gg=g.x*g.x+g.y*g.y;
  if(gg>1){const f=(D.x*g.x+D.y*g.y)/gg;D={x:r1(g.x*f),y:r1(g.y*f)};}}
 const e1=(i-1+n)%n,g1=edgeGeom(R,e1),g2=edgeGeom(R,i);
 return opEdges(orig,rid,[{i:e1,a:D.x*g1.nrm.x+D.y*g1.nrm.y},{i,a:D.x*g2.nrm.x+D.y*g2.nrm.y}]);}
function opFreeVertex(orig,rid,i,D){const fl=clone(orig),R=fl.rooms.find(r=>r.id===rid);if(!R)return null;const v=orig.rooms.find(r=>r.id===rid).pts[i];
 R.pts[i]={x:r1(v.x+D.x),y:r1(v.y+D.y)};
 fl.walls.forEach(w=>{for(const k of['1','2'])if(Math.hypot(w['x'+k]-v.x,w['y'+k]-v.y)<=w.t*0.75+1){w['x'+k]=r1(w['x'+k]+D.x);w['y'+k]=r1(w['y'+k]+D.y);}});
 return fl;}
function opRoomMove(orig,rid,D){const R=orig.rooms.find(r=>r.id===rid);if(!R)return null;const wd=new Map();
 R.pts.forEach((_,i)=>{const g=edgeGeom(R,i);edgeWalls(orig,R,i).forEach(x=>{if(wd.has(x.w.id))return;const a=D.x*g.nrm.x+D.y*g.nrm.y;wd.set(x.w.id,x.owned?D:{x:g.nrm.x*a,y:g.nrm.y*a});});});
 const fl=transformFloor(orig,wd,{rooms:new Set([rid])});const nr=fl.rooms.find(r=>r.id===rid);
 nr.pts=R.pts.map(p=>({x:r1(p.x+D.x),y:r1(p.y+D.y)}));if(R.seed)nr.seed={x:R.seed.x+D.x,y:R.seed.y+D.y};
 orig.items.forEach((it,k)=>{if(pointInPoly(it,R.pts)){fl.items[k].x=r1(it.x+D.x);fl.items[k].y=r1(it.y+D.y);}});
 orig.texts.forEach((t,k)=>{if(pointInPoly(t,R.pts)){fl.texts[k].x=r1(t.x+D.x);fl.texts[k].y=r1(t.y+D.y);}});
 return fl;}
function opWallMove(orig,wid,D){const wd=new Map([[wid,D]]);return transformFloor(orig,wd);}
function opGroup(orig,list,D){const ids=t=>new Set(list.filter(s=>s.type===t).map(s=>s.id));
 const W=ids('wall'),Rm=ids('room'),I=ids('item'),Tx=ids('text'),Dm=ids('dim'),O=ids('opening');
 const wd=new Map();W.forEach(id=>wd.set(id,D));const fl=transformFloor(orig,wd,{rooms:Rm});
 fl.rooms.forEach((r,k)=>{if(!Rm.has(r.id))return;const o=orig.rooms[k];r.pts=o.pts.map(p=>({x:r1(p.x+D.x),y:r1(p.y+D.y)}));if(o.seed)r.seed={x:o.seed.x+D.x,y:o.seed.y+D.y};});
 fl.items.forEach((it,k)=>{if(I.has(it.id)){it.x=r1(orig.items[k].x+D.x);it.y=r1(orig.items[k].y+D.y);}});
 fl.texts.forEach((t,k)=>{if(Tx.has(t.id)){t.x=r1(orig.texts[k].x+D.x);t.y=r1(orig.texts[k].y+D.y);}});
 fl.dims.forEach((d,k)=>{if(Dm.has(d.id)){const o=orig.dims[k];d.x1=o.x1+D.x;d.y1=o.y1+D.y;d.x2=o.x2+D.x;d.y2=o.y2+D.y;}});
 fl.openings.forEach((o,k)=>{if(O.has(o.id)&&!W.has(o.wallId)){const w=orig.walls.find(w=>w.id===o.wallId);if(w){const u=wdir(w);o.d=r1(orig.openings[k].d+D.x*u.x+D.y*u.y);}}});
 if(list.some(s=>s.type==='bg')&&fl.bg&&orig.bg){fl.bg.x=orig.bg.x+D.x;fl.bg.y=orig.bg.y+D.y;}
 return fl;}
function roomValid(fl,rid){const r=fl&&fl.rooms.find(x=>x.id===rid);if(!r)return false;if(polyArea(r.pts)<0.1)return false;return r.pts.every((p,i)=>{const q=r.pts[(i+1)%r.pts.length];return Math.hypot(q.x-p.x,q.y-p.y)>=10;});}
function attachedRooms(fl,wallIds){const s=new Set(wallIds);return fl.rooms.filter(R=>R.pts.some((_,i)=>edgeWalls(fl,R,i).some(a=>s.has(a.w.id)))).map(r=>r.id);}
function redetectRooms(ids){const fl=F();ids.forEach(id=>{const r=fl.rooms.find(x=>x.id===id);if(!r)return;const d=detectRoom(labelPos(r));if(d.pts&&Math.abs(polyArea(d.pts)-polyArea(r.pts))<polyArea(r.pts)*0.8+2)r.pts=d.pts;});}
function setRoomSize(r,axis,val){const b=rbbox(r.pts),cur=axis==='x'?b.maxX-b.minX:b.maxY-b.minY,delta=val-cur;if(Math.abs(delta)<0.05)return;
 let best=-1,bv=-Infinity;for(let i=0;i<r.pts.length;i++){const g=edgeGeom(r,i);const ok=axis==='x'?Math.abs(g.nrm.x)>0.99:Math.abs(g.nrm.y)>0.99;if(!ok)continue;const m=axis==='x'?(g.P.x+g.Q.x)/2:(g.P.y+g.Q.y)/2;if(m>bv){bv=m;best=i;}}
 if(best<0)return;const g=edgeGeom(r,best);const fl=opEdges(F(),r.id,[{i:best,a:delta*(axis==='x'?g.nrm.x:g.nrm.y)}]);if(roomValid(fl,r.id))setFloor(fl);}

