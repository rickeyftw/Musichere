// grok15: Library scroll frame-time budget on a large library (1500 songs), Chromium with 4x CPU throttle.
// node tests/scroll15.mjs [--budget] [--json out.json]
import {chromium} from './lib/pw.mjs';import fs from 'fs';
const U=process.env.URL15||('http://localhost:'+(process.env.PORT||8395)+'/Musichere/');const A=process.argv.slice(2),BUD=A.includes('--budget'),JO=A.includes('--json')?A[A.indexOf('--json')+1]:'';
const br=await chromium.launch();const cx=await br.newContext({viewport:{width:402,height:874},deviceScaleFactor:2,serviceWorkers:'block'});
await cx.addInitScript(()=>{try{localStorage.setItem('tn',JSON.stringify({auto:false,onb:1}));localStorage.setItem('tn9ob','1');localStorage.setItem('tn10v','1')}catch(e){}});
const pg=await cx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await pg.goto(U);await pg.waitForTimeout(800);
await pg.evaluate(async()=>{const b=new Blob([new Uint8Array(2000)],{type:'audio/mpeg'});const covs=[];for(let i=0;i<12;i++){const c=document.createElement('canvas');c.width=c.height=600;const x=c.getContext('2d');x.fillStyle='hsl('+i*30+',50%,40%)';x.fillRect(0,0,600,600);covs.push(await new Promise(r=>c.toBlob(r,'image/jpeg',.85)))}
 const db=await new Promise(ok=>{const r=indexedDB.open('tunes',1);r.onupgradeneeded=()=>r.result.createObjectStore('t',{keyPath:'id'});r.onsuccess=()=>ok(r.result)});
 await new Promise(ok=>{const tx=db.transaction('t','readwrite');for(let i=1;i<=1500;i++)tx.objectStore('t').put({id:i,title:'Song number '+i,artist:'Artist '+(i%80),album:'Album '+(i%150),blob:b,size:2000,fx:1,dur:200,cover:covs[i%12],added:Date.now()-i*1000});tx.oncomplete=ok})});
await pg.reload();await pg.waitForTimeout(2500);await pg.click('#nav button[data-v=lib]');await pg.waitForTimeout(2500);
const cdp=await cx.newCDPSession(pg);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
const res=await pg.evaluate(async()=>{const sc=document.querySelector('#main');const fr=[];let run=true,last=performance.now();const loop=t=>{fr.push(t-last);last=t;if(run)requestAnimationFrame(loop)};requestAnimationFrame(loop);
 const t0=performance.now();let dir=1;while(performance.now()-t0<5000){sc.scrollTop+=dir*40;if(sc.scrollTop+sc.clientHeight>=sc.scrollHeight-5)dir=-1;if(sc.scrollTop<=0)dir=1;await new Promise(r=>requestAnimationFrame(r))}
 run=false;const f=fr.slice(3).sort((a,b)=>a-b);const p=q=>f[Math.min(f.length-1,Math.floor(f.length*q))];return{frames:f.length,p50:+p(.5).toFixed(1),p95:+p(.95).toFixed(1),max:+f[f.length-1].toFixed(1),janky:f.filter(x=>x>34).length,blur:[...document.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e);return (s.backdropFilter&&s.backdropFilter!='none')||(s.webkitBackdropFilter&&s.webkitBackdropFilter!='none')}).length,rows:document.querySelectorAll('#main .r').length}});
await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
console.log(JSON.stringify(res));if(JO)fs.writeFileSync(JO,JSON.stringify(res,null,1));
let bad=0;const ok=(c,m)=>{console.log((c?'  PASS ':'  FAIL ')+m);if(!c)bad++};
if(BUD){ok(res.p95<=34,'scroll p95 frame ≤ 34 ms at 4x CPU ('+res.p95+')');ok(res.janky/res.frames<=0.1,'≤10% janky frames ('+res.janky+'/'+res.frames+')');ok(errs.length==0,'no page errors')}
await br.close();console.log(bad?'FAILED '+bad:'ALL PASS');process.exit(bad?1:0);
