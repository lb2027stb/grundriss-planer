/* ======================= Datei / Export ======================= */
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}
const safe=s=>String(s||'Grundriss').replace(/[\\/:*?"<>|]+/g,'').trim()||'Grundriss';
function saveFile(){const used=new Set(doc.floors.map(f=>f.bg&&f.bg.img).filter(Boolean));Object.keys(doc.images).forEach(k=>{if(!used.has(k))delete doc.images[k];});
 download(new Blob([JSON.stringify(doc,null,1)],{type:'application/json'}),safe(doc.name)+'.grundriss.json');toast('Plan als Datei gespeichert');}
function openFile(){$('#openFile').value='';$('#openFile').click();}
$('#openFile').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d.floors))throw 0;importDoc(d);}catch(err){alert('Die Datei konnte nicht gelesen werden. Bitte wählen Sie eine mit diesem Programm gespeicherte .grundriss.json-Datei.');}};r.readAsText(f);});
$('#bgFile').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 if(/pdf$/i.test(f.type)||/\.pdf$/i.test(f.name)){toast('PDF wird gelesen …',8000);loadPdfAsImage(f).then(setBackground).catch(err=>{console.error(err);toast(err.message||'Die PDF-Datei konnte nicht gelesen werden',6000);});return;}
 const r=new FileReader();r.onload=()=>scaleImage(r.result).then(setBackground).catch(()=>toast('Das Bild konnte nicht gelesen werden'));r.readAsDataURL(f);});
function setBackground(im){pushUndo();const id=uid();doc.images[id]=im.url;const fl=F();const b=planBBox(fl);
 fl.bg={img:id,x:b?b.minX:0,y:b?b.minY:0,w:1000,ar:im.h/im.w,op:0.5,locked:false};commit();fitView();renderProps();
 toast('Vorlage geladen. Jetzt „Maßstab über 2 Punkte“ festlegen, damit die Maße stimmen.',5000);}
function exportSVG(fl,opt={}){const b=planBBox(fl);if(!b){if(!opt.quiet)toast('Der Plan ist noch leer');return null;}
 const ad=doc.opts.autoDims?100:0,m=doc.meta,{gs,ws}=sums(fl);
 const minX=b.minX-30-ad,minY=b.minY-30-ad;let W=b.maxX-b.minX+60+2*ad;W=Math.max(W,900);const ph=b.maxY-b.minY+60+2*ad;
 const info=[m.addr&&'Objekt: '+m.addr,m.client&&'Bauherr: '+m.client,m.author&&'Bearbeiter: '+m.author].filter(Boolean);
 const H=ph+112+info.length*26;
 let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${W} ${H}" width="${Math.round(W)}" height="${Math.round(H)}" font-family="Segoe UI, Arial, sans-serif"><rect x="${minX}" y="${minY}" width="${W}" height="${H}" fill="#fff"/>`;
 s+=buildMarkup(fl,true);const ty=minY+ph+10;
 if(m.showNorth)s+=northMarkup(minX+W-60,minY+62,30,m.north);
 // Plankopf
 s+=`<line x1="${minX+20}" y1="${ty}" x2="${minX+W-20}" y2="${ty}" stroke="#cbd5e1" stroke-width="1.5"/>`;
 s+=`<text x="${minX+20}" y="${ty+38}" font-size="28" font-weight="700" fill="#111">${esc(doc.name)} – ${esc(fl.name)}</text>`;
 s+=`<text x="${minX+20}" y="${ty+72}" font-size="19" fill="#444">Wohnfläche ${fmt(ws)} m² · Grundfläche ${fmt(gs)} m² · ${fl.rooms.length} Räume · Stand ${new Date().toLocaleDateString('de-DE')}</text>`;
 info.forEach((t,i)=>{s+=`<text x="${minX+20}" y="${ty+100+i*26}" font-size="17" fill="#444">${esc(t)}</text>`;});
 const L=W>1100?500:200,sx=minX+W-20-L,sy=ty+40;for(let i=0;i<L/100;i++)s+=`<rect x="${sx+i*100}" y="${sy}" width="100" height="10" fill="${i%2?'#fff':'#111'}" stroke="#111" stroke-width="1.5"/>`;
 s+=`<text x="${sx}" y="${sy-8}" font-size="15" fill="#111" text-anchor="middle">0</text><text x="${sx+L}" y="${sy-8}" font-size="15" fill="#111" text-anchor="middle">${L/100} m</text>`;
 return{svg:s+'</svg>',W,H};}
function exportPNG(){if(mode3d)return save3DImage();const r=exportSVG(F());if(!r)return;const img=new Image();
 img.onload=()=>{const k=Math.min(3,7000/Math.max(r.W,r.H));const c=document.createElement('canvas');c.width=Math.round(r.W*k);c.height=Math.round(r.H*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);
  c.toBlob(b=>{download(b,safe(doc.name)+' - '+safe(F().name)+'.png');toast('Bild exportiert');});};
 img.onerror=()=>toast('Export fehlgeschlagen');img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(r.svg);}
