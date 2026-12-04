/* ======================= Raum-Erkennung ======================= */
function detectRoom(p,walls=F().walls){
 if(!walls.length)return{err:'open'};
 let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
 for(const w of walls){for(const [x,y] of [[w.x1,w.y1],[w.x2,w.y2]]){minX=Math.min(minX,x-w.t);minY=Math.min(minY,y-w.t);maxX=Math.max(maxX,x+w.t);maxY=Math.max(maxY,y+w.t);}}
 if(p.x<=minX||p.x>=maxX||p.y<=minY||p.y>=maxY)return{err:'open'};
 let res=2;const ar=(maxX-minX)*(maxY-minY);while(ar/(res*res)>3e6)res*=1.5;
 const ox=minX-res,oy=minY-res;const W=Math.ceil((maxX-minX)/res)+3,H=Math.ceil((maxY-minY)/res)+3;
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
 c.lineCap='square';c.strokeStyle='#000';
 for(const w of walls){c.lineWidth=Math.max(1,w.t/res);c.beginPath();c.moveTo((w.x1-ox)/res,(w.y1-oy)/res);c.lineTo((w.x2-ox)/res,(w.y2-oy)/res);c.stroke();}
 const d=c.getImageData(0,0,W,H).data;const blk=new Uint8Array(W*H);for(let i=0;i<W*H;i++)blk[i]=d[i*4+3]>110?1:0;
 const sx=Math.floor((p.x-ox)/res),sy=Math.floor((p.y-oy)/res);
 if(blk[sy*W+sx])return{err:'wall'};
 const fill=new Uint8Array(W*H);const st=[sy*W+sx];fill[sy*W+sx]=1;
 while(st.length){const i=st.pop();const x=i%W,y=(i/W)|0;if(x===0||y===0||x===W-1||y===H-1)return{err:'open'};
  const nb=[i-1,i+1,i-W,i+W];for(const n of nb)if(!blk[n]&&!fill[n]){fill[n]=1;st.push(n);}}
 const VW=W+1,nxt=new Map();const add=(a,b)=>{let l=nxt.get(a);if(!l)nxt.set(a,l=[]);l.push(b);};
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(!fill[i])continue;
  if(!fill[i-W])add(y*VW+x,y*VW+x+1);
  if(!fill[i+1])add(y*VW+x+1,(y+1)*VW+x+1);
  if(!fill[i+W])add((y+1)*VW+x+1,(y+1)*VW+x);
  if(!fill[i-1])add((y+1)*VW+x,y*VW+x);}
 let best=null,bestA=0;
 for(const s of [...nxt.keys()]){while(nxt.has(s)){const loop=[];let cur=s,g=0;
  do{loop.push(cur);const l=nxt.get(cur);const n=l.pop();if(!l.length)nxt.delete(cur);cur=n;}while(cur!==s&&nxt.has(cur)&&g++<5e6);
  if(cur!==s)continue;const pts=loop.map(k=>({x:k%VW,y:Math.floor(k/VW)}));const a=Math.abs(polyAreaRaw(pts));if(a>bestA){bestA=a;best=pts;}}}
 if(!best)return{err:'open'};
 let pts=removeCollinear(best);pts=dpClosed(pts,1.5);pts=removeCollinear(pts);
 const fx=[],fy=[];
 for(const w of walls){const h=w.t/2;
  if(Math.abs(w.x1-w.x2)<0.01){fx.push(w.x1-h,w.x1+h);fy.push(Math.min(w.y1,w.y2)-h,Math.max(w.y1,w.y2)+h);}
  if(Math.abs(w.y1-w.y2)<0.01){fy.push(w.y1-h,w.y1+h);fx.push(Math.min(w.x1,w.x2)-h,Math.max(w.x1,w.x2)+h);}}
 const sn=(v,arr)=>{let b=v,bd=res*1.6;for(const a of arr){const dd=Math.abs(a-v);if(dd<bd){bd=dd;b=a;}}return b;};
 pts=pts.map(q=>({x:r1(sn(ox+q.x*res,fx)),y:r1(sn(oy+q.y*res,fy))}));
 pts=removeCollinear(pts);
 if(pts.length<3)return{err:'open'};
 return{pts};
}
function removeCollinear(p){const o=[];for(let i=0;i<p.length;i++){const a=p[(i-1+p.length)%p.length],b=p[i],c=p[(i+1)%p.length];if(Math.abs((b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x))>1e-6)o.push(b);}return o.length>=3?o:p;}
function dp(pts,eps){if(pts.length<3)return pts;const a=pts[0],b=pts[pts.length-1];let md=0,mi=0;const L=Math.hypot(b.x-a.x,b.y-a.y)||1e-9;
 for(let i=1;i<pts.length-1;i++){const d=Math.abs((b.x-a.x)*(a.y-pts[i].y)-(a.x-pts[i].x)*(b.y-a.y))/L;if(d>md){md=d;mi=i;}}
 if(md>eps){const l=dp(pts.slice(0,mi+1),eps),r=dp(pts.slice(mi),eps);return l.slice(0,-1).concat(r);}return[a,b];}
function dpClosed(p,eps){if(p.length<5)return p;let fi=0,fd=0;for(let i=1;i<p.length;i++){const d=Math.hypot(p[i].x-p[0].x,p[i].y-p[0].y);if(d>fd){fd=d;fi=i;}}
 const a=dp(p.slice(0,fi+1),eps),b=dp(p.slice(fi).concat([p[0]]),eps);return a.slice(0,-1).concat(b.slice(0,-1));}

