// Offline-Speicher für die installierte App (nur wirksam, wenn die Seite über https:// geladen wird).
// Eigene Dateien: erst Netz (damit Updates sofort ankommen), ohne Netz aus dem Speicher.
// PDF-Bibliothek vom CDN: einmal geladen, danach aus dem Speicher (PDF-Vorlagen dann auch offline).
const CACHE='grundriss-planer-v2';
const FILES=['./','index.html','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===location.origin){e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c));}return res;}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));return;}
 if(u.hostname==='cdn.jsdelivr.net'&&u.pathname.includes('/pdfjs-dist@')){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c));}return res;})));}
});
