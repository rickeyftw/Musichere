// Tunes service worker. Network first (updates always arrive), cache fallback (works offline).
// YouTube / Google video traffic is never intercepted or cached.
const C='musichere-grok7',I='tunes-img',F=['./','index.html','icon.png','icon-192.png','icon-512.png','apple-touch-icon.png','apple-touch-icon-167.png','apple-touch-icon-152.png','icon-maskable-512.png','favicon-32.png','manifest.json','vendor/chromaprint/rusty_chromaprint_wasm_bg.js','vendor/chromaprint/rusty_chromaprint_wasm_bg.wasm'];
const NOCACHE=/(^|\.)(youtube\.com|youtube-nocookie\.com|youtu\.be|ytimg\.com|googlevideo\.com|ggpht\.com|googleusercontent\.com|google\.com|gstatic\.com|googleapis\.com|doubleclick\.net|noembed\.com)$/i;
self.addEventListener('install',e=>{e.waitUntil(
 caches.open(C).then(c=>Promise.all(F.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(
 caches.keys().then(k=>Promise.all(k.filter(x=>x.indexOf('musichere-')===0&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||r.headers.has('range'))return;
 const u=new URL(r.url);
 if(u.protocol!=='http:'&&u.protocol!=='https:')return;
 if(NOCACHE.test(u.hostname))return;
 if(u.origin!==location.origin){
  if(r.destination==='image')e.respondWith(caches.open(I).then(c=>c.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok||x.type==='opaque')c.put(r,x.clone()).catch(()=>{});return x}))));
  return}
 const nav=r.mode==='navigate';
 const net=Promise.race([fetch(r,{cache:'no-cache'}),new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),4000))]).then(x=>{
  if(x.ok&&x.status===200){const y=x.clone(),z=x.clone();e.waitUntil(caches.open(C).then(c=>{c.put(r,y).catch(()=>{});if(nav)c.put('index.html',z).catch(()=>{})}).catch(()=>{}))}
  return x});
 e.respondWith(net.catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||(nav?caches.match('index.html').then(i=>i||caches.match('./')):0)).then(h=>h||Response.error())))});
