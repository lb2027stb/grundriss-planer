/* ======================= Tastatur ======================= */
window.addEventListener('keydown',e=>{
 const ae=document.activeElement,inInput=ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName);
 if(inInput){if(e.key==='Enter'||e.key==='Escape'){if(ae.tagName!=='SELECT')ae.blur();}return;}
 const k=e.key.toLowerCase();
 if(e.ctrlKey||e.metaKey){
  if(k==='e'){e.preventDefault();toggleTable();return;}
  if(k==='z'){e.preventDefault();e.shiftKey?redo():undo();}else if(k==='y'){e.preventDefault();redo();}
  else if(k==='s'){e.preventDefault();saveFile();}else if(k==='o'){e.preventDefault();openFile();}
  else if(k==='d'){e.preventDefault();duplicateSel();}else if(k==='p'){e.preventDefault();printPlan();}
  else if(k==='a'&&!mode3d){e.preventDefault();selectAll();}
  else if((k==='c'||k==='x')&&!mode3d){e.preventDefault();copySel(k==='x');}else if(k==='v'&&!mode3d){e.preventDefault();pasteClip();}
  return;}
 if(mode3d){if(e.key==='Escape')setView('2d');return;}
 if(e.key==='Shift'||e.key==='Alt'){mods={shiftKey:e.shiftKey,altKey:e.altKey};if(e.key==='Alt')e.preventDefault();renderOverlay();return;}
 if(e.key===' '){spaceDown=true;e.preventDefault();return;}
 if(tool==='wall'&&draft){
  if(/^[0-9.,]$/.test(e.key)){lenBuf+=e.key;renderOverlay();return;}
  if(e.key==='Backspace'&&lenBuf){lenBuf=lenBuf.slice(0,-1);renderOverlay();return;}
  if(e.key==='Enter'){if(lenBuf)applyLen();else{draft=null;renderToolOpts();renderOverlay();}return;}
 }
 if(e.key==='Escape'){if(!$('#modal').classList.contains('hidden')){closeModal();return;}if(tblOpen&&!sel&&!msel.length&&!draft){toggleTable(false);return;}
  if(draft||lenBuf){draft=null;lenBuf='';renderToolOpts();renderOverlay();}else if(tool!=='select')setTool('select');else if(activeH){activeH=null;renderOverlay();renderProps();}else setSelection([]);return;}
 if(e.key==='Delete'||e.key==='Backspace'){if(selList().length){e.preventDefault();deleteSel();}return;}
 if(e.key.startsWith('Arrow')&&selList().length){e.preventDefault();const st=e.shiftKey?1:(doc.grid||10);const dx=e.key==='ArrowLeft'?-st:e.key==='ArrowRight'?st:0,dy=e.key==='ArrowUp'?-st:e.key==='ArrowDown'?st:0;arrowMove(dx,dy);return;}
 if(k==='e'){if(tool==='place'){placeRot=(placeRot+90)%360;renderOverlay();}else rotateSel(90);return;}
 if(e.key==='+'){zoomBtn(1.25);return;}if(e.key==='-'){zoomBtn(0.8);return;}if(e.key==='0'){fitView();return;}
 const map={v:'select',w:'wall',r:'room',t:'door',f:'window',o:'opening',k:'furn',m:'dim',b:'text',l:'erase'};
 if(map[k])setTool(map[k]);
});
window.addEventListener('keyup',e=>{if(e.key===' ')spaceDown=false;if(e.key==='Shift'||e.key==='Alt'){mods={shiftKey:e.shiftKey,altKey:e.altKey};renderOverlay();}});
window.addEventListener('blur',()=>{spaceDown=false;});

