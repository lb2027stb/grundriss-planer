/* ======================= Undo / Speichern ======================= */
let undoStack=[],redoStack=[];
const snapshot=()=>JSON.stringify(doc,(k,v)=>k==='images'?undefined:v);
function restore(s){const imgs=doc.images;doc=normalizeDoc(JSON.parse(s));doc.images=imgs;}
function pushUndo(){undoStack.push(snapshot());if(undoStack.length>200)undoStack.shift();redoStack=[];}
function undo(){if(!undoStack.length)return toast('Nichts rückgängig zu machen');redoStack.push(snapshot());restore(undoStack.pop());sel=null;msel=[];draft=null;refreshAll();}
function redo(){if(!redoStack.length)return;undoStack.push(snapshot());restore(redoStack.pop());sel=null;msel=[];draft=null;refreshAll();}
let saveT=null;
function save(){clearTimeout(saveT);saveT=setTimeout(()=>persistNow(),400);}
function commit(){clampOpenings();renderContent();renderOverlay();updateAreas();save();schedule3D();}
function clampOpenings(){const fl=F();fl.openings=fl.openings.filter(o=>wallById(fl,o.wallId));fl.openings.forEach(o=>{const L=wallLen(wallById(fl,o.wallId));o.w=Math.min(o.w,Math.max(10,L-2));o.d=clamp(o.d,o.w/2,Math.max(o.w/2,L-o.w/2));});}

