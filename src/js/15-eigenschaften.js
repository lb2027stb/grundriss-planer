/* ======================= Eigenschaften ======================= */
function inp(label,k,v,{suffix='',list='',live=false,ph=''}={}){return`<label class="f"><span>${label}</span><div class="iw"><input type="text" data-k="${k}" value="${esc(v)}" ${ph?`placeholder="${esc(ph)}"`:''} ${list?`list="${list}"`:''} ${live?'data-live':''} ${suffix?'inputmode="decimal" style="padding-right:34px"':''}>${suffix?`<em>${suffix}</em>`:''}</div></label>`;}
function selF(label,k,v,list,custom=true){const has=list.some(([n])=>String(n)===String(v)||Math.abs(n-v)<0.01);return`<label class="f"><span>${label}</span><select data-k="${k}">${list.map(([n,l])=>`<option value="${n}" ${String(n)===String(v)||Math.abs(n-v)<0.01?'selected':''}>${l}</option>`).join('')}${!has&&custom?`<option selected value="${v}">Benutzerdefiniert (${fmtN(v)} cm)</option>`:''}</select></label>`;}
function chk(label,k,v){return`<label class="ck"><input type="checkbox" data-k="${k}" ${v?'checked':''}> ${label}</label>`;}
const btn=(act,label,cls='')=>`<button class="b ${cls}" data-act="${act}">${label}</button>`;
const HN={'1':'Anfangspunkt','2':'Endpunkt'};
function hName(h){if(!h)return'';if(HN[h])return HN[h];if(h[0]==='v')return'Ecke '+(+h.slice(1)+1);if(h[0]==='e')return'Kante '+(+h.slice(1)+1);return'';}
function renderProps(){
 const el=$('#props'),o=getSel();let s='';
 if(msel.length){const cnt={};msel.forEach(m=>cnt[m.type]=(cnt[m.type]||0)+1);const N={wall:['Wand','Wände'],room:['Raum','Räume'],opening:['Öffnung','Öffnungen'],item:['Möbel','Möbel'],text:['Text','Texte'],dim:['Maß','Maße'],bg:['Vorlage','Vorlagen']};
  s=`<h3>${msel.length} Elemente ausgewählt</h3><p class="tip" style="margin-top:0">${Object.entries(cnt).map(([t,n])=>n+' '+(N[t]?N[t][n>1?1:0]:t)).join(' · ')}</p>`+
   `<div class="btns">${btn('copy','Kopieren')}${btn('cut','Ausschneiden')}${btn('dup','Duplizieren')}${btn('clearSel','Auswahl aufheben')}${btn('del','Alle löschen','danger')}</div>`+
   `<p class="tip">Kopieren und in einer anderen Etage mit „Einfügen“ (Strg+V) an gleicher Stelle einsetzen – z. B. um Außenwände ins Obergeschoss zu übernehmen.</p>`+
   `<p class="tip">Ziehen oder Pfeiltasten verschieben alles gemeinsam (Shift = 1 cm). Angeschlossene Wände werden dabei gestreckt.</p>`;
  el.innerHTML=s;renderSelbar();return;}
 if(!o){sel=null;const fl=F(),bg=fl.bg,R=fl.roof;
  const M=doc.meta;
  s=`<h3>Plan-Einstellungen</h3>`+(clip?`<div class="btns" style="margin:0 0 10px">${btn('paste','Einfügen ('+(clip.walls.length+clip.other.length)+' Elemente)','pri')}</div>`:'')+
   inp('Projektname','name',doc.name,{live:true})+inp('Name der Etage','fname',fl.name,{live:true})+
   `<div class="row2">${inp('Raumhöhe (lichte)','fh',fmtN(fl.h),{suffix:'cm'})}${inp('Deckenstärke','slab',fmtN(fl.slab),{suffix:'cm'})}</div>`+
   `<label class="f"><span>Rasterweite</span><select data-k="grid">${[1,5,10,25,50,100].map(v=>`<option value="${v}" ${doc.grid===v?'selected':''}>${v} cm</option>`).join('')}</select></label>`+
   chk('Am Raster ausrichten','snapGrid',doc.opts.snapGrid)+chk('An Wänden fangen','snapObj',doc.opts.snapObj)+chk('Raster anzeigen','showGrid',doc.opts.showGrid)+chk('Wandlängen anzeigen','showDims',doc.opts.showDims)+chk('Außenmaße automatisch (Maßketten)','autoDims',doc.opts.autoDims)+chk('Darunterliegende Etage einblenden','showBelow',doc.opts.showBelow)+
   `<h4>Plankopf (Druck &amp; Export)</h4>`+inp('Objekt / Adresse','mAddr',M.addr,{live:true,ph:'z. B. Musterstraße 1, 12345 Musterstadt'})+
   `<div class="row2">${inp('Bauherr / Eigentümer','mClient',M.client,{live:true})}${inp('Bearbeiter','mAuthor',M.author,{live:true})}</div>`+
   chk('Nordpfeil anzeigen','showNorth',M.showNorth)+(M.showNorth?inp('Nordrichtung (0° = oben, im Uhrzeigersinn)','north',fmtN(M.north),{suffix:'°'}):'')+
   `<h4>Dach über dieser Etage (3D)</h4>`+selF('Dachform','roofType',R.type,ROOF_TYPES,false)+
   (R.type!=='none'?(R.type!=='flat'?`<div class="row2">${inp('Dachneigung','roofPitch',fmtN(R.pitch),{suffix:'°'})}${selF('Firstrichtung','roofDir',R.dir,[['x','waagerecht'],['y','senkrecht']],false)}</div>`:'')+
    `<div class="row2">${inp('Überstand','roofOv',fmtN(R.ov),{suffix:'cm'})}${inp('Traufhöhe','roofEave',R.eave==null?'':fmtN(R.eave),{suffix:'cm',ph:fmtN(fl.h)})}</div><p class="tip" style="margin-top:0">Traufhöhe = Höhe der Dachkante über dem Etagenboden (leer = Raumhöhe). Sichtbar in 3D unter „Ganzes Haus“.</p>`:'')+
   `<h4>Vorlage (Bild / Scan)</h4>`+(bg?chk('Vorlage fixieren (nicht verschiebbar)','bgLock',bg.locked)+
    `<label class="f"><span>Deckkraft</span><input type="range" min="0.1" max="1" step="0.05" data-k="bgOp" data-live value="${bg.op}"></label>`+inp('Breite der Vorlage','bgW',fmt(bg.w/100),{suffix:'m'})+
    `<div class="btns">${btn('calib','Maßstab über 2 Punkte','pri')}${btn('bgdel','Vorlage entfernen','danger')}</div>`
    :`<div class="btns">${btn('bgload','Bild oder PDF laden …')}</div><p class="tip">Laden Sie einen vorhandenen Grundriss (Foto, Scan oder PDF) und zeichnen Sie ihn einfach nach. Für PDF-Dateien wird eine Internetverbindung benötigt.</p>`)+
   `<h4>Etage</h4><div class="btns">${btn('floorAdd','Neue Etage')}${btn('floorDel','Etage löschen','danger')}</div>`+
   `<p class="tip">Wählen Sie ein Element im Plan aus, um es hier zu bearbeiten. Mehrere: Strg+Klick oder Rahmen ziehen.</p>`;
 }else switch(sel.type){
  case 'wall':{const fl=F(),sl=o.slope;s=`<h3>Wand</h3>`+inp('Länge','len',fmt(wallLen(o)/100),{suffix:'m'})+selF('Wandtyp','t',o.t,WALL_TYPES)+
   `<div class="row2">${inp('Wandstärke','t',fmtN(o.t),{suffix:'cm'})}${inp('Wandhöhe','wh',o.h?fmtN(o.h):'',{suffix:'cm',ph:fmtN(fl.h)})}</div>`+
   (activeH?`<p class="tip" style="margin-top:0"><b>${hName(activeH)}</b> aktiv – mit Pfeiltasten verschieben.</p>`:'')+
   `<h4>Dachschräge</h4>`+chk('Dachschräge an dieser Wand','slopeOn',!!sl)+
   (sl?`<div class="row2">${inp('Kniestock','knee',fmtN(sl.knee),{suffix:'cm'})}${inp('Dachneigung','pitch',fmtN(sl.pitch),{suffix:'°'})}</div><div class="btns">${btn('slopeSide','⇅ Seite der Schräge wechseln')}</div><p class="tip">Orange Linien zeigen 1 m und 2 m Raumhöhe. Die Wohnfläche wird automatisch nach WoFlV gemindert (unter 1 m: 0 %, 1–2 m: 50 %).</p>`:'')+
   `<div class="btns">${btn('del','Löschen','danger')}</div><p class="tip">Wand ziehen = quer verschieben (angrenzende Räume passen sich an). Endpunkte ziehen = Form ändern.</p>`;break;}
  case 'room':{const W=roomWfl(F(),o),rect=isRect(o),b=rbbox(o.pts);s=`<h3>Raum</h3>`+inp('Bezeichnung','name',o.name,{list:'roomNames',live:true})+
   `<div class="stat"><div><b id="pArea">${fmt(W.area)} m²</b><span>Fläche (Innenmaß)</span></div><div><b>${fmt(W.wfl)} m²</b><span>Wohnfläche</span></div></div>`+
   (W.red>0.005?`<div class="box">Dachschräge: ${fmt(W.red)} m² werden abgezogen (Bereiche unter 1 m / 1–2 m Höhe).</div>`:'')+
   (rect&&!o.free?`<div class="row2">${inp('Breite (innen)','rw',fmt((b.maxX-b.minX)/100),{suffix:'m'})}${inp('Tiefe (innen)','rh',fmt((b.maxY-b.minY)/100),{suffix:'m'})}</div>`:`<p class="tip" style="margin-top:0">Umfang: ${fmt(perimeter(o.pts)/100)} m</p>`)+
   (activeH?`<p class="tip" style="margin-top:0"><b>${hName(activeH)}</b> aktiv – mit Pfeiltasten verschieben.</p>`:'')+
   (()=>{const S=roomSurfaces(F(),o),ok=S.ratio>=0.125;return`<h4>Flächen für Material &amp; Nachweis</h4><table class="ar kz"><tbody>`+
    `<tr><td>Bodenfläche</td><td class="n">${fmt(S.floor)} m²</td></tr><tr><td>Umfang</td><td class="n">${fmt(S.per)} m</td></tr>`+
    `<tr><td>Wandfläche abzgl. Öffnungen</td><td class="n">${fmt(S.wall)} m²</td></tr><tr><td>Deckenfläche</td><td class="n">${fmt(S.floor)} m²</td></tr>`+
    `<tr><td>Fensterfläche</td><td class="n">${fmt(S.win)} m²</td></tr>`+
    (S.floor>0?`<tr><td>Belichtung (Fenster / Boden)</td><td class="n" style="color:${ok?'#15803d':'#b45309'}">${fmt(S.ratio*100,1)} %${S.win>0?(ok?' ✓':' < 12,5 %'):''}</td></tr>`:'')+
    `</tbody></table><p class="tip" style="margin-top:4px">Wandfläche bei ${fmtN(F().h)} cm Raumhöhe, ohne Dachschrägen. Viele Landesbauordnungen verlangen für Aufenthaltsräume eine Fensterfläche von mind. 1/8 (12,5 %) der Grundfläche.</p>`;})()+
   selF('Anrechnung Wohnfläche (WoFlV)','factor',o.factor??100,FACTORS,false)+
   chk('Freie Form (Ecken schräg ziehen erlauben)','free',!!o.free)+
   `<label class="f"><span>Farbe</span></label><div class="sw">${PALETTE.map(c=>`<button data-act="color" data-v="${c}" style="background:${c}" class="${c===o.color?'on':''}" title="${c}"></button>`).join('')}</div>`+
   `<div class="btns">${btn('redetect','Fläche neu berechnen')}${btn('dup','Duplizieren')}${btn('del','Löschen','danger')}</div>`+
   `<p class="tip">Ecken &amp; Kanten ziehen – die Wände wandern mit, die Ecken bleiben rechtwinklig (Shift = Seitenverhältnis beibehalten). Raum erneut anklicken und ziehen = Raum samt Wänden verschieben. Raumhöhe: ${fmtN(F().h)} cm.</p>`;break;}
  case 'opening':{const w=wallById(F(),o.wallId);s=`<h3>${OPEN_NAMES[o.type]}</h3>`+(o.type==='door'?selF('Breite','w',o.w,DOOR_W):o.type==='window'?selF('Breite','w',o.w,WIN_W):'')+
   `<div class="row2">${inp('Breite (frei)','w',fmtN(o.w),{suffix:'cm'})}${inp('Höhe','oh',fmtN(o.oh),{suffix:'cm'})}</div>`+
   (o.type==='window'?inp('Brüstungshöhe','sill',fmtN(o.sill),{suffix:'cm'}):'')+
   inp('Abstand Mitte vom Wandanfang','d',fmtN(o.d),{suffix:'cm'})+
   (o.type==='door'?`<div class="btns">${btn('flip','⇆ Anschlag wechseln')}${btn('side','⇅ Richtung wechseln')}</div>`:'')+
   `<div class="btns">${btn('del','Löschen','danger')}</div><p class="tip">Zum Verschieben entlang der Wand ziehen. Wandlänge: ${w?fmt(wallLen(w)/100)+' m':'–'}</p>`;break;}
  case 'item':s=`<h3>${esc(KIND[o.kind]?.name||'Objekt')}</h3>`+inp('Bezeichnung','label',o.label,{live:true})+
   `<div class="row2">${inp('Breite','w',fmtN(o.w),{suffix:'cm'})}${inp('Tiefe','h',fmtN(o.h),{suffix:'cm'})}</div>`+
   `<div class="row2">${inp('Höhe','hz',fmtN(o.hz),{suffix:'cm'})}${inp('Abstand vom Boden','z',fmtN(o.z||0),{suffix:'cm'})}</div>`+inp('Drehung','rot',fmtN(o.rot||0),{suffix:'°'})+
   `<div class="btns">${btn('rotL','⟲ 90°')}${btn('rotR','⟳ 90°')}${btn('dup','Duplizieren')}${btn('copy','Kopieren')}${btn('del','Löschen','danger')}</div><div class="btns">${btn('tpl','☆ Als eigene Vorlage speichern')}</div><p class="tip">Ziehen = verschieben · runder Griff = drehen · eckiger Griff = Größe · <b>E</b> = 90° drehen · Strg+D = duplizieren</p>`;break;
  case 'text':s=`<h3>Beschriftung</h3>`+inp('Text','text',o.text,{live:true})+selF('Schriftgröße','size',o.size,[[14,'Klein'],[24,'Normal'],[36,'Groß'],[56,'Sehr groß'],[80,'Riesig']],false)+`<div class="btns">${btn('dup','Duplizieren')}${btn('del','Löschen','danger')}</div>`;break;
  case 'dim':s=`<h3>Maßlinie</h3><div class="stat"><div><b>${fmt(Math.hypot(o.x2-o.x1,o.y2-o.y1)/100)} m</b><span>Länge</span></div><div><b>${fmtN(o.off||0)} cm</b><span>Abstand</span></div></div>`+inp('Abstand zur Messstrecke','off',fmtN(o.off||0),{suffix:'cm'})+`<div class="btns">${btn('del','Löschen','danger')}</div>`;break;
  case 'bg':s=`<h3>Vorlage</h3>`+chk('Vorlage fixieren','bgLock',o.locked)+inp('Breite','bgW',fmt(o.w/100),{suffix:'m'})+`<div class="btns">${btn('calib','Maßstab über 2 Punkte','pri')}${btn('bgdel','Entfernen','danger')}</div>`;break;
 }
 el.innerHTML=s;
 renderSelbar();
}
function selName(o){if(!o)return'';switch(sel.type){case 'wall':return'Wand '+fmt(wallLen(o)/100)+' m';case 'room':return o.name;case 'opening':return OPEN_NAMES[o.type];
 case 'item':return o.label||KIND[o.kind]?.name||'Objekt';case 'text':return'Text';case 'dim':return'Maßlinie';case 'bg':return'Vorlage';}return'';}
