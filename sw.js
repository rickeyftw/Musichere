// Tunes service worker. Network first (so updates always arrive), cache fallback (so it works offline).
const C='musichere-v1',I='tunes-img',F=['./','index.html','icon.png','manifest.json'];
self.addEventListener('install',e=>{e.waitUntil(
 caches.open(C).then(c=>Promise.all(F.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(
 caches.keys().then(k=>Promise.all(k.filter(x=>x.indexOf('musichere-')===0&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||r.headers.has('range'))return;
 const u=new URL(r.url);
 if(u.origin!==location.origin){
  if(r.destination==='image')e.respondWith(caches.open(I).then(c=>c.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok||x.type==='opaque')c.put(r,x.clone()).catch(()=>{});return x}))));
  return}
 const nav=r.mode==='navigate';
 const net=Promise.race([fetch(r,{cache:'no-cache'}),new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),4000))]).then(x=>{
  if(x.ok&&x.status===200){const y=x.clone(),z=x.clone();e.waitUntil(caches.open(C).then(c=>{c.put(r,y).catch(()=>{});if(nav)c.put('index.html',z).catch(()=>{})}).catch(()=>{}))}
  return x});
 e.respondWith(net.catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||(nav?caches.match('index.html').then(i=>i||caches.match('./')):0)).then(h=>h||Response.error())))});
