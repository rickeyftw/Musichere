import {webkit,chromium} from './lib/pw.mjs';import fs from 'fs';
const U='http://localhost:'+(process.env.PORT||8300)+'/Musichere/',WD=process.env.SITE_WD||'/workspace/tunes-grok2-work/',OUT=process.env.OUT||'/workspace/tunes-grok10/';fs.mkdirSync(OUT,{recursive:true});
try{fs.unlinkSync(WD+'site')}catch{};fs.symlinkSync(process.env.REPO||'/workspace/Musichere',WD+'site');
const SAFE='(()=>{const add=()=>{if(!document.head)return false;const s=document.createElement("style");s.textContent=":root{--sat:62px!important;--sab:34px!important}";document.head.appendChild(s);return true};if(!add())new MutationObserver((m,o)=>{if(add())o.disconnect()}).observe(document,{childList:true,subtree:true})})()';
let bad=0;const ok=(c,m)=>{console.log((c?'  PASS ':'  FAIL ')+m);if(!c)bad++};
const BN=process.argv[2]||'webkit',B=BN=='chromium'?chromium:webkit;
const SEED=[['Half in Red','Grommet','Half in Red - Single'],['Glycerine','Bush','Sixteen Stone'],['Lightning Crashes','Live','Throwing Copper'],['Creep','Radiohead','Pablo Honey']];
async function mk(theme){const c=await B.launchPersistentContext('/tmp/ar10-'+Date.now()+Math.random(),{viewport:{width:402,height:874},deviceScaleFactor:2,isMobile:B===webkit?undefined:true,hasTouch:true,serviceWorkers:'block'});await c.addInitScript(SAFE);const pg=c.pages()[0]||await c.newPage();
 pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));await pg.goto(U);await pg.waitForTimeout(1500);
 await pg.evaluate(async([L,theme])=>{const n=8000*20,b=new ArrayBuffer(44+n*2),v=new DataView(b),W=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));W(0,'RIFF');v.setUint32(4,36+n*2,true);W(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);W(36,'data');v.setUint32(40,n*2,true);const w=new Blob([b],{type:'audio/wav'});
  const db=await new Promise((ok,no)=>{const r=indexedDB.open('tunes',1);r.onupgradeneeded=()=>r.result.createObjectStore('t',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
  await new Promise((ok,no)=>{const tx=db.transaction('t','readwrite');L.forEach((x,i)=>tx.objectStore('t').put({id:i+1,title:x[0],artist:x[1],album:x[2],blob:w,size:w.size,fx:1,added:Date.now()-i}));tx.oncomplete=ok;tx.onerror=()=>no(tx.error)});db.close();
  localStorage.setItem('tn',JSON.stringify({auto:false,onb:1,theme}));localStorage.setItem('tn9ob','1');localStorage.setItem('tn10v','1')},[SEED,theme]);
 await pg.reload();await pg.waitForTimeout(2200);return{c,pg}}
const {c,pg}=await mk('dark');const ev=(f,a)=>pg.evaluate(f,a),W=ms=>pg.waitForTimeout(ms);
ok(await ev(()=>VER)==='2026-12-11 grok16','grok10 loaded');
// ---- unit: Wikipedia candidates are judged on music, never taken by name
const u=await ev(()=>({dis:wpOk10({type:'disambiguation',description:'Topics referred to by the same term',extract:'Grommet may refer to:'},false),eyelet:wpOk10({type:'standard',description:'Ring or edge strip inserted into a hole through thin material',extract:'A grommet is a ring or edge strip inserted into a hole through thin material, typically a sheet of textile.'},false),
 band:wpOk10({type:'standard',description:'English rock band',extract:'Bush are an English rock band formed in London in 1992.'},false),title:[wpTitleOk10('Bush (band)','Bush'),wpTitleOk10('Kate Bush','Bush')]}));
