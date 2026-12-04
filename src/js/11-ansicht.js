/* ======================= Ansicht ======================= */
function applyView(){
 world.setAttribute('transform',`translate(${view.x} ${view.y}) scale(${view.s})`);
 const m=view.s*10>=7?10:view.s*50>=7?50:100;const pm=$('#gMinor');pm.setAttribute('width',m);pm.setAttribute('height',m);
 $('#gMinorP').setAttribute('d',`M${m} 0H0V${m}`);$('#gMinorP').setAttribute('stroke-width',1/view.s);$('#gMajorP').setAttribute('stroke-width',1/view.s);
 const c=[10,20,50,100,200,500,1000,2000,5000];let L=c.find(v=>v*view.s>=70)||5000;$('#sbb').style.width=(L*view.s)+'px';$('#sbl').textContent=L>=100?fmtN(L/100)+' m':L+' cm';
 $('#zoomInfo').textContent='Zoom '+Math.round(view.s*200)+' %';
}
function zoomAt(mx,my,f){const ns=clamp(view.s*f,0.04,8);const wx=(mx-view.x)/view.s,wy=(my-view.y)/view.s;view.s=ns;view.x=mx-wx*ns;view.y=my-wy*ns;applyView();renderOverlay();}
function zoomBtn(f){if(mode3d&&T3){const c=T3.controls;c.object.position.lerp(c.target,1-1/f);return;}const r=svg.getBoundingClientRect();zoomAt(r.width/2,r.height/2,f);}
function planBBox(fl){let a=[Infinity,Infinity,-Infinity,-Infinity];const add=(x,y,m=0)=>{a[0]=Math.min(a[0],x-m);a[1]=Math.min(a[1],y-m);a[2]=Math.max(a[2],x+m);a[3]=Math.max(a[3],y+m);};
 fl.walls.forEach(w=>{add(w.x1,w.y1,w.t/2+30);add(w.x2,w.y2,w.t/2+30);});fl.rooms.forEach(r=>r.pts.forEach(p=>add(p.x,p.y,10)));
 fl.items.forEach(i=>add(i.x,i.y,Math.hypot(i.w,i.h)/2));fl.texts.forEach(t=>add(t.x,t.y,t.size*String(t.text).length*.3+t.size));
 fl.dims.forEach(d=>{add(d.x1,d.y1,Math.abs(d.off||0)+30);add(d.x2,d.y2,Math.abs(d.off||0)+30);});
 fl.openings.forEach(o=>{const w=wallById(fl,o.wallId);if(!w)return;const L=wallLen(w),f=o.d/L;add(w.x1+(w.x2-w.x1)*f,w.y1+(w.y2-w.y1)*f,o.type==='door'?o.w+w.t/2:10);});
 if(fl.bg){add(fl.bg.x,fl.bg.y);add(fl.bg.x+fl.bg.w,fl.bg.y+fl.bg.w*fl.bg.ar);}
 if(a[0]===Infinity)return null;return{minX:a[0],minY:a[1],maxX:a[2],maxY:a[3]};}
function fitView(){if(mode3d){reset3D();return;}const r=svg.getBoundingClientRect();let b=planBBox(F());if(!b)b={minX:-100,minY:-100,maxX:1100,maxY:900};
 const W=b.maxX-b.minX,H=b.maxY-b.minY,ph=phoneMode();view.s=clamp(Math.min((r.width-(ph?24:80))/W,(r.height-(ph?150:130))/H),0.04,4);view.x=r.width/2-(b.minX+W/2)*view.s;view.y=r.height/2-(b.minY+H/2)*view.s+10;applyView();renderOverlay();}
function toWorld(e){const r=svg.getBoundingClientRect();return{x:(e.clientX-r.left-view.x)/view.s,y:(e.clientY-r.top-view.y)/view.s};}

