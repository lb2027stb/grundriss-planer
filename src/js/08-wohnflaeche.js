/* ======================= Dachschräge / Wohnfläche ======================= */
function defaultSlopeSide(fl,w){let cx=0,cy=0;fl.walls.forEach(x=>{cx+=(x.x1+x.x2)/2;cy+=(x.y1+x.y2)/2;});cx/=fl.walls.length;cy/=fl.walls.length;
 const u=wdir(w),n={x:-u.y,y:u.x};return Math.sign((cx-(w.x1+w.x2)/2)*n.x+(cy-(w.y1+w.y2)/2)*n.y)||1;}
function slopeWidths(s,fh){const t=Math.tan((s.pitch||45)*Math.PI/180)||1,K=s.knee??100;const w0=K>=100?0:(100-K)/t,w2=K>=200?0:(Math.min(200,fh)-K)/t;return{w0,w1:Math.max(0,w2-w0)};}
function roomWfl(fl,r){const area=polyArea(r.pts),f=r.factor??100;let red=0;
 if(f===100){for(let i=0;i<r.pts.length;i++){const g=edgeGeom(r,i);for(const a of edgeWalls(fl,r,i)){const W=a.w;if(!W.slope)continue;
   const u=wdir(W),n={x:-u.y,y:u.x},s=W.slope.side||1;const m={x:(W.x1+W.x2)/2+n.x*s*(W.t/2+3),y:(W.y1+W.y2)/2+n.y*s*(W.t/2+3)};
   // Schräge muss zum Raum zeigen
   const mid={x:(g.P.x+g.Q.x)/2,y:(g.P.y+g.Q.y)/2},toRoom=(mid.x-(W.x1+W.x2)/2)*n.x+(mid.y-(W.y1+W.y2)/2)*n.y;if(Math.sign(toRoom)!==s)continue;
   const {w0,w1}=slopeWidths(W.slope,fl.h||250);red+=g.L*(w0+w1*0.5)/10000;break;}}}
 red=Math.min(red,area);const wfl=f===100?area-red:area*f/100;return{area,red,wfl};}

