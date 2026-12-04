/* ======================= Kennzahlen (DIN 277, Näherung) ======================= */
// Brutto-Grundfläche = von den Außenkanten der Wände umschlossene Fläche (Rasterverfahren, ±0,1 m²)
const fpCache=new Map();
function floorFootprint(fl){const ws=fl.walls.filter(w=>wallLen(w)>=1);if(!ws.length)return 0;
 const key=ws.map(w=>[w.x1,w.y1,w.x2,w.y2,w.t].join(',')).join(';');const hit=fpCache.get(fl.id);if(hit&&hit.key===key)return hit.v;
 let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
 for(const w of ws)for(const [x,y] of[[w.x1,w.y1],[w.x2,w.y2]]){minX=Math.min(minX,x-w.t);minY=Math.min(minY,y-w.t);maxX=Math.max(maxX,x+w.t);maxY=Math.max(maxY,y+w.t);}
 let res=2;while((maxX-minX)*(maxY-minY)/(res*res)>3e6)res*=1.5;
 const ox=minX-res*2,oy=minY-res*2,W=Math.ceil((maxX-minX)/res)+5,H=Math.ceil((maxY-minY)/res)+5;
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');c.lineCap='square';c.strokeStyle='#000';
 for(const w of ws){c.lineWidth=Math.max(1,w.t/res);c.beginPath();c.moveTo((w.x1-ox)/res,(w.y1-oy)/res);c.lineTo((w.x2-ox)/res,(w.y2-oy)/res);c.stroke();}
 const d=c.getImageData(0,0,W,H).data,out=new Uint8Array(W*H),stk=[0];out[0]=1;
 while(stk.length){const i=stk.pop(),x=i%W,y=(i/W)|0;for(const n of[x>0?i-1:-1,x<W-1?i+1:-1,y>0?i-W:-1,y<H-1?i+W:-1])if(n>=0&&!out[n]&&d[n*4+3]<=110){out[n]=1;stk.push(n);}}
 let cnt=0;for(let i=0;i<W*H;i++)if(!out[i])cnt++;
 const v=cnt*res*res/10000;fpCache.set(fl.id,{key,v});return v;}
function kennzahlen(fl){const {gs,ws}=sums(fl),bgf=floorFootprint(fl),gh=((fl.h||250)+(fl.slab??20))/100;
 return{bgf,nrf:gs,kgf:Math.max(0,bgf-gs),wfl:ws,bri:bgf*gh};}
function kennzahlenAll(){const t={bgf:0,nrf:0,kgf:0,wfl:0,bri:0};doc.floors.forEach(f=>{const k=kennzahlen(f);for(const x in t)t[x]+=k[x];});return t;}
// Wand-, Fenster- und Bodenflächen eines Raumes (Wände volle Raumhöhe, Dachschrägen nicht berücksichtigt)
function roomSurfaces(fl,r){const h=fl.h||250;let per=0,open=0,win=0;const seen=new Set();
 for(let i=0;i<r.pts.length;i++){const g=edgeGeom(r,i);per+=g.L;
  for(const a of edgeWalls(fl,r,i)){const W=a.w,u=wdir(W);
   for(const o of fl.openings){if(o.wallId!==W.id||seen.has(o.id))continue;const C={x:W.x1+u.x*o.d,y:W.y1+u.y*o.d};const t=(C.x-g.P.x)*g.u.x+(C.y-g.P.y)*g.u.y;if(t<-1||t>g.L+1)continue;
    seen.add(o.id);const A=o.w*Math.min(o.oh||0,h)/10000;open+=A;if(o.type==='window')win+=A;}}}
 const floor=polyArea(r.pts);return{per:per/100,wall:Math.max(0,per*h/10000-open),open,win,floor,ratio:floor>0?win/floor:0};}