function renderSelbar(){const o=getSel();let s='';
 if(msel.length){s=`<button class="sb" data-sa="sheet">${icon('sheet')}<span>${msel.length} ausgewählt</span></button><button class="sb ic" data-sa="dup" title="Duplizieren">${icon('copy')}</button><button class="sb ic danger" data-sa="del" title="Löschen">${icon('trash')}</button><button class="sb ic" data-sa="clear" title="Auswahl aufheben">${icon('close')}</button>`;}
 else if(o){s=`<button class="sb" data-sa="sheet" title="Eigenschaften">${icon('sheet')}<span>${esc(selName(o))}</span></button>`;
  if(sel.type==='item')s+=`<button class="sb ic" data-sa="rot" title="90° drehen">${icon('rotate')}</button>`;
  if(['item','text','room','dim'].includes(sel.type))s+=`<button class="sb ic" data-sa="dup" title="Duplizieren">${icon('copy')}</button>`;
  s+=`<button class="sb ic danger" data-sa="del" title="Löschen">${icon('trash')}</button>`;}
 else s=`<button class="sb" data-sa="sheet">${icon('sheet')}<span>Plan · Möbel · Flächen</span></button>`;
 $('#selbar').innerHTML=s;$('#sheetTitle').textContent=msel.length?msel.length+' Elemente':o?selName(o):'Plan & Einstellungen';}
