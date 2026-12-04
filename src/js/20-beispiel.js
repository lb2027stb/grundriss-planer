/* ======================= Beispiel ======================= */
function buildSample(){
 const d=newDoc();d.name='Beispielwohnung';const fl=d.floors[0];
 const W=(x1,y1,x2,y2,t)=>{const w={id:uid(),x1,y1,x2,y2,t};fl.walls.push(w);return w;};
 const top=W(0,0,1000,0,36.5),right=W(1000,0,1000,800,36.5),bottom=W(1000,800,0,800,36.5),left=W(0,800,0,0,36.5);
 const A=W(550,0,550,800,24),B=W(0,450,550,450,11.5),C=W(550,300,1000,300,11.5),D=W(550,600,1000,600,11.5),E=W(780,600,780,800,11.5);
 const O=(type,w,dd,ww,side=1,flip=false)=>fl.openings.push(opDefaults({id:uid(),type,wallId:w.id,d:dd,w:ww,side,flip}));
 O('door',right,425,101,1);O('door',A,380,88.5,1);O('door',A,525,88.5,1,true);O('door',C,150,88.5,-1);O('door',D,110,76,1);O('door',D,330,88.5,1,true);O('opening',B,275,120);
 O('window',top,150,120);O('window',top,400,120);O('window',top,775,150);O('window',left,175,100);O('window',left,575,150);
 O('window',bottom,110,100);O('window',bottom,335,60);O('window',bottom,725,120);O('window',right,150,100);
 const rooms=[['Wohnzimmer',250,200,1],['Küche',250,650,0],['Schlafzimmer',775,150,2],['Flur',775,450,9],['Bad',665,700,8],['Arbeitszimmer',890,700,4]];
 rooms.forEach(([n,x,y,c])=>{const r=detectRoom({x,y},fl.walls);if(r.pts)fl.rooms.push({id:uid(),name:n,pts:r.pts,seed:{x,y},color:PALETTE[c],factor:100,free:false});});
 const I=(kind,x,y,rot=0,w,h)=>{const k=KIND[kind];fl.items.push({id:uid(),kind,label:k.name,x,y,w:w||k.w,h:h||k.h,rot,hz:H3[kind]||100,z:0});};
 I('sofa',200,395,180);I('couchtisch',200,280);I('tv',200,41);I('essgruppe',430,185);I('pflanze',505,410);
 I('kuechenzeile',49,625,270);I('tisch_rund',330,650);
 I('bett2',775,120);I('nachttisch',655,40);I('nachttisch',895,40);I('schrank',870,264,180);
 I('badewanne',650,744,180);I('wc',744,650,90);I('waschbecken',585,650,270);
 I('bett1',885,730,90,90,190);
 fl.texts.push({id:uid(),x:1110,y:430,text:'Eingang',size:24});
 fl.roof={type:'gable',pitch:35,dir:'x',ov:40,eave:null};
 return d;}