/* ======================= Automatische Außenbemaßung (Maßketten) ======================= */
function autoDimsMarkup(fl){const ws=fl.walls.filter(w=>wallLen(w)>=1);if(!ws.length)return'';const B=wallOuterBBox(fl);if(!B)return'';
 const sides=[{hor:true,at:B.minY,face:w=>Math.min(w.y1,w.y2)-w.t/2,sg:-1},{hor:true,at:B.maxY,face:w=>Math.max(w.y1,w.y2)+w.t/2,sg:1},
  {hor:false,at:B.minX,face:w=>Math.min(w.x1,w.x2)-w.t/2,sg:1},{hor:false,at:B.maxX,face:w=>Math.max(w.x1,w.x2)+w.t/2,sg:-1}];
 let s='';
 for(const S of sides){const lo=S.hor?B.minX:B.minY,hi=S.hor?B.maxX:B.maxY,pts=[lo,hi];
  for(const w of ws){const isH=Math.abs(w.y1-w.y2)<0.5,isV=Math.abs(w.x1-w.x2)<0.5;if(S.hor?!isH:!isV)continue;if(Math.abs(S.face(w)-S.at)>2)continue;
   const a=S.hor?Math.min(w.x1,w.x2):Math.min(w.y1,w.y2),b=S.hor?Math.max(w.x1,w.x2):Math.max(w.y1,w.y2);pts.push(a-w.t/2,b+w.t/2);
   const u=wdir(w);for(const o of fl.openings){if(o.wallId!==w.id)continue;const c=(S.hor?w.x1+u.x*o.d:w.y1+u.y*o.d);pts.push(c-o.w/2,c+o.w/2);}}
  const P=[...new Set(pts.map(v=>Math.round(clamp(v,lo,hi)*10)/10))].sort((x,y)=>x-y).filter((v,i,a)=>!i||v-a[i-1]>=1);
  const mk=(a,b,off)=>S.hor?{x1:a,y1:S.at,x2:b,y2:S.at,off}:{x1:S.at,y1:a,x2:S.at,y2:b,off};
  if(P.length>2)for(let i=0;i<P.length-1;i++)if(P[i+1]-P[i]>=5)s+=dimMarkup(mk(P[i],P[i+1],S.sg*45));
  s+=dimMarkup(mk(lo,hi,S.sg*(P.length>2?85:45)));}
 return`<g pointer-events="none" class="autodims">${s}</g>`;}

/* ======================= Nordpfeil ======================= */
function northMarkup(cx,cy,r,ang){return`<g transform="translate(${cx} ${cy}) rotate(${ang||0})"><circle r="${r}" fill="#fff" stroke="#111" stroke-width="${r*.05}"/>`+
 `<path d="M0 ${-r*.85}L${r*.32} ${r*.55}L0 ${r*.3}L${-r*.32} ${r*.55}Z" fill="#111"/><path d="M0 ${-r*.85}L${-r*.32} ${r*.55}L0 ${r*.3}Z" fill="#fff" stroke="#111" stroke-width="${r*.04}"/>`+
 `<text x="0" y="${-r*1.12}" font-size="${r*.62}" font-weight="700" text-anchor="middle" fill="#111" transform="rotate(${-(ang||0)} 0 ${-r*1.3})">N</text></g>`;}
function renderNorth(){const el=$('#northbox');if(!el)return;const m=doc.meta;if(!m.showNorth){el.style.display='none';return;}
 el.style.display='block';el.innerHTML=`<svg viewBox="-40 -48 80 90" width="56" height="62">${northMarkup(0,0,26,m.north)}</svg>`;}