function exportSVGFile(){const r=exportSVG(F());if(r)download(new Blob([r.svg],{type:'image/svg+xml'}),safe(doc.name)+' - '+safe(F().name)+'.svg');}
function printPlan(){let floors=[F()];const filled=doc.floors.filter(f=>planBBox(f));
 if(!planBBox(F())&&!filled.length){toast('Der Plan ist noch leer');return;}
 if(filled.length>1&&confirm(`Alle ${filled.length} Etagen drucken?\n\nOK = alle Etagen mit gemeinsamer Flächenaufstellung\nAbbrechen = nur „${F().name}“`))floors=filled;
 else if(!planBBox(F()))floors=[filled[0]];
 const w=window.open('','_blank');if(!w){toast('Bitte Pop-ups für diese Seite erlauben.');return;}
 const pages=floors.map(fl=>{const r=exportSVG(fl,{quiet:true});if(!r)return'';
  let scale=null;for(const sc of [50,100,200]){if(r.W*10/sc<=277&&r.H*10/sc<=180){scale=sc;break;}}
  const style=scale?`width:${r.W*10/scale}mm;height:${r.H*10/scale}mm`:'width:100%;height:auto;max-height:180mm';
  return`<div class="p">${r.svg.replace('<svg ',`<svg style="${style}" `)}<div class="s">${scale?'Maßstab 1:'+scale+' (beim Drucken „Tatsächliche Größe“ / 100 % wählen)':'Nicht maßstäblich'}</div></div>`;}).join('');
 // Flächenaufstellung über alle gedruckten Etagen
 let tg=0,tw=0,body='';
 floors.forEach(fl=>{if(!fl.rooms.length)return;const {gs,ws}=sums(fl);tg+=gs;tw+=ws;
  if(floors.length>1)body+=`<tr class="h"><td colspan="4">${esc(fl.name)}</td></tr>`;
  body+=fl.rooms.map(x=>{const W=roomWfl(fl,x);return`<tr><td>${esc(x.name)}</td><td class="n">${fmt(W.area)} m²</td><td class="n">${x.factor??100} %${W.red>0.005?' / Schräge':''}</td><td class="n">${fmt(W.wfl)} m²</td></tr>`;}).join('');
  if(floors.length>1)body+=`<tr class="st"><td>Summe ${esc(fl.name)}</td><td class="n">${fmt(gs)} m²</td><td></td><td class="n">${fmt(ws)} m²</td></tr>`;});
 const kz=floors.map(fl=>{const k=kennzahlen(fl);return`<tr><td>${esc(fl.name)}</td><td class="n">${fmt(k.bgf)} m²</td><td class="n">${fmt(k.nrf)} m²</td><td class="n">${fmt(k.kgf)} m²</td><td class="n">${fmt(k.bri)} m³</td></tr>`;}).join('');
 const kt=floors.reduce((a,fl)=>{const k=kennzahlen(fl);for(const x in a)a[x]+=k[x];return a;},{bgf:0,nrf:0,kgf:0,bri:0});
 const m=doc.meta,head=[m.addr&&'Objekt: '+esc(m.addr),m.client&&'Bauherr: '+esc(m.client),m.author&&'Bearbeiter: '+esc(m.author),'Stand: '+new Date().toLocaleDateString('de-DE')].filter(Boolean).join(' · ');
 const title=floors.length>1?esc(doc.name):esc(doc.name)+', '+esc(floors[0].name);
 w.document.write(`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>${title}</title><style>@page{size:A4 landscape;margin:10mm}body{font-family:Segoe UI,Arial,sans-serif;margin:0;color:#111}.p{page-break-after:always}svg{display:block;margin:0 auto}h2{font-size:15pt;margin:0 0 1mm}h3{font-size:12pt;margin:7mm 0 2mm}.m{font-size:10pt;color:#444;margin:0 0 4mm}table{border-collapse:collapse;font-size:10.5pt;min-width:150mm}td,th{border-bottom:1px solid #ccc;padding:4px 12px;text-align:left}.n{text-align:right}tfoot td{font-weight:700;border-bottom:none}tr.h td{font-weight:700;background:#f1f5f9;padding-top:7px}tr.st td{font-style:italic}.s{font-size:9pt;color:#555;text-align:right;margin-top:2mm}.f{font-size:8.5pt;color:#666;margin-top:4mm}@media screen{body{margin:20px}}</style></head><body>
 ${pages}
 <h2>Flächenaufstellung – ${title}</h2><p class="m">${head}</p>
 <table><thead><tr><th>Raum</th><th class="n">Grundfläche</th><th class="n">Anrechnung</th><th class="n">Wohnfläche</th></tr></thead><tbody>${body}</tbody><tfoot><tr><td>${floors.length>1?'Gesamt':'Summe'}</td><td class="n">${fmt(tg)} m²</td><td></td><td class="n">${fmt(tw)} m²</td></tr></tfoot></table>
 <h3>Kennzahlen nach DIN 277 (Näherung)</h3>
 <table><thead><tr><th>Etage</th><th class="n">BGF</th><th class="n">NRF</th><th class="n">KGF</th><th class="n">BRI</th></tr></thead><tbody>${kz}</tbody>${floors.length>1?`<tfoot><tr><td>Gesamt</td><td class="n">${fmt(kt.bgf)} m²</td><td class="n">${fmt(kt.nrf)} m²</td><td class="n">${fmt(kt.kgf)} m²</td><td class="n">${fmt(kt.bri)} m³</td></tr></tfoot>`:''}</table>
 <p class="f">Wohnfläche nach Wohnflächenverordnung (WoFlV), Flächen nach Innenmaß. BGF = Fläche innerhalb der Außenkanten der Wände; NRF = Summe der erfassten Räume; KGF = BGF − NRF; BRI = BGF × Geschosshöhe (ohne Dach). Ergebnis aus der Zeichnung ermittelt – kein Ersatz für ein Aufmaß.</p>
 <script>window.onload=function(){setTimeout(function(){window.print()},300)}<\/script></body></html>`);w.document.close();}
