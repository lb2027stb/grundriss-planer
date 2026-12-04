/* ======================= Dokument ======================= */
function newFloor(name){return{id:uid(),name,h:250,slab:20,roof:{type:'none',pitch:35,dir:'x',ov:40,eave:null},walls:[],rooms:[],openings:[],items:[],texts:[],dims:[],bg:null};}
function newDoc(){return normalizeDoc({version:2,name:'Mein Grundriss',grid:10,floors:[newFloor('Erdgeschoss')],cur:0});}
function opDefaults(o){if(o.oh==null)o.oh=o.type==='window'?(o.w>=200?210:135):201;if(o.type==='window'&&o.sill==null)o.sill=o.w>=200?0:90;return o;}
function normalizeDoc(d){
 d.opts=Object.assign({wallT:24,autoWalls:true,doorW:88.5,winW:120,openW:100,snapGrid:true,snapObj:true,showGrid:true,showDims:true,showBelow:true,autoDims:false},d.opts||{});
 d.id=d.id||uid(); d.meta=Object.assign({addr:'',client:'',author:'',north:0,showNorth:false},d.meta||{}); d.images=d.images||{}; d.grid=d.grid||10; d.name=d.name||'Mein Grundriss';
 if(!Array.isArray(d.floors)||!d.floors.length) d.floors=[newFloor('Erdgeschoss')];
 d.floors.forEach(f=>{['walls','rooms','openings','items','texts','dims'].forEach(k=>{if(!Array.isArray(f[k]))f[k]=[];});if(f.bg===undefined)f.bg=null;f.id=f.id||uid();
  f.h=f.h||250;f.slab=f.slab??20;f.roof=Object.assign({type:'none',pitch:35,dir:'x',ov:40,eave:null},f.roof||{});
  f.openings.forEach(opDefaults);f.items.forEach(it=>{if(it.hz==null)it.hz=H3[it.kind]||100;if(it.z==null)it.z=0;});});
 d.cur=clamp(d.cur|0,0,d.floors.length-1); return d;
}
let doc=newDoc();
const F=()=>doc.floors[doc.cur];
const setFloor=fl=>{doc.floors[doc.cur]=fl;};
const COLL={wall:'walls',room:'rooms',opening:'openings',item:'items',text:'texts',dim:'dims'};
let sel=null, msel=[], activeH=null, multiMode=false, tool='select', drag=null, draft=null, mouse=null, mods={shiftKey:false,altKey:false};
let lenBuf='', placeKind=null, placeRot=0, spaceDown=false, pendingSnap=null, touchMode=false, mode3d=false;
let view={x:0,y:0,s:0.5};
function getSel(){if(!sel)return null;if(sel.type==='bg')return F().bg||null;const c=COLL[sel.type];return c?F()[c].find(o=>o.id===sel.id)||null:null;}
function getObj(s,fl=F()){if(s.type==='bg')return fl.bg;const c=COLL[s.type];return c?fl[c].find(o=>o.id===s.id):null;}
const wallById=(fl,id)=>fl.walls.find(w=>w.id===id);
const selList=()=>msel.length?msel:(sel?[sel]:[]);
const isSel=(type,id)=>selList().some(s=>s.type===type&&s.id===id);
function setSelection(list){const seen=new Set();list=list.filter(s=>{const k=s.type+':'+s.id;if(seen.has(k)||!getObj(s))return false;seen.add(k);return true;});
 if(!list.length){sel=null;msel=[];}else if(list.length===1){sel={type:list[0].type,id:list[0].id};msel=[];}else{sel=null;msel=list.map(s=>({type:s.type,id:s.id}));}
 activeH=null;renderProps();renderOverlay();updateAreas();}
function toggleSel(s){const l=selList().slice();const i=l.findIndex(x=>x.type===s.type&&x.id===s.id);if(i>=0)l.splice(i,1);else l.push(s);setSelection(l);}

