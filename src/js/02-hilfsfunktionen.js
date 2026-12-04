/* ======================= Hilfsfunktionen ======================= */
const $=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,10);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=(n,d=2)=>(+n||0).toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});
const fmtN=n=>(+n||0).toLocaleString('de-DE',{maximumFractionDigits:1});
const parseNum=s=>parseFloat(String(s).replace(/\s/g,'').replace(',','.'));
const r1=v=>Math.round(v*10)/10;
const ZERO={x:0,y:0};
const wallLen=w=>Math.hypot(w.x2-w.x1,w.y2-w.y1);
const icon=n=>`<svg viewBox="0 0 24 24" class="i"><path d="${ICON[n]}"/></svg>`;
const clone=o=>JSON.parse(JSON.stringify(o));
function polyAreaRaw(p){let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i].x*q.y-q.x*p[i].y;}return a/2;}
const polyArea=p=>Math.abs(polyAreaRaw(p))/10000; // m²
function perimeter(p){let s=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];s+=Math.hypot(q.x-p[i].x,q.y-p[i].y);}return s;}
function centroid(p){let a=0,cx=0,cy=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];const c=p[i].x*q.y-q.x*p[i].y;a+=c;cx+=(p[i].x+q.x)*c;cy+=(p[i].y+q.y)*c;}
 if(Math.abs(a)<1e-6){return{x:p.reduce((s,v)=>s+v.x,0)/p.length,y:p.reduce((s,v)=>s+v.y,0)/p.length};}return{x:cx/(3*a),y:cy/(3*a)};}
function pointInPoly(pt,p){let ins=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if(((a.y>pt.y)!==(b.y>pt.y))&&(pt.x<(b.x-a.x)*(pt.y-a.y)/(b.y-a.y)+a.x))ins=!ins;}return ins;}
function labelPos(r){const c=centroid(r.pts);if(pointInPoly(c,r.pts))return c;if(r.seed&&pointInPoly(r.seed,r.pts))return r.seed;
 // Ersatz: Mittelpunkt der längsten Kante leicht nach innen
 let best=c,bl=0;for(let i=0;i<r.pts.length;i++){const g=edgeGeom(r,i);if(g.L>bl){for(const s of[1,-1]){const q={x:(g.P.x+g.Q.x)/2+g.nrm.x*s*40,y:(g.P.y+g.Q.y)/2+g.nrm.y*s*40};if(pointInPoly(q,r.pts)){best=q;bl=g.L;}}}}return best;}
function edgeGeom(r,i){const n=r.pts.length,P=r.pts[i],Q=r.pts[(i+1)%n],L=Math.hypot(Q.x-P.x,Q.y-P.y)||1e-9,u={x:(Q.x-P.x)/L,y:(Q.y-P.y)/L};return{P,Q,L,u,nrm:{x:-u.y,y:u.x}};}
const isRect=r=>r.pts.length===4&&r.pts.every((p,i)=>{const q=r.pts[(i+1)%4];return Math.abs(p.x-q.x)<0.05||Math.abs(p.y-q.y)<0.05;});
function rbbox(pts){const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);return{minX:Math.min(...xs),maxX:Math.max(...xs),minY:Math.min(...ys),maxY:Math.max(...ys)};}

