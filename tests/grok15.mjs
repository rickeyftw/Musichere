// grok15: Media Session, playback robustness, Up Next drag-to-reorder, HD covers, battery animations, panel switching never touches audio.
// node tests/grok15.mjs <webkit|chromium>
import {webkit,chromium} from './lib/pw.mjs';
const U=process.env.URL15||('http://localhost:'+(process.env.PORT||8395)+'/Musichere/');
const BN=process.argv[2]||'chromium',B=BN=='chromium'?chromium:webkit;
let bad=0;const ok=(c,m)=>{console.log((c?'  PASS ':'  FAIL ')+m);if(!c)bad++};
const c=await B.launchPersistentContext('/tmp/g15-'+BN+'-'+Date.now(),{viewport:{width:402,height:874},deviceScaleFactor:2,hasTouch:false,serviceWorkers:'block',args:BN=='chromium'?['--autoplay-policy=no-user-gesture-required']:[]});
await c.addInitScript(()=>{try{localStorage.setItem('tn',JSON.stringify({auto:false,onb:1,resume:true}));localStorage.setItem('tn9ob','1');localStorage.setItem('tn10v','1')}catch(e){}
 const L=window.__ms=[];const ms={metadata:null,playbackState:'none',h:{},pos:null,setActionHandler(k,f){this.h[k]=f},setPositionState(o){if(!o||!isFinite(o.duration)||!isFinite(o.position)||!(o.playbackRate>0)||o.position>o.duration)L.push('BADPOS');this.pos=o}};
 let md=null,st='none';Object.defineProperty(ms,'metadata',{get:()=>md,set:v=>{md=v;L.push('meta:'+(v&&v.title))}});Object.defineProperty(ms,'playbackState',{get:()=>st,set:v=>{st=v;L.push('st:'+v)}});
 Object.defineProperty(Navigator.prototype,'mediaSession',{get:()=>ms,configurable:true});window.MediaMetadata=class{constructor(o){Object.assign(this,o)}};
 window.__hid=false;Object.defineProperty(Document.prototype,'hidden',{get:()=>!!window.__hid,configurable:true});Object.defineProperty(Document.prototype,'visibilityState',{get:()=>window.__hid?'hidden':'visible',configurable:true});
 window.__raf=0;const r=window.requestAnimationFrame;window.requestAnimationFrame=f=>{window.__raf++;return r.call(window,f)};
 window.__lt=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__lt.push(e.duration))).observe({type:'longtask',buffered:true})}catch(e){}});
const pg=c.pages()[0]||await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await pg.goto(U);await pg.waitForTimeout(1000);
await pg.evaluate(async()=>{const mk=sec=>{const n=8000*sec,b=new ArrayBuffer(44+n*2),v=new DataView(b),Wt=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));Wt(0,'RIFF');v.setUint32(4,36+n*2,true);Wt(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);Wt(36,'data');v.setUint32(40,n*2,true);for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.round(Math.sin(i/7)*600),true);return new Blob([b],{type:'audio/wav'})};const Lg=mk(40),Sh=mk(3);
 const cv=document.createElement('canvas');cv.width=cv.height=300;const x=cv.getContext('2d');x.fillStyle='#c33';x.fillRect(0,0,300,300);const cov=await new Promise(r=>cv.toBlob(r,'image/jpeg',.9));
 const db=await new Promise(ok=>{const r=indexedDB.open('tunes',1);r.onupgradeneeded=()=>r.result.createObjectStore('t',{keyPath:'id'});r.onsuccess=()=>ok(r.result)});
 await new Promise(ok=>{const tx=db.transaction('t','readwrite');for(let i=1;i<=8;i++)tx.objectStore('t').put({id:i,title:'Song '+i,artist:'Artist '+i,album:'Album',blob:i<=5?Lg:Sh,size:(i<=5?Lg:Sh).size,fx:1,dur:i<=5?40:3,cover:i==1?cov:undefined});tx.oncomplete=ok})});
