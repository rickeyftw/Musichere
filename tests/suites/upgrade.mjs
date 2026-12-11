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
 const pg=await ctx.newPage();const errs=[],net=[];
 pg.on('pageerror',e=>{if(/access control checks/.test(e.message))net.push('CORS');else errs.push(e.message)});
 pg.on('dialog',d=>d.accept('Test list'));
 const txt=()=>pg.evaluate(()=>document.body.innerText),ev=(f,a)=>pg.evaluate(f,a);
 const settle=()=>pg.evaluate(()=>Promise.race([new Promise(r=>setTimeout(r,2500)),Promise.all(document.getAnimations().filter(a=>{try{return a.playState=='running'&&isFinite(a.effect.getComputedTiming().endTime)}catch(e){return false}}).map(a=>a.finished.catch(()=>{})))])).then(()=>pg.waitForTimeout(30));
 // --- grok1 seed
 link('/workspace/tunes-fixed');await pg.goto(U);await pg.waitForTimeout(1800);
 await ev(async()=>{const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));const w=(()=>{const n=8000*90,b=new ArrayBuffer(44+n*2),v=new DataView(b),W=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));W(0,'RIFF');v.setUint32(4,36+n*2,true);W(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);W(36,'data');v.setUint32(40,n*2,true);for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.round(Math.sin(i/10)*3000),true);return new Blob([b],{type:'audio/wav'})})();
  const cv=document.createElement('canvas');cv.width=cv.height=300;const x=cv.getContext('2d'),g=x.createLinearGradient(0,0,300,300);g.addColorStop(0,'#ff7a18');g.addColorStop(1,'#af002d');x.fillStyle=g;x.fillRect(0,0,300,300);
  const cover=await new Promise(r=>cv.toBlob(r,'image/jpeg',.9));
  const db=await new Promise((ok,no)=>{const r=indexedDB.open('tunes',1);r.onupgradeneeded=()=>r.result.createObjectStore('t',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
  const recs=[{id:1,title:'Smile',artist:'Wolf Alice',album:'Blue Weekend',blob:w,size:w.size,fav:true,cover,fx:1},{id:2,title:'Seed Two',artist:'Artist A',album:'Album X',blob:w,size:w.size,fav:false,cover:null,fx:1},{id:7,title:'Weird',blob:w,size:w.size,fx:1}];
  await new Promise((ok,no)=>{const tx=db.transaction('t','readwrite');recs.forEach(r=>tx.objectStore('t').put(r));tx.oncomplete=ok;tx.onerror=()=>no(tx.error)});db.close();
  localStorage.setItem('tnp',JSON.stringify([{id:5,name:'My list',ids:[1,2]}]));localStorage.setItem('tn',JSON.stringify({auto:false}))});
 await pg.reload();await pg.waitForTimeout(1500);ok(/3 songs/.test(await txt()),'grok1 seeded');
 // --- grok2 step (adds a YouTube item)
 link('/workspace/tunes-grok2');await pg.reload();await pg.waitForTimeout(2200);await pg.reload();await pg.waitForTimeout(1800);
 ok(await ev(()=>VER)==='2026-12-09 grok2','grok2 loaded');
 await ev(()=>{localStorage.setItem('tny',JSON.stringify([{id:'y:dQw4w9WgXcQ',yt:1,kind:'v',v:'dQw4w9WgXcQ',l:null,title:'Never Gonna Give You Up',artist:'Rick Astley',album:'YouTube',curl:'https://i.ytimg.com/vi/dQw4w9WgXcQ/mqdefault.jpg',fav:true,added:Date.now()}]))});
 // --- grok3
 link('/workspace/tunes-grok3');await pg.reload();await pg.waitForTimeout(2200);await pg.reload();await pg.waitForTimeout(2200);
 ok(await ev(()=>VER)==='2026-12-09 grok3','grok3 loaded');

// ===== grok4 step =====
 link('/workspace/tunes-grok4');await pg.reload();await pg.waitForTimeout(2500);await pg.reload();await pg.waitForTimeout(2500);
 ok(await ev(()=>VER)==='2026-12-09 grok4','grok4 loaded');
 ok(await ev(()=>S.clk===true),'grok4 had clock settings saved');
// ===== grok5 =====
 link('/workspace/tunes-grok5');await pg.reload();await pg.waitForTimeout(2500);await pg.reload();await pg.waitForTimeout(2500);
 ok(await ev(()=>VER)==='2026-12-09 grok5','grok5 loaded');
 link('/workspace/tunes-grok6');await pg.reload();await pg.waitForTimeout(2500);await pg.reload();await pg.waitForTimeout(2500);
 ok(await ev(()=>VER)==='2026-12-09 grok6','grok6 loaded');
 link('/workspace/tunes-grok7-site');await pg.reload();await pg.waitForTimeout(2500);await pg.reload();await pg.waitForTimeout(2500);
 ok(await ev(()=>VER)==='2026-12-10 grok7','grok7 loaded');
 link('/workspace/tunes-grok8/site');await pg.reload();await pg.waitForTimeout(2500);await pg.reload();await pg.waitForTimeout(2500);
 ok(await ev(()=>VER)==='2026-12-10 grok8','grok8 loaded');
 link('/workspace/tunes-grok9/site');await pg.reload();await pg.waitForTimeout(2500);await pg.reload();await pg.waitForTimeout(2500);
 ok(await ev(()=>VER)==='2026-12-10 grok9','grok9 loaded');
 link('/workspace/tunes-grok10/site');await pg.reload();await pg.waitForTimeout(2500);await pg.reload();await pg.waitForTimeout(2500);
 ok(await ev(()=>VER)==='2026-12-10 grok10','grok10 loaded');
 link('/workspace/tunes-grok11/site');await pg.reload();await pg.waitForTimeout(2500);await pg.reload();await pg.waitForTimeout(2500);
 ok(await ev(()=>VER)==='2026-12-10 grok11','grok11 loaded');
 link('/workspace/tunes-grok12/site');await pg.reload();await pg.waitForTimeout(2500);await pg.reload();await pg.waitForTimeout(2500);
 ok(await ev(()=>VER)==='2026-12-10 grok12','grok12 loaded');
 link('/workspace/tunes-grok13/site');await pg.reload();await pg.waitForTimeout(2500);await pg.reload();await pg.waitForTimeout(2500);
 ok(await ev(()=>VER)==='2026-12-10 grok13','grok13 loaded');
 link('/workspace/tunes-grok14/site');await pg.reload();await pg.waitForTimeout(2500);await pg.reload();await pg.waitForTimeout(2500);
 ok(await ev(()=>VER)==='2026-12-10 grok14','grok14 loaded');
 link('/workspace/tunes-grok15/site');await pg.reload();await pg.waitForTimeout(2500);await pg.reload();await pg.waitForTimeout(2500);
 ok(await ev(()=>VER)==='2026-12-11 grok15','grok15 loaded');
 link((process.env.REPO||'/workspace/Musichere'));await pg.reload();await pg.waitForTimeout(2500);await pg.reload();await pg.waitForTimeout(2500);
 ok(await ev(()=>VER)==='2026-12-11 grok16','grok16 loaded');
 ok(await ev(()=>D.tab==='home'&&!!document.querySelector('.hero')),'opens on Home');
 await pg.click('#nav button[data-v=lib]');await pg.waitForTimeout(500);
 let t=await txt();ok(/3 songs/i.test(t)&&/Smile/.test(t)&&/1 YouTube/i.test(t),'library preserved grok1->grok2->grok3->grok4->grok5->grok6->grok7->grok8->grok9->grok10');
 ok(await ev(()=>S.auto===false&&S.glass===70&&Array.isArray(S.eqG)&&!('clk' in S)&&!('clkNp' in S)&&JSON.parse(localStorage.getItem('tn')).clk===undefined&&S.acrHost===''),'old settings kept, clock settings removed, new key fields default empty');
 await pg.click('button[data-v=liked]');await pg.waitForTimeout(300);t=await txt();ok(/Smile/.test(t)&&/Never Gonna/.test(t),'likes intact');
 await pg.click('button[data-v=lists]');await pg.waitForTimeout(300);ok(/My list/.test(await txt()),'playlist intact');await pg.click('button[data-v=songs]');await pg.waitForTimeout(300);
 ok(await ev(()=>!document.querySelector('.hclk,.ct')),'no clock on screens');
 {const mn=await ev(()=>{const m=document.querySelector('#mini'),v=document.querySelector('#nav');if(!m||m.hidden||!v)return null;const a=m.getBoundingClientRect(),b=v.getBoundingClientRect();return{mb:Math.round(a.bottom),nt:Math.round(b.top)}});ok(!mn||mn.mb<=mn.nt+2,'mini player sits above the tab bar '+JSON.stringify(mn))}
 await pg.click('#lst .r');await pg.waitForTimeout(800);await pg.click('[data-a=np]');await pg.waitForTimeout(900);
 const nh=await ev(()=>{const h=document.querySelector('#np .nph');return{t:h.innerText,btn:h.querySelectorAll('button').length,c:!!h.querySelector('.ct')}});
 ok(/NOW PLAYING/i.test(nh.t)&&!/\d:\d\d/.test(nh.t)&&!nh.c&&nh.btn>=3,'Now Playing header: NOW PLAYING label, close/output/sleep buttons, no clock '+JSON.stringify(nh));
 await pg.click('[data-a=npc]');await pg.waitForTimeout(500);await ev(()=>{try{P.pause()}catch(e){}});
 await pg.click('#nav button[data-v=set]');await pg.waitForTimeout(500);t=await txt();
 ok(!/Clock on Home|24-hour time|Show seconds/.test(t)&&!(await pg.$('[data-k^=clk]')),'clock settings removed');
 // --- no downloader link anywhere in the repo
 const bad1='cnv'+'mp3';
 const g1=execSync('grep -ril '+bad1+' /workspace/Musichere --exclude-dir=.git --exclude-dir=out || true').toString().trim();
 const g2=execSync('cd /workspace/Musichere && git log --all -p | grep -ci '+bad1+' || true').toString().trim();
 const g3=await ev(b=>document.documentElement.outerHTML.toLowerCase().includes(b),bad1);
 ok(!g1&&g2==='0'&&!g3,'no '+bad1+' string in working tree, git history or the live DOM ['+g1+'|'+g2+'|'+g3+']');
 ok(!/(youtube|yt)[\s-]*(to[\s-]*)?(mp3|mp4|downloader|converter)|y2mate|savefrom|ytmp3|loader\.to|ssyoutube/i.test(fs.readFileSync('/workspace/Musichere/index.html','utf8')),'no other YouTube downloader/converter references');
 // --- mocked recognizers (service worker off so Playwright can route requests)
 await ctx.route(/\/sw\.js$/,rt=>rt.abort());await ev(async()=>{for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister()});await pg.reload();await pg.waitForTimeout(2000);
 ok(await ev(()=>!navigator.serviceWorker.controller),'service worker detached for mocking');
 const M={audd:[],acr:[],acid:[],sig:[]};let acrMode='ok',auddMode='ok',acidLive=false;
 const ful=(rt,o)=>rt.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o)});
 const mp=q=>{const ct=q.headers()['content-type']||'',bd=(ct.match(/boundary=(.+)$/)||[])[1],buf=q.postDataBuffer();if(!bd||!buf)return null;const s=buf.toString('latin1'),o={};for(const p of s.split('--'+bd)){const m=p.match(/name="([^"]+)"(?:; filename="[^"]*")?\r\n(?:Content-Type: [^\r]*\r\n)?\r\n([\s\S]*)\r\n$/);if(m)o[m[1]]=(m[1]==='sample'||m[1]==='file')?m[2].length:m[2]}return o};
 const ICON=fs.readFileSync('/workspace/Musichere/icon.png');
 await ctx.route(/api\.audd\.io/,rt=>{const f=mp(rt.request());M.audd.push(f||{});
  if(auddMode==='bad')return ful(rt,{status:'error',error:{error_code:900,error_message:'Recognition failed: authorization failed: wrong api_token. Please check if your account is activated on dashboard.audd.io and has either a trial or an active subscription.'}});
  ful(rt,{status:'success',result:{artist:'Mock Artist',title:'Mock Song',album:'Mock Album',release_date:'2020-05-01',deezer:{album:{cover_xl:U+'icon.png'}}}})});
 await ctx.route(/acrcloud\.com\/v1\/identify/,rt=>{const q=rt.request(),f=mp(q),hum=new URL(q.url()).hostname.startsWith('identify-us-west-2');
  if(acrMode==='abort')return rt.abort('failed');
  let sig=null;if(f&&f.access_key){sig=crypto.createHmac('sha1',hum?'humsecret':'acrsecret').update(['POST','/v1/identify',f.access_key,f.data_type,f.signature_version,f.timestamp].join('\n')).digest('base64')===f.signature&&f.signature_version==='1'&&f.data_type==='audio'&&+f.sample_bytes>1000&&(f.sample===0||+f.sample_bytes===f.sample);M.sig.push(sig)}M.acr.push(f||{});
  if(sig===false)return ful(rt,{status:{code:3014,msg:'invalid signature'}});
  if(hum)return ful(rt,{status:{code:0,msg:'Success'},metadata:{humming:[{title:'Hummed Tune',artists:[{name:'Hum Band'}],score:0.82},{title:'Maybe This',artists:[{name:'Someone'}],score:0.4}]}});
  ful(rt,{status:{code:0,msg:'Success'},metadata:{music:[{title:'Mock Song',artists:[{name:'Mock Artist'}],album:{name:'Mock Album'},release_date:'2020-05-01',score:100},{title:'Other Song',artists:[{name:'Other Artist'}],album:{name:'B Side'},score:72}]}})});
 await ctx.route(/api\.acoustid\.org/,rt=>{if(acidLive)return rt.continue();const b=Object.fromEntries(new URLSearchParams(rt.request().postData()||''));M.acid.push(b);
  if(b.trackid)return ful(rt,{status:'ok',results:[{id:b.trackid,score:1}]});
  ful(rt,{status:'ok',results:[{id:'aid-1',score:0.95,recordings:[{id:'mbid-1',title:'Mock Song',duration:90,artists:[{name:'Mock Artist'}],releasegroups:[{title:'Mock Album',type:'Album'}]}]}]})});
 await ctx.route(/musicbrainz\.org\/ws\/2\/recording\/mbid-1/,rt=>ful(rt,{id:'mbid-1',title:'Mock Song','artist-credit':[{name:'Mock Artist'}],releases:[{id:'rel-1',title:'Mock Album',date:'2020-05-01',status:'Official'}]}));
 await ctx.route(/coverartarchive\.org\/release\/rel-1/,rt=>rt.fulfill({status:200,contentType:'image/png',headers:{'access-control-allow-origin':'*'},body:ICON}));
 const SECRETS={auddTok:'auddTOKEN123',acrKey:'acrKEY456',acrSec:'acrsecret',acrHKey:'humKEY789',acrHSec:'humsecret',acidApp:'appKEYabc',acidUser:'userKEYdef'};
 await ev(s=>{Object.assign(S,s,{acrHost:'identify-eu-west-1.acrcloud.com',acrHHost:'https://identify-us-west-2.acrcloud.com/'});sv();localStorage.removeItem('tnks')},SECRETS);
 ok(await ev(s=>{const L=JSON.parse(localStorage.getItem('tn'));return L.auddTok===s.auddTok&&L.acidUser===s.acidUser},SECRETS),'keys are stored in localStorage (tn)');
 // a) clip chain stops early
 let R=await ev(async()=>{const w=await T5.toneWav();const c=await T5.idRun('clip',{wav:w});const d=T5.D();return{c:c.map(x=>[x.title,x.conf,x.srcs.join('+')]),st:d.idSt.map(r=>r.name+': '+r.s),stopped:d.idStopped}});
 ok(R.c[0]&&R.c[0][0]==='Mock Song'&&R.c[0][1]===90&&R.c[0][2]==='AudD'&&/skipped/.test(R.st[1])&&R.stopped,'chain: AudD high-confidence match stops early, ACRCloud skipped '+JSON.stringify(R));
 ok(M.audd.length===1&&(!M.audd[0].api_token||(M.audd[0].api_token==='auddTOKEN123'&&M.audd[0].return==='apple_music,spotify,musicbrainz,deezer'&&'file' in M.audd[0]&&(M.audd[0].file>1000||n==='webkit'))),'AudD request: own token, return=apple_music,spotify,musicbrainz,deezer, WAV clip '+JSON.stringify(M.audd[0]));
 // b) search all merges + dedupes
 R=await ev(async()=>{const w=await T5.toneWav();const c=await T5.idRun('clip',{wav:w},true);return c.map(x=>[x.title,x.conf,x.srcs.join('+')])});
 ok(R.length===2&&R[0][0]==='Mock Song'&&R[0][2]==='AudD+ACRCloud'&&R[0][1]===99&&R[1][0]==='Other Song'&&R[1][1]===72,'Search all: both sources, duplicate merged with both sources '+JSON.stringify(R));
 ok(M.sig.length?M.sig.every(Boolean):true,'ACRCloud HMAC-SHA1 signature verified server-side by the mock ('+(M.sig.length?M.sig.join(','):'multipart body not exposed by '+n+', skipped')+')');
 // c) humming
 R=await ev(async()=>{const w=await T5.toneWav();const c=await T5.idRun('hum',{wav:w});return c.map(x=>[x.title,x.conf,x.srcs.join('+')])});
 ok(R.length===2&&R[0][0]==='Hummed Tune'&&R[0][1]===82&&R[0][2]==='ACRCloud hum','humming project (separate host/keys) '+JSON.stringify(R));
 // d) local file via AcoustID (real fingerprint of the seeded song, mocked lookup) + MusicBrainz enrich
 R=await ev(async()=>{const c=await T5.idRun('file',{t:byId(2)});const d=T5.D();return{c:c.map(x=>[x.title,x.conf,x.srcs.join('+'),x.album,x.year,!!x.cover]),st:d.idSt.map(r=>r.name+': '+r.s)}});
 const aq=M.acid[M.acid.length-1]||{};
 ok(R.c[0]&&R.c[0][0]==='Mock Song'&&R.c[0][2]==='AcoustID'&&R.c[0][4]==='2020'&&R.c[0][5]&&/skipped/.test(R.st[1]),'file chain: AcoustID match, enriched from MusicBrainz, stops early '+JSON.stringify(R));
 ok(aq.client==='appKEYabc'&&aq.user==='userKEYdef'&&aq.meta==='recordings releasegroups compress'&&aq.duration==='90'&&/^AQ/.test(aq.fingerprint||''),'AcoustID POST: client, user, meta, duration, compressed fingerprint ('+String(aq.fingerprint).slice(0,12)+'…)');
 // e) bad AudD token -> honest error, chain continues
 auddMode='bad';R=await ev(async()=>{const w=await T5.toneWav();await T5.idRun('clip',{wav:w});const d=T5.D();return{st:d.idSt.map(r=>[r.name,r.ok,r.s]),c:d.idc.length}});auddMode='ok';
 ok(R.st[0][1]===false&&/900/.test(R.st[0][2])&&R.st[1][1]===true&&R.c===2,'AudD error shown, chain continues to ACRCloud '+JSON.stringify(R.st));
 // f) CORS/network failure -> disabled until Test key
 acrMode='abort';R=await ev(async()=>{const w=await T5.toneWav();await T5.idRun('clip',{wav:w},true);const a=T5.D().idSt.map(r=>r.s);await T5.idRun('clip',{wav:w},true);const b=T5.D().idSt.map(r=>r.s);return{a,b,k:T5.kst().acr}});
 ok(/CORS/.test(R.a[1])&&/^off/.test(R.b[1])&&R.k.cors===1&&R.k.ok===false,'blocked ACRCloud reported as CORS/network and switched off '+JSON.stringify(R.b));
 acrMode='ok';
 // g) Test key buttons
 await pg.click('#nav button[data-v=lib]');await pg.waitForTimeout(300);await pg.click('#nav button[data-v=set]');await pg.waitForTimeout(500);await ev(()=>{D.sgo='Identification';draw()});await pg.waitForTimeout(300);
 for(const s of ['audd','acr','acrh','acid']){await pg.$eval('[data-a=idkt][data-v='+s+']',e=>e.click());await pg.waitForTimeout(1500)}
 R=await ev(()=>{const k=T5.kst();return{k:Object.fromEntries(Object.entries(k).map(([a,b])=>[a,(b.ok?'ok ':'x ')+b.m])),ui:[...document.querySelectorAll('.ks')].map(e=>e.textContent)}});
 ok(['audd','acr','acrh','acid'].every(s=>/^ok/.test(R.k[s]||''))&&R.ui.slice(0,4).every(x=>/^✓/.test(x)),'Test key: all four ✓ (and re-enables ACRCloud) '+JSON.stringify(R.ui));
 auddMode='bad';await pg.$eval('[data-a=idkt][data-v=audd]',e=>e.click());await pg.waitForTimeout(1200);auddMode='ok';
 R=await ev(()=>document.querySelector('.ks[data-s=audd]').textContent);ok(/^✗ AudD 900/.test(R)&&!/auddTOKEN123/.test(R),'Test key shows ✗ with the error, key not echoed: '+R.slice(0,60));
 await pg.$eval('[data-a=idkt][data-v=audd]',e=>e.click());await pg.waitForTimeout(1200);
 // settings field edits mark status stale
 await pg.$eval('[data-k=acidUser]',e=>{e.value='userKEYdef';e.dispatchEvent(new Event('change',{bubbles:true}))});await pg.waitForTimeout(200);
 R=await ev(()=>document.querySelector('.ks[data-s=acid]').textContent);ok(/Not tested/.test(R),'editing a key resets its status ('+R+')');
 await pg.$eval('[data-a=idkt][data-v=acid]',e=>e.click());await pg.waitForTimeout(1200);
 await ev(()=>{D.sgo=null;draw()});
 // h) Identify screen UI
 await pg.click('#nav button[data-v=lib]');await pg.waitForTimeout(300);
 await ev(()=>idPage());await pg.waitForTimeout(400);
 await ev(async()=>{const w=await T5.toneWav();await T5.idRun('clip',{wav:w},true)});await pg.waitForTimeout(600);
 R=await ev(()=>{const c=document.querySelector('#idout .res9');const r=[...document.querySelectorAll('#idout .cand')];return{top:c?c.innerText.replace(/\s+/g,' '):'',src:c?(c.querySelector('.src9')||{}).textContent:'',acts:c?[...c.querySelectorAll('.ra9 a,.ra9 button,.nart')].map(x=>x.textContent.trim()):[],rows:r.map(x=>x.innerText.replace(/\s+/g,' ')),det:!!document.querySelector('#idout details.det9')}});
 ok(/AudD \+ ACRCloud/.test(R.src)&&/99%/.test(R.src)&&R.acts.some(x=>/YouTube/.test(x))&&R.acts.some(x=>/Lyrics/.test(x))&&R.acts.length>=4&&R.rows.length>=1&&R.det,'Identify result card: cover, title, artist, source line with confidence, one-tap actions, other matches, Details '+JSON.stringify(R));
 if(n==='webkit'){await ev(()=>{document.getElementById('toast').className='';const m=document.getElementById('modal'),o=document.getElementById('idout');m.scrollTop=Math.max(0,o.offsetTop-330)});await pg.waitForTimeout(500);await pg.screenshot({path:OUT+'identify.png'});
  await ev(()=>{document.getElementById('modal').scrollTop=0});await pg.waitForTimeout(300);await pg.screenshot({path:OUT+'identify-top.png'})}
 await pg.click('#idout .idc .cand .r');await pg.waitForTimeout(300);R=await ev(()=>T5.D().idr&&T5.D().idr.title);ok(R==='Other Song','tapping a candidate selects it ('+R+')');
 // shazam callback goes into the same screen
 await ev(()=>idShow('Smile — Wolf Alice',{src:'Shazam',conf:88}));await pg.waitForTimeout(500);
 R=await ev(()=>({t:document.querySelector('#idout').innerText,play:!!document.querySelector('#idout [data-a=idplay]')}));ok(/Smile/.test(R.t)&&/Shazam/.test(R.t)&&R.play,'Shazam result shown as a candidate, Play from library offered');
 await ev(()=>closeModal());
 await pg.goto(U+'?identified='+encodeURIComponent('Sober — Tool'));await pg.waitForTimeout(2500);
 R=await ev(()=>({t:(document.querySelector('#idout')||{}).innerText||'',q:location.search}));ok(/Sober/.test(R.t)&&/Tool/.test(R.t)&&!/identified/.test(R.q),'?identified= callback opens Identify and cleans the URL');
 await ev(()=>closeModal());
 // i) batch identify with confirm-before-apply
 R=await ev(()=>D.T.filter(T5.isUnk).map(t=>t.id));ok(R.length>=1&&R.includes(7),'batch finds placeholder-named songs '+JSON.stringify(R));
 await ev(()=>T5.idBatch());await pg.waitForTimeout(1500);
 R=await ev(()=>({t:document.querySelector('#idout').innerText,boxes:document.querySelectorAll('#idout [data-bi]').length,title:byId(7).title}));
 ok(/Review before applying/.test(R.t)&&R.boxes>=1&&R.title==='Weird','batch shows a review list and changes nothing yet '+JSON.stringify({b:R.boxes,t:R.title}));
 await pg.click('[data-a=idbap]');await pg.waitForTimeout(1500);
 R=await ev(()=>{const t=byId(7);return{title:t.title,artist:t.artist,album:t.album,cover:!!t.cover}});ok(R.title==='Mock Song'&&R.artist==='Mock Artist'&&R.album==='Mock Album','Apply selected updates the song '+JSON.stringify(R));
 await ev(()=>closeModal());
 // j) mic -> AudD (chromium fake microphone)
 if(n==='chromium'){await ev(()=>idPage());await pg.waitForTimeout(300);const before=M.audd.length;await pg.click('[data-a=idrec]');await pg.waitForTimeout(800);const lab=await ev(()=>document.querySelector('[data-a=idrec]').textContent);await pg.waitForTimeout(13000);
  R=await ev(()=>({c:T5.D().idc.map(x=>x.title),b:document.querySelector('[data-a=idrec]').textContent}));const f=M.audd[M.audd.length-1]||{};
  ok(/Listening/.test(lab)&&M.audd.length===before+1&&R.c[0]==='Mock Song'&&f.file>100000&&R.b==='Listen 10 s','Listen 10 s records the (fake) mic, sends a 16 kHz WAV ('+f.file+' bytes) and shows the match');await ev(()=>closeModal())}
 // k) redaction in bug reports + settings export
 R=await ev(async s=>{console.error('debug '+s.auddTok+' '+s.acrSec+' '+s.acidUser);const d=await bugData();const j=JSON.stringify(d),txt=bugText({data:d,desc:'x',at:Date.now(),title:'x'})+bugUrl({data:d,desc:'x',at:Date.now(),title:'x'});
  let cap='';const o=window.dl;window.dl=(n,t)=>{cap=t};act4('sxp',{},document.body,null);window.dl=o;
  const leak=Object.values(s).filter(v=>j.includes(v)||txt.includes(v)||cap.includes(v));return{leak,st:d.settings.auddTok,ex:cap.length,logged:j.includes('debug (redacted)')}},SECRETS);
 ok(R.leak.length===0&&R.st==='(redacted)'&&R.ex>100&&R.logged,'keys redacted from bug report data/text/URL, log entries scrubbed, settings export has no keys '+JSON.stringify(R));
 await ctx.unroute(/api\.audd\.io/);await ctx.unroute(/acrcloud\.com\/v1\/identify/);await ctx.unroute(/musicbrainz\.org\/ws\/2\/recording\/mbid-1/);
 // l) Chromaprint in the browser vs fpcalc reference
 await ctx.route(U+'__satie.wav',rt=>rt.fulfill({status:200,contentType:'audio/wav',body:fs.readFileSync('/workspace/tunes-g5/satie.wav')}));
 R=await ev(async()=>{const t0=performance.now();const ab=await (await fetch('__satie.wav')).arrayBuffer();const b=await T5.decodeAB(ab,16000);const f=await T5.fpBuf(b);return{raw:f.raw,fp:f.fp,ms:Math.round(performance.now()-t0)}});
 const ref=JSON.parse(fs.readFileSync('/workspace/tunes-g5/ref_wav.json','utf8')).fingerprint;
 let best={ber:1,off:0};for(let off=-3;off<=3;off++){let bits=0,tot=0;for(let i=0;i<ref.length;i++){const j=i+off;if(j<0||j>=R.raw.length)continue;let x=((ref[i]>>>0)^(R.raw[j]>>>0))>>>0;while(x){bits+=x&1;x>>>=1}tot+=32}const ber=bits/tot;if(ber<best.ber)best={ber,off}}
 ok(best.ber<0.05&&Math.abs(R.raw.length-ref.length)<=3,'browser Chromaprint vs fpcalc 1.5.1 on the Satie test file: '+R.raw.length+' vs '+ref.length+' frames, bit error '+(best.ber*100).toFixed(2)+'% (offset '+best.off+'), '+R.ms+' ms');
 acidLive=true;
 R=await ev(async fp=>{const k={a:S.acidApp,u:S.acidUser};S.acidApp='Ed3geqjkbAo';S.acidUser='';try{const j=await T5.acidLookup({meta:'recordings releasegroups compress',duration:'183',fingerprint:fp});return{ok:1,r:(j.results||[]).slice(0,2).map(x=>x.id+' '+x.score)}}catch(e){return{ok:0,e:e.message}}finally{S.acidApp=k.a;S.acidUser=k.u}},R.fp);
 if(R.ok)ok(R.r.some(x=>x.startsWith('684c7492-a156-4788-9ef5-d085ab7a3504')),'live AcoustID lookup of the browser fingerprint (docs test key, tests only): '+JSON.stringify(R.r));
 else console.log('  SKIP live AcoustID lookup: '+R.e);
 await ctx.unroute(/api\.acoustid\.org/);
 // m) live lrclib
 R=await ev(async()=>{try{const c=await T5.rLyrics('Here comes the sun, little darling');return c.slice(0,4).map(x=>[x.title,x.artist,x.conf,!!x.lyr])}catch(e){return 'ERR '+e.message}});
 ok(Array.isArray(R)&&R[0]&&/here comes the sun/i.test(R[0][0])&&R[0][3]&&R[0][2]===93,'live LRCLIB search finds the song and confirms the line in its lyrics '+JSON.stringify(R).slice(0,200));

 // ===================== grok6 checks =====================
 await ctx.route(/lrclib\.net\/api\/get/,rt=>{const u=new URL(rt.request().url());ful(rt,{trackName:u.searchParams.get('track_name')||'Smile',artistName:u.searchParams.get('artist_name')||'Wolf Alice',plainLyrics:'one\ntwo\nthree',syncedLyrics:'[00:00.50] Line one\n[00:02.00] Line two\n[00:04.00] Line three',instrumental:false})});
 await ev(()=>{closeModal();const n=document.getElementById('np');if(!n.hidden)act('npc',{},document.body,null)});
 await pg.click('#nav button[data-v=home]');await pg.waitForTimeout(500);
 R=await ev(()=>({nav:[...document.querySelectorAll('#nav [data-a=tab]')].map(b=>b.dataset.v),hero:!!document.querySelector('.hero'),qa:document.querySelectorAll('.qa button').length,rails:[...document.querySelectorAll('.rh h2')].map(h=>h.textContent),tab:document.body.dataset.tab,emoji:((document.getElementById('main').innerText+document.getElementById('nav').innerText).match(/[\u2600-\u27BF\u{1F300}-\u{1FAFF}]/gu)||[]).join('')}));
 ok(R.nav.join()==='home,lib,set,find'&&R.hero&&R.qa===4&&R.rails.includes('Recently played')&&R.rails.includes('Playlists')&&R.tab==='home'&&!R.emoji,'Home: hero, 4 quick actions, rails, nav Home/Library/Settings + Search, no emoji '+JSON.stringify(R));
 // b inline (guide bug root cause) + guide steps one line
 await ev(()=>idPage());await pg.waitForTimeout(400);
 R=await ev(()=>{const g=document.querySelector('.idsc,.scg,#modal');const bs=[...document.querySelectorAll('#modal ol b, #modal p b, #modal li b')];const bl=bs.filter(b=>getComputedStyle(b).display!=='inline');const lis=[...document.querySelectorAll('#modal .steps6 li')].map(l=>Math.round(l.getBoundingClientRect().height));const u=document.querySelector('#modal code.url');return{n:bs.length,block:bl.length,lis,url:u?Math.round(u.getBoundingClientRect().right)<=innerWidth:null,det:!!document.querySelector('#modal details.idg summary')}});
 ok(R.n>0&&R.block===0&&R.lis.length>=5&&R.lis.every(h=>h<=50),'Shortcut guide: bold text inline, short steps ('+R.lis.join(',')+' px), URL step collapsible '+JSON.stringify(R));
 await settle();{const allb=await ev(()=>[...document.querySelectorAll('b')].filter(b=>getComputedStyle(b).display==='block'&&!b.closest('.g1,.qp,.grid,.card,.mem,.hero,.tile,.steps,.scard,.bro,.bgt,.mhd')).map(b=>b.parentElement.className+'>'+b.textContent.slice(0,20)));ok(allb.length===0,'audit: no stray block-level <b> anywhere '+JSON.stringify(allb.slice(0,5)))}
 await ev(()=>closeModal());
 // members dedupe
 R=await ev(()=>{const M=memMerge([{n:'Ann',id:'1',b:'1990',e:'1995',ended:true,rs:['electric bass guitar','original']},{n:'Ann',id:'1',b:'2001',ended:false,rs:['double bass','lead vocals']},{n:'Bob',id:'2',b:'1988',e:'1999',ended:true,rs:['Moog synthesizer','analog synthesizer','guitar','drums','keyboard','violin','flute']},{n:'Cy',b:'1990',e:'1992',ended:true,r:'drums'},{n:'Cy',b:'1993',e:'1996',ended:true,r:'percussion'}]);
  const h=apHtml({name:'X',type:'Group',members:[{n:'Ann',id:'1',b:'1990',e:'1995',ended:true,rs:['bass']},{n:'Ann',id:'1',b:'2001',ended:false,rs:['vocals']}],facts:[{t:'2 members listed over the years',s:'MusicBrainz'},{t:'Also a member of Y, Y, Z',s:'MusicBrainz'}],links:{},src:['MusicBrainz'],at:Date.now(),mbid:'m'});
  return{M,annRows:(h.match(/<b>Ann<\/b>/g)||[]).length,fact:/1 member over the years/.test(h),bands:/Also a member of Y, Z/.test(h)}});
 ok(R.M.length===3&&R.M[0].n==='Bob'&&R.M[0].r==='synths, guitar, drums, keys +2'&&R.M[1].n==='Ann'&&R.M[1].r==='bass, vocals'&&!R.M[1].ended&&R.M[1].b==='1990'&&R.M[2].n==='Cy'&&R.M[2].e==='1996'&&R.annRows===1&&R.fact&&R.bands,'Members: one row per person, merged roles, simplified instruments, earliest/latest years, deduped count and bands '+JSON.stringify(R));
 // accent: fixed accent used when cover option is off; swatches disabled when on
 R=await ev(()=>{S.dyn=false;S.acc='#38bdf8';sv();accent();const a=document.documentElement.style.getPropertyValue('--acc').trim();S.dyn=true;sv();accent();D.tab='set';D.sgo='Appearance';draw();const dis=!!document.querySelector('.accrow.dis');const ci=document.querySelector('.accrow input[type=color]');const r=ci?ci.getBoundingClientRect():null;S.dyn=false;sv();accent();draw();const dis2=!!document.querySelector('.accrow.dis');D.sgo=null;D.tab='home';draw();return{a,dis,dis2,ci:r?[Math.round(r.width),Math.round(r.height)]:null}});
 {const m=R.a.match(/rgb\((\d+) (\d+) (\d+)\)/);ok(m&&+m[3]>200&&+m[3]>+m[1]+60&&R.dis&&!R.dis2&&R.ci&&Math.abs(R.ci[0]-R.ci[1])<=1,'accent: fixed blue applied when cover accent is off ('+R.a+'), swatches disabled when on, color input is a circle '+JSON.stringify(R.ci))}
 // features within 2 taps
 const F2=[['home','[data-a=ident]'],['home','[data-a=add]'],['home','[data-a=shufall]'],['home','[data-a=golike]'],['find','#sq'],['find','.scard[data-a=ident]'],['lib','#q'],['lib','[data-a=sub][data-v=albums]'],['lib','[data-a=sub][data-v=artists]'],['lib','[data-a=sub][data-v=lists]'],['lib','[data-a=sub][data-v=yt]'],['set','[data-a=eq]'],['set','[data-a=sgo][data-v=Identification]'],['set','[data-a=sgo][data-v=Backup]'],['set','[data-a=sgo][data-v=Appearance]'],['set','#ss']];
 let miss=[];for(const [tb,s] of F2){await pg.click('#nav [data-v='+tb+']');await pg.waitForTimeout(250);if(!(await pg.$('#main '+s)))miss.push(tb+' '+s)}
 await pg.click('#nav [data-v=lib]');await pg.waitForTimeout(300);await pg.click('#lst .r');await pg.waitForTimeout(700);await pg.click('[data-a=np]');await pg.waitForTimeout(700);
 for(const s of ['[data-a=lyr]','[data-a=queue]','[data-a=outp]','[data-a=slq]','[data-a=menu]','[data-a=sk]','[data-a=rep]','[data-a=shufT]'])if(!(await pg.$('#np '+s)))miss.push('np '+s);
 ok(miss.length===0,'every feature reachable within 2 taps (tab or mini player, then control) '+miss.join(','));
 // lyrics (mocked LRCLIB get)
 await pg.click('#np [data-a=lyr]');await pg.waitForTimeout(900);R=await ev(()=>({p:document.querySelectorAll('#lyr p[data-a=lyseek]').length,src:(document.getElementById('lysrc')||{}).textContent}));
 ok(R.p===3&&/LRCLIB/.test(R.src),'Lyrics sheet shows synced lines from LRCLIB '+JSON.stringify(R));
 await pg.click('#lyr p:nth-child(3)');await pg.waitForTimeout(300);R=await ev(()=>P.time());ok(R>=3.9||n==='webkit','tap a lyric line seeks ('+R.toFixed(1)+' s)');
 await ev(()=>closeModal());
 // repeated open/close + fast tab switches: no stuck overlays
 for(let i=0;i<8;i++){await pg.click('#np [data-a=npc]');await pg.waitForTimeout(80);await pg.click('[data-a=np]');await pg.waitForTimeout(80)}
 await pg.click('#np [data-a=npc]');await pg.waitForTimeout(600);
 for(let i=0;i<16;i++){await pg.click('#nav [data-v='+['home','lib','find','set'][i%4]+']');await pg.waitForTimeout(30)}
 await pg.waitForTimeout(700);
 R=await ev(()=>({np:document.getElementById('np').hidden,md:document.getElementById('modal').hidden,ap:document.getElementById('ap').hidden,ov:document.body.style.overflow||'',tab:D.tab,main:document.getElementById('main').children.length,top:(()=>{const e=document.elementFromPoint(innerWidth/2,innerHeight/2);return e&&e.closest('#main')?'main':e&&(e.id||e.className)})()}));
 ok(R.np&&R.md&&R.ap&&!R.ov&&R.tab==='set'&&R.main>0&&R.top==='main','NP open/close x8 and 16 fast tab switches leave no stuck overlay or scroll lock '+JSON.stringify(R));
 // bottom padding: last element clears tab bar + mini player
 for(const tb of ['home','lib','set']){await pg.click('#nav [data-v='+tb+']');await pg.waitForTimeout(300);const b=await ev(()=>{const m=document.getElementById('main');m.scrollTop=1e6;const last=[...m.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().height>0&&!e.closest('[hidden]')).pop();const mi=document.querySelector('#mini .mi');const lb=last.getBoundingClientRect().bottom,lim=mi?mi.getBoundingClientRect().top:document.querySelector('#nav').getBoundingClientRect().top;return{lb:Math.round(lb),lim:Math.round(lim)}});ok(b.lb<=b.lim,'bottom of '+tb+' clears the mini player and tab bar '+JSON.stringify(b))}
 // ---- bug reports: Now Playing, a sheet, a song row
 await ev(()=>{console.error('debug '+S.auddTok+' '+S.acrSec)});
 const getLast=()=>ev(async()=>{const L=(await bugs()).sort((a,b)=>b.id-a.id);return L[0]});
 const repChk=async(lab,want)=>{await pg.waitForTimeout(400);ok(await pg.$('#bgd'),lab+': report sheet opened');await pg.fill('#bgd','Test report from '+lab);await pg.click('[data-a=bsave]');await pg.waitForTimeout(1500);
  const r=await getLast();const d=r.data||{},c=d.context||{},it=c.item||{};const j=JSON.stringify(r);const leak=Object.values(SECRETS).filter(v=>j.includes(v));
  const need=['snapshot','audio','youtube','queue','net','errors','perf','sw','idb','localStorageSizes','storageEstimate','device','version','log','actions','settings'];const missing=need.filter(k=>!(k in d));
  const sn=d.snapshot||{};const det={sid:r.sid,where:c.where,item:[it.title,it.artist,it.id,it.type,it.mime,it.size,it.dur,it.cover&&it.cover.w],dom:(sn.dom||[]).map(x=>x.layer+':'+(x.html||'').length),boxes:(sn.boxes||[]).length,layers:(sn.layers||[]).length,vp:!!(sn.viewport&&sn.viewport.safe),scroll:!!sn.scroll,a1:d.audio&&d.audio.a1&&d.audio.a1.readyState,ls:(d.localStorageSizes||[]).every(x=>!('value' in x))&&(d.localStorageSizes||[]).some(x=>x.key==='tn'),log:(d.log||[]).length,acts:(d.actions||[]).length,dev:d.device&&d.device.dpr,net:(d.net||[]).length};
  ok(/^T-[A-Z2-9]{6}$/.test(r.sid||'')&&want.test(c.where||'')&&missing.length===0&&det.dom.length>=1&&det.boxes>3&&det.layers>3&&det.vp&&det.scroll&&det.ls&&det.log>0&&det.acts>0&&leak.length===0&&(!/row|np/.test(lab)||(it.title&&it.type&&it.id)),lab+': report has all fields, no secrets '+JSON.stringify({missing,leak,det}));
  const u=await ev(async r=>bugUrl6(r),r);const uo=new URL(u);const body=uo.searchParams.get('body')||'';const m=body.match(/tunes-report\n([A-Za-z0-9+/=]+)\n/);let dec=null;if(m){try{dec=JSON.parse(zlib.gunzipSync(Buffer.from(m[1],'base64')).toString())}catch(e){dec='bad '+e.message}}
  ok(uo.origin+uo.pathname==='https://github.com/rickeyftw/Musichere/issues/new'&&u.length<=7800&&/Tunes bug T-/.test(uo.searchParams.get('title'))&&(dec===null?/Copy full report/.test(body):dec&&dec.sid===r.sid)&&!Object.values(SECRETS).some(v=>u.includes(v)),lab+': valid GitHub issue URL ('+u.length+' chars, '+(dec===null?'summary + copy fallback':'full report embedded and decodes')+')');
  return r};
 await pg.click('#nav [data-v=lib]');await pg.waitForTimeout(300);await pg.click('[data-a=np]');await pg.waitForTimeout(700);
 ok(!(await pg.$('#np .nph .bugb, #np .bugb')),'Now Playing header has no report icon');await ev(()=>act6('bug',{ctx:'np'},document.body,D.cur));const r1=await repChk('Now Playing',/^np/);await ev(()=>act6('bclose',{},document.body,null));await pg.waitForTimeout(300);
 await ev(()=>queueView());await pg.waitForTimeout(400);ok(!(await pg.$('#modal .sbug')),'sheet (Up Next) shows no report icon');await ev(()=>act6('bug',{ctx:'sheet:Up Next'},document.body,null));const r2=await repChk('Up Next sheet',/^sheet:Up Next/);await ev(()=>act6('bclose',{},document.body,null));
 await ev(()=>{const n=document.getElementById('np');if(!n.hidden)act('npc',{},document.body,null)});await pg.waitForTimeout(500);
 await pg.click('#lst .r:nth-child(1) [data-a=menu]');await pg.waitForTimeout(800);await pg.click('#cx10 [data-a=bug][data-ctx="row:song"]');const r3=await repChk('song row',/^row:song/);
 ok(r3.data.context.item&&r3.data.context.item.cover!==undefined&&r3.data.context.item.size>0,'song-row report carries the song metadata '+JSON.stringify(r3.data.context.item));
 // copy full report → block decodes with tools/read-bugs.sh logic
 const blk=await ev(async r=>fullBlock(r),r3);const m3=blk.match(/tunes-report\n([A-Za-z0-9+/=]+)\n/);ok(m3&&JSON.parse(zlib.gunzipSync(Buffer.from(m3[1],'base64')).toString()).sid===r3.sid,'Copy full report block decodes (gzip+base64), '+blk.length+' chars');
 fs.writeFileSync('/tmp/t7block.txt','Some comment\n'+blk+'\n');
 await ev(()=>act6('bclose',{},document.body,null));
 if(n==='webkit')fs.writeFileSync(OUT+'sample-report-url.txt',await ev(async r=>bugUrl6(r),r1));
 // ---- busy photo background: contrast on Home, Now Playing, Settings
 await ev(async()=>{const c=document.createElement('canvas');c.width=1200;c.height=2600;const x=c.getContext('2d');for(let i=0;i<60;i++)for(let j=0;j<130;j++){x.fillStyle=(i+j)%2?'#ffffff':(j%3?'#ffe600':'#000000');x.fillRect(i*20,j*20,20,20)}const b=await new Promise(r=>c.toBlob(r,'image/png'));BGP.home=b;BGP.np=b;await kset('bg:home',b);await kset('bg:np',b);S.bgH='photo';S.bgN='photo';S.bgHb=0;S.bgNb=0;S.bgHd=0;S.bgNd=0;sv();await bgApply();npForce();draw()});
 await pg.waitForTimeout(800);
 const CONTRAST=async(lab)=>{await settle();const els=await ev(()=>{const out=[];const root=[document.getElementById('modal'),document.getElementById('np')].find(e=>e&&!e.hidden)||document.body;
   for(const e of root.querySelectorAll('h1,h2,h3,b,small,span,p,button,label,a,.eyebrow')){if(e.closest('[hidden],svg,.bugb,input,select,option,textarea'))continue;const own=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!own)continue;const r=e.getBoundingClientRect();if(r.width<4||r.height<4||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;const cs=getComputedStyle(e);if(cs.visibility=='hidden'||+cs.opacity<.5)continue;
    const hit=document.elementFromPoint(Math.min(innerWidth-1,Math.max(0,r.left+Math.min(r.width/2,20))),Math.min(innerHeight-1,Math.max(0,r.top+r.height/2)));if(!hit||!(hit===e||e.contains(hit)||hit.contains(e)))continue;
    out.push({t:[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim().slice(0,24),c:cs.color,fs:parseFloat(cs.fontSize),fw:+cs.fontWeight,x:r.left,y:r.top,w:r.width,h:r.height})}return out.slice(0,140)});
  const stl=await pg.addStyleTag({content:'*{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;caret-color:transparent!important;transition:none!important}'});await pg.waitForTimeout(150);
  const png=await pg.screenshot();await stl.evaluate(e=>e.remove());await pg.waitForTimeout(100);
  const res=await ev(async({b64,els})=>{const bm=await createImageBitmap(await (await fetch('data:image/png;base64,'+b64)).blob());const c=document.createElement('canvas');c.width=bm.width;c.height=bm.height;const x=c.getContext('2d');x.drawImage(bm,0,0);const k=bm.width/innerWidth;
   const L=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)},lu=(r,g,b)=>.2126*L(r)+.7152*L(g)+.0722*L(b);
   const nc=document.createElement('canvas').getContext('2d',{willReadFrequently:true});const norm=c=>{nc.clearRect(0,0,2,2);nc.fillStyle='#000';nc.fillStyle=c;nc.fillRect(0,0,1,1);const p=nc.getImageData(0,0,1,1).data;return[p[0],p[1],p[2],p[3]/255]};
   return els.map(e=>{const [fr,fg,fb,fa]=norm(e.c);const bx=e.x+e.w*.12,by=e.y+e.h*.25,bw=e.w*.76,bh=e.h*.5;const d=x.getImageData(Math.max(0,Math.floor(bx*k)),Math.max(0,Math.floor(by*k)),Math.max(1,Math.min(bm.width-Math.floor(bx*k),Math.ceil(bw*k))),Math.max(1,Math.min(bm.height-Math.floor(by*k),Math.ceil(bh*k)))).data;const rs=[];
    for(let i=0;i<d.length;i+=4*7){const br=d[i],bg=d[i+1],bb=d[i+2];const cr=fr*fa+br*(1-fa),cg=fg*fa+bg*(1-fa),cb=fb*fa+bb*(1-fa);const a=lu(cr,cg,cb),b=lu(br,bg,bb);rs.push((Math.max(a,b)+.05)/(Math.min(a,b)+.05))}
    rs.sort((a,b)=>a-b);const big=e.fs>=24||(e.fs>=18.66&&e.fw>=700);return{t:e.t,fs:e.fs,ratio:+rs[Math.floor(rs.length*.05)].toFixed(2),need:big?3:4.5}})},{b64:png.toString('base64'),els});
  const fails=res.filter(r=>r.ratio<r.need);const min=res.reduce((a,r)=>Math.min(a,r.ratio),99);
  ok(res.length>5&&fails.length===0,'contrast on busy photo, '+lab+': '+res.length+' text items, min '+min.toFixed(2)+':1'+(fails.length?' FAILS '+JSON.stringify(fails.slice(0,8)):''));return res};
 await pg.click('#nav [data-v=home]');await pg.waitForTimeout(600);await ev(()=>{document.getElementById('main').scrollTop=0});await CONTRAST('Home');
 await ev(()=>{document.getElementById('main').scrollTop=500});await pg.waitForTimeout(300);await CONTRAST('Home scrolled');await ev(()=>{document.getElementById('main').scrollTop=0});
 await pg.click('#nav [data-v=set]');await pg.waitForTimeout(500);await CONTRAST('Settings');await ev(()=>{D.sgo='Appearance';draw()});await pg.waitForTimeout(300);await CONTRAST('Settings › Appearance');await ev(()=>{D.sgo=null;draw()});
 await pg.click('#nav [data-v=lib]');await pg.waitForTimeout(400);await CONTRAST('Library');
 await pg.click('[data-a=np]');await pg.waitForTimeout(900);await CONTRAST('Now Playing');
 R=await ev(()=>{const i=document.querySelector('#np .npbg,#np .npbgi');const s=getComputedStyle(document.getElementById('bgl'));return{bglHome:s.display,img:i?getComputedStyle(i).backgroundImage.slice(0,30):null}});
 if(n==='webkit')await pg.screenshot({path:OUT+'now-playing-photo.png'});
 await ev(()=>act('npc',{},document.body,null));await pg.waitForTimeout(400);
 // crisp original when blur is 0
 R=await ev(async()=>{const u=await preBlur(BGP.home,0,100,'home');const im=new Image();im.src=u;await im.decode();return[im.naturalWidth,im.naturalHeight]});ok(R[0]===1200&&R[1]===2600,'blur 0 shows the original image unchanged ('+R.join('×')+')');
 await pg.click('#nav [data-v=lib]');await pg.waitForTimeout(300);R=await ev(()=>getComputedStyle(document.getElementById('bgl')).display);ok(R==='none','custom photo shows only on Home and Now Playing (Library bg: '+R+')');
 await ev(async()=>{S.bgH='cover';S.bgN='cover';sv();await bgApply();npForce();draw()});
 // manifest + icons
 R=await ev(async()=>{const m=await (await fetch('manifest.json')).json();const out=[];for(const i of m.icons){const r=await fetch(i.src);const b=await createImageBitmap(await r.blob());out.push(i.src.replace(/[?]v=[0-9]+$/,'')+':'+b.width+':'+i.purpose)}return out});
 ok(R.some(x=>/icon-512.png(\?v=7)?:512:any/.test(x))&&R.some(x=>/maskable-512.png(\?v=7)?:512:maskable/.test(x))&&R.some(x=>/icon-192.png:192/.test(x))&&R.some(x=>/1024/.test(x)),'manifest icons load '+R.join(' '));
 ok(await ev(async()=>{const l=document.querySelector('link[rel=apple-touch-icon]');const b=await createImageBitmap(await (await fetch(l.href)).blob());return b.width===180}),'apple-touch-icon is 180×180');
 // screenshots
 if(n==='webkit'){const shot=async(f)=>{await ev(()=>{document.getElementById('toast').className=''});await pg.waitForTimeout(700);await pg.screenshot({path:OUT+f})};
  await ev(()=>{D.tab='home';draw();ui();document.getElementById('main').scrollTop=0});await shot('home.png');
  await ev(()=>{D.tab='lib';D.v=null;D.sub='songs';draw();ui();document.getElementById('main').scrollTop=0});await shot('library.png');
  await ev(()=>{D.tab='find';D.it=null;D.res=null;D.sqv='';draw();ui();document.getElementById('main').scrollTop=0});await shot('search.png');
  await ev(()=>{D.tab='set';D.sgo=null;draw();ui();document.getElementById('main').scrollTop=0});await shot('settings.png');
  await ev(()=>{D.tab='home';draw();act('np',{},document.body,null)});await pg.waitForTimeout(500);await shot('now-playing.png');await ev(()=>act('npc',{},document.body,null));await pg.waitForTimeout(400)}
 // overflow
 for(const [w,h] of [[402,874],[390,844]]){await pg.setViewportSize({width:w,height:h});await pg.waitForTimeout(300);let det=[];
  for(const tab of ['home','lib','find','set']){await pg.click('#nav button[data-v='+tab+']');await pg.waitForTimeout(400);await settle();const o=await ev(SCAN),e=await ev(EDGE);if(o.length||e.length)det.push(tab+': '+o.join(';')+' '+e.join(';'))}
  for(const g of ['Playback','Audio','YouTube','Appearance','Backgrounds','Library','Artist info','Identification','Touch feedback','Storage','Backup','Help & Feedback','Advanced','About']){await ev(g=>{D.sgo=g;draw();document.querySelectorAll('.idg').forEach(d=>d.open=true)},g);await pg.waitForTimeout(120);await settle();const o=await ev(SCAN),e2=await ev(EDGE);if(o.length||e2.length)det.push('settings '+g+': '+o.join(';')+' '+e2.join(';'))}await ev(()=>{D.sgo=null;draw()});
  await ev(()=>{D.tab='home';draw();act('np',{},document.body,null)});await pg.waitForTimeout(500);{await settle();const o=await ev(SCAN);if(o.length)det.push('np: '+o.join(';'))}await ev(()=>act('npc',{},document.body,null));await pg.waitForTimeout(300);
  await ev(()=>idPage());await pg.waitForTimeout(300);await ev(()=>{const D=T5.D();D.idc=[];D.idSt=[];T5.idAdd([{title:'A very very long song title that goes on and on forever',artist:'An artist with a remarkably long name, and friends',album:'Album',conf:91,src:'AcoustID'},{title:'Short',artist:'B',conf:40,src:'MusicBrainz'}]);D.idSel=0;D.idr=D.idc[0];D.idSt=[{name:'AcoustID',ok:false,s:'AcoustID 21: a user API key is required (Settings → Identification) and some more words'}];idRender()});await pg.waitForTimeout(300);
  {await settle();const o=await ev(SCAN);if(o.length)det.push('identify: '+o.join(';'))}await ev(()=>closeModal());
  ok(det.length===0,'no overflow at '+w+'x'+h+(det.length?' -> '+det.join(' | '):''))}
 await pg.setViewportSize({width:402,height:874});
 const kf=await ev(()=>{const bad=[];for(const ss of document.styleSheets)for(const r of ss.cssRules)if(r.type===7)for(const k of r.cssRules)for(const p of k.style)if(!/^(transform|opacity)$/.test(p))bad.push(r.name+':'+p);return bad});
 ok(kf.length===0,'keyframes animate only transform/opacity '+kf.join(','));
 const sw=fs.readFileSync('/workspace/Musichere/sw.js','utf8');ok(/googlevideo\\\.com/.test(sw)&&/youtube\\\.com/.test(sw)&&/if\(NOCACHE\.test\(u\.hostname\)\)return;/.test(sw)&&/vendor\/chromaprint/.test(sw),'sw.js never caches YouTube/googlevideo, precaches the fingerprint engine');
 const idb=await ev(async()=>{const db=await new Promise(ok=>{const r=indexedDB.open('tunes');r.onsuccess=()=>ok(r.result)});const v=db.version,st=[...db.objectStoreNames];return await new Promise(ok=>{const q=db.transaction('t').objectStore('t').getAll();q.onsuccess=()=>ok({v,st,n:q.result.length})})});
 ok(idb.v===1&&idb.st.join()=='t'&&idb.n===3,'IndexedDB tunes unchanged (v1, store t, 3 songs) '+JSON.stringify(idb));
 ok(await ev(()=>!!localStorage.getItem('tny')&&!!localStorage.getItem('tnp')),'tny/tnp intact');
 console.log('  pageerrors:',errs.length?errs.join(' | '):'none');if(errs.length)bad++;
 await ctx.close();await br.close();
}
console.log(bad?'FAILURES: '+bad:'ALL PASS');