/* ======================= Tabelle für Excel (CSV) ======================= */
function exportCSV(){const n=v=>fmt(v),q=v=>`"${String(v??'').replace(/"/g,'""')}"`,rows=[];
 const m=doc.meta;rows.push([q('Flächenaufstellung'),q(doc.name)]);if(m.addr)rows.push([q('Objekt'),q(m.addr)]);if(m.client)rows.push([q('Bauherr'),q(m.client)]);if(m.author)rows.push([q('Bearbeiter'),q(m.author)]);
 rows.push([q('Stand'),q(new Date().toLocaleDateString('de-DE'))],[]);
 rows.push(['Etage','Raum','Grundfläche m²','Anrechnung %','Minderung Dachschräge m²','Wohnfläche m²','Umfang m','Wandfläche m²','Fensterfläche m²','Belichtung %'].map(q));
 let tg=0,tw=0;
 doc.floors.forEach(fl=>{if(!fl.rooms.length)return;let g=0,w=0;
  fl.rooms.forEach(r=>{const W=roomWfl(fl,r),S=roomSurfaces(fl,r);g+=W.area;w+=W.wfl;rows.push([q(fl.name),q(r.name),n(W.area),r.factor??100,n(W.red),n(W.wfl),n(S.per),n(S.wall),n(S.win),fmt(S.ratio*100,1)]);});
  rows.push([q(fl.name),q('Summe Etage'),n(g),'','',n(w)]);tg+=g;tw+=w;});
 rows.push([q('Gesamt'),'',n(tg),'','',n(tw)],[]);
 rows.push(['Kennzahlen (DIN 277, Näherung)','Etage','BGF m²','NRF m²','KGF m²','Wohnfläche m²','BRI m³'].map(q));
 doc.floors.forEach(fl=>{const k=kennzahlen(fl);rows.push(['',q(fl.name),n(k.bgf),n(k.nrf),n(k.kgf),n(k.wfl),n(k.bri)]);});
 const t=kennzahlenAll();rows.push(['',q('Gesamt'),n(t.bgf),n(t.nrf),n(t.kgf),n(t.wfl),n(t.bri)]);
 download(new Blob(['﻿'+rows.map(r=>r.join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}),safe(doc.name)+' - Flächen.csv');toast('Tabelle für Excel gespeichert');}

/* ======================= Kopieren / Einfügen (auch zwischen Etagen und Projekten) ======================= */
let clip=null;
function copySel(cut){const l=selList().filter(s=>s.type!=='bg'&&s.type!=='opening');if(!l.length){toast('Bitte zuerst Elemente auswählen');return;}const fl=F();
 const walls=l.filter(s=>s.type==='wall').map(s=>clone(getObj(s))).filter(Boolean),wids=new Set(walls.map(w=>w.id));
 clip={floor:fl.id,walls,openings:fl.openings.filter(o=>wids.has(o.wallId)).map(clone),other:l.filter(s=>s.type!=='wall').map(s=>({type:s.type,o:clone(getObj(s))})).filter(x=>x.o),k:cut?-1:0};
 if(cut)deleteSel();renderProps();toast(`${l.length} ${l.length===1?'Element':'Elemente'} ${cut?'ausgeschnitten':'kopiert'} – mit Strg+V oder „Einfügen“ einsetzen (auch in anderer Etage)`,3500);}
function pasteClip(){if(!clip){toast('Die Zwischenablage ist leer');return;}pushUndo();const fl=F();
 let off=0;if(clip.floor===fl.id){clip.k++;off=clip.k*50;}const D={x:off,y:off},wmap=new Map(),out=[];
 clip.walls.forEach(w0=>{const w=clone(w0),nid=uid();wmap.set(w.id,nid);w.id=nid;w.x1+=D.x;w.x2+=D.x;w.y1+=D.y;w.y2+=D.y;fl.walls.push(w);out.push({type:'wall',id:nid});});
 clip.openings.forEach(o0=>{const o=clone(o0);o.id=uid();o.wallId=wmap.get(o.wallId);fl.openings.push(o);});
 clip.other.forEach(({type,o:o0})=>{const c=clone(o0);c.id=uid();
  if(type==='room'){c.pts=c.pts.map(p=>({x:p.x+D.x,y:p.y+D.y}));if(c.seed)c.seed={x:c.seed.x+D.x,y:c.seed.y+D.y};}
  else if(type==='dim'){c.x1+=D.x;c.y1+=D.y;c.x2+=D.x;c.y2+=D.y;}else{c.x+=D.x;c.y+=D.y;}
  fl[COLL[type]].push(c);out.push({type,id:c.id});});
 if(tool!=='select')setTool('select');commit();setSelection(out);toast(`${out.length} ${out.length===1?'Element':'Elemente'} eingefügt`);}

/* ======================= PDF als Vorlage ======================= */
const PDFJS='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/';
async function loadPdfAsImage(file){let lib;
 try{lib=await import(PDFJS+'pdf.min.mjs');}catch(e){throw new Error('Zum Einlesen einer PDF wird eine Internetverbindung benötigt. Alternativ die PDF-Seite als Bild (PNG/JPG) speichern und als Bild laden.');}
 lib.GlobalWorkerOptions.workerSrc=PDFJS+'pdf.worker.min.mjs';
 const pdf=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;let n=1;
 if(pdf.numPages>1){const a=prompt(`Die PDF hat ${pdf.numPages} Seiten. Welche Seite soll als Vorlage dienen?`,'1');if(a===null)throw new Error('Abgebrochen');n=clamp(parseInt(a,10)||1,1,pdf.numPages);}
 const page=await pdf.getPage(n),v0=page.getViewport({scale:1}),k=Math.min(5,2400/Math.max(v0.width,v0.height)),v=page.getViewport({scale:k});
 const c=document.createElement('canvas');c.width=Math.round(v.width);c.height=Math.round(v.height);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);
 await page.render({canvasContext:g,viewport:v}).promise;return{url:c.toDataURL('image/jpeg',0.88),w:c.width,h:c.height};}