ok(u.dis===false&&u.eyelet===false&&u.band===true&&u.title[0]===true&&u.title[1]===false,'Wikipedia filter: rejects disambiguation and the eyelet page, accepts a band page '+JSON.stringify(u));
// ---- Grommet, real network
const t0=Date.now();let G=null;
// MusicBrainz is a shared public server that answers 503 under load: retry the whole lookup up to 3 times with backoff (fresh cache and circuit each time). The assertions below are unchanged.
for(let at=1;at<=3;at++){G=await ev(async()=>{const R=await arFetch('Grommet');return JSON.parse(JSON.stringify(R))});if(G&&G.mbid&&G.ver10&&G.ver10.mb)break;console.log('   (MusicBrainz attempt '+at+' found no artist; retrying in '+(at*4)+'s)');await pg.waitForTimeout(at*4000);await ev(async()=>{try{for(const k in CB10)delete CB10[k];await kclr('ar10:')}catch(e){}})}console.log('   (Grommet took '+Math.round((Date.now()-t0)/100)/10+'s)');
console.log('   '+JSON.stringify({src:G.src,country:G.country,mbid:G.mbid,wp:G.wp&&G.wp.d,links:Object.keys(G.links),albums:G.albums.slice(0,4).map(a=>a.t+' '+a.y+' '+a.k),tops:G.tops.map(x=>x.t),photos:(G.photos||[]).length,fans:G.fans,bio:G.bio&&G.bio.s,facts:G.facts.length}));
ok(!G.wp||(/band|music|singer|rapper|duo|DJ|producer/i.test(G.wp.d)&&!/eyelet|ring or edge|hole/i.test(G.wp.x)),'Grommet: Wikipedia is either absent or about music, never the eyelet page');
ok(G.mbid==='55122951-ec61-41cd-aac4-4d9c46c07f08'||G.mbid,'Grommet: MusicBrainz artist found ('+G.mbid+')');
ok(Object.keys(G.links).length>=2,'Grommet: link chips present '+Object.keys(G.links).join(','));
ok(G.ver10&&G.ver10.mb&&G.ver10.mb.conf>=60&&G.ver10.mb.how,'Grommet: identity carries a confidence and how it was verified '+JSON.stringify(G.ver10&&G.ver10.mb));
ok(G.albums.length>=3&&G.albums.some(a=>/^Half in Red$/i.test(a.t)),'Grommet: discography includes Half in Red ('+G.albums.length+' releases)');
ok(G.tops.some(x=>/Half in Red/i.test(x.t)),'Grommet: popular songs include Half in Red');
ok((G.photos||[]).some(p=>/dzcdn|mzstatic|wikimedia/.test(p)),'Grommet: an artist photo is found');
ok(G.src.some(s=>/Deezer|Apple/.test(s)),'Grommet: merged from more than MusicBrainz ('+G.src.join(', ')+')');
// ---- artist sheet UI: no stuck skeleton, graceful card or music bio
await ev(()=>{S.arTour=false;apOpen('Grommet',true)});for(let i=0;i<60&&await ev(()=>!document.querySelector('#ap .apb')||!!document.querySelector('#ap .apb .sk,#ap .lm10'));i++)await W(500);
const ui=await ev(()=>{const a=document.getElementById('ap');return{sk:a.querySelectorAll('.sk').length,txt:a.querySelector('.apb').innerText.slice(0,200),dg:a.querySelectorAll('.al10').length,chips:[...a.querySelectorAll('.chips .chip')].map(x=>x.textContent)}});
ok(ui.sk===0&&(/Not much is known about Grommet yet/.test(ui.txt)||/band|musician|singer|rapper|duo/i.test(ui.txt))&&ui.dg>=3,'artist sheet settles: '+JSON.stringify({sk:ui.sk,dg:ui.dg,chips:ui.chips.slice(0,8),txt:ui.txt.replace(/\n/g,' ').slice(0,90)}));
await W(800);await pg.screenshot({path:OUT+'artist-grommet.png'});await ev(()=>{document.getElementById('ap').scrollTop=700});await W(500);await pg.screenshot({path:OUT+'artist-grommet-discography.png'});
// the bug report opens above the artist sheet
const z=await ev(()=>({m:+getComputedStyle(document.getElementById('modal')).zIndex,a:+getComputedStyle(document.getElementById('ap')).zIndex}));ok(z.m>z.a,'bug sheet / modals sit above the artist sheet '+JSON.stringify(z));
await ev(()=>apClose());
// library artist page
await ev(()=>{D.tab='lib';D.v={k:'artist',v:'Grommet'};draw()});for(let i=0;i<60&&await ev(()=>!!document.querySelector('#bio .sk9'));i++)await W(500);
const lb=await ev(()=>({sk:document.querySelectorAll('#bio .sk9').length,txt:document.getElementById('bio').innerText.slice(0,120)}));ok(lb.sk===0&&lb.txt.length>10,'library artist page: no stuck skeleton: '+JSON.stringify(lb));await pg.screenshot({path:OUT+'artist-grommet-library.png'});await ev(()=>{D.v=null;draw()});
// ---- ambiguous names resolve to the band
for(const [nm,rx,rx2] of [['Bush',/band/i,/rock|Rossdale|Glycerine|London/i],['Live',/band/i,/Throwing Copper|York|Pennsylvania|rock/i]]){
 const R=await ev(async n=>{const R=await arFetch(n);return JSON.parse(JSON.stringify(R))},nm);console.log('   '+nm+': '+JSON.stringify({src:R.src,wp:R.wp&&[R.wp.d,R.wp.u,R.wp.img],mb:R.mbid,type:R.type}));
 ok(R.wp&&rx.test(R.wp.d)&&rx2.test(R.wp.x)&&!/disambiguation/i.test(R.wp.d),nm+': Wikipedia page is the band ('+(R.wp&&R.wp.d)+')');
 ok(!R.wp||!R.wp.img||/\/960px-/.test(R.wp.img),nm+': thumbnail uses a size Wikimedia serves');
 if(R.wp&&R.wp.img){const st=await fetch(R.wp.img,{method:'HEAD'}).then(r=>r.status).catch(()=>0);ok(st===200,nm+': photo URL answers 200 (not the 400 that 800px gave) → '+st)}}
