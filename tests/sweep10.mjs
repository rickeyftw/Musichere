// Stuck-state + silent-failure sweep. Hangs every external host (and also goes offline), then walks every tab, sheet and menu.
// After the watchdog time nothing may still be loading, no error may be unhandled, and the stuck states must have filed local [auto] bug entries.
import {webkit,chromium} from './lib/pw.mjs';import fs from 'fs';
const U='http://localhost:'+(process.env.PORT||8300)+'/Musichere/',OUT=process.env.OUT||'/workspace/tunes-grok10/';fs.mkdirSync(OUT,{recursive:true});
const WD=process.env.SITE_WD||'/workspace/tunes-grok2-work/';try{fs.unlinkSync(WD+'site')}catch{};fs.symlinkSync(process.env.REPO||'/workspace/Musichere',WD+'site');
const SAFE='(()=>{const add=()=>{if(!document.head)return false;const s=document.createElement("style");s.textContent=":root{--sat:62px!important;--sab:34px!important}";document.head.appendChild(s);return true};if(!add())new MutationObserver((m,o)=>{if(add())o.disconnect()}).observe(document,{childList:true,subtree:true})})()';
let bad=0;const ok=(c,m)=>{console.log((c?'  PASS ':'  FAIL ')+m);if(!c)bad++};
const BN=process.argv[2]||'webkit',B=BN=='chromium'?chromium:webkit;
const SEED=[['Half in Red','Grommet','Half in Red - Single'],['Glycerine','Bush','Sixteen Stone'],['Smile','Wolf Alice','Blue Weekend']];
const c=await B.launchPersistentContext('/tmp/sw10-'+Date.now(),{viewport:{width:402,height:874},deviceScaleFactor:2,isMobile:BN=='chromium'?true:undefined,hasTouch:true,serviceWorkers:'block'});await c.addInitScript(SAFE);
const pg=c.pages()[0]||await c.newPage();const perr=[];pg.on('pageerror',e=>perr.push(e.message));const ev=(f,a)=>pg.evaluate(f,a),W=ms=>pg.waitForTimeout(ms);
await pg.goto(U);await W(1200);
await ev(async L=>{const n=8000*20,b=new ArrayBuffer(44+n*2),v=new DataView(b),Wt=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));Wt(0,'RIFF');v.setUint32(4,36+n*2,true);Wt(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);Wt(36,'data');v.setUint32(40,n*2,true);const w=new Blob([b],{type:'audio/wav'});
 const db=await new Promise((ok,no)=>{const r=indexedDB.open('tunes',1);r.onupgradeneeded=()=>r.result.createObjectStore('t',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 await new Promise((ok,no)=>{const tx=db.transaction('t','readwrite');L.forEach((x,i)=>tx.objectStore('t').put({id:i+1,title:x[0],artist:x[1],album:x[2],blob:w,size:w.size,fx:1,chk:i==2?1:0,dur:20,added:Date.now()-i}));tx.oncomplete=ok;tx.onerror=()=>no(tx.error)});db.close();
 localStorage.setItem('tn',JSON.stringify({auto:false,onb:1,theme:'dark'}));localStorage.setItem('tn9ob','1');localStorage.setItem('tn10v','1');localStorage.setItem('tn10wd','1500');localStorage.setItem('tnp',JSON.stringify([{id:11,name:'Gym',ids:[1]}]))},SEED);
await pg.route(/^https?:\/\/(?!localhost)/,()=>{});   // every external request hangs forever
await pg.reload();await W(2500);
const reset=()=>ev(()=>{try{cxClose()}catch(e){}try{closeModal()}catch(e){}try{apClose()}catch(e){}$('#np').hidden=true;D.v=null;D.sel=null;D.q=''});
const SCREENS=[
 ['home',()=>{D.tab='home';draw()}],['library: songs',()=>{D.tab='lib';D.sub='songs';draw()}],['library: albums',()=>{D.tab='lib';D.sub='albums';draw()}],['library: artists',()=>{D.tab='lib';D.sub='artists';draw()}],['library: playlists',()=>{D.tab='lib';D.sub='lists';draw()}],['library: liked',()=>{D.tab='lib';D.sub='liked';draw()}],['library: youtube',()=>{D.tab='lib';D.sub='yt';draw()}],['library: needs review',()=>{D.tab='lib';D.sub='check';draw()}],
 ['library artist page',()=>{D.tab='lib';D.v={k:'artist',v:'Grommet'};draw()}],['playlist page',()=>{D.tab='lib';D.v={k:'pl',v:11};draw()}],['settings',()=>{D.tab='set';draw()}],
 ['now playing',()=>{start([1],1);$('#np').hidden=false;npv()}],['artist sheet',()=>{apOpen('Grommet',true)}],['lyrics',()=>{lyPage(3)}],['fix info',()=>{fixSheet9(3)}],['up next',()=>{queueView()}],['identify',()=>{idPage()}],['equalizer',()=>{eqPage()}],['bug reports',()=>{bugPage()}],['edit info',()=>{edit(3)}],['song menu',()=>{menu(1)}],['add sheet',()=>{const b=document.querySelector('[data-a=add]');b&&b.click()}]];
const LOAD='.card.sk,.fc9.sk,.sk9,.lm10,.spin9,.busy9';
const stillLoading=()=>ev(sel=>{const out=[],vis=e=>{if(e.closest('#toast,[hidden]'))return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0},TX=/^(Searching|Looking up|Loading(?! more)|Checking|Identifying|Listening|Finding)[^\n]{0,60}(…|\.\.\.)$/;
 for(const r of ['#main','#modal','#ap','#np','#cx10']){const root=document.querySelector(r);if(!root||root.hidden)continue;
  root.querySelectorAll(sel).forEach(e=>{if(vis(e))out.push(r+' '+e.className)});
  root.querySelectorAll('p,small,span,div,h3,.mut').forEach(e=>{if(!e.children.length&&vis(e)&&TX.test(e.textContent.trim()))out.push(r+' text: '+e.textContent.trim().slice(0,40))})}
 return out},LOAD);
console.log('=== every external host hangs; '+SCREENS.length+' screens');
let sawWd=0;
for(const [name,fn] of SCREENS){await reset();await W(150);try{await ev(fn)}catch(e){ok(false,name+' threw '+String(e).slice(0,100));continue}
 await W(5200);const left=await stillLoading();const wd=await ev(()=>document.querySelectorAll('.wd10').length);sawWd+=wd;
 ok(left.length===0,name+': nothing still loading after the timeout'+(wd?' (Retry card shown)':'')+(left.length?' → '+left.join(' | '):''));
 if(name=='artist sheet')await pg.screenshot({path:OUT+'stuck-artist-retry.png'})}
// retry button re-runs the load, then times out again into a Retry card
await reset();await ev(()=>{apOpen('Bush',true)});await W(5200);
const rt=await ev(()=>!!document.querySelector('#ap [data-a=retry10]'));ok(rt,'the artist sheet offers Retry');
if(rt){await pg.click('#ap [data-a=retry10]');await W(300);const sk=await ev(()=>!!document.querySelector('#ap .card.sk,#ap .lm10'));await W(5200);const again=await ev(()=>!!document.querySelector('#ap [data-a=retry10]')&&!document.querySelector('#ap .card.sk,#ap .lm10'));ok(again,'Retry restarts loading ('+(sk?'skeleton shown':'immediate')+') and never sticks again')}
// stuck states filed local bug entries
await reset();await W(800);
const bugs=await ev(async()=>{const L=await bugs();return L.filter(r=>r.auto).map(r=>({d:r.desc.slice(0,90),vf:!!(r.data&&r.data.vf&&r.data.vf.length),act:!!(r.data&&r.data.actions),auto:!!(r.data&&r.data.auto)}))});
console.log('   auto entries: '+bugs.length);bugs.slice(0,5).forEach(b=>console.log('    '+JSON.stringify(b)));
ok(bugs.some(b=>/stuck/.test(b.d)),'stuck states filed an [auto] bug entry (visible in Settings > Advanced > bug reports)');ok(bugs.every(b=>b.vf&&b.auto),'auto entries carry the full capture: network log and cause');
// offline: fast failure, no skeletons
await c.setOffline(true);
for(const [name,fn] of SCREENS.filter(s=>/artist|lyrics|fix info|home|identify/.test(s[0]))){await reset();await W(150);try{await ev(fn)}catch(e){ok(false,name+' (offline) threw '+String(e).slice(0,100));continue}await W(6500);const left=await stillLoading();ok(left.length===0,name+' (offline): nothing still loading'+(left.length?' → '+left.join(' | '):''))}
await c.setOffline(false);
// no silent / unhandled failures
const er=await ev(()=>({errs:ERRS.filter(e=>!/^resource failed/.test(e.m)).map(e=>e.m.slice(0,140)),caught:CAUGHT10.length,top:CAUGHT10.slice(-4).map(x=>x.c+': '+x.m.slice(0,60))}));
console.log('   logged caught errors: '+er.caught+'  '+JSON.stringify(er.top));
ok(er.errs.length===0&&perr.length===0,'no unhandled errors or rejections during the whole sweep '+JSON.stringify([...er.errs,...perr].slice(0,4)));
await c.close();console.log(bad?'FAILURES: '+bad:'ALL PASS');process.exit(bad?1:0);