await pg.reload();await pg.waitForTimeout(1800);
const ev=f=>pg.evaluate(f);const W=ms=>pg.waitForTimeout(ms);
// --- Media Session ---
await ev(()=>{S.shuf=false;S.rep='off';start([1,2,3,4,5,6,7,8],0)});await W(1500);
let m=await ev(()=>({t:navigator.mediaSession.metadata&&navigator.mediaSession.metadata.title,st:navigator.mediaSession.playbackState,pos:navigator.mediaSession.pos,h:Object.keys(navigator.mediaSession.h).filter(k=>navigator.mediaSession.h[k]),paused:au.paused}));
ok(m.t=='Song 1'&&!m.paused,'metadata set on play ('+m.t+')');ok(m.st=='playing','playbackState is playing while audible');
ok(m.pos&&m.pos.duration>0&&m.pos.playbackRate>0,'positionState set with finite duration and rate');
ok(['play','pause','previoustrack','nexttrack','seekto'].every(k=>m.h.includes(k)),'play/pause/previous/next/seekto handlers registered');
ok(!m.h.includes('seekbackward')&&!m.h.includes('seekforward'),'no seekbackward/seekforward (iOS would show skip-10 instead of previous/next)');
await W(1200);m=await ev(()=>{const o=au===A1?A2:A1;return{o:o.paused||o.muted,st:navigator.mediaSession.playbackState}});
ok(m.o&&m.st=='playing','the silent second element never plays audibly or flips the lock screen to paused');
await ev(()=>navigator.mediaSession.h.pause());await W(400);ok(await ev(()=>navigator.mediaSession.playbackState=='paused'&&au.paused),'pause handler → paused');
await ev(()=>navigator.mediaSession.h.play());await W(600);ok(await ev(()=>navigator.mediaSession.playbackState=='playing'&&!au.paused),'play handler → playing');
await ev(()=>navigator.mediaSession.h.nexttrack());await W(1200);m=await ev(()=>({t:navigator.mediaSession.metadata.title,st:navigator.mediaSession.playbackState}));ok(m.t=='Song 2'&&m.st=='playing','nexttrack → Song 2 metadata + playing');
await ev(()=>navigator.mediaSession.h.previoustrack());await W(1200);ok(await ev(()=>/Song [12]/.test(navigator.mediaSession.metadata.title)),'previoustrack works');
await ev(()=>{window.__hid=true;document.dispatchEvent(new Event('visibilitychange'))});await W(800);ok(await ev(()=>navigator.mediaSession.playbackState=='playing'&&!au.paused),'backgrounded: still playing, session still playing');
await ev(()=>{au.pause()});await W(300);ok(await ev(()=>navigator.mediaSession.playbackState=='paused'),'system interruption (call/Siri/headphones out) → session shows paused, not stale playing');
await ev(()=>navigator.mediaSession.h.play());await W(600);ok(await ev(()=>!au.paused&&navigator.mediaSession.playbackState=='playing'),'resume from lock screen after an interruption');
await ev(()=>{window.__hid=false;document.dispatchEvent(new Event('visibilitychange'))});await W(300);
await ev(()=>navigator.mediaSession.h.seekto({seekTime:12}));await W(400);m=await ev(()=>navigator.mediaSession.pos);ok(m&&Math.abs(m.position-12)<1.5,'seekto updates positionState ('+(m&&m.position.toFixed(1))+')');
ok(!(await ev(()=>__ms.includes('BADPOS'))),'positionState never NaN/Infinity/out of range');
m=await ev(()=>{mediaMeta({id:'y',yt:1,v:'abc123',title:'YT song',artist:'A'});const a=navigator.mediaSession.metadata.artwork;return a.map(x=>x.src)});
ok(m.length>=2&&m.every(u=>/^https:\/\//.test(u))&&m.some(u=>/maxresdefault/.test(u)),'YouTube artwork: absolute https, maxres + hq');
m=await ev(async()=>(await art15(byId(1))).map(a=>a.sizes));ok(m.includes('256x256')&&m.length>=2,'local cover artwork at several sizes ('+m.join(',')+')');
await ev(()=>mediaMeta(byId(D.cur)));
// --- playback robustness ---
m=await ev(async()=>{P.seek(9999);await new Promise(r=>setTimeout(r,50));return{t:au.currentTime,d:au.duration}});ok(m.t<=m.d-0.3||m.t==0,'seeking past the end clamps just before the end');
await W(1500);m=await ev(()=>({t:byId(D.cur).title,p:au.paused}));ok(m.t!='Song 2'&&m.t!='Song 1'||!m.p,'track ended → next track starts ('+m.t+')');
await ev(()=>{start([6,7,8],6)});await W(500);await ev(()=>{window.__hid=true;document.dispatchEvent(new Event('visibilitychange'));P.seek(2.6)});await W(2500);
m=await ev(()=>({t:byId(D.cur).title,p:au.paused,st:navigator.mediaSession.playbackState}));ok(m.t=='Song 7'&&!m.p&&m.st=='playing','auto-advance while the screen is locked ('+m.t+', '+m.st+')');
await ev(()=>{window.__hid=false;document.dispatchEvent(new Event('visibilitychange'))});
await ev(()=>{for(let i=0;i<9;i++)togglePlay()});await W(700);m=await ev(()=>({p:au.paused,st:navigator.mediaSession.playbackState}));ok((m.p&&m.st=='paused')||(!m.p&&m.st=='playing'),'rapid tapping leaves UI and lock screen in sync ('+m.st+')');
await W(400);await ev(()=>{if(au.paused)au.play().catch(()=>{})});await W(900);
m=await ev(()=>({p:au.paused,t:au.currentTime,d:au.duration}));if(m.p||m.d-m.t<6){await ev(()=>{start([1,2,3,4,5],1)});await W(1200)}
m=await ev(async()=>{const el=au,t0=el.currentTime;Object.defineProperty(el,'currentTime',{get:()=>t0,set:v=>{},configurable:true});el.dispatchEvent(new Event('waiting'));await new Promise(r=>setTimeout(r,4300));delete el.currentTime;return D.stalls15||0});ok(m>=1,'a stalled track is reloaded at the same spot');
await W(800);ok(await ev(()=>!au.paused),'playback continues after stall recovery');
await ev(()=>{S.rep='off';start([7,8],8)});await W(300);await ev(()=>P.seek(2.7));await W(1800);ok(await ev(()=>au.paused&&navigator.mediaSession.playbackState=='paused'),'end of queue with repeat off stops and the lock screen agrees');
await ev(()=>{S.rep='one';start([7,8],7)});await W(300);await ev(()=>P.seek(2.7));await W(1800);ok(await ev(()=>byId(D.cur).title=='Song 7'&&!au.paused),'repeat one replays the same song');
await ev(()=>{S.rep='off';S.shuf=true;start([1,2,3,4,5,6,7,8],1)});await W(300);m=await ev(()=>D.ord.slice());ok(m.length==8&&new Set(m).size==8&&m[0]==1,'shuffle plays every song exactly once, chosen song first');
m=await ev(()=>{S.shuf=true;D.ctx=[1,2,3];build(99);return D.ord.slice()});ok(m.length==3&&!m.includes(99),'shuffle with a missing first song never queues a ghost entry');
await ev(()=>{S.shuf=false;start([1,2,3,4,5,6],0)});await W(1200);
// --- panels never touch audio ---
m=await ev(async()=>{const el=au,evs=[];['waiting','pause','seeking','emptied','abort','stalled','loadstart'].forEach(k=>el.addEventListener(k,()=>evs.push(k)));window.__lt.length=0;let last=el.currentTime,jump=0,lt=performance.now();
 const iv=setInterval(()=>{const n=el.currentTime,dt=(performance.now()-lt)/1000;lt=performance.now();if(n<last-.05||n-last>dt+.6)jump++;last=n},120);
 const acts=['np','lyr','queue','np'];for(let r=0;r<4;r++){try{npv&&$('#np').hidden&&act('np',{})}catch(e){}for(const k of ['lyr','gi14','queue','ecl']){try{if(k=='lyr')act('lyr',{id:String(D.cur)});else if(k=='queue')queueView();else if(k=='gi14'&&window.gi14Open)gi14Open(byId(D.cur));else act('ecl',{})}catch(e){}await new Promise(r=>setTimeout(r,250))}}
 clearInterval(iv);return{evs,jump,lt:Math.max(0,...window.__lt),paused:el.paused,same:el===au}});
ok(m.evs.length==0&&m.same&&!m.paused,'opening Lyrics / Genius / Up Next 4× never pauses, reloads or seeks the audio ('+(m.evs.join(',')||'none')+')');
ok(m.jump==0,'no currentTime discontinuities while switching panels');
ok(BN!='chromium'||m.lt<120,'no long task over 120 ms while switching panels (max '+Math.round(m.lt)+' ms)');
// --- Up Next drag ---
await ev(()=>{start([1,2,3,4,5,6],0);queueView()});await W(700);
const rows=async()=>ev(()=>[...document.querySelectorAll('#modal .r.q b')].map(b=>b.textContent));
ok((await ev(()=>document.querySelectorAll('#modal [data-a=qup],#modal [data-a=qdn]').length))==0&&(await ev(()=>document.querySelectorAll('#modal .qh15').length))==5,'arrows gone; each Up Next row has a ≡ handle');
let hb=await pg.locator('#modal .qh15').nth(0).boundingBox();ok(hb&&hb.width>=44&&hb.height>=44,'handle hit target ≥ 44pt');
const rh=await ev(()=>document.querySelectorAll('#modal .r.q')[1].offsetTop-document.querySelectorAll('#modal .r.q')[0].offsetTop);
await ev(()=>{window.__raf=0;qd15.frames.length=0;qd15.work.length=0});
await pg.mouse.move(hb.x+22,hb.y+22);await pg.mouse.down();for(let i=1;i<=20;i++){await pg.mouse.move(hb.x+22,hb.y+22+rh*2.1*i/20);await W(16)}
const midT=await ev(()=>({act:qd15.active,fr:qd15.frames.slice(),wk:qd15.work.slice()}));await pg.mouse.up();await W(700);
const gaps=midT.fr.slice(1).map((t,i)=>t-midT.fr[i]);ok(midT.act,'drag lifts the row');ok(gaps.length>5&&Math.max(...midT.wk)<8,'drag frame work within budget (max '+Math.max(...midT.wk).toFixed(1)+' ms per frame, '+gaps.length+' frames, max gap '+Math.round(Math.max(0,...gaps))+' ms)');
m=await rows();ok(m.join(',')=='Song 3,Song 4,Song 2,Song 5,Song 6','drop reorders Up Next ('+m.join(',')+')');
ok(await ev(()=>{const r=JSON.parse(localStorage.getItem('tnr')||'{}');return (r.o||[]).join(',')=='1,3,4,2,5,6'}),'new order is saved (survives relaunch)');
ok(await ev(()=>byId(D.cur).title=='Song 1'&&!au.paused),'current song keeps playing, untouched');
const r0=await ev(()=>window.__raf);await W(600);ok(!(await ev(()=>qd15.active||qd15.raf)),'no drag state or rAF left after drop');
hb=await pg.locator('#modal .qh15').nth(0).boundingBox();await pg.mouse.move(hb.x+22,hb.y+22);await pg.mouse.down();await pg.mouse.move(hb.x+22,hb.y+22+rh*2);await W(80);await ev(()=>qdCancel15(false));await pg.mouse.up();await W(500);
{const rr=(await rows()).join(',');console.log('CANCEL',rr,JSON.stringify(await ev(()=>qd15.last)));ok(rr=='Song 3,Song 4,Song 2,Song 5,Song 6','cancelled drag leaves the order unchanged')}
await ev(()=>act('ecl',{}));
// --- HD covers ---
m=await ev(()=>cxSong(byId(1),{press:false}).html);ok(/data-a="hd15"/.test(m)&&/Find HD cover/.test(m),'⋯ menu has Find HD cover');
m=await ev(()=>[hdUrl15('https://is1-ssl.mzstatic.com/image/thumb/a/b/100x100bb.jpg'),hdUrl15('https://coverartarchive.org/release/abc/front-250'),hdUrl15('https://e-cdns-images.dzcdn.net/images/cover/0a1b/250x250-000000-80-0-0.jpg'),hdUrl15('https://i.ytimg.com/vi/xyz/hqdefault.jpg')]);
ok(/1200x1200bb/.test(m[0])&&/front-1200$/.test(m[1])&&/1000x1000-/.test(m[2])&&/maxresdefault/.test(m[3]),'HD URL rewrites for iTunes / Cover Art Archive / Deezer / YouTube');
// --- battery: no endless animations while paused ---
await ev(()=>{P.pause();act('np',{})});await W(900);m=await ev(()=>document.getAnimations().filter(a=>a.playState=='running'&&a.effect&&a.effect.getTiming().iterations===Infinity).length);ok(m==0,'Now Playing paused: no endless animations running ('+m+')');
await ev(()=>act('ecl',{}));
m=await ev(async()=>{gest('queue',3);await new Promise(r=>setTimeout(r,120));const p=document.querySelector('.pill15');return{t:window.__pill15,pe:p&&getComputedStyle(p).pointerEvents,toast:document.querySelector('#toast')&&document.querySelector('#toast').textContent}});ok(m.t=='Added to Up Next'&&m.pe=='none','swipe to Up Next shows a small glass pill that never blocks taps');
await W(1100);ok(!(await ev(()=>!!document.querySelector('.pill15'))),'pill fades out and is removed');
m=await ev(()=>{const c=document.createElement('span');c.className='ixi';c.style.setProperty('--c','#ff9f0a');document.body.appendChild(c);const b=getComputedStyle(c).backgroundColor;c.remove();const n=(b.match(/[\d.]+/g)||[]).map(Number);return{b,sat:Math.max(n[0],n[1],n[2])-Math.min(n[0],n[1],n[2])}});ok(m.sat<16,'settings icon tiles are neutral glass, not colored ('+m.b+')');

// --- palette lint: menus, settings and Home use grayscale + the one accent; red only for destructive; accent swatches exempt ---
const pal=sel=>pg.evaluate(sel=>{const acc=getComputedStyle(document.documentElement).getPropertyValue('--acc').trim();const cv=document.createElement('canvas').getContext('2d');const rgb=s=>{cv.fillStyle='#000';cv.fillStyle=s;const h=cv.fillStyle;if(h[0]=='#')return[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).concat(1);const n=h.match(/[\d.]+/g).map(Number);return n.length==3?n.concat(1):n};
 const A=rgb(acc),bad=[];const near=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])<60;
 document.querySelectorAll(sel).forEach(root=>root.querySelectorAll('*').forEach(e=>{if(e.closest('.sw,img,canvas,.cv,.art,.ph,iframe'))return;const s=getComputedStyle(e);if(s.display=='none'||s.visibility=='hidden')return;for(const p of ['color','backgroundColor','borderTopColor','fill','stroke']){const v=s[p];if(!v||v=='none'||/^url/.test(v))continue;let c;try{c=rgb(v)}catch(x){continue}if(c[3]<.05)continue;if(p=='borderTopColor'&&parseFloat(s.borderTopWidth)==0)continue;if(p=='color'&&!e.childNodes.length)continue;
  const sat=Math.max(c[0],c[1],c[2])-Math.min(c[0],c[1],c[2]);if(sat<24||near(c,A))continue;if(c[0]>180&&c[1]<130&&c[2]<130&&(e.closest('.red,[data-a=mdel]')||/delete|erase|remove|reset|clear|wipe/i.test((e.closest('button,a')||e).textContent)))continue;bad.push(String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className||e.tagName).slice(0,30)+' '+p+' '+v)}}));return [...new Set(bad)].slice(0,8)},sel);
await ev(()=>{try{cxClose()}catch(e){}try{act('ecl',{})}catch(e){}});await pg.keyboard.press('Escape');await W(300);await pg.click('#nav button[data-v=home]',{force:true});await W(700);m=await pal('#main');ok(m.length==0,'Home: no hues besides the accent ('+(m.join(' | ')||'clean')+')');
await pg.click('#nav button[data-v=set]',{force:true});await W(700);m=await pal('#main');ok(m.length==0,'Settings: no hues besides the accent ('+(m.join(' | ')||'clean')+')');
await ev(()=>menu(2));await W(700);m=await pal('[class*=cx]');ok(m.length==0,'⋯ menu: no hues besides the accent and destructive red ('+(m.join(' | ')||'clean')+')');
await ev(()=>{try{cxClose()}catch(e){}});await W(300);
ok(errs.length==0,'no page errors'+(errs.length?': '+errs.slice(0,3).join(' | '):''));
await c.close();console.log(bad?'FAILED '+bad:'ALL PASS');process.exit(bad?1:0);
