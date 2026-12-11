// grok12 performance probe + budget: node tests/perf12.mjs <webkit|chromium> [--budget]   (URL12 env = site, JSON12 env = output file)
// iPhone 17 viewport (402x874 @3x), 500-song library with 100 covers. Chromium runs with 4x CPU throttling (CDP); WebKit has no throttling API, so it runs unthrottled.
import {webkit,chromium} from './lib/pw.mjs';import fs from 'fs';
const BN=process.argv[2]||'chromium',BUD=process.argv.includes('--budget'),B=BN=='chromium'?chromium:webkit;
const U=process.env.URL12||('http://localhost:'+(process.env.PORT||8395)+'/Musichere/');
const N=+(process.env.N12||500);
const c=await B.launchPersistentContext('/tmp/pf12-'+Date.now(),{viewport:{width:402,height:874},deviceScaleFactor:3,isMobile:BN=='chromium'?true:undefined,hasTouch:true,serviceWorkers:'block'});
await c.addInitScript(()=>{try{localStorage.setItem('tn',JSON.stringify({auto:false,onb:1,theme:'dark'}));localStorage.setItem('tn9ob','1');localStorage.setItem('tn10v','1')}catch(e){}
 let rd=false;Object.defineProperty(window,'__ready',{configurable:true,get:()=>rd,set:v=>{rd=v;if(v&&!window.__readyAt)window.__readyAt=performance.now()}});
 window.__lt=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__lt.push([Math.round(e.startTime),Math.round(e.duration)]))).observe({type:'longtask',buffered:true})}catch(e){window.__ltNA=1}
 window.__gaps=[];let lt=0;const f=t=>{if(lt&&t-lt>50)window.__gaps.push([Math.round(lt),Math.round(t-lt)]);lt=t;requestAnimationFrame(f)};requestAnimationFrame(f)});
