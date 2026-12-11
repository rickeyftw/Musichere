// grok16c: sheet vs row-drag conflict, shuffle and repeat states, tap-path latency.
// node tests/grok16c.mjs <webkit|chromium>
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
const drag=(from,steps)=>pg.evaluate(async([from,steps])=>{
 const T=(type,el,x,y)=>{const e=new Event(type,{bubbles:true,cancelable:true});const t={identifier:1,target:el,clientX:x,clientY:y,pageX:x,pageY:y};Object.defineProperty(e,'touches',{value:(type==='touchend'||type==='touchcancel')?[]:[t]});Object.defineProperty(e,'changedTouches',{value:[t]});el.dispatchEvent(e);return e.defaultPrevented};
 const h=document.querySelectorAll('#modal .qh15')[from],r=h.getBoundingClientRect(),x=r.left+22,y=r.top+22,m=document.querySelector('#modal'),base=m.style.transform;
 h.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:5,pointerType:'touch',clientX:x,clientY:y,button:0,isPrimary:true}));
 T('touchstart',h,x,y);h.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,pointerId:5,pointerType:'touch'}));
 let sheet='';for(let i=1;i<=steps;i++){T('touchmove',h,x,y+i*30);await new Promise(r=>requestAnimationFrame(r));if(m.style.transform!==base)sheet+=m.style.transform}
 const fl=document.querySelector('#modal .drag15'),tr=fl?fl.style.transform:'';
 T('touchend',h,x,y+steps*30);await new Promise(r=>setTimeout(r,450));
 return{sheet,tr,after:m.style.transform===base?'':m.style.transform}},[from,steps]);