/* ======================= Eigene Möbel-Vorlagen ======================= */
const UKEY='grundriss-planer-vorlagen';
function userTpl(){try{return JSON.parse(localStorage.getItem(UKEY)||'[]');}catch(e){return[];}}
function setUserTpl(l){try{localStorage.setItem(UKEY,JSON.stringify(l));}catch(e){toast('Vorlage konnte nicht gespeichert werden');}renderLib();}
function registerUserTpl(){Object.keys(KIND).forEach(k=>{if(k.startsWith('u_'))delete KIND[k];});userTpl().forEach(t=>{if(KIND[t.base]||t.base)KIND['u_'+t.id]={name:t.name,w:t.w,h:t.h,base:t.base,hz:t.hz,z:t.z};});}
function saveAsTemplate(o){const name=prompt('Name der eigenen Vorlage:',o.label||KIND[o.kind]?.name||'Objekt');if(!name||!name.trim())return;
 setUserTpl(userTpl().concat({id:uid(),name:name.trim(),base:o.kind,w:o.w,h:o.h,hz:o.hz,z:o.z||0}));$('#dLib').open=true;toast(`Vorlage „${name.trim()}“ gespeichert – zu finden unter „Möbel & Einrichtung“`);}
function libTile(k,n,w,h,base,delId){const p=Math.max(w,h)*.08;
 return`<div class="ci" draggable="true" data-k="${k}" title="${esc(n)} (${fmtN(w)} × ${fmtN(h)} cm) – anklicken oder auf den Plan ziehen"><svg viewBox="${-w/2-p} ${-h/2-p} ${w+2*p} ${h+2*p}">${shape(base,w,h)}</svg>${esc(n)}${delId?`<button class="cdel" data-del="${delId}" title="Vorlage löschen">×</button>`:''}</div>`;}
function renderLib(){registerUserTpl();const u=userTpl();
 $('#lib').innerHTML=(u.length?`<h5>Eigene Vorlagen</h5><div class="cg">`+u.map(t=>libTile('u_'+t.id,t.name,t.w,t.h,t.base,t.id)).join('')+'</div>':'')+
  CAT.map(c=>`<h5>${c.g}</h5><div class="cg">`+c.items.map(([k,n,w,h])=>libTile(k,n,w,h,k)).join('')+'</div>').join('')+
  (u.length?'':`<p class="tip">Tipp: Ein angepasstes Möbel (Größe, Bezeichnung) lässt sich in seinen Eigenschaften mit „Als Vorlage speichern“ hier ablegen.</p>`);}
