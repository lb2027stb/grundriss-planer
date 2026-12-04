/* ======================= Flächen ======================= */
function sums(fl){let gs=0,ws=0;fl.rooms.forEach(r=>{const W=roomWfl(fl,r);gs+=W.area;ws+=W.wfl;});return{gs,ws};}
function updateAreas(){
 const fl=F();const{gs,ws}=sums(fl);
 let s=fl.rooms.length?`<table class="ar"><thead><tr><th>Raum</th><th class="n">Fläche</th><th class="n">Wohnfl.</th></tr></thead><tbody>`+
  fl.rooms.map(r=>{const W=roomWfl(fl,r);return`<tr data-id="${r.id}" class="${isSel('room',r.id)?'on':''}"><td><i style="background:${r.color}"></i>${esc(r.name)}</td><td class="n">${fmt(W.area)} m²</td><td class="n">${fmt(W.wfl)} m²</td></tr>`;}).join('')+
  `</tbody><tfoot><tr><td>Summe</td><td class="n">${fmt(gs)} m²</td><td class="n">${fmt(ws)} m²</td></tr></tfoot></table>`
  :`<p class="tip" style="margin-top:0">Noch keine Räume. Wählen Sie das Werkzeug <b>Raum</b> und klicken Sie in eine von Wänden umschlossene Fläche.</p>`;
 if(doc.floors.length>1){let t=0;doc.floors.forEach(f=>t+=sums(f).ws);s+=`<p class="tip"><b>Wohnfläche alle Etagen: ${fmt(t)} m²</b></p>`;}
 if(fl.walls.length){const k=kennzahlen(fl),multi=doc.floors.length>1,t=multi?kennzahlenAll():null;
  const row=(l,a,b,u,tt)=>`<tr title="${tt}"><td>${l}</td><td class="n">${fmt(a)} ${u}</td>${multi?`<td class="n">${fmt(b)} ${u}</td>`:''}</tr>`;
  s+=`<h4 style="margin:14px 0 6px;font-size:11.5px;color:var(--mut);text-transform:uppercase;letter-spacing:.04em">Kennzahlen (DIN 277, Näherung)</h4><table class="ar kz"><thead><tr><th></th><th class="n">${multi?'Etage':''}</th>${multi?'<th class="n">Haus</th>':''}</tr></thead><tbody>`+
   row('Brutto-Grundfläche (BGF)',k.bgf,t&&t.bgf,'m²','Fläche innerhalb der Außenkanten der Außenwände')+
   row('Netto-Raumfläche (NRF)',k.nrf,t&&t.nrf,'m²','Summe der erfassten Raumflächen')+
   row('Konstruktionsfläche (KGF)',k.kgf,t&&t.kgf,'m²','BGF minus NRF (Wände, Schächte, nicht erfasste Bereiche)')+
   row('Brutto-Rauminhalt (BRI)',k.bri,t&&t.bri,'m³','BGF × (Raumhöhe + Deckenstärke), ohne Dach')+`</tbody></table>`;}
 s+=`<p class="tip">Flächen nach Innenmaß. Anrechnung (z.&nbsp;B. 25&nbsp;% für Balkone) beim Raum einstellbar; Dachschrägen werden automatisch berücksichtigt.</p>`;
 $('#areas').innerHTML=s;
 const pa=$('#pArea');const o=getSel();if(pa&&o&&sel.type==='room')pa.textContent=fmt(polyArea(o.pts))+' m²';
}
$('#areas').addEventListener('click',e=>{const tr=e.target.closest('tr[data-id]');if(!tr)return;if(tool!=='select'&&!mode3d)setTool('select');setSelection([{type:'room',id:tr.dataset.id}]);});