let pg=c.pages()[0]||await c.newPage();const errs=[];
await pg.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await pg.goto(U);await pg.waitForTimeout(1500);
await pg.evaluate(async N=>{const n=800,ab=new ArrayBuffer(44+n*2),v=new DataView(ab),Wt=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));Wt(0,'RIFF');v.setUint32(4,36+n*2,true);Wt(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);Wt(36,'data');v.setUint32(40,n*2,true);const w=new Blob([ab],{type:'audio/wav'});const nl=8000*60,al=new ArrayBuffer(44+nl*2),vl=new DataView(al);for(let i=0;i<44;i++)vl.setUint8(i,v.getUint8(i));vl.setUint32(4,36+nl*2,true);vl.setUint32(40,nl*2,true);const wl=new Blob([al],{type:'audio/wav'});
 const C=[];for(let i=0;i<100;i++){const cv=document.createElement('canvas');cv.width=cv.height=600;const x=cv.getContext('2d');const g=x.createLinearGradient(0,0,600,600);g.addColorStop(0,'hsl('+(i*37%360)+' 70% 50%)');g.addColorStop(1,'hsl('+((i*37+90)%360)+' 60% 18%)');x.fillStyle=g;x.fillRect(0,0,600,600);x.fillStyle='rgba(255,255,255,.8)';x.font='bold 90px sans-serif';x.fillText('A'+i,60,330);C.push(await new Promise(r=>cv.toBlob(r,'image/jpeg',.85)))}
 const db=await new Promise((ok,no)=>{const r=indexedDB.open('tunes',1);r.onupgradeneeded=()=>r.result.createObjectStore('t',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 await new Promise((ok,no)=>{const tx=db.transaction('t','readwrite');for(let i=1;i<=N;i++){const a=(i-1)%100;tx.objectStore('t').put({id:i,title:'Track '+i+' '+['Glass','Velvet','Neon','Echo','Drift'][i%5],artist:'Artist '+(a%60),album:'Album '+a,blob:i<=10?wl:w,size:(i<=10?wl:w).size,fx:1,dur:180+i%60,added:Date.now()-i*1000,cover:C[a]})}tx.oncomplete=ok;tx.onerror=()=>no(tx.error)})},N);
const old=pg;let cdp=null;pg=await c.newPage();await old.close();pg.on('pageerror',e=>errs.push(e.message));await pg.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
if(BN=='chromium'){cdp=await c.newCDPSession(pg);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});await cdp.send('Performance.enable')}
const W=ms=>pg.waitForTimeout(ms),ev=(f,a)=>pg.evaluate(f,a);
const M={engine:BN,throttle:BN=='chromium'?'4x CPU':'none (WebKit has no throttling API)',songs:N};
// 1. cold start
await pg.goto(U);
for(let i=0;i<200&&!(await ev(()=>!!window.__readyAt));i++)await W(50);
const st=await ev(()=>{const p=performance.getEntriesByType('paint'),nv=performance.getEntriesByType('navigation')[0];return{fcp:Math.round((p.find(x=>x.name=='first-contentful-paint')||p[0]||{startTime:-1}).startTime),ready:Math.round(window.__readyAt||-1),dcl:Math.round(nv?nv.domContentLoadedEventEnd:-1)}});
M.firstPaint=st.fcp;M.ready=st.ready;M.dcl=st.dcl;
await W(2500);
// latency helper: pointerdown -> first DOM change -> next frame painted
await ev(()=>{window.__lat=null;document.addEventListener('pointerdown',e=>{const t0=performance.now();window.__lat={t0,done:null};const mo=new MutationObserver(()=>{mo.disconnect();requestAnimationFrame(()=>requestAnimationFrame(t=>{window.__lat.done=performance.now()-t0}))});mo.observe(document.body,{subtree:true,childList:true,attributes:true,characterData:true});setTimeout(()=>mo.disconnect(),3000)},{capture:true,passive:true})});
const lat=async(sel,nth)=>{const l=pg.locator(sel).nth(nth||0);if(!(await l.count()))return -1;await l.click({timeout:4000}).catch(()=>{});for(let i=0;i<60;i++){const v=await ev(()=>window.__lat&&window.__lat.done);if(v!=null)return Math.round(v);await W(50)}return -1};
// tab -> Library, list usable
const t0=Date.now();M.tapTab=await lat('#nav [data-a=tab][data-v=lib]');
for(let i=0;i<100&&!(await ev(()=>document.querySelectorAll('#lst .r').length>5));i++)await W(30);M.libList=Date.now()-t0;
await ev(()=>{D.sub='songs';draw()});await W(1200);
M.domRows=await ev(()=>document.querySelectorAll('#lst .r').length);
// fast scroll: frame gaps
await ev(()=>{window.__fr=[];window.__frOn=true;let l=0;const f=t=>{if(!window.__frOn)return;if(l)window.__fr.push(t-l);l=t;requestAnimationFrame(f)};requestAnimationFrame(f)});
await pg.mouse.move(200,500);for(let i=0;i<120;i++){await pg.mouse.wheel(0,i<60?320:-320);await W(16)}
await W(300);const fr=await ev(()=>{window.__frOn=false;const a=window.__fr,base=Math.min(...a.filter(x=>x>4));const per=16.7;let drop=0,long=0;a.forEach(d=>{const k=Math.round(d/per)-1;if(k>0)drop+=k;if(d>50)long++});return{frames:a.length,dropped:drop,over50:long,worst:Math.round(Math.max(...a)),per:+per.toFixed(1)}});
M.scroll=fr;
await ev(()=>{document.getElementById('main').scrollTop=0});await W(600);
// row tap -> play
M.tapRow=await lat('#lst .r[data-a=play] .g1',2);await W(1200);
await ev(()=>{try{if(!D.cur)play(3)}catch(e){}});await W(800);M.tapPlay=await lat('#mpp');await W(400);await lat('#mpp');await W(400);
M.tapMenu=await lat('#lst .r[data-a=play] [data-a=menu]',1);await W(700);await pg.mouse.click(8,40);await W(700);
// Now Playing open time
const openT=async(trig,sel)=>{const t=Date.now();await trig();let last=null,st=0;for(let i=0;i<120;i++){const r=await ev(s=>{const e=document.querySelector(s);if(!e||e.hidden)return null;const b=(e.querySelector('.sheet,.sh,.npw')||e).getBoundingClientRect();return Math.round(b.top)+','+Math.round(b.height)},sel);if(r&&r===last){if(++st>=2)return Date.now()-t-50}else st=0;last=r;await W(25)}return -1};
M.tapMini=await lat('.mi .g1');await W(900);M.npOpen=await openT(async()=>{},'#np');
await ev(()=>{try{act('npc',{},document.body,null)}catch(e){}});await W(900);
M.npOpenFull=await openT(()=>ev(()=>{const b=document.querySelector('.mi[data-a=np]')||document.querySelector('[data-a=np]');b&&b.click()}),'#np');await ev(()=>{try{act('npc',{},document.body,null)}catch(e){}});await W(900);
await pg.locator('#lst .r[data-a=play] [data-a=menu]').nth(1).click({timeout:3000}).catch(()=>{});await W(700);
await ev(()=>{try{menu(3)}catch(e){}});await W(700);M.sheetOpen=await openT(()=>ev(()=>{const b=document.querySelector('#cx10 [data-a=lyr]');b&&b.click()}),'#modal');
await ev(()=>{try{closeModal()}catch(e){}});await W(700);
// playback main-thread work over 8 s
await ev(()=>{try{if(D.cur==null||D.cur>10)play(3);if(au.paused)au.play()}catch(e){}});await W(1500);M.playingAt=await ev(()=>({paused:au.paused,t:+au.currentTime.toFixed(1)}));
if(cdp){const g=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));const a=await g();await W(8000);const b=await g();M.playbackTaskMsPerSec=Math.round((b.TaskDuration-a.TaskDuration)*1000/8);M.playbackScriptMsPerSec=Math.round((b.ScriptDuration-a.ScriptDuration)*1000/8);M.heapMB=+(b.JSHeapUsedSize/1048576).toFixed(1);M.playbackStyleMsPerSec=Math.round((b.RecalcStyleDuration-a.RecalcStyleDuration)*1000/8);M.playbackLayoutMsPerSec=Math.round((b.LayoutDuration-a.LayoutDuration)*1000/8);M.playbackStyleN=Math.round((b.RecalcStyleCount-a.RecalcStyleCount)/8);M.playbackRunning=await ev(()=>document.getAnimations().filter(x=>x.playState=='running').map(x=>(x.animationName||'w')+':'+String(x.effect.target&&(x.effect.target.id||x.effect.target.className)).slice(0,24)+' '+JSON.stringify(x.effect.getKeyframes().map(k=>Object.keys(k).filter(p=>!/offset|easing|composite/.test(p)).join('/'))).slice(0,60)+' d='+x.effect.getTiming().duration+' it='+x.effect.getTiming().iterations+' t='+Math.round(x.currentTime)+' pseudo='+(x.effect.pseudoElement||'')).slice(0,8).join(' | '));M.au=await ev(()=>({paused:au.paused,t:Math.round(au.currentTime),np:!$('#np').hidden,modal:!$('#modal').hidden,cx:!!document.querySelector('#cx10:not([hidden])'),pend:typeof PEND8!='undefined'?PEND8.size:-1,tq:typeof TQ!='undefined'?TQ.length:-1}))}
else{await ev(()=>{window.__busy=0;window.__bOn=true;let l=performance.now();const f=()=>{if(!window.__bOn)return;const n=performance.now();if(n-l>20)window.__busy+=n-l-16;l=n;setTimeout(f,0)};f()});await W(8000);M.playbackLagMsPerSec=Math.round(await ev(()=>{window.__bOn=false;return window.__busy})/8)}
const lt=await ev(()=>({lt:window.__ltNA?null:window.__lt,gaps:window.__gaps}));M.longTasks=lt.lt?lt.lt.length:null;M.longTaskMax=lt.lt&&lt.lt.length?Math.max(...lt.lt.map(x=>x[1])):null;M.frameGaps50=lt.gaps.length;
M.backdropLayers=await ev(()=>[...document.querySelectorAll('body *')].filter(e=>{const cs=getComputedStyle(e);const bf=cs.backdropFilter||cs.webkitBackdropFilter;if(!bf||bf=='none')return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&cs.visibility!='hidden'&&!e.closest('[hidden]')}).length);
M.errors=errs.slice(0,3);
console.log(JSON.stringify(M));if(process.env.JSON12)fs.writeFileSync(process.env.JSON12,JSON.stringify(M,null,1));
let bad=0;if(BUD){const L={ready:6000,tapTab:350,tapRow:350,tapMenu:350,tapMini:400,npOpenFull:1400,sheetOpen:1400,dropped:40,domRows:120,backdrop:6,task:200};
 const chk=(c,m)=>{console.log((c?'  PASS ':'  FAIL ')+m);if(!c)bad++};
 chk(M.ready>0&&M.ready<=L.ready,'cold start to usable app '+M.ready+'ms <= '+L.ready);
 for(const k of ['tapTab','tapRow','tapMenu','tapMini'])chk(M[k]>0&&M[k]<=L[k],k+' tap-to-visible '+M[k]+'ms <= '+L[k]);
 chk(M.npOpenFull>0&&M.npOpenFull<=L.npOpenFull,'Now Playing open '+M.npOpenFull+'ms <= '+L.npOpenFull);
 chk(M.sheetOpen>0&&M.sheetOpen<=L.sheetOpen,'sheet open '+M.sheetOpen+'ms <= '+L.sheetOpen);
 if(BN=='chromium')chk(M.scroll.dropped<=L.dropped,'fast scroll dropped frames '+M.scroll.dropped+' <= '+L.dropped+' (of '+M.scroll.frames+')');
 chk(M.domRows<=L.domRows,'virtual list keeps a small window: '+M.domRows+' rows in the DOM for '+N+' songs');
 chk(M.backdropLayers<=L.backdrop,'visible backdrop-filter layers '+M.backdropLayers+' <= '+L.backdrop);
 if(L.task&&BN=='chromium')chk(M.playbackTaskMsPerSec<=L.task&&M.au&&!M.au.paused,'main-thread work during playback '+M.playbackTaskMsPerSec+'ms/s <= '+L.task);
 chk(errs.length===0,'no page errors '+JSON.stringify(errs.slice(0,2)));console.log(bad?'FAILURES: '+bad:'ALL PASS')}
await c.close();process.exit(bad?1:0);
