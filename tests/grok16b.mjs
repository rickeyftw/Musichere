// grok16b: iOS-style touch events for Up Next drag, sheet clipping, carousel preload, art shown once.
// node tests/grok16b.mjs <webkit|chromium>
import {webkit,chromium} from './lib/pw.mjs';
const U=process.env.URL16||('http://localhost:'+(process.env.PORT||8395)+'/Musichere/');
const BN=process.argv[2]||'chromium',B=BN=='chromium'?chromium:webkit,CH=BN=='chromium';
let bad=0;const ok=(c,m)=>{console.log((c?'  PASS ':'  FAIL ')+m);if(!c)bad++};
const c=await B.launchPersistentContext('/tmp/g16-'+BN+'-'+Date.now(),{viewport:{width:402,height:874},deviceScaleFactor:2,serviceWorkers:'block',colorScheme:'dark',args:CH?['--autoplay-policy=no-user-gesture-required']:[]});
await c.addInitScript(()=>{try{localStorage.setItem('tn',JSON.stringify({auto:false,onb:1,theme:'dark'}));localStorage.setItem('tn9ob','1');localStorage.setItem('tn10v','1')}catch(e){}
 window.__lt=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__lt.push(e.duration))).observe({type:'longtask',buffered:true})}catch(e){}});
const pg=c.pages()[0]||await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await pg.goto(U);await pg.waitForTimeout(1000);
await pg.evaluate(async()=>{const mk=(sec,sil)=>{const n=8000*sec,b=new ArrayBuffer(44+n*2),v=new DataView(b),Wt=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));Wt(0,'RIFF');v.setUint32(4,36+n*2,true);Wt(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);Wt(36,'data');v.setUint32(40,n*2,true);for(let i=0;i<n;i++)v.setInt16(44+i*2,i<sil*8000?0:Math.round(Math.sin(i/5)*3000*(Math.random()*.5+.5)),true);return new Blob([b],{type:'audio/wav'})};const L=mk(60,0),Q=mk(30,10);
 const cols=['#a33','#36a','#3a6','#a63','#639','#399'];const db=await new Promise(ok=>{const r=indexedDB.open('tunes',1);r.onupgradeneeded=()=>r.result.createObjectStore('t',{keyPath:'id'});r.onsuccess=()=>ok(r.result)});
 for(let i=1;i<=6;i++){const cv=document.createElement('canvas');cv.width=cv.height=400;const x=cv.getContext('2d');x.fillStyle=cols[i-1];x.fillRect(0,0,400,400);const cov=await new Promise(r=>cv.toBlob(r,'image/jpeg',.9));
  await new Promise(ok=>{const tx=db.transaction('t','readwrite');tx.objectStore('t').put({id:i,title:'Song '+i,artist:'Artist '+i,album:'Album',blob:i==6?Q:L,size:(i==6?Q:L).size,fx:1,dur:i==6?30:60,cover:cov});tx.oncomplete=ok})}});
await pg.reload();await pg.waitForTimeout(1500);
const ev=f=>pg.evaluate(f),W=ms=>pg.waitForTimeout(ms);

const qrows=()=>ev(()=>[...document.querySelectorAll('#modal .r.q b')].map(b=>b.textContent).join(','));
const iosDrag=(from,steps,endKind)=>pg.evaluate(async([from,steps,endKind])=>{
 const T=(type,el,x,y)=>{const e=new Event(type,{bubbles:true,cancelable:true});const t={identifier:1,target:el,clientX:x,clientY:y,pageX:x,pageY:y};Object.defineProperty(e,'touches',{value:(type==='touchend'||type==='touchcancel')?[]:[t]});Object.defineProperty(e,'changedTouches',{value:[t]});el.dispatchEvent(e);return e.defaultPrevented};
 const h=document.querySelectorAll('#modal .qh15')[from],r=h.getBoundingClientRect(),x=r.left+22,y=r.top+22,m=document.querySelector('#modal');
 h.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:5,pointerType:'touch',clientX:x,clientY:y,button:0,isPrimary:true}));
 const ts=T('touchstart',h,x,y);
 /* iOS: the browser starts scrolling now, so pointercancel arrives and only touch events follow */
 h.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,pointerId:5,pointerType:'touch'}));
 const s0=m.scrollTop;const pm=[];
 for(let i=1;i<=steps;i++){pm.push(T('touchmove',h,x,y+i*28));await new Promise(r=>requestAnimationFrame(r))}
 const shifted=[...document.querySelectorAll('#modal .r.q')].filter(r=>r.style.transform&&!r.classList.contains('drag15')).length;
 const lock=getComputedStyle(m).overflowY,active=qd15.active,s=m.scrollTop-s0;
 T(endKind,h,x,y+steps*28);
 await new Promise(r=>setTimeout(r,500));
 return{ts,pm:pm.every(Boolean),shifted,lock,active,s}},[from,steps,endKind]);
