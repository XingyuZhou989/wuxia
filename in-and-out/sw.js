/* In and Out Again without a network. The page is always asked for first, so that everybody has the newest one; only when nothing comes within a few seconds the kept one is shown. */
const V='in-and-out-9ab3940b7c',LETTERS='in-and-out-letters',KEEP=['./','manifest.webmanifest','icon-192.png','icon-512.png','touch.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(KEEP.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('in-and-out-')&&k!==V&&k!==LETTERS).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const kept=r=>caches.match(r,{ignoreVary:true});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(r.mode==='navigate'){const net=fetch(r).then(a=>{if(a.ok&&u.origin===location.origin){const b=a.clone();e.waitUntil(caches.open(V).then(c=>c.put('./',b)))}return a});
    e.respondWith(Promise.race([net,new Promise(f=>setTimeout(f,3500))]).then(a=>a||kept('./').then(b=>b||net)).catch(()=>kept('./').then(b=>b||Response.error())));return}
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(kept(r).then(a=>a||fetch(r).then(b=>{if(b.ok){const d=b.clone();e.waitUntil(caches.open(LETTERS).then(c=>c.put(r,d)))}return b})));
  else if(u.origin===location.origin)e.respondWith(kept(r).then(a=>a||fetch(r)))});