// ---- MusicBrainz: one queue, 1 request/second, 503 retried
const c2=await mk('dark');const p2=c2.pg;const times=[];let n503=0;
await p2.route(/musicbrainz\.org\/ws\/2\//,async route=>{times.push(Date.now());if(n503<2){n503++;return route.fulfill({status:503,headers:{'access-control-allow-origin':'*'},body:'busy'})}return route.continue()});
const mbr=await p2.evaluate(async()=>{const R=await arFetch('Radiohead');return{mbid:R.mbid,err:R.mbErr||'',type:R.type}});
const gaps=times.slice(1).map((t,i)=>t-times[i]);ok(mbr.mbid&&n503===2&&Math.min(...gaps)>=1000,'MusicBrainz: two 503s are retried and every request is >= 1 s apart '+JSON.stringify({mbr,n:times.length,minGap:Math.min(...gaps)}));
// ---- never stuck: every source hangs
const c3=await mk('dark');const p3=c3.pg;
await p3.route(/(musicbrainz\.org|wikipedia\.org|wikidata\.org|deezer\.com|itunes\.apple\.com|genius\.com|discogs\.com)/,()=>{});
const t1=Date.now();await p3.evaluate(()=>{S.arTour=false;apOpen('Zzqx Nobody Band',true)});
let sett=0;for(let i=0;i<80;i++){await p3.waitForTimeout(500);if(await p3.evaluate(()=>!document.querySelector('#ap .apb .sk,#ap .apb .lm10')&&/Not much is known|Could not load/.test(document.querySelector('#ap .apb').innerText))){sett=Date.now()-t1;break}}
ok(sett>0&&sett<22000,'all sources hanging: the sheet settles on "Not much is known" in '+Math.round(sett/100)/10+'s, not a skeleton');
await p3.screenshot({path:OUT+'artist-unknown.png'});
// ---- old cache entries are dropped
const c4=await mk('dark');const p4=c4.pg;
await p4.evaluate(async()=>{await kset('ar:grommet',{name:'Grommet',at:Date.now(),src:['Wikipedia'],facts:[],members:[],links:{},wp:{d:'Ring or edge strip',x:'A grommet is a ring',u:'',img:''},genres:[]});await kset('ar10:grommet',{v:9,name:'Grommet',at:Date.now(),src:['x'],facts:[],members:[],links:{},albums:[],tops:[],genres:[],wp:{d:'bad',x:'old bad bio'}});localStorage.setItem('tna',JSON.stringify({Grommet:{d:'x',x:'eyelet'}}));localStorage.removeItem('tn10v')});
await p4.reload();await p4.waitForTimeout(9000);
const cc=await p4.evaluate(async()=>({old:await kget('ar:grommet'),tna:localStorage.getItem('tna'),v:localStorage.getItem('tn10v')}));
ok(cc.old===undefined&&cc.tna===null&&cc.v==='1','old artist cache (ar:, tna) is dropped once '+JSON.stringify(cc));
const rv=await p4.evaluate(async()=>{const R=await arGet('Grommet');return{v:R.v,bad:/old bad bio/.test(JSON.stringify(R))}});ok(rv.v===10&&!rv.bad,'a version-9 cache entry is refetched '+JSON.stringify(rv));
const errs=[pg,p2,p3,p4].flatMap(p=>p.errs);ok(errs.length===0,'no page errors '+JSON.stringify(errs.slice(0,3)));
await c.close();for(const x of [c2,c3,c4])await x.c.close();console.log(bad?'FAILURES: '+bad:'ALL PASS');process.exit(bad?1:0);
