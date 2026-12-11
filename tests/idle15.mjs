// grok15 battery / idle-work probe: what the app does per second in each state (Chromium + CDP, 4x CPU).
// node tests/idle15.mjs [--budget] [--json out.json]     URL15 env = site
import {chromium} from './lib/pw.mjs';import fs from 'fs';
const U=process.env.URL15||('http://localhost:'+(process.env.PORT||8395)+'/Musichere/');const A=process.argv.slice(2),BUD=A.includes('--budget'),JO=A.includes('--json')?A[A.indexOf('--json')+1]:'';
const WIN=+(process.env.WIN15||6000);
const INIT=()=>{window.__hid=false;try{Object.defineProperty(Document.prototype,'hidden',{configurable:true,get(){return window.__hid}});Object.defineProperty(Document.prototype,'visibilityState',{configurable:true,get(){return window.__hid?'hidden':'visible'}})}catch(e){}
 const C=window.__c={to:0,iv:0,raf:0,src:{}};const key=()=>{const s=(new Error().stack||'').split('\n').find(l=>/\/Musichere\/(?:index\.html)?:\d+:\d+/.test(l)&&!/__wrap15/.test(l));const m=s&&s.match(/\/Musichere\/(?:index\.html)?:(\d+):(\d+)/);if(m&&m[1]==='1815'){const fr=(new Error().stack||'').split('\n').filter(l=>/\/Musichere\//.test(l)).slice(1,5).map(l=>(l.match(/:(\d+):\d+\)?$/)||[])[1]).join('<');return '1815<'+fr}return m?m[1]+':'+m[2]:'?'};
 const st=window.setTimeout,si=window.setInterval,ra=window.requestAnimationFrame;
 window.setTimeout=function __wrap15(f,d,...a){const k='to@'+key();return st(function(){C.to++;C.src[k]=(C.src[k]||0)+1;return typeof f=='function'?f.apply(this,arguments):0},d,...a)};
 window.setInterval=function __wrap15(f,d,...a){const k='iv@'+key();return si(function(){C.iv++;C.src[k]=(C.src[k]||0)+1;return typeof f=='function'?f.apply(this,arguments):0},d,...a)};
 window.requestAnimationFrame=function __wrap15(f){const k='raf@'+key();return ra(function(t){C.raf++;C.src[k]=(C.src[k]||0)+1;return f(t)})};
 try{localStorage.setItem('tn',JSON.stringify({auto:false,onb:1}));localStorage.setItem('tn9ob','1');localStorage.setItem('tn10v','1');localStorage.setItem('tn13tipq','1')}catch(e){}};
const br=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const cx=await br.newContext({viewport:{width:402,height:874},deviceScaleFactor:2,hasTouch:true,serviceWorkers:'block'});
await cx.addInitScript(INIT);const pg=await cx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));let nreq=0,rq=[];pg.on('request',r=>{if(!/^http:\/\/localhost/.test(r.url())&&!/^(data|blob):/.test(r.url())){nreq++;rq.push(r.url().replace(/\?.*/,'').slice(0,70))}});
await pg.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
const cdp=await cx.newCDPSession(pg);await cdp.send('Performance.enable');
const W=ms=>pg.waitForTimeout(ms),ev=(f,a)=>pg.evaluate(f,a);
await pg.goto(U);await W(1000);
await ev(async()=>{const mk=sec=>{const n=8000*sec,b=new ArrayBuffer(44+n*2),v=new DataView(b),Wt=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));Wt(0,'RIFF');v.setUint32(4,36+n*2,true);Wt(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);Wt(36,'data');v.setUint32(40,n*2,true);for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.sin(i/9)*800,true);return new Blob([b],{type:'audio/wav'})};
 const L=mk(120),S=mk(2);const db=await new Promise((ok,no)=>{const r=indexedDB.open('tunes',1);r.onupgradeneeded=()=>r.result.createObjectStore('t',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 await new Promise((ok,no)=>{const tx=db.transaction('t','readwrite');for(let i=1;i<=60;i++)tx.objectStore('t').put({id:i,title:'Song '+i,artist:'Artist '+(i%9),album:'Album '+(i%5),blob:i<=4?L:S,size:(i<=4?L:S).size,fx:1,dur:i<=4?120:2,added:Date.now()-i*1000});tx.oncomplete=ok;tx.onerror=()=>no(tx.error)})});
await pg.reload();await W(2500);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
const met=async()=>{const m=(await cdp.send('Performance.getMetrics')).metrics,o={};m.forEach(x=>o[x.name]=x.value);return o};
async function paints(ms){const evs=[];const h=e=>evs.push(...e.value);cdp.on('Tracing.dataCollected',h);await cdp.send('Tracing.start',{categories:'devtools.timeline,disabled-by-default-devtools.timeline.frame',transferMode:'ReportEvents'});await W(ms);
 const done=new Promise(r=>cdp.once('Tracing.tracingComplete',r));await cdp.send('Tracing.end');await done;cdp.off('Tracing.dataCollected',h);const n=k=>evs.filter(e=>e.name===k&&e.ph!=='E').length;return{paint:n('Paint'),composite:n('CompositeLayers')+n('Commit'),frames:n('DrawFrame')}}
async function state(name,setup){await ev(setup);await W(1500);await ev(()=>{__c.to=__c.iv=__c.raf=0;__c.src={}});nreq=0;rq=[];const a=await met();const pt=await paints(WIN);const b=await met();
 const c=await ev(()=>({to:__c.to,iv:__c.iv,raf:__c.raf,src:Object.entries(__c.src).sort((x,y)=>y[1]-x[1]).slice(0,6),anim:document.getAnimations().filter(a=>a.playState==='running').length,inf:document.getAnimations().filter(a=>a.playState==='running'&&a.effect&&a.effect.getTiming().iterations===Infinity).length,playing:!!(window.au&&!au.paused),t:window.au?Math.round(au.currentTime):-1}));
 const s=WIN/1000,r=x=>Math.round(x*10)/10;
 const o={state:name,timersPerSec:r((c.to+c.iv)/s),rafPerSec:r(c.raf/s),taskMsPerSec:r((b.TaskDuration-a.TaskDuration)*1000/s),scriptMsPerSec:r((b.ScriptDuration-a.ScriptDuration)*1000/s),layoutsPerSec:r((b.LayoutCount-a.LayoutCount)/s),stylesPerSec:r((b.RecalcStyleCount-a.RecalcStyleCount)/s),paintsPerSec:r(pt.paint/s),framesPerSec:r(pt.frames/s),runningAnimations:c.anim,infiniteAnimations:c.inf,netReqs:nreq,reqs:[...new Set(rq)].slice(0,4),playing:c.playing,top:c.src};
 console.log(JSON.stringify(o));return o}
const R=[];
R.push(await state('idle-foreground',()=>{D.tab='lib';D.sub='songs';draw();ui()}));
R.push(await state('playing-np-closed',()=>{start([1,2,3,4],1)}));
R.push(await state('playing-np-open',()=>{const b=document.querySelector('[data-a=np]');b&&b.click()}));
R.push(await state('playing-lyrics-sheet',()=>{lyPage(D.cur)}));
R.push(await state('playing-genius-sheet',()=>{closeModal();gi14Open(D.cur)}));
R.push(await state('paused-np-open',()=>{closeModal();au.pause()}));
R.push(await state('paused-np-closed',()=>{act('npc',{},document.body,null)}));
R.push(await state('hidden-paused',()=>{window.__hid=true;document.dispatchEvent(new Event('visibilitychange'))}));
R.push(await state('hidden-playing',()=>{au.play()}));
R.push(await state('visible-playing-again',()=>{window.__hid=false;document.dispatchEvent(new Event('visibilitychange'))}));
const out={engine:'chromium',throttle:'4x',window_ms:WIN,states:R,errors:errs.slice(0,3)};if(JO)fs.writeFileSync(JO,JSON.stringify(out,null,1));
let bad=0;const chk=(c,m)=>{console.log((c?'  PASS ':'  FAIL ')+m);if(!c)bad++};
if(BUD){const g=n=>R.find(x=>x.state===n);
 for(const n of ['hidden-paused','hidden-playing']){const x=g(n);chk(x.rafPerSec===0,n+': no animation frames ('+x.rafPerSec+'/s)');chk(x.timersPerSec<=1.2,n+': at most ~1 timer per second ('+x.timersPerSec+'/s)');chk(x.taskMsPerSec<=15,n+': main thread under 15 ms/s ('+x.taskMsPerSec+')')}
 for(const n of ['paused-np-closed','idle-foreground']){const x=g(n);chk(x.rafPerSec===0,n+': no animation frames ('+x.rafPerSec+'/s)');chk(x.timersPerSec<=1.2,n+': at most ~1 timer per second ('+x.timersPerSec+'/s)');chk(x.infiniteAnimations===0,n+': no endless CSS animations ('+x.infiniteAnimations+')');chk(x.paintsPerSec<=1,n+': nothing repaints ('+x.paintsPerSec+'/s)')}
 {const x=g('paused-np-open');chk(x.rafPerSec===0&&x.timersPerSec<=1.2&&x.infiniteAnimations===0,'paused with Now Playing open is idle '+JSON.stringify({raf:x.rafPerSec,t:x.timersPerSec,inf:x.infiniteAnimations}))}
 {const x=g('playing-np-closed');chk(x.playing&&x.timersPerSec<=4&&x.rafPerSec<=1&&x.taskMsPerSec<=40,'playing with Now Playing closed stays light '+JSON.stringify({t:x.timersPerSec,raf:x.rafPerSec,task:x.taskMsPerSec}))}
 {const x=g('playing-np-open');chk(x.playing&&x.timersPerSec<=6&&x.taskMsPerSec<=80,'playing with Now Playing open stays light '+JSON.stringify({t:x.timersPerSec,raf:x.rafPerSec,task:x.taskMsPerSec}))}
 chk(R.filter(x=>/paused|hidden|idle/.test(x.state)).every(x=>x.netReqs===0),'no network requests while idle, paused or hidden '+JSON.stringify(R.map(x=>x.netReqs)));
 chk(errs.length===0,'no page errors '+JSON.stringify(errs.slice(0,2)));console.log(bad?'FAILURES: '+bad:'ALL PASS')}
await br.close();process.exit(bad?1:0);
