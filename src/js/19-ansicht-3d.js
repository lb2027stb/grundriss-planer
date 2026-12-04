/* ======================= 3D-Ansicht ======================= */
let T3=null,v3={mode:'floor',half:false,roof:true},t3Timer=null;
function setView(v){
 const want=v==='3d';document.querySelectorAll('#viewSeg button').forEach(b=>b.classList.toggle('on',b.dataset.view===v));
 if(!want){mode3d=false;document.body.classList.remove('v3d');renderOverlay();return;}
 mode3d=true;document.body.classList.add('v3d');draft=null;
 $('#hint3d').textContent=coarse()?'1 Finger = drehen · 2 Finger = zoomen & verschieben':'Ziehen = drehen · Rechte Maustaste = verschieben · Mausrad = zoomen';
 if(T3){resize3D();build3D(false);return;}
 msg3d('3D-Ansicht wird geladen …');
 load3D().then(()=>{msg3d('');resize3D();build3D(true);}).catch(err=>{console.error(err);msg3d('');setView('2d');toast('Die 3D-Ansicht konnte nicht gestartet werden (WebGL nicht verfügbar?).',5000);});
}
function msg3d(t){const m=$('#msg3d');m.textContent=t;m.style.display=t?'block':'none';}
// Three.js ist in die Datei eingebettet (funktioniert offline). Fallback: CDN.
async function importThree(){
 const src=id=>{const el=document.getElementById(id);const t=el?el.textContent:'';return t.length>1000?t:null;};
 const t3=src('lib-three'),oc=src('lib-orbit');
 if(t3&&oc){try{const u3=URL.createObjectURL(new Blob([t3],{type:'text/javascript'}));
   const uo=URL.createObjectURL(new Blob([oc.replace(/from\s*['"]three['"]/g,`from '${u3}'`)],{type:'text/javascript'}));
   const THREE=await import(u3),{OrbitControls}=await import(uo);return{THREE,OrbitControls};}catch(e){console.warn('Eingebettetes Three.js nicht ladbar, nutze CDN',e);}}
 const CDN='https://cdn.jsdelivr.net/npm/three@0.160.0/';
 const THREE=await import(CDN+'build/three.module.min.js');
 const oSrc=await (await fetch(CDN+'examples/jsm/controls/OrbitControls.js')).text();
 const uo=URL.createObjectURL(new Blob([oSrc.replace(/from\s*['"]three['"]/g,`from '${CDN}build/three.module.min.js'`)],{type:'text/javascript'}));
 const {OrbitControls}=await import(uo);return{THREE,OrbitControls};}
async function load3D(){if(T3)return T3;
 const {THREE,OrbitControls}=await importThree();
 const cv=$('#cv3d');const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});
 renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;
 const scene=new THREE.Scene();scene.background=new THREE.Color('#e8eef5');
 const camera=new THREE.PerspectiveCamera(45,1,0.05,2000);
 const controls=new OrbitControls(camera,cv);controls.enableDamping=true;controls.dampingFactor=0.08;controls.maxPolarAngle=Math.PI*0.495;controls.screenSpacePanning=true;
 scene.add(new THREE.HemisphereLight(0xffffff,0xc7ccd4,1.5));
 const sun=new THREE.DirectionalLight(0xffffff,2.3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.02;scene.add(sun);scene.add(sun.target);
 T3={THREE,renderer,scene,camera,controls,sun,group:null,mats:{},fitted:false};
 new ResizeObserver(()=>resize3D()).observe($('#view3d'));
 const loop=()=>{requestAnimationFrame(loop);if(!mode3d)return;controls.update();renderer.render(scene,camera);};loop();
 return T3;}
function resize3D(){if(!T3)return;const el=$('#view3d'),w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;T3.renderer.setSize(w,h,false);T3.camera.aspect=w/h;T3.camera.updateProjectionMatrix();}
function schedule3D(){if(!mode3d||!T3)return;clearTimeout(t3Timer);t3Timer=setTimeout(()=>build3D(false),120);}
function mat(c){const M=T3.mats;if(M[c])return M[c];const {THREE}=T3;
 const m=c==='GLASS'?new THREE.MeshStandardMaterial({color:'#bfe3ff',transparent:true,opacity:.35,roughness:.05,metalness:.1,depthWrite:false})
  :new THREE.MeshStandardMaterial({color:c,roughness:.85,metalness:0});return M[c]=m;}
const wallMats=()=>T3.mats._wall||(T3.mats._wall=[mat('#f4f3f0'),mat('#f4f3f0'),mat('#4b5563'),mat('#f4f3f0'),mat('#f4f3f0'),mat('#f4f3f0')]);
function addBox(g,cx,cy,cz,w,h,d,m){const {THREE}=T3;const me=new THREE.Mesh(new THREE.BoxGeometry(Math.max(.001,w/100),Math.max(.001,h/100),Math.max(.001,d/100)),m);
 me.position.set(cx/100,cz/100,cy/100);me.castShadow=true;me.receiveShadow=true;g.add(me);return me;}
function addCyl(g,cx,cy,z,r,h,m){const {THREE}=T3;const me=new THREE.Mesh(new THREE.CylinderGeometry(r/100,r/100,Math.max(.001,h/100),28),m);me.position.set(cx/100,(z+h/2)/100,cy/100);me.castShadow=me.receiveShadow=true;g.add(me);return me;}
function addSph(g,cx,cy,cz,r,m){const {THREE}=T3;const me=new THREE.Mesh(new THREE.SphereGeometry(r/100,24,16),m);me.position.set(cx/100,cz/100,cy/100);me.castShadow=me.receiveShadow=true;g.add(me);return me;}
const WOOD='#b08968',WOOD2='#d9c3a1',FAB='#7c8798',FAB2='#94a3b8',CER='#f1f5f9',LINEN='#c7d2fe',DARK='#334155';
function parts(k,w,d,h){const P=[],B=(x,y,z,bw,bd,bh,c)=>P.push({t:'b',x,y,z,w:bw,d:bd,h:bh,c}),Cy=(x,y,z,r,ch,c)=>P.push({t:'c',x,y,z,r,h:ch,c}),Sp=(x,y,z,r,c)=>P.push({t:'s',x,y,z,r,c});
 const x0=-w/2,y0=-d/2,mn=Math.min(w,d);const legs=(top,c,ww=w,dd=d)=>{for(const sx of[-1,1])for(const sy of[-1,1])B(sx*(ww/2-6),sy*(dd/2-6),0,5,5,top,c);};
 if(SYMBOL_KINDS.has(k))return P;
 switch(k){
  case 'sofa':case 'sessel':{const a=Math.min(18,w*.15),b=Math.min(22,d*.28);B(0,0,0,w,d,40,FAB);B(0,b/2,40,w-2*a,d-b,8,FAB2);B(0,y0+b/2,0,w,b,h,FAB);B(x0+a/2,0,0,a,d,62,FAB);B(-x0-a/2,0,0,a,d,62,FAB);break;}
  case 'sofa_l':{const dd=Math.min(90,d,w);B(0,y0+dd/2,0,w,dd,42,FAB);B(x0+dd/2,dd/2,0,dd,d-dd,42,FAB);B(0,y0+10,0,w,20,h,FAB);B(x0+10,0,0,20,d,h,FAB);break;}
  case 'couchtisch':case 'tisch':case 'schreibtisch':B(0,0,h-4,w,d,4,WOOD);legs(h-4,WOOD);break;
  case 'tisch_rund':Cy(0,0,h-4,mn/2,4,WOOD);Cy(0,0,0,5,h-4,DARK);Cy(0,0,0,mn/4,2,DARK);break;
  case 'stuhl':B(0,d*.075,42,w,d*.85,4,WOOD);legs(42,WOOD);B(0,y0+2,46,w,4,Math.max(5,h-46),WOOD);break;
  case 'essgruppe':{const n=Math.max(1,Math.floor(w/60)),cw=Math.min(42,w/n-6),ch=Math.min(40,d*.25),td=d-ch*1.6;B(0,0,h-4,w,td,4,WOOD);legs(h-4,WOOD,w,td);
   for(let i=0;i<n;i++){const cx=x0+w*(i+.5)/n;for(const s of[-1,1]){B(cx,s*(d/2-ch/2),0,cw,ch,45,WOOD2);B(cx,s*(d/2-2),45,cw,4,45,WOOD2);}}break;}
  case 'tv':B(0,0,0,w,d,h,DARK);B(0,0,h,w*.7,5,w*.7*.5625,'#111827');break;
  case 'regal':B(0,y0+1,0,w,2,h,WOOD2);B(x0+1,0,0,2,d,h,WOOD2);B(-x0-1,0,0,2,d,h,WOOD2);for(let z=0;z<h-10;z+=40)B(0,0,z,w,d,2,WOOD2);B(0,0,h-2,w,d,2,WOOD2);break;
  case 'pflanze':{const r=Math.max(10,Math.min(mn*.55,(h-35)/2));Cy(0,0,0,mn*.28,35,'#a16207');Sp(0,0,35+r*.9,r,'#16a34a');break;}
  case 'bett2':case 'bett1':{B(0,0,0,w,d,30,WOOD);B(0,3,30,w-6,d-6,20,'#f8fafc');B(0,y0+3,0,w,6,h,WOOD);
   if(k==='bett2'){const pw=(w-30)/2;B(-(pw/2+5),y0+30,50,pw,35,12,'#ffffff');B(pw/2+5,y0+30,50,pw,35,12,'#ffffff');}else B(0,y0+30,50,w-20,35,12,'#ffffff');
   const bl=d*.62;B(0,d/2-bl/2-2,50,w-2,bl,5,LINEN);break;}
  case 'nachttisch':case 'kommode':B(0,0,0,w,d,h,WOOD2);break;
  case 'schrank':B(0,0,0,w,d,h,'#eef2f6');break;
  case 'kuechenzeile':case 'spuele':B(0,0,0,w,d,h-4,'#f8fafc');B(0,0,h-4,w,d+2,4,'#475569');if(k==='kuechenzeile')B(x0+w*.72,0,h,60,50,1,'#111827');break;
  case 'herd':B(0,0,0,w,d,h-2,'#f8fafc');B(0,0,h-2,w,d,2,'#111827');break;
  case 'insel':B(0,0,0,w-6,d-6,h-4,'#f8fafc');B(0,0,h-4,w,d,4,'#475569');break;
  case 'kuehlschrank':B(0,0,0,w,d,h,'#e5e7eb');break;
  case 'wc':{const tk=Math.min(18,d*.3);B(0,y0+tk/2,0,w,tk,h,CER);Cy(0,y0+tk+(d-tk)/2,0,w/2,40,CER);break;}
  case 'waschbecken':B(0,0,h-15,w,d,15,CER);B(0,y0+d*.2,0,w*.35,d*.35,h-15,CER);break;
  case 'dusche':B(0,0,0,w,d,5,CER);B(0,d/2-.5,5,w,1,h-5,'GLASS');B(w/2-.5,0,5,1,d,h-5,'GLASS');break;
  case 'badewanne':B(0,0,0,w,d,h,CER);B(0,0,h-2,w-14,d-14,2.5,'#bae6fd');break;
  case 'waschmaschine':case 'trockner':case 'spuelmaschine':B(0,0,0,w,d,h,'#f8fafc');break;
  case 'heizkoerper':{const n=Math.max(2,Math.round(w/10));for(let i=0;i<n;i++)B(x0+w*(i+.5)/n,0,0,w/n-1.5,d,h,'#f8fafc');break;}
  case 'kamin':B(0,0,0,w,d,h,'#57534e');B(0,y0+d*.5+1,15,w*.6,d*.02+1,h*.45,'#1c1917');B(0,0,h,w+6,d+6,4,'#78716c');break;
  case 'garderobe':B(0,y0+2,0,w,4,h,WOOD);B(0,0,h*.8,w,d,3,WOOD);B(0,0,0,w,d,45,WOOD2);break;
  case 'bidet':B(0,y0+8,0,w*.7,16,h*.6,CER);Cy(0,y0+d*.6,0,mn*.42,h,CER);break;
  case 'doppelwt':B(0,0,0,w,d,h-5,WOOD2);B(0,0,h-5,w,d,5,CER);break;
  case 'buerostuhl':Cy(0,0,0,mn*.3,4,DARK);Cy(0,0,4,4,40,DARK);Cy(0,0,44,mn*.4,8,DARK);B(0,y0+4,52,w*.7,6,Math.max(5,h-52),DARK);break;
  case 'treppe':{const n=Math.max(3,Math.round(h/18)),run=d/n;for(let i=0;i<n;i++)B(0,d/2-run*(i+.5),0,w,run,h*(i+1)/n,WOOD);break;}
  case 'auto':B(0,0,12,w,d,55,'#2563eb');B(0,d*.05,67,w*.86,d*.45,Math.max(10,h-67),'#1e3a5f');B(0,0,0,w*.9,d*.85,14,'#111827');break;
  default:B(0,0,0,w,d,h,'#cbd5e1');
 }return P;}
function wallOuterBBox(fl){if(!fl.walls.length)return null;let a=[Infinity,Infinity,-Infinity,-Infinity];fl.walls.forEach(w=>{for(const k of['1','2']){const x=w['x'+k],y=w['y'+k],h=w.t/2;a[0]=Math.min(a[0],x-h);a[1]=Math.min(a[1],y-h);a[2]=Math.max(a[2],x+h);a[3]=Math.max(a[3],y+h);}});
 return{minX:a[0],minY:a[1],maxX:a[2],maxY:a[3],w:a[2]-a[0],h:a[3]-a[1],cx:(a[0]+a[2])/2,cy:(a[1]+a[3])/2};}
function wall3D(g,fl,w,z0,o){const {THREE}=T3;const L=wallLen(w);if(L<1)return;const ang=Math.atan2(w.y2-w.y1,w.x2-w.x1);
 const wg=new THREE.Group();wg.position.set(w.x1/100,z0/100,w.y1/100);wg.rotation.y=-ang;g.add(wg);
 const fh=fl.h||250;let H=w.h||fh;if(w.slope)H=Math.min(H,w.slope.knee??100);const cap=o.half?Math.min(H,110):H;
 const t=w.t,e=t/2-0.1,WM=wallMats();
 const ops=fl.openings.filter(x=>x.wallId===w.id).map(x=>({...x,a:x.d-x.w/2,b:x.d+x.w/2})).sort((p,q)=>p.a-q.a);
 let cur=-e;const piece=(a,b,z1,z2)=>{if(b-a<0.1||z2-z1<0.1)return;addBox(wg,(a+b)/2,0,(z1+z2)/2,b-a,z2-z1,t,WM);};
 for(const op of ops){const a=Math.max(op.a,cur),b=op.b;if(b<=a)continue;if(a>cur)piece(cur,a,0,cap);
  const sill=op.type==='window'?(op.sill||0):0,top=sill+(op.oh||201);
  piece(a,b,0,Math.min(sill,cap));if(top<cap)piece(a,b,top,cap);
  if(op.type==='window'&&sill<cap)win3D(wg,op,sill,Math.min(top,cap));
  if(op.type==='door')door3D(wg,op,t,Math.min(op.oh||201,cap));
  cur=b;}
 piece(cur,L+e,0,cap);
 if(w.slope&&!o.half)slope3D(wg,w,L,e,fh);}
function win3D(wg,op,sill,top){const F5='#f8fafc',h=top-sill;if(h<2)return;
 addBox(wg,op.d,0,(sill+top)/2,op.w-8,h-8,2,mat('GLASS'));
 addBox(wg,op.d,0,sill+2.5,op.w,5,8,mat(F5));addBox(wg,op.d,0,top-2.5,op.w,5,8,mat(F5));
 addBox(wg,op.a+2.5,0,(sill+top)/2,5,h,8,mat(F5));addBox(wg,op.b-2.5,0,(sill+top)/2,5,h,8,mat(F5));
 if(op.w>=110)addBox(wg,op.d,0,(sill+top)/2,5,h,8,mat(F5));}
function door3D(wg,op,t,h){const {THREE}=T3;const sd=op.side||1,dirS=op.flip?-1:1,hx=op.flip?op.b:op.a;
 const pv=new THREE.Group();pv.position.set(hx/100,0,sd*t/2/100);pv.rotation.y=-sd*dirS*(80*Math.PI/180);wg.add(pv);
 addBox(pv,dirS*(op.w-2)/2,sd*2,h/2,op.w-2,h-1,4,mat('#d4a373'));}
function slope3D(wg,w,L,e,fh){const s=w.slope.side||1,K=w.slope.knee??100,a=(w.slope.pitch||45)*Math.PI/180;if(K>=fh)return;
 const r=(fh-K)/Math.tan(a),ls=Math.hypot(r,fh-K);const m=addBox(wg,L/2,s*(w.t/2+r/2),(K+fh)/2+4,L+2*e,8,ls,mat('#f7f5f2'));m.rotation.x=-s*Math.atan2(fh-K,r);}
function roof3D(g,fl,z0){const R=fl.roof;if(!R||R.type==='none')return;const b=wallOuterBBox(fl);if(!b)return;const {THREE}=T3;
 const eave=z0+(R.eave??(fl.h||250)),ov=R.ov??40,p=clamp(R.pitch||35,1,75)*Math.PI/180,rot=R.dir==='y';
 const len=rot?b.h:b.w,span=rot?b.w:b.h;const rg=new THREE.Group();rg.position.set(b.cx/100,0,b.cy/100);rg.rotation.y=rot?Math.PI/2:0;g.add(rg);
 const RM=mat('#a64b2a'),GM=mat('#f4f3f0');
 const tri=(pts,x)=>{const sh=new THREE.Shape(pts.map(q=>new THREE.Vector2(q[0]/100,q[1]/100)));const geo=new THREE.ExtrudeGeometry(sh,{depth:.24,bevelEnabled:false});const m=new THREE.Mesh(geo,GM);m.rotation.y=-Math.PI/2;m.position.set(x/100,eave/100,0);m.castShadow=m.receiveShadow=true;rg.add(m);};
 if(R.type==='flat'){addBox(rg,0,0,eave+10,len+2*ov,20,span+2*ov,mat('#64748b'));return;}
 if(R.type==='gable'){const half=span/2,rise=half*Math.tan(p),top=eave+rise,run=half+ov,ls=run/Math.cos(p);
  for(const s of[-1,1]){const m=addBox(rg,0,s*run/2,top-run*Math.tan(p)/2+6,len+2*ov,12,ls,RM);m.rotation.x=s*p;}
  const pts=[[-half,0],[half,0],[0,rise]];tri(pts,len/2);tri(pts,-len/2+24);return;}
 if(R.type==='shed'){const rise=span*Math.tan(p),run=span+2*ov,ls=run/Math.cos(p);const m=addBox(rg,0,0,eave+rise/2+6,len+2*ov,12,ls,RM);m.rotation.x=-p;
  const pts=[[-span/2,0],[span/2,0],[span/2,rise]];tri(pts,len/2);tri(pts,-len/2+24);addBox(rg,0,span/2-12,eave+rise/2,len,rise,24,GM);}}
function buildFloor3D(g,fl,z0,o){const {THREE}=T3;const fh=fl.h||250,slab=fl.slab??20,b=wallOuterBBox(fl);
 if(b)addBox(g,b.cx,b.cy,z0-slab/2,b.w,slab,b.h,mat('#d6d3d1'));
 for(const r of fl.rooms){if(r.pts.length<3)continue;const sh=new THREE.Shape(r.pts.map(p=>new THREE.Vector2(p.x/100,-p.y/100)));const geo=new THREE.ShapeGeometry(sh);geo.rotateX(-Math.PI/2);
  const m=new THREE.Mesh(geo,mat(r.color));m.position.y=(z0+0.4)/100;m.receiveShadow=true;g.add(m);}
 for(const w of fl.walls)wall3D(g,fl,w,z0,o);
 for(const it of fl.items){const ig=new THREE.Group();ig.position.set(it.x/100,(z0+(it.z||0))/100,it.y/100);ig.rotation.y=-(it.rot||0)*Math.PI/180;g.add(ig);
  for(const p of parts(it.kind,it.w,it.h,it.hz||100)){if(p.t==='b')addBox(ig,p.x,p.y,p.z+p.h/2,p.w,p.h,p.d,mat(p.c));else if(p.t==='c')addCyl(ig,p.x,p.y,p.z,p.r,p.h,mat(p.c));else addSph(ig,p.x,p.y,p.z,p.r,mat(p.c));}}
 if(o.roof)roof3D(g,fl,z0);}
function build3D(refit){if(!T3)return;const {THREE,scene}=T3;
 if(T3.group){scene.remove(T3.group);T3.group.traverse(x=>{if(x.geometry)x.geometry.dispose();});}
 const g=new THREE.Group();T3.group=g;scene.add(g);
 const house=v3.mode==='house',elev=[];let z=0;doc.floors.forEach((f,i)=>{elev[i]=z;z+=(f.h||250)+(f.slab??20);});
 const idx=house?doc.floors.map((_,i)=>i):[doc.cur],base=house?0:elev[doc.cur];let bb=null,top=0;
 idx.forEach(i=>{const fl=doc.floors[i],z0=elev[i]-base;buildFloor3D(g,fl,z0,{half:v3.half,roof:house&&v3.roof});
  const b=wallOuterBBox(fl)||(()=>{const p=planBBox(fl);return p?{minX:p.minX,minY:p.minY,maxX:p.maxX,maxY:p.maxY}:null;})();
  if(b){bb=bb?{minX:Math.min(bb.minX,b.minX),minY:Math.min(bb.minY,b.minY),maxX:Math.max(bb.maxX,b.maxX),maxY:Math.max(bb.maxY,b.maxY)}:{...b};}top=Math.max(top,z0+(fl.h||250));});
 if(!bb){msg3d('Noch nichts zu sehen – zeichnen Sie zuerst Wände im 2D-Plan.');bb={minX:0,minY:0,maxX:1000,maxY:800};}else msg3d('');
 const cx=(bb.minX+bb.maxX)/200,cy=(bb.minY+bb.maxY)/200,R=Math.max(bb.maxX-bb.minX,bb.maxY-bb.minY,300)/100;
 const gr=new THREE.Mesh(new THREE.PlaneGeometry(R*30,R*30),mat('#dfe5ec'));gr.rotation.x=-Math.PI/2;gr.position.set(cx,-(doc.floors[0].slab??20)/100-0.002,cy);gr.receiveShadow=true;g.add(gr);
 const s=T3.sun;s.position.set(cx+R*0.8,R*1.6+top/100,cy+R*0.5);s.target.position.set(cx,0,cy);const sc=s.shadow.camera;sc.left=-R*1.2;sc.right=R*1.2;sc.top=R*1.2;sc.bottom=-R*1.2;sc.near=0.5;sc.far=R*6+top/50;sc.updateProjectionMatrix();
 T3.center={cx,cy,R,top:top/100};
 if(refit||!T3.fitted){reset3D();T3.fitted=true;}}
function reset3D(){if(!T3||!T3.center)return;resize3D();const {cx,cy,top}=T3.center,c=T3.camera,R=T3.center.R*clamp(1.25/Math.min(1.25,c.aspect||1),1,2.6);c.position.set(cx+R*0.75,R*1.05+top,cy+R*1.15);T3.controls.target.set(cx,top*0.25,cy);T3.controls.update();}
function save3DImage(){if(!T3)return;T3.renderer.render(T3.scene,T3.camera);T3.renderer.domElement.toBlob(b=>{download(b,safe(doc.name)+' - 3D.png');toast('3D-Bild gespeichert');});}
$('#seg3d').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;v3.mode=b.dataset.m3;document.querySelectorAll('#seg3d button').forEach(x=>x.classList.toggle('on',x===b));build3D(true);});
$('#o3half').addEventListener('change',e=>{v3.half=e.target.checked;build3D(false);});
$('#o3roof').addEventListener('change',e=>{v3.roof=e.target.checked;build3D(false);});
$('#o3reset').addEventListener('click',reset3D);
$('#o3png').addEventListener('click',save3DImage);
$('#viewSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setView(b.dataset.view);});

