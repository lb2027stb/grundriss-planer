/* ======================= Möbel-Symbole (2D) ======================= */
function shape(kind,w,h,it){
 const x=-w/2,y=-h/2,S='stroke="#374151" stroke-width="1.6"';
 const R=(a,b,c,d,r=0,f='#fff',ex='')=>`<rect x="${a}" y="${b}" width="${Math.max(0,c)}" height="${Math.max(0,d)}" rx="${r}" fill="${f}" ${S} ${ex}/>`;
 const L=(a,b,c,d,ex='')=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" ${S} ${ex}/>`;
 const C=(a,b,r,f='#fff')=>`<circle cx="${a}" cy="${b}" r="${Math.max(0,r)}" fill="${f}" ${S}/>`;
 const E=(a,b,rx,ry,f='#fff')=>`<ellipse cx="${a}" cy="${b}" rx="${Math.max(0,rx)}" ry="${Math.max(0,ry)}" fill="${f}" ${S}/>`;
 const mn=Math.min(w,h);let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/>`;
 const hobs=(cx,cy)=>{const o=Math.min(14,mn*.22);return C(cx-o,cy-o,o*.6)+C(cx+o,cy-o,o*.6)+C(cx-o,cy+o,o*.6)+C(cx+o,cy+o,o*.6);};
 switch(kind){
  case 'sofa':{const b=Math.min(22,h*.28),a=Math.min(18,w*.12);s+=R(x,y,w,h,6)+R(x,y,w,b,4)+R(x,y,a,h,4)+R(x+w-a,y,a,h,4);const n=w-2*a>150?3:2;for(let i=1;i<n;i++){const xx=x+a+(w-2*a)*i/n;s+=L(xx,y+b,xx,y+h);}break;}
  case 'sofa_l':{const d=Math.min(90,h,w),b=20;s+=`<path d="M${x} ${y}h${w}v${d}h${-(w-d)}v${h-d}h${-d}z" fill="#fff" ${S}/><path d="M${x+w} ${y+b}H${x+b}V${y+h}" fill="none" ${S}/>`;break;}
  case 'sessel':s+=R(x,y,w,h,8)+R(x,y,w,h*.25,6)+R(x,y,w*.18,h,6)+R(x+w*.82,y,w*.18,h,6);break;
  case 'couchtisch':case 'tisch':s+=R(x,y,w,h,3);break;
  case 'schreibtisch':s+=R(x,y,w,h,2)+L(x+w*.62,y,x+w*.62,y+h);break;
  case 'tisch_rund':s+=E(0,0,w/2,h/2);break;
  case 'stuhl':s+=R(x,y+h*.15,w,h*.85,4)+R(x,y,w,h*.18,3);break;
  case 'essgruppe':{const n=Math.max(1,Math.floor(w/60)),cw=Math.min(42,w/n-6),ch=Math.min(40,h*.25);
   for(let i=0;i<n;i++){const cx=x+w*(i+.5)/n;s+=R(cx-cw/2,y,cw,ch,4)+R(cx-cw/2,y+h-ch,cw,ch,4);}
   s+=R(x,y+ch*.8,w,h-ch*1.6,3);break;}
  case 'tv':s+=R(x,y,w,h,2)+`<rect x="${x+w*.15}" y="${y+h*.4}" width="${w*.7}" height="${Math.max(3,h*.14)}" fill="#374151"/>`;break;
  case 'regal':{s+=R(x,y,w,h,1);const n=Math.max(1,Math.round(w/40));for(let i=1;i<n;i++)s+=L(x+w*i/n,y,x+w*i/n,y+h);break;}
  case 'pflanze':{const r=mn/2;s+=C(0,0,r,'#dcfce7');for(let i=0;i<6;i++){const a=i*Math.PI/3;s+=`<line x1="0" y1="0" x2="${Math.cos(a)*r*.8}" y2="${Math.sin(a)*r*.8}" stroke="#15803d" stroke-width="1.6"/>`;}break;}
  case 'bett2':case 'bett1':{s+=R(x,y,w,h,4);const ph=Math.min(40,h*.2);
   if(kind==='bett2'){const pw=(w-30)/2;s+=R(x+10,y+8,pw,ph,8)+R(x+20+pw,y+8,pw,ph,8);}else s+=R(x+10,y+8,w-20,ph,8);
   const by=y+ph+16;s+=R(x,by,w,y+h-by,4,'#eef2ff')+L(x,by+26,x+w,by+26);break;}
  case 'nachttisch':s+=R(x,y,w,h,3)+C(0,0,mn*.25);break;
  case 'schrank':{s+=R(x,y,w,h,1)+L(x+6,0,x+w-6,0,'stroke-dasharray="6 4"');const n=Math.max(1,Math.round(w/50));for(let i=1;i<n;i++)s+=L(x+w*i/n,y+h-10,x+w*i/n,y+h);break;}
  case 'kommode':s+=R(x,y,w,h,1)+L(x+w/3,y,x+w/3,y+h)+L(x+2*w/3,y,x+2*w/3,y+h);break;
  case 'kuechenzeile':{s+=R(x,y,w,h,1)+L(x,y+h-5,x+w,y+h-5);const sx=x+w*.25;s+=R(sx-28,y+9,56,h-22,6)+C(sx,y+16,2.5)+hobs(x+w*.72,y+h/2-2);break;}
  case 'herd':s+=R(x,y,w,h,2)+hobs(0,0);break;
  case 'spuele':s+=R(x,y,w,h,2)+R(x+8,y+8,w-16,h-18,6)+C(0,y+14,2.5);break;
  case 'kuehlschrank':s+=R(x,y,w,h,2)+L(x,y+h-6,x+w,y+h-6)+`<text x="0" y="5" font-size="14" text-anchor="middle" fill="#6b7280">KS</text>`;break;
  case 'insel':s+=R(x,y,w,h,3)+hobs(x+w*.7,0);break;
  case 'wc':{const tk=Math.min(18,h*.3),by=y+tk+(h-tk)/2;s+=R(x+2,y,w-4,tk,3)+E(0,by,w/2,(h-tk)/2)+E(0,by+2,w/2-6,(h-tk)/2-8);break;}
  case 'waschbecken':s+=R(x,y,w,h,6)+E(0,2,w/2-8,h/2-8)+C(0,y+7,2.5);break;
  case 'dusche':s+=R(x,y,w,h,1)+L(x,y,x+w,y+h)+L(x+w,y,x,y+h)+C(0,0,4);break;
  case 'badewanne':s+=R(x,y,w,h,8)+R(x+7,y+7,w-14,h-14,Math.min(25,(h-14)/2))+C(x+w-22,0,3);break;
  case 'waschmaschine':s+=R(x,y,w,h,3)+C(0,4,mn*.32);break;
  case 'trockner':s+=R(x,y,w,h,3)+C(0,4,mn*.32)+C(0,4,mn*.16);break;
  case 'spuelmaschine':s+=R(x,y,w,h,2)+L(x,y+h-6,x+w,y+h-6)+`<text x="0" y="5" font-size="13" text-anchor="middle" fill="#6b7280">GS</text>`;break;
  case 'bidet':{s+=R(x+4,y,w-8,Math.min(12,h*.2),3)+E(0,y+h*.58,w/2,h*.4)+E(0,y+h*.58,w/2-6,h*.4-7)+C(0,y+h*.3,2.5);break;}
  case 'doppelwt':s+=R(x,y,w,h,4)+E(-w/4,2,w/4-10,h/2-9)+E(w/4,2,w/4-10,h/2-9)+C(-w/4,y+7,2.5)+C(w/4,y+7,2.5);break;
  case 'heizkoerper':{s+=R(x,y,w,h,2,'#f1f5f9');const n=Math.max(2,Math.round(w/10));for(let i=1;i<n;i++)s+=L(x+w*i/n,y,x+w*i/n,y+h);break;}
  case 'kamin':s+=R(x,y,w,h,2,'#e7e5e4')+R(x+w*.2,y+h*.35,w*.6,h*.65,2,'#44403c')+`<path d="M${-w*.08} ${y+h*.9}Q0 ${y+h*.45} ${w*.08} ${y+h*.9}" fill="#fb923c" stroke="none"/>`;break;
  case 'garderobe':{s+=R(x,y,w,h,1)+L(x+4,y+h*.5,x+w-4,y+h*.5);const n=Math.max(2,Math.round(w/25));for(let i=1;i<n;i++)s+=C(x+w*i/n,y+h*.5,2);break;}
  // Elektro-Symbole (angelehnt an DIN EN 60617)
  case 'steckdose':{const r=mn*.32;s+=`<path d="M${-r} ${r*.2}A${r} ${r} 0 0 1 ${r} ${r*.2}" fill="none" ${S}/>`+L(-r,r*.2,r,r*.2)+L(0,-r,0,-mn*.5)+L(-r*.6,r*.55,r*.6,r*.55);break;}
  case 'schalter':{const r=mn*.22;s+=C(0,r*.6,r)+L(r*.7,0,mn*.45,-mn*.4)+L(mn*.45,-mn*.4,mn*.3,-mn*.5);break;}
  case 'leuchte':{const r=mn*.45;s+=C(0,0,r)+L(-r*.7,-r*.7,r*.7,r*.7)+L(r*.7,-r*.7,-r*.7,r*.7);break;}
  case 'lan':s+=R(x+2,y+2,w-4,h-4,2)+`<text x="0" y="3" font-size="${mn*.32}" text-anchor="middle" fill="#374151">LAN</text>`;break;
  case 'rauchmelder':s+=C(0,0,mn*.45,'#fef2f2')+`<text x="0" y="${mn*.13}" font-size="${mn*.36}" text-anchor="middle" fill="#b91c1c" font-weight="700">RM</text>`;break;
  case 'buerostuhl':s+=C(0,4,mn*.38)+R(x+w*.15,y,w*.7,h*.2,5);break;
  case 'treppe':{s+=R(x,y,w,h,0);const n=Math.max(3,Math.round(h/27));for(let i=1;i<n;i++)s+=L(x,y+h*i/n,x+w,y+h*i/n);
   s+=L(0,y+h-10,0,y+14)+`<path d="M-8 ${y+28}L0 ${y+12}L8 ${y+28}" fill="none" ${S}/>`;break;}
  case 'auto':s+=R(x,y,w,h,mn*.25)+R(x+w*.12,y+h*.22,w*.76,h*.14,6,'#e5e7eb')+R(x+w*.15,y+h*.72,w*.7,h*.1,5,'#e5e7eb');break;
  default:s+=R(x,y,w,h,0)+L(x,y,x+w,y+h,'stroke-dasharray="6 4"')+L(x+w,y,x,y+h,'stroke-dasharray="6 4"');
 }
 if(it){const def=KIND[kind];const lbl=it.label&&(kind==='kasten'||(def&&it.label!==def.name))?it.label:'';
  if(lbl)s+=`<text x="0" y="5" font-size="15" text-anchor="middle" fill="#111" stroke="#fff" stroke-width="4" paint-order="stroke" transform="rotate(${-it.rot||0})">${esc(lbl)}</text>`;}
 return s;}

