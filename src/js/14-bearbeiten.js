/* ======================= Bearbeiten ======================= */
function deleteSel(){const l=selList();if(!l.length)return;pushUndo();const fl=F();
 for(const s of l){if(s.type==='bg'){fl.bg=null;continue;}const c=COLL[s.type];fl[c]=fl[c].filter(x=>x.id!==s.id);if(s.type==='wall')fl.openings=fl.openings.filter(x=>x.wallId!==s.id);}
 sel=null;msel=[];activeH=null;commit();renderProps();}
function rotateSel(deg){const o=getSel();if(!o||sel.type!=='item')return;pushUndo();o.rot=(((o.rot||0)+deg)%360+360)%360;commit();renderProps();}
function duplicateSel(){const l=selList().filter(s=>s.type!=='bg');if(!l.length)return;pushUndo();const fl=F(),D={x:50,y:50},wmap=new Map(),out=[];
 l.filter(s=>s.type==='wall').forEach(s=>{const w=clone(getObj(s));const nid=uid();wmap.set(w.id,nid);w.id=nid;w.x1+=D.x;w.x2+=D.x;w.y1+=D.y;w.y2+=D.y;fl.walls.push(w);out.push({type:'wall',id:nid});});
 fl.openings.filter(o=>wmap.has(o.wallId)).forEach(o=>{const c=clone(o);c.id=uid();c.wallId=wmap.get(o.wallId);fl.openings.push(c);});
 l.filter(s=>s.type!=='wall').forEach(s=>{const o=getObj(s);if(!o)return;const c=clone(o);c.id=uid();
  if(s.type==='room'){c.pts=c.pts.map(p=>({x:p.x+D.x,y:p.y+D.y}));if(c.seed)c.seed={x:c.seed.x+D.x,y:c.seed.y+D.y};if(l.length===1)c.name+=' (Kopie)';}
  else if(s.type==='dim'){c.x1+=D.x;c.y1+=D.y;c.x2+=D.x;c.y2+=D.y;}
  else if(s.type==='opening'){if(wmap.has(o.wallId))return;c.d+=40;}
  else{c.x+=D.x;c.y+=D.y;}
  fl[COLL[s.type]].push(c);out.push({type:s.type,id:c.id});});
 commit();setSelection(out);}
// Pfeiltasten: aktiver Punkt → nur dieser Punkt; sonst ganzes Element / ganze Auswahl
function arrowMove(dx,dy){const D={x:dx,y:dy};
 if(msel.length){pushUndo();setFloor(opGroup(F(),msel,D));commit();renderProps();return;}
 const o=getSel();if(!o)return;
 if(sel.type==='room'){let fl=null;
  if(activeH){const i=+activeH.slice(1);if(activeH[0]==='e'){const g=edgeGeom(o,i),a=dx*g.nrm.x+dy*g.nrm.y;if(Math.abs(a)<1e-9){toast('Diese Kante lässt sich nur quer zu ihrer Richtung verschieben');return;}fl=opEdges(F(),o.id,[{i,a}]);}
   else fl=o.free?opFreeVertex(F(),o.id,i,D):opCorner(F(),o.id,i,D,false);}
  else fl=opRoomMove(F(),o.id,D);
  if(fl&&roomValid(fl,o.id)){pushUndo();setFloor(fl);commit();renderProps();}return;}
 if(sel.type==='wall'){pushUndo();
  if(activeH==='1'||activeH==='2'){const j=joinedEnds(o,activeH),rooms=attachedRooms(F(),[o.id,...j.map(x=>x.w.id)]);const nx=r1(o['x'+activeH]+dx),ny=r1(o['y'+activeH]+dy);o['x'+activeH]=nx;o['y'+activeH]=ny;j.forEach(x=>{x.w['x'+x.e]=nx;x.w['y'+x.e]=ny;});redetectRooms(rooms);}
  else{const u=wdir(o),n={x:-u.y,y:u.x},a=dx*n.x+dy*n.y;if(Math.abs(a)<1e-9){undoStack.pop();toast('Wände werden quer zu ihrer Richtung verschoben');return;}setFloor(opWallMove(F(),o.id,{x:n.x*a,y:n.y*a}));}
  commit();renderProps();return;}
 pushUndo();
 switch(sel.type){case 'item':case 'text':case 'bg':o.x+=dx;o.y+=dy;break;
  case 'dim':if(activeH){o['x'+activeH]+=dx;o['y'+activeH]+=dy;}else{o.x1+=dx;o.x2+=dx;o.y1+=dy;o.y2+=dy;}break;
  case 'opening':{const w=wallById(F(),o.wallId);if(w){const u=wdir(w);o.d+=dx*u.x+dy*u.y;}break;}}
 commit();renderProps();}
function calibrate(a,b){const bg=F().bg;if(!bg)return;const meas=Math.hypot(b.x-a.x,b.y-a.y);if(meas<5){toast('Punkte liegen zu nah beieinander');return;}
 const v=prompt('Wie lang ist die markierte Strecke in Wirklichkeit (in Metern)?','5,00');if(v==null)return;const real=parseNum(v)*100;if(!(real>0)){toast('Ungültige Eingabe');return;}
 pushUndo();const f=real/meas;bg.x=a.x+(bg.x-a.x)*f;bg.y=a.y+(bg.y-a.y)*f;bg.w*=f;commit();fitView();renderProps();toast('Maßstab der Vorlage angepasst ✓');}

