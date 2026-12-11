import {chromium,webkit} from '../lib/pw.mjs';import fs from 'fs';import crypto from 'crypto';import {execSync} from 'child_process';import zlib from 'zlib';
const U='http://localhost:'+(process.env.PORT||8300)+'/Musichere/',WD=process.env.SITE_WD||'/workspace/tunes-grok2-work/',OUT=process.env.OUT||'/workspace/tunes-grok10/';
const UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const link=t=>{try{fs.unlinkSync(WD+'site')}catch{};fs.symlinkSync(t,WD+'site')};
const wav=()=>{const n=16000,b=Buffer.alloc(44+n*2);b.write('RIFF');b.writeUInt32LE(36+n*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(16000,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);for(let i=0;i<n;i++)b.writeInt16LE(Math.round(Math.sin(i/10)*8000),44+i*2);return b};
fs.writeFileSync(WD+'gen tone.wav',wav());
const only=process.argv[2];let bad=0;const ok=(c,m)=>{console.log((c?'  PASS ':'  FAIL ')+m);if(!c)bad++};
const SCAN=()=>{const W=innerWidth,out=[];for(const e of document.querySelectorAll('body *')){if(e.closest('.mesh,.npbg,#bgl,.qps,.chips,.seg,#ytv,svg,.eq,[hidden],#more,.glow')||e.classList.contains('glow'))continue;const r=e.getBoundingClientRect();if(!r.width||!r.height)continue;const cs=getComputedStyle(e);if(cs.visibility=='hidden'||cs.display=='none'||+cs.opacity===0)continue;
  if(r.right>W+1||r.left<-1)out.push((e.id||e.className||e.tagName)+' '+Math.round(r.left)+'..'+Math.round(r.right));}
  return out.slice(0,6)};
const EDGE=()=>{const W=innerWidth,out=[];for(const e of document.querySelectorAll('body *')){if(e.closest('.mesh,.qps,.chips,.seg,svg,[hidden]'))continue;const r=e.getBoundingClientRect();if(!r.width||!r.height||r.width>70||r.height>140)continue;const cs=getComputedStyle(e);if(cs.visibility=='hidden'||cs.display=='none')continue;if(r.right>W-2&&(cs.position=='fixed'||cs.position=='absolute'))out.push((e.id||e.className||e.tagName)+' '+Math.round(r.left)+'..'+Math.round(r.right))}return out};
for (const [n,B] of [['webkit',webkit],['chromium',chromium]]) {
 if(only&&only!==n)continue;console.log('=== '+n);
 const br=await B.launch(n==='chromium'?{args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']}:{});
 const o1={viewport:{width:402,height:874},deviceScaleFactor:3,hasTouch:true,userAgent:n==='webkit'?UA:undefined,colorScheme:'dark'};
 const ctx=n==='webkit'?await B.launchPersistentContext('/tmp/g4wk'+Date.now(),o1):await br.newContext({...o1,permissions:['microphone']});
 await ctx.addInitScript(()=>{document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='html:root{--sat:62px;--sab:34px}';document.head.appendChild(s)})});
 const pg=await ctx.newPage();const errs=[],net=[],cons=[];let STEP='';pg.on('console',m=>{if(m.type()==='error')cons.push(STEP+': '+m.text().slice(0,60))});
 pg.on('pageerror',e=>{if(/access control checks/.test(e.message))net.push('CORS');else errs.push(e.message)});
 pg.on('dialog',d=>d.accept('Test list'));
 const txt=()=>pg.evaluate(()=>document.body.innerText),ev=(f,a)=>pg.evaluate(f,a);
 // --- grok1 seed
 link((process.env.REPO||'/workspace/Musichere'));await pg.goto(U);await pg.waitForTimeout(1800);
 await ev(async()=>{const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));const w=(()=>{const n=8000*90,b=new ArrayBuffer(44+n*2),v=new DataView(b),W=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));W(0,'RIFF');v.setUint32(4,36+n*2,true);W(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);W(36,'data');v.setUint32(40,n*2,true);for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.round(Math.sin(i/10)*3000),true);return new Blob([b],{type:'audio/wav'})})();
  const cv=document.createElement('canvas');cv.width=cv.height=300;const x=cv.getContext('2d'),g=x.createLinearGradient(0,0,300,300);g.addColorStop(0,'#ff7a18');g.addColorStop(1,'#af002d');x.fillStyle=g;x.fillRect(0,0,300,300);
  const cover=await new Promise(r=>cv.toBlob(r,'image/jpeg',.9));
  const db=await new Promise((ok,no)=>{const r=indexedDB.open('tunes',1);r.onupgradeneeded=()=>r.result.createObjectStore('t',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
  const recs=[{id:1,title:'Smile',artist:'Wolf Alice',album:'Blue Weekend',blob:w,size:w.size,fav:true,cover,fx:1},{id:2,title:'Seed Two',artist:'Artist A',album:'Album X',blob:w,size:w.size,fav:false,cover:null,fx:1},{id:7,title:'Weird',blob:w,size:w.size,fx:1}];
  await new Promise((ok,no)=>{const tx=db.transaction('t','readwrite');recs.forEach(r=>tx.objectStore('t').put(r));tx.oncomplete=ok;tx.onerror=()=>no(tx.error)});db.close();
  localStorage.setItem('tnp',JSON.stringify([{id:5,name:'My list',ids:[1,2]}]));localStorage.setItem('tn',JSON.stringify({auto:false}))});
 await pg.reload();await pg.waitForTimeout(1500);

 let R;await pg.waitForTimeout(800);
 const reset=async()=>{await ev(()=>{try{if(!document.getElementById('modal').hidden)closeModal();const a=document.getElementById('ap');if(a&&!a.hidden)act('apc',{},document.body,null);const n=document.getElementById('np');if(!n.hidden)act('npc',{},document.body,null);if(D.sel){D.sel=null;bulkBar&&bulkBar()}}catch(e){console.error('reset '+e.message)}});await pg.waitForTimeout(250)};
 const state=()=>ev(()=>({md:document.getElementById('modal').hidden,np:document.getElementById('np').hidden,ap:(document.getElementById('ap')||{hidden:true}).hidden,ov:document.body.style.overflow||'',top:(()=>{const e=document.elementFromPoint(innerWidth/2,innerHeight*.4);return e?(e.closest('#main')?'main':e.id||e.className):'none'})()}));
 const SKIP=/^(mdel|clear|clrbug|bdl|pldel|del|bdel|upd|xport|mport|sxp|smp|fix|fixre|upcov|bgpick|bgclr|add|dl|dlall|persist|ytsearch|idrec|idhum|clrart|clrimg|bexp|tab|idbatch|idbap|sc|scrun|ytplay|mnewpl|newpl|plren|bpl|idkt|outp)$/;
 let clicked=0,issues=[];const S0=await ev(()=>JSON.stringify(S));
 for(const tb of ['home','lib','find','set']){
  await reset();await pg.click('#nav [data-v='+tb+']');await pg.waitForTimeout(300);
  const sels=await ev(()=>[...document.querySelectorAll('#main [data-a]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&!e.closest('[hidden]')}).map((e,i)=>{e.dataset.sw=i;return{i,a:e.dataset.a,v:e.dataset.v||''}}));
  for(const s of sels){if(SKIP.test(s.a))continue;
   await reset();await ev(t=>{if(D.tab!==t){D.tab=t;D.v=null;D.sgo=null;D.it=null;draw()}},tb);
   const ok1=await ev(s=>{const e=[...document.querySelectorAll('#main [data-a]')].filter(x=>x.dataset.a===s.a&&(x.dataset.v||'')===s.v)[0];if(!e)return false;e.scrollIntoView({block:'center'});return true},s);if(!ok1)continue;
   STEP=tb+' '+s.a+'/'+s.v;const e0=errs.length;if(s.a==='pl'){console.log('PLDBG',JSON.stringify(await ev(()=>{const e=document.querySelector('#main [data-a=pl]');const r=e.getBoundingClientRect();const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return{r:[r.left,r.top,r.width,r.height],hit:h&&(h.id||h.className||h.tagName),par:h&&h.parentElement&&h.parentElement.className}})))}try{const pt=await ev(s=>{const e=[...document.querySelectorAll('#main [data-a]')].filter(x=>x.dataset.a===s.a&&(x.dataset.v||'')===s.v)[0];const r=e.getBoundingClientRect();const x=r.left+Math.min(r.width/2,40),y=r.top+r.height/2;const h=document.elementFromPoint(x,y);return{x,y,ok:!!h&&(h===e||e.contains(h)),hit:h&&(h.id||h.className||h.tagName)}},s);if(!pt.ok)throw new Error('covered by '+pt.hit);await pg.mouse.click(pt.x,pt.y)}catch(x){issues.push(tb+' '+s.a+'/'+s.v+' not clickable: '+x.message.split('\n').filter(l=>/intercept|stable|visible|scroll/.test(l)).slice(-3).join(' / ').slice(0,300))}
   clicked++;await pg.waitForTimeout(350);if(errs.length>e0)issues.push(tb+' '+s.a+'/'+s.v+' -> '+errs.slice(e0).join('|'));
   // every open sheet must have a close path and a bug button
   const st=await ev(()=>{const m=document.getElementById('modal');if(m.hidden)return null;return{isBug:!!m.querySelector('#bgd'),bug:!!m.querySelector('.bugb'),close:!!m.querySelector('[data-a=ecl],[data-a=bclose],[data-a=mcl],[data-a=idcl],.chip')}});
   if(st&&!st.isBug&&(st.bug||!st.close))issues.push(tb+' '+s.a+' sheet '+(st.bug?'shows a report icon (reporting lives in Settings and the song menu) ':'')+(!st.close?'is missing close':''));
   // settings groups: click every visible control inside
   if(tb==='set'&&s.a==='sgo'){const L=await ev(()=>[...document.querySelectorAll('#main input[type=checkbox][data-k], #main select[data-k]')].map(e=>e.dataset.k));for(const k of L){if(/^(bugFab|shrink|ask)$/.test(k))continue;const e1=errs.length;await ev(k=>{const e=document.querySelector('#main [data-k="'+k+'"]');if(!e)return;if(e.type==='checkbox'){e.checked=!e.checked}else{e.selectedIndex=(e.selectedIndex+1)%e.options.length}e.dispatchEvent(new Event('change',{bubbles:true}))},k);await pg.waitForTimeout(120);if(errs.length>e1)issues.push('setting '+k+' -> '+errs.slice(e1).join('|'))}}
  }}
 await reset();await ev(s=>{const o=JSON.parse(s);for(const k of Object.keys(S))if(!(k in o))delete S[k];Object.assign(S,o);sv();theme();draw()},S0);await pg.waitForTimeout(300);
 STEP='playback';
 // playback: local play/pause/skip
 await pg.click('#nav [data-v=lib]');await pg.waitForTimeout(300);await ev(()=>{D.sub='songs';draw()});await pg.click('#lst .r');await pg.waitForTimeout(800);
 const ps=async()=>ev(()=>({cur:String(D.cur),paused:P.paused(),t:+P.time().toFixed(1)}));
 const a1=await ps();await pg.click('#mini [data-a=pp]');await pg.waitForTimeout(300);const a2=await ps();await pg.click('#mini [data-a=pp]');await pg.waitForTimeout(500);const a3=await ps();await pg.click('#mini [data-a=nx]');await pg.waitForTimeout(700);const a4=await ps();
 ok(!a1.paused&&a2.paused&&!a3.paused&&a4.cur!==a1.cur,'local play / pause / resume / next from the mini player '+JSON.stringify([a1,a2,a3,a4]));
 await pg.click('[data-a=np]');await pg.waitForTimeout(600);await pg.click('#np [data-a=pv]');await pg.waitForTimeout(500);await pg.click('#np [data-a=pp]');await pg.waitForTimeout(300);const b1=await ps();await pg.click('#np [data-a=pp]');await pg.waitForTimeout(400);const b2=await ps();
 ok(b1.paused&&!b2.paused,'Now Playing play/pause '+JSON.stringify([b1,b2]));
 // like toggles exactly once (no double handlers)
 const f0=await ev(()=>byId(D.cur).fav);await pg.click('#np #nfav');await pg.waitForTimeout(300);const f1=await ev(()=>byId(D.cur).fav);await pg.click('#np #nfav');await pg.waitForTimeout(300);const f2=await ev(()=>byId(D.cur).fav);
 ok(f1===!f0&&!!f2===!!f0,'Like toggles exactly once per tap '+[f0,f1,f2]);
 // queue sheet: move/remove
 await pg.click('#np [data-a=queue]');await pg.waitForTimeout(400);const q0=await ev(()=>D.ord.length);const hasQ=await pg.$('#modal [data-a=qrm]');if(hasQ){await pg.click('#modal [data-a=qrm]');await pg.waitForTimeout(300)}const q1=await ev(()=>D.ord.length);ok(!hasQ||q1===q0-1,'Up Next remove works ('+q0+'→'+q1+')');
 await reset();
 // sleep, output, EQ
 await pg.click('[data-a=np]');await pg.waitForTimeout(500);await pg.click('#np [data-a=slq]');await pg.waitForTimeout(400);R=await state();await reset();
 await ev(()=>eqPage());await pg.waitForTimeout(400);const eqc=await pg.$('#modal input[data-k=eqOn],#modal [data-k=eqOn]');if(eqc){await pg.click('#modal [data-k=eqOn]');await pg.waitForTimeout(500);await pg.click('#modal [data-k=eqOn]');await pg.waitForTimeout(300)}ok(!!eqc,'EQ sheet opens and toggles');await reset();
 await ev(()=>{if(!D.Y.length){D.Y.push({id:'y:dQw4w9WgXcQ',yt:1,kind:'v',v:'dQw4w9WgXcQ',l:null,title:'Never Gonna Give You Up',artist:'Rick Astley',album:'YouTube',fav:false,added:Date.now()});svy()}});
 // YouTube item play (IFrame API; may be offline in the sandbox)
 await ev(()=>{D.tab='lib';D.sub='yt';S.showYT=true;draw()});await pg.waitForTimeout(400);const yr=await pg.$('#lst .r[data-a=play]');if(yr){await yr.click();await pg.waitForTimeout(2500);R=await ev(()=>({cur:String(D.cur),yt:!!(byId(D.cur)||{}).yt,vid:YP.vid||null,st:YP.st}));ok(R.yt,'YouTube item starts through the IFrame player '+JSON.stringify(R));await pg.click('#mini [data-a=pp]');await pg.waitForTimeout(400)}
 await reset();
 // search: local live results + splay
 await pg.click('#nav [data-v=find]');await pg.waitForTimeout(300);await pg.fill('#sq','smi');await pg.waitForTimeout(300);R=await ev(()=>document.querySelectorAll('#sloc [data-a=splay]').length);ok(R>=1,'Search shows live library matches ('+R+')');if(R){await pg.click('#sloc [data-a=splay]');await pg.waitForTimeout(500);ok(await ev(()=>byId(D.cur).title)==='Smile','tapping a library match plays it')}
 // delete (with confirm) from the song menu
 await reset();await ev(()=>{D.tab='lib';D.sub='songs';D.v=null;draw()});await pg.waitForTimeout(300);const n0=await ev(()=>D.T.length);
 await pg.click('#lst .r:last-child [data-a=menu]');await pg.waitForTimeout(800);await pg.click('#cx10 [data-a=mdel]');await pg.waitForTimeout(900);const n1=await ev(()=>D.T.length);R=await state();
 ok(n1===n0-1&&R.md&&R.top==='main','delete from the song menu removes one song and closes the sheet '+n0+'→'+n1+' '+JSON.stringify(R));
 R=await state();ok(R.md&&R.np&&R.ap&&!R.ov&&R.top==='main','no stuck overlay or scroll lock after the sweep '+JSON.stringify(R));
 ok(issues.length===0,'button sweep: '+clicked+' controls tapped, issues: '+(issues.length?issues.join(' || '):'none'));
 console.log('  console errors:',cons.length?cons.slice(0,8).join(' | '):'none');

 console.log('  pageerrors:',errs.length?errs.join(' | '):'none');if(errs.length)bad++;
 await ctx.close();await br.close();
}
console.log(bad?'FAILURES: '+bad:'ALL PASS');