function openSheet(){document.body.classList.add('sheet');}
function closeSheet(){document.body.classList.remove('sheet');}
const propsEl=$('#props');
propsEl.addEventListener('focusin',()=>{pendingSnap=snapshot();});
propsEl.addEventListener('input',e=>{const t=e.target;if(!t.dataset.k||t.dataset.live===undefined)return;applyProp(t.dataset.k,t.value);});
propsEl.addEventListener('change',e=>{const t=e.target;if(!t.dataset.k||t.dataset.live!==undefined)return;applyProp(t.dataset.k,t.type==='checkbox'?t.checked:t.value);
 if(t.tagName==='SELECT'||t.type==='checkbox'||['len','t','w','d','h','rot','north','off','bgW','rw','rh','oh','sill','hz','z','wh','knee','pitch','fh','slab','roofPitch','roofOv','roofEave'].includes(t.dataset.k))renderProps();});
propsEl.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)doAct(b.dataset.act,b.dataset.v);});
function applyProp(k,raw){
 const o=getSel(),n=parseNum(raw);
 if(pendingSnap){undoStack.push(pendingSnap);redoStack=[];pendingSnap=null;}
 if(!o){const fl=F(),bg=fl.bg,R=fl.roof;
  if(k==='name')doc.name=raw;else if(k==='fname'){fl.name=raw;renderFloors();}else if(k==='grid')doc.grid=+raw;
  else if(k==='mAddr')doc.meta.addr=raw;else if(k==='mClient')doc.meta.client=raw;else if(k==='mAuthor')doc.meta.author=raw;
  else if(k==='showNorth')doc.meta.showNorth=!!raw;else if(k==='north'&&!isNaN(n))doc.meta.north=((n%360)+360)%360;
  else if(['showGrid','showDims','showBelow','snapGrid','snapObj','autoDims'].includes(k)){doc.opts[k]=raw;$('#snapGrid').checked=doc.opts.snapGrid;$('#snapObj').checked=doc.opts.snapObj;}
  else if(k==='fh'&&n>=100)fl.h=n;else if(k==='slab'&&n>=0)fl.slab=n;
  else if(k==='roofType')R.type=raw;else if(k==='roofPitch'&&n>0&&n<80)R.pitch=n;else if(k==='roofDir')R.dir=raw;else if(k==='roofOv'&&n>=0)R.ov=n;
  else if(k==='roofEave')R.eave=String(raw).trim()===''||isNaN(n)?null:n;
  else if(bg&&k==='bgLock')bg.locked=raw;else if(bg&&k==='bgOp')bg.op=n;else if(bg&&k==='bgW'&&n>0)bg.w=n*100;
 }else switch(sel.type){
  case 'wall':if(k==='len'&&n>0)setWallLen(o,n*100);if(k==='t'&&n>0)o.t=n;if(k==='wh')o.h=String(raw).trim()===''||!(n>0)?null:n;
   if(k==='slopeOn')o.slope=raw?{knee:100,pitch:45,side:defaultSlopeSide(F(),o)}:null;
   if(k==='knee'&&o.slope&&n>=0)o.slope.knee=n;if(k==='pitch'&&o.slope&&n>0&&n<89)o.slope.pitch=n;break;
  case 'room':if(k==='name')o.name=raw;if(k==='factor')o.factor=+raw;if(k==='free')o.free=!!raw;
   if((k==='rw'||k==='rh')&&n>0.2)setRoomSize(o,k==='rw'?'x':'y',n*100);break;
  case 'opening':if(k==='w'&&n>0)o.w=n;if(k==='d'&&n>=0)o.d=n;if(k==='oh'&&n>0)o.oh=n;if(k==='sill'&&n>=0)o.sill=n;break;
  case 'item':if(k==='label')o.label=raw;if(k==='w'&&n>0)o.w=n;if(k==='h'&&n>0)o.h=n;if(k==='rot'&&!isNaN(n))o.rot=((n%360)+360)%360;if(k==='hz'&&n>0)o.hz=n;if(k==='z'&&n>=0)o.z=n;break;
  case 'text':if(k==='text')o.text=raw;if(k==='size'&&n>0)o.size=n;break;
  case 'dim':if(k==='off'&&!isNaN(n))o.off=n;break;
  case 'bg':if(k==='bgLock')o.locked=raw;if(k==='bgW'&&n>0)o.w=n*100;break;
 }
 commit();
}
function doAct(act,v){
 const o=getSel(),fl=F();
 switch(act){
  case 'del':deleteSel();break;
  case 'clearSel':setSelection([]);break;
  case 'flip':pushUndo();o.flip=!o.flip;commit();break;
  case 'side':pushUndo();o.side=-(o.side||1);commit();break;
  case 'slopeSide':pushUndo();o.slope.side=-(o.slope.side||1);commit();renderProps();break;
  case 'rotL':rotateSel(-90);break;case 'rotR':rotateSel(90);break;
  case 'dup':duplicateSel();break;
  case 'copy':copySel(false);break;case 'cut':copySel(true);break;case 'paste':pasteClip();break;
  case 'tpl':if(o)saveAsTemplate(o);break;
  case 'color':pushUndo();o.color=v;commit();renderProps();break;
  case 'redetect':{const r=detectRoom(labelPos(o));if(r.pts){pushUndo();o.pts=r.pts;commit();renderProps();toast(`Fläche neu berechnet: ${fmt(polyArea(r.pts))} m²`);}else toast('Der Raum ist nicht vollständig von Wänden umschlossen.');break;}
  case 'bgload':$('#bgFile').click();break;
  case 'bgdel':pushUndo();fl.bg=null;sel=null;commit();renderProps();break;
  case 'calib':if(!fl.bg)return;fl.bg.locked=true;sel=null;renderProps();setTool('calib');toast('Ersten Punkt einer bekannten Strecke auf der Vorlage anklicken');break;
  case 'floorAdd':addFloor();break;
  case 'floorDel':if(doc.floors.length<2){toast('Die letzte Etage kann nicht gelöscht werden');return;}
   if(!confirm(`Etage „${fl.name}“ mit allen Inhalten löschen?`))return;pushUndo();doc.floors.splice(doc.cur,1);doc.cur=Math.max(0,doc.cur-1);sel=null;msel=[];refreshAll();break;
 }
}

