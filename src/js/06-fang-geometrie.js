/* ======================= Fang / Geometrie ======================= */
function nearestWall(p,tol,walls=F().walls){let best=null;
 for(const w of walls){const ex=w.x2-w.x1,ey=w.y2-w.y1,L2=ex*ex+ey*ey;if(L2<1e-6)continue;
  let t=((p.x-w.x1)*ex+(p.y-w.y1)*ey)/L2;t=clamp(t,0,1);const x=w.x1+ex*t,y=w.y1+ey*t;const d=Math.hypot(p.x-x,p.y-y);
  if(d<=Math.max(tol,w.t/2+2)&&(!best||d<best.d))best={w,x,y,d,t,along:t*Math.sqrt(L2)};}
 return best;}
function rayHit(from,U,w){const ex=w.x2-w.x1,ey=w.y2-w.y1;const den=U.x*ey-U.y*ex;if(Math.abs(den)<1e-9)return null;
 const qx=w.x1-from.x,qy=w.y1-from.y;const s=(qx*ey-qy*ex)/den,r=(qx*U.y-qy*U.x)/den;if(s<=0.5||r<0||r>1)return null;return{x:from.x+U.x*s,y:from.y+U.y*s};}
function snapPt(p,{m=mods,from=null,exclude=null}={}){
 const free=m.shiftKey,useObj=doc.opts.snapObj&&!m.altKey,useGrid=doc.opts.snapGrid&&!m.altKey,g=doc.grid;
 const tol=tolPx()/view.s;const walls=exclude?F().walls.filter(w=>!exclude.has(w.id)):F().walls;
 if(useObj){let best=null,bd=tol;
  for(const w of walls)for(const k of ['1','2']){const x=w['x'+k],y=w['y'+k];if(from&&Math.abs(x-from.x)<0.01&&Math.abs(y-from.y)<0.01)continue;const d=Math.hypot(x-p.x,y-p.y);if(d<bd){bd=d;best={x,y,snap:'end'};}}
  if(best)return best;}
 if(from&&!free){const dx=p.x-from.x,dy=p.y-from.y;let L=Math.hypot(dx,dy);if(L<0.01)return{x:from.x,y:from.y,snap:'none'};
  const st=Math.PI/4,a=Math.round(Math.atan2(dy,dx)/st)*st;let ux=Math.cos(a),uy=Math.sin(a);if(Math.abs(ux)<1e-9)ux=0;if(Math.abs(uy)<1e-9)uy=0;
  if(useObj){const nw=nearestWall(p,tol,walls);if(nw){const ip=rayHit(from,{x:ux,y:uy},nw.w);if(ip&&Math.hypot(ip.x-p.x,ip.y-p.y)<tol*2)return{x:r1(ip.x),y:r1(ip.y),snap:'wall'};}}
  if(useGrid)L=Math.max(g,Math.round(L/g)*g);
  return{x:r1(from.x+ux*L),y:r1(from.y+uy*L),snap:'angle'};}
 if(useObj){const nw=nearestWall(p,tol,walls);if(nw){let x=nw.x,y=nw.y;const w=nw.w;
  if(useGrid){if(Math.abs(w.y1-w.y2)<0.01)x=clamp(Math.round(x/g)*g,Math.min(w.x1,w.x2),Math.max(w.x1,w.x2));else if(Math.abs(w.x1-w.x2)<0.01)y=clamp(Math.round(y/g)*g,Math.min(w.y1,w.y2),Math.max(w.y1,w.y2));}
  return{x:r1(x),y:r1(y),snap:'wall'};}}
 if(useGrid)return{x:Math.round(p.x/g)*g,y:Math.round(p.y/g)*g,snap:'grid'};
 return{x:r1(p.x),y:r1(p.y),snap:'none'};}
function snapG(p,step){const g=step||(doc.opts.snapGrid&&!mods.altKey?doc.grid:0);return g?{x:Math.round(p.x/g)*g,y:Math.round(p.y/g)*g}:{x:r1(p.x),y:r1(p.y)};}
function joinedEnds(w,h,fl=F()){const res=[];const ends=h?[h]:['1','2'];
 for(const k of ends){const px=w['x'+k],py=w['y'+k];for(const o of fl.walls){if(o===w)continue;for(const e of ['1','2'])if(Math.hypot(o['x'+e]-px,o['y'+e]-py)<0.5)res.push({w:o,e,k,ox:o['x'+e],oy:o['y'+e]});}}
 return res;}
function setWallLen(w,L){const dx=w.x2-w.x1,dy=w.y2-w.y1,c=Math.hypot(dx,dy);if(c<0.01||L<1)return;const j=joinedEnds(w,'2');
 const nx=r1(w.x1+dx/c*L),ny=r1(w.y1+dy/c*L);w.x2=nx;w.y2=ny;j.forEach(o=>{o.w['x'+o.e]=nx;o.w['y'+o.e]=ny;});}