await ev(()=>{start([1,2,3,4,5],1);queueView()});await W(700);
let q0=await qrows();
let m=await iosDrag(0,3,'touchend');
let q1=await qrows();
ok(m.ts&&m.pm,'touchstart on the hand and every touchmove are preventDefault-ed (the list cannot scroll)');
ok(m.active&&m.shifted>=1,'after iOS cancels the pointer, touch events still drive the drag and siblings translate to open a gap ('+m.shifted+')');
ok(m.lock=='hidden'&&m.s==0,'the list is scroll-locked during the drag');
ok(q1!=q0,'releasing commits the new order to the queue ('+q0+' -> '+q1+')');
await W(200);
await ev(()=>{start([1,2,3,4,5],1);queueView()});await W(700);q0=await qrows();
m=await iosDrag(1,2,'touchend');q1=await qrows();
ok(m.ts&&m.active&&q1!=q0,'pressing the hand on another row picks it up and reorders ('+q0+' -> '+q1+')');
await ev(()=>{start([1,2,3,4,5],1);queueView()});await W(700);
m=await iosDrag(0,2,'touchcancel');
ok(!(await ev(()=>qd15.active))&&await ev(()=>!document.querySelector('.drag15')&&getComputedStyle(document.querySelector('#modal')).overflowY!='hidden'),'touchcancel ends the drag and unlocks the list');
await ev(()=>act('ecl',{}));await W(300);
await ev(()=>{start([1,2,3,4,5],1)});await W(600);
await ev(()=>{document.querySelector('#modal').hidden=false});await W(700);m=await ev(()=>{const e=document.querySelector('#modal');const c=getComputedStyle(e);return{c:c.contain,i:c.isolation,t:e.getBoundingClientRect().top}});
ok(/paint/.test(m.c)&&m.i=='isolate'&&m.t>=0,'sheets clip and isolate their scroller (contain: paint) so lyrics cannot render above the panel ('+JSON.stringify(m)+')');
await ev(()=>{document.querySelector('#modal').hidden=true});
await ev(()=>act('np',{}));await W(1500);
m=await ev(()=>{const el=document.querySelector('#np .artw');const n=[...el.querySelectorAll('.car16')];return{n:n.length,vis:n.map(c=>c.style.visibility),img:n.every(c=>c.querySelector('img'))}});
ok(m.n>=1&&m.vis.every(v=>v=='hidden')&&m.img,'neighbour art is preloaded and hidden before any swipe ('+JSON.stringify(m)+')');
m=await ev(()=>{const el=document.querySelector('#np .artw'),pre=[...el.querySelectorAll('.car16')];const t0=performance.now();car16.move(el,-40);const after=[...el.querySelectorAll('.car16')];const same=pre.length==after.length&&pre.every((c,i)=>c===after[i]);const vis=after.every(c=>c.style.visibility=='visible');const dt=performance.now()-t0;car16.end(el,-40,0);return{same,vis,dt}});
ok(m.same&&m.vis,'a swipe reuses the preloaded neighbours (nothing is built during the gesture) in '+m.dt.toFixed(1)+' ms');
await W(900);
m=await ev(()=>{const el=document.querySelector('#np .artw'),b=el.querySelector(':scope>.a.big,:scope>img.a'),r=(b||el).getBoundingClientRect();return{a:el.querySelectorAll(':scope>.a').length,h:r.height,w:r.width}});
ok(m.a<=1&&m.h<=m.w*1.1+2,'Now Playing shows the art once, one square tall ('+JSON.stringify(m)+')');
ok(errs.length==0,'no page errors'+(errs.length?': '+errs.slice(0,3).join(' | '):''));
await c.close();console.log(bad?'FAILED '+bad:'ALL PASS');process.exit(bad?1:0);