await ev(()=>{start([1,2,3,4,5],1);queueView()});await W(700);
let q0=await qrows(),m=await drag(0,3),q1=await qrows();
ok(m.sheet==''&&m.after=='','drag 1: the sheet does not move while a song is dragged ('+JSON.stringify(m.sheet).slice(0,60)+')');
ok(/scale\(1\.04\)/.test(m.tr)&&q1!=q0,'drag 1: the row floats and drops in its new place');
q0=q1;m=await drag(1,3);q1=await qrows();
ok(m.sheet==''&&m.after=='','drag 2: the sheet still does not move');
ok(/scale\(1\.04\)/.test(m.tr)&&q1!=q0,'drag 2: the row floats again and drops in its new place ('+q0+' -> '+q1+')');
ok(await ev(()=>!qd15.active&&!document.querySelector('.drag15')&&getComputedStyle(document.querySelector('#modal')).overflowY!='hidden'),'drag state fully reset after the drops');
await ev(()=>act('ecl',{}));await W(300);
// shuffle
await ev(()=>{S.shuf=false;S.rep='all';start([1,2,3,4,5,6],1);queueView()});await W(900);await ev(()=>act('np',{}));await W(900);
const tap=sel=>pg.evaluate(s=>{const b=document.querySelector(s);b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:11,button:0}));document.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:11}))},sel);
await tap('#nsh');await W(250);
m=await ev(()=>{const b=document.querySelector('#nsh');return{on:S.shuf,cls:b.classList.contains('on16'),pill:window.__pill15,dot:getComputedStyle(b,'::before').content,col:getComputedStyle(b).color,op:getComputedStyle(b).opacity}});
ok(m.on&&m.cls&&m.pill=='Shuffle on'&&m.dot!='none'&&m.op==1,'shuffle on: accent state, dot and "Shuffle on" pill ('+JSON.stringify(m)+')');
await tap('#nsh');await W(250);
m=await ev(()=>({on:S.shuf,pill:window.__pill15,op:getComputedStyle(document.querySelector('#nsh')).opacity}));
ok(!m.on&&m.pill=='Shuffle off'&&m.op<1,'shuffle off: dimmed and "Shuffle off" pill');
await ev(()=>act('ecl',{}));
// shuffle visibly reshuffles Up Next
let changed=false;await ev(()=>{start([1,2,3,4,5,6],1);queueView()});await W(500);
await ev(()=>{document.querySelector('#np').hidden=true;act('queue',{})}).catch(()=>{});await W(500);
if(!(await ev(()=>!!document.querySelector('#modal .r.q')))){await ev(()=>{queueView();document.querySelector('#modal').hidden=false});await W(400)}
for(let i=0;i<5&&!changed;i++){const a=await qrows();await ev(()=>act('shufT',{}));await W(500);const b=await qrows();changed=a!=b}
ok(changed,'with Up Next open, shuffle re-orders the visible queue');
await ev(()=>{S.shuf=false;act('ecl',{})});await W(300);
// repeat: three clear states
await ev(()=>{S.rep='off';act('np',{});ui()});await W(700);
const states=[];for(let i=0;i<3;i++){await tap('#nrp');await W(250);states.push(await ev(()=>{const b=document.querySelector('#nrp'),c=getComputedStyle(b);return{rep:S.rep,hot:b.classList.contains('hot'),one:b.classList.contains('one16'),op:c.opacity,pill:window.__pill15,badge:getComputedStyle(b,'::after').content}}))}
console.log(JSON.stringify(states));ok(states[0].rep=='all'&&states[0].hot&&!states[0].one&&states[0].pill=='Repeat all','repeat all: accent + "Repeat all" pill');
ok(states[1].rep=='one'&&states[1].hot&&states[1].one&&/1/.test(states[1].badge)&&states[1].pill=='Repeat one','repeat one: accent with a "1" badge + "Repeat one" pill');
ok(states[2].rep=='off'&&!states[2].hot&&states[2].op<1&&states[2].pill=='Repeat off','repeat off: dimmed + "Repeat off" pill');
// control lag: glyph + press + haptic synchronous, audio call after
await ev(()=>{S.rep='all';start([1,2,3,4,5],1)});await W(900);
m=await ev(async()=>{const b=document.querySelector('#npp'),p0=au.paused,s0=b.dataset.s,h0=window.__hap16||0;const t0=performance.now();b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:12,button:0}));const dt=performance.now()-t0;const sync={glyph:b.dataset.s!==s0,pressed:b.classList.contains('pd16'),hap:(window.__hap16||0)-h0,still:au.paused===p0};await new Promise(r=>setTimeout(r,200));document.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:12}));return{dt,sync,after:au.paused!==p0}});
ok(m.sync.glyph&&m.sync.pressed&&m.sync.hap==1&&m.dt<16,'play/pause: glyph swap, press and haptic happen on touch-down in '+m.dt.toFixed(1)+' ms');
ok(m.sync.still&&m.after,'the audio call runs after the paint, not inside the tap handler');
m=await ev(async()=>{const b=document.querySelector('#np [data-a=nx]'),c0=D.cur;const t0=performance.now();b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:13,button:0}));const dt=performance.now()-t0;const same=D.cur===c0;await new Promise(r=>setTimeout(r,200));document.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:13}));return{dt,same,moved:D.cur!==c0}});
ok(m.dt<16&&m.same&&m.moved,'next: tap handler returns in '+m.dt.toFixed(1)+' ms; the heavy track change runs right after the paint');
// Up Next back button + swipe-to-dismiss limited to the header
await ev(()=>{start([1,2,3,4,5],1);queueView()});await W(800);
m=await ev(()=>{const b=document.querySelector('#modal .shd .bk16'),c=b&&getComputedStyle(b);return{has:!!b,label:b&&b.getAttribute('aria-label'),bd:c&&c.borderTopWidth,bg:c&&c.backgroundColor,svg:!!(b&&b.querySelector('svg')),done:!![...document.querySelectorAll('#modal .shd .chip')].find(x=>/Done/.test(x.textContent))}});
ok(m.has&&m.label=='Back'&&m.svg&&m.bd=='0px'&&/rgba\(0, 0, 0, 0\)|transparent/.test(m.bg),'Up Next has a bare back glyph (no outline, no fill) at the top ('+JSON.stringify(m)+')');
const sw=(sel,dy)=>pg.evaluate(async([sel,dy])=>{const m=document.querySelector('#modal'),el=document.querySelector(sel),r=el.getBoundingClientRect(),x=r.left+r.width/2,y0=r.top+r.height/2,base=m.style.transform;
 const T=(type,y)=>{const e=new Event(type,{bubbles:true,cancelable:true});const t={identifier:2,target:el,clientX:x,clientY:y,pageX:x,pageY:y};Object.defineProperty(e,'touches',{value:type==='touchend'?[]:[t]});Object.defineProperty(e,'changedTouches',{value:[t]});el.dispatchEvent(e)};
 T('touchstart',y0);for(let i=1;i<=6;i++){T('touchmove',y0+i*dy/6);await new Promise(r=>requestAnimationFrame(r))}const mv=m.style.transform!==base;T('touchend',y0+dy);await new Promise(r=>setTimeout(r,500));return{mv,open:!m.hidden}},[sel,dy]);
m=await sw('#modal .r.q',50);ok(!m.mv&&m.open,'swiping on a song row never moves the sheet');
m=await sw('#modal .shd h2',50);ok(m.mv,'swiping on the header still moves (dismisses) the sheet');
await ev(()=>{start([1,2,3,4,5],1);queueView()});await W(800);
await ev(()=>document.querySelector('#modal .shd .bk16').click());await W(500);
ok(await ev(()=>document.querySelector('#modal').hidden),'the back glyph closes Up Next');
ok(errs.length==0,'no page errors'+(errs.length?': '+errs.slice(0,3).join(' | '):''));
await c.close();console.log(bad?'FAILED '+bad:'ALL PASS');process.exit(bad?1:0);
