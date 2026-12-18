// Tunes service worker. The app shell opens straight from the cache (stale-while-revalidate): instant, and works offline.
// A fresh copy is fetched in the background and used on the next launch. YouTube / Google video traffic is never intercepted or cached.
const C='musichere-grok31',I='tunes-img',F=['./','index.html','tune.css','tune.js','importer.js','icon.png','icon-192.png','icon-512.png','apple-touch-icon.png','apple-touch-icon-167.png','apple-touch-icon-152.png','icon-maskable-512.png','favicon-32.png','manifest.json','vendor/chromaprint/rusty_chromaprint_wasm_bg.js','vendor/chromaprint/rusty_chromaprint_wasm_bg.wasm'];
const NOCACHE=/(^|\.)(youtube\.com|youtube-nocookie\.com|youtu\.be|ytimg\.com|googlevideo\.com|ggpht\.com|googleusercontent\.com|google\.com|gstatic\.com|googleapis\.com|doubleclick\.net|noembed\.com)$/i;
const IMGMAX=400;let imgPuts=0;
self.addEventListener('install',e=>{e.waitUntil(
 caches.open(C).then(c=>Promise.all(F.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(
 caches.keys().then(k=>Promise.all(k.filter(x=>x.indexOf('musichere-')===0&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
function trimImg(c){c.keys().then(k=>{if(k.length>IMGMAX)return Promise.all(k.slice(0,k.length-IMGMAX).map(r=>c.delete(r)))}).catch(()=>{})}
function sig(r){return r?[r.headers.get('etag')||'',r.headers.get('last-modified')||'',r.headers.get('content-length')||''].join('|'):''}
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||r.headers.has('range'))return;
 const u=new URL(r.url);
 if(u.protocol!=='http:'&&u.protocol!=='https:')return;
 if(NOCACHE.test(u.hostname))return;
 if(u.origin!==location.origin){
  if(r.destination==='image')e.respondWith(caches.open(I).then(c=>c.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok||x.type==='opaque'){c.put(r,x.clone()).catch(()=>{});if(++imgPuts%40===0)trimImg(c)}return x}))));
  return}
 if(u.pathname.indexOf('/art15/')>=0){e.respondWith(caches.open('tunes-art15').then(c=>c.match(r,{ignoreSearch:true})).then(h=>h||new Response('',{status:404})));return}
 if(u.pathname.endsWith('/sw.js'))return;
 const nav=r.mode==='navigate',key=nav?'index.html':r;
 e.respondWith(caches.open(C).then(c=>c.match(key,{ignoreSearch:true}).then(hit=>{
  const net=fetch(r,{cache:'no-cache'}).then(x=>{
   if(x.ok&&x.status===200){const y=x.clone();c.put(key,y).catch(()=>{});
    if(nav&&hit&&sig(hit)!==sig(x))self.clients.matchAll({type:'window'}).then(cs=>cs.forEach(cl=>cl.postMessage({t:'upd9'}))).catch(()=>{})}
   return x});
  if(hit){e.waitUntil(net.catch(()=>{}));return hit}
  return Promise.race([net,new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),8000))]).catch(()=>caches.match(key,{ignoreSearch:true}).then(h=>h||(nav?caches.match('./'):0)).then(h=>h||Response.error()))})))});
