import {webkit,chromium} from '../lib/pw.mjs';import fs from 'fs';
const U='http://localhost:'+(process.env.PORT||8300)+'/Musichere/',WD=process.env.SITE_WD||'/workspace/tunes-grok2-work/',OUT=process.env.OUT||'/workspace/tunes-grok10/';fs.mkdirSync(OUT,{recursive:true});
try{fs.unlinkSync(WD+'site')}catch{};fs.symlinkSync((process.env.REPO||'/workspace/Musichere'),WD+'site');
const SAFE='(()=>{const add=()=>{if(!document.head)return false;const s=document.createElement("style");s.textContent=":root{--sat:62px!important;--sab:34px!important}";document.head.appendChild(s);return true};if(!add())new MutationObserver((m,o)=>{if(add())o.disconnect()}).observe(document,{childList:true,subtree:true})})()';
let bad=0;const ok=(c,m)=>{console.log((c?'  PASS ':'  FAIL ')+m);if(!c)bad++};
const only=process.argv[2]||'all';const B=(process.argv[3]||'webkit')=='chromium'?chromium:webkit;
const dir='/tmp/fx9-'+Date.now();const c=await B.launchPersistentContext(dir,{viewport:{width:402,height:874},deviceScaleFactor:3,isMobile:B===webkit?undefined:true,hasTouch:true,serviceWorkers:'block'});await c.addInitScript(SAFE);
const pg=c.pages()[0]||await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
// iTunes is stubbed (empty result, CORS-open): the live service rate-limits with a CORS-less 403 that WebKit reports as a page error, and no assertion here depends on its real answers
await pg.route(/^https:\/\/itunes\.apple\.com\//,r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"resultCount":0,"results":[]}'}));const ev=(f,a)=>pg.evaluate(f,a);const W=ms=>pg.waitForTimeout(ms);
// ---- onboarding on a fresh install
await pg.goto(U);await W(2200);
const ob=await ev(()=>!!document.querySelector('.ob9'));ok(ob,'first run shows onboarding');
if(ob){await pg.screenshot({path:OUT+'onboarding-1.png'});await pg.click('[data-a=ob9next]');await W(300);await pg.screenshot({path:OUT+'onboarding-2.png'});await pg.click('[data-a=ob9next]');await W(300);await pg.screenshot({path:OUT+'onboarding-3.png'});
 ok(await ev(()=>/tidies up/i.test(document.querySelector('.ob9 h1').textContent)&&/\?/.test(document.querySelector('.ob9 p').textContent)),'third screen is about tidying song info and the ? badge');await pg.click('.ob9l');await W(300);ok(await ev(()=>localStorage.getItem('tn9ob')==='1'&&$('#modal').hidden),'onboarding dismissed and remembered')}
// ---- seed library: messy files + an old 96 kbps setting
await ev(async()=>{const n=8000*30,b=new ArrayBuffer(44+n*2),v=new DataView(b),Wt=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));Wt(0,'RIFF');v.setUint32(4,36+n*2,true);Wt(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);Wt(36,'data');v.setUint32(40,n*2,true);for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.round(Math.sin(i/7)*4000),true);const w=new Blob([b],{type:'audio/wav'});
 const L=[['Playboi Carti - Sky','Playboi Carti','Whole Lotta Red'],['Wolf Alice-Smile','Lagu Pre Studio','Unknown album','Wolf Alice-Smile (Audio).mp34095739'],['zzq unknown demo 7','Unknown artist',''],['track03','Unknown artist','']];
 const db=await new Promise((ok,no)=>{const r=indexedDB.open('tunes',1);r.onupgradeneeded=()=>r.result.createObjectStore('t',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 await new Promise((ok,no)=>{const tx=db.transaction('t','readwrite');L.forEach((x,i)=>tx.objectStore('t').put({id:i+1,title:x[0],artist:x[1],album:x[2],src:x[3],blob:w,size:w.size,fx:1,chk:i>=2?1:0,added:Date.now()-i}));tx.oncomplete=ok;tx.onerror=()=>no(tx.error)});db.close();
 localStorage.setItem('tn',JSON.stringify({auto:false,onb:1,shrink:true,kbps:96}));localStorage.removeItem('tn9aq')});
await pg.reload();await W(2500);
const aq=await ev(()=>({shrink:S.shrink,kbps:S.kbps,stored:JSON.parse(localStorage.getItem('tn')).shrink}));ok(aq.shrink===false&&aq.kbps===192&&aq.stored===false,'old "shrink at 96 kbps" users are switched to keep original files '+JSON.stringify(aq));
const setx=await ev(()=>{D.tab='set';draw();const t=document.getElementById('main').textContent;return{save:/Save space \(lower quality\)/.test(t),k96:/96 kbps/.test(t),enh:/Enhance/.test(t),adv:/Advanced/.test(t),conn:[...document.querySelectorAll('.sg')].find(s=>/Check service connections/.test(s.textContent))?.querySelector('h3')?.textContent}});
ok(setx.save&&!setx.k96&&setx.enh&&setx.adv&&/Advanced/i.test(setx.conn||''),'settings: "Save space" off, no 96 kbps, Enhance present, developer tools under Advanced '+JSON.stringify(setx));
await pg.screenshot({path:OUT+'settings.png'});
// ---- hit-rate on messy names (text step, real network)
if(only=='all'||only=='hit'){const SET=[['Playboi Carti - Sky','Playboi Carti','Whole Lotta Red',/^sky$/i,/carti/i],['Wolf Alice-Smile','Lagu Pre Studio','Unknown album',/^smile$/i,/wolf alice/i,'Wolf Alice-Smile (Audio).mp34095739'],
 ['01 Drake - Nice For What (Official Audio)','Unknown artist','',/nice for what/i,/drake/i],['Bohemian_Rhapsody_[fJ9rUzIMcZQ].mp3','Queen','',/bohemian rhapsody/i,/queen/i],['Rich Flex [Lyrics] (320kbps)','Drake','',/rich flex/i,/drake/i],
 ['03. Ariana Grande – positions (Visualizer) HQ','Unknown artist','',/positions/i,/ariana/i],['Kanye West: Stronger','Kanye West','',/stronger/i,/kanye/i],['Stay featuring Justin Bieber','The Kid LAROI','',/stay/i,/laroi/i],
 ['SICKO MODE','Travis Scott ft. Drake','',/sicko mode/i,/travis/i],['billie eilish - bad guy (official music video)','Unknown artist','',/bad guy/i,/billie/i],['The Weeknd - Blinding Lights [HD]','Unknown artist','',/blinding lights/i,/weeknd/i],
 ['Tame Impala-The Less I Know The Better','YouTube Music','',/less i know/i,/tame impala/i],['Arctic Monkeys - Do I Wanna Know? (Official Video)','ArcticMonkeysVEVO','',/do i wanna know/i,/arctic monkeys/i],
 ['Daft Punk - Get Lucky ft. Pharrell Williams','Unknown artist','',/get lucky/i,/daft punk/i],['frank ocean - nights','Unknown artist','',/nights/i,/frank ocean/i],['Kendrick Lamar - HUMBLE. (Lyrics)','Lyrical Lemonade','',/humble/i,/kendrick/i],
 ['SZA_-_Kill_Bill_(Audio)','Unknown artist','',/kill bill/i,/sza/i],['Fleetwood Mac - Dreams (2004 Remaster)','Unknown artist','',/dreams/i,/fleetwood/i],['Radiohead - Creep (Acoustic)','Unknown artist','',/creep/i,/radiohead/i],['Mr. Brightside','The Killers','',/brightside/i,/killers/i]];
 const R=[];for(const [ti,ar,al,rt,ra,src] of SET){const r=await ev(async a=>{const t={id:-1000-Math.random(),title:a[0],artist:a[1],album:a[2],src:a[3]};const x=await auto9(t,{noFp:true});return{ok:x.ok,via:x.via,title:t.title,artist:t.artist,album:t.album}},[ti,ar,al,src||'']);
  const right=r.ok&&rt.test(r.title)&&ra.test(r.artist);R.push({ti,ok:r.ok,right,got:r.title+' / '+r.artist+' / '+(r.album||'')});await W(400)}
 const hits=R.filter(x=>x.right).length,wrong=R.filter(x=>x.ok&&!x.right);R.forEach(x=>console.log('   '+(x.right?'✓':x.ok?'✗ WRONG':'· review')+' '+x.ti+' → '+x.got));
 console.log('  HIT RATE (text step only, no keys): '+hits+'/'+R.length+' = '+Math.round(hits/R.length*100)+'%; confident-but-wrong: '+wrong.length);fs.writeFileSync(OUT+'hitrate.json',JSON.stringify({hits,n:R.length,wrong:wrong.length,R},null,1));
 ok(hits/R.length>=.85&&wrong.length===0,'hit rate ≥ 85% with no confident wrong matches');
 ok(R[0].right&&R[1].right,'Sky and Wolf Alice-Smile are matched automatically')}
// ---- pipeline order: fingerprint, then clip recognizer, then Genius (stubbed services, real file audio)
const order=await ev(async()=>{const o={};const t=byId(3);const sv={acidApp:S.acidApp,auddTok:S.auddTok,gnTok:S.gnTok};S.acidApp='k';S.auddTok='k';S.gnTok='';
 const rA=rAcid,rD=rAudd;let clipLen=0;
 rAcid=async()=>[cand({title:'Midnight City',artist:'M83',album:'Hurry Up, We’re Dreaming',conf:93,src:'AcoustID'})];o.a=await auto9(t,{});o.at={title:t.title,artist:t.artist,album:t.album,chk:t.chk};
 const t2=byId(4);rAcid=async()=>[];rAudd=async clip=>{clipLen=clip.size;return[cand({title:'Get Lucky',artist:'Daft Punk',album:'Random Access Memories',conf:90,src:'AudD'})]};o.b=await auto9(t2,{});o.bt={title:t2.title,artist:t2.artist,album:t2.album,clip:clipLen};
 rAcid=rA;rAudd=rD;Object.assign(S,sv);return{a:o.a.via,at:o.at,b:o.b.via,bt:o.bt}});
ok(order.a==='AcoustID'&&/Midnight City/.test(order.at.title)&&order.at.chk===0,'text search fails → AcoustID fingerprint of the file is used '+JSON.stringify(order.at));
ok(order.b==='AudD'&&/Get Lucky/.test(order.bt.title)&&order.bt.clip>300000&&order.bt.clip<450000,'fingerprint fails → AudD gets a ~12 s clip from the middle of the file '+JSON.stringify(order.bt));
// ---- hand edits are never overwritten
const me=await ev(async()=>{const t=byId(1);edit(1);await new Promise(r=>setTimeout(r,200));$('#et').value='Sky (my edit)';await esave();const r=await auto9(t,{noFp:true});return{title:t.title,artist:t.artist,album:t.album,ok:r.ok}});
ok(me.title==='Sky (my edit)','auto-fix keeps a title the user typed by hand '+JSON.stringify(me));
// ---- Needs review list + swipe
await ev(async()=>{for(const id of [3,4]){const t=byId(id);t.chk=1;t.title=id==3?'zzq unknown demo 7':'Daft Punk - Get Lucky';t.artist='Unknown artist';await put(t)}D.tab='lib';D.sub='songs';D.v=null;draw()});await W(500);
const chip=await ev(()=>[...document.querySelectorAll('.seg .chip')].map(b=>b.textContent).find(x=>/Needs review/.test(x)));ok(/Needs review \(2\)/.test(chip||''),'library shows the "'+chip+'" chip');
const badge=await ev(()=>document.querySelectorAll('#lst .qb9').length);ok(badge===2,'unsure songs carry a ? badge in the list ('+badge+')');
await ev(()=>{D.sub='check';draw()});await W(500);await pg.screenshot({path:OUT+'needs-review.png'});
const box=await pg.locator('.rvf9').first().boundingBox();await pg.mouse.move(box.x+60,box.y+box.height/2);await pg.mouse.down();for(let i=1;i<=10;i++){await pg.mouse.move(box.x+60+i*14,box.y+box.height/2);await W(16)}await pg.screenshot({path:OUT+'needs-review-swipe.png'});await pg.mouse.up();await W(700);
const sw=await ev(()=>({left:document.querySelectorAll('.rv9').length,t:document.getElementById('toast').textContent}));ok(sw.left===1&&/Marked as right/.test(sw.t),'swipe right = "Looks right" '+JSON.stringify(sw));
// ---- Fix info sheet
await ev(()=>fixSheet9(4));for(let i=0;i<30&&!(await ev(()=>document.querySelectorAll('#fs9c .fc9:not(.sk)').length));i++)await W(500);
const fs1=await ev(()=>({n:document.querySelectorAll('#fs9c .fc9:not(.sk)').length,q:$('#fs9q').value,first:(document.querySelector('#fs9c .fc9 b')||{}).textContent,btns:[...document.querySelectorAll('#modal .gr9')].map(b=>b.textContent.trim().slice(0,22))}));
ok(fs1.n>=3&&/get lucky/i.test(fs1.first)&&/Get Lucky/.test(fs1.q)&&fs1.btns.some(x=>/Listen/.test(x))&&fs1.btns.some(x=>/Edit manually/.test(x)),'Fix info: candidate cards, prefilled search, Listen & identify, manual edit '+JSON.stringify(fs1));
await W(600);await pg.screenshot({path:OUT+'fix-info.png'});
await pg.fill('#fs9q','instant crush daft punk');for(let i=0;i<20&&!(await ev(()=>/Results for/.test($('#fs9st').textContent)));i++)await W(400);
const fs2=await ev(()=>({st:$('#fs9st').textContent,first:(document.querySelector('#fs9c .fc9 b')||{}).textContent}));ok(/instant crush/i.test(fs2.first),'live search as you type '+JSON.stringify(fs2));
await pg.screenshot({path:OUT+'fix-info-search.png'});
await pg.click('#fs9c .fc9');await W(900);const ap=await ev(()=>{const t=byId(4);return{title:t.title,artist:t.artist,chk:t.chk,toast:$('#toast').textContent}});ok(/instant crush/i.test(ap.title)&&ap.chk===0&&/Undo/.test(ap.toast),'one tap applies the match, with an Undo toast '+JSON.stringify(ap));
await pg.screenshot({path:OUT+'fix-info-applied.png'});
await pg.click('#toast [data-a=un9]');await W(500);ok(await ev(()=>byId(4).title==='Daft Punk - Get Lucky'),'Undo puts the old info back');
// crash-proof: close mid-search, listen without keys
const cp=await ev(async()=>{const e0=[];const h=e=>e0.push(String(e.reason&&e.reason.message||e.reason));addEventListener('unhandledrejection',h);fixSheet9(4);closeModal();fixSheet9(4);$('#fs9q').value='abc';$('#fs9q').dispatchEvent(new Event('input',{bubbles:true}));closeModal();
 const sv=[S.acidApp,S.auddTok,S.acrKey];S.acidApp=S.auddTok=S.acrKey='';fixSheet9(4);await fsListen9(4);const msg=$('#fs9c').textContent;closeModal();[S.acidApp,S.auddTok,S.acrKey]=sv;await new Promise(r=>setTimeout(r,4000));removeEventListener('unhandledrejection',h);return{e0,msg:msg.slice(0,60)}});
ok(!cp.e0.length&&/recognition key/i.test(cp.msg),'Fix info survives closing mid-search; Listen without keys explains what to set up '+JSON.stringify(cp));
// batch review
await ev(async()=>{const t=byId(4);t.chk=1;await put(t);batch9()});for(let i=0;i<30&&(await ev(()=>!document.querySelector('#btc9 .fc9:not(.sk)')));i++)await W(500);await pg.screenshot({path:OUT+'review-one-by-one.png'});
const bt=await ev(()=>({h:document.querySelector('#modal .shd h2').textContent,c:(document.querySelector('#btc9 b')||{}).textContent}));ok(/1 of/.test(bt.h)&&/lucky/i.test(bt.c||''),'review one by one shows the candidate '+JSON.stringify(bt));
await pg.click('[data-a=bt9ok]#bt9ok');await W(600);const bt2=await ev(()=>({h:document.querySelector('#modal .shd h2').textContent,t:byId(4).title}));ok(/Get Lucky/i.test(bt2.t)&&(/2 of|Review/.test(bt2.h)),'Accept applies and moves on '+JSON.stringify(bt2));
await pg.screenshot({path:OUT+'review-done.png'});await ev(()=>closeModal());
// Now Playing ? badge + title tap
await ev(async()=>{const t=byId(3);t.chk=1;await put(t);play(3)});await W(500);await ev(()=>{const b=document.querySelector('#mini [data-a=np]')||document.querySelector('[data-a=np]');b&&b.click()});await W(1200);
const npb=await ev(()=>!!document.querySelector('#np .qb9'));ok(npb,'Now Playing shows ? for an unsure song');await pg.screenshot({path:OUT+'now-playing-review.png'});
await pg.click('#np .nmeta h2');await W(400);ok(await ev(()=>!!document.getElementById('fs9q')),'tapping the title opens Fix info');await ev(()=>closeModal());
// Enhance + loudness
const en=await ev(async()=>{enhSet9(true);await new Promise(r=>setTimeout(r,300));const w=G&&G.wired;const eqShown=(S.eqUse9===false);enhSet9(false);return{w,eqShown,after:S.eqOn,err:null}});ok(/enhance/.test(en.w||'')&&en.after===false,'Enhance builds on the EQ graph and turns off cleanly '+JSON.stringify(en));
const ln=await ev(async()=>{const v=await lnCalc9(byId(1));return{v,stored:await kget('ln9:1')}});ok(ln.v>0&&ln.v<=1&&ln.stored===ln.v,'loudness gain measured once and stored in tunes-x '+JSON.stringify(ln));
// replace file keeps metadata, likes, playlists
await ev(async()=>{const t=byId(2);t.fav=true;await put(t);D.P.push({id:77,name:'Mix',ids:[2]})});
const [chooser]=await Promise.all([pg.waitForEvent('filechooser'),ev(()=>replaceFile9(2))]);const wav=fs.readFileSync('/workspace/tunes-debug/tiny.wav',{encoding:null});await chooser.setFiles({name:'smile.flac',mimeType:'audio/flac',buffer:wav});await W(800);
const rp=await ev(()=>{const t=byId(2);return{title:t.title,fav:t.fav,size:t.size,type:t.blob.type,inPl:D.P.find(p=>p.id==77).ids.includes(2)}});ok(rp.fav&&rp.inPl&&rp.type==='audio/flac'&&rp.size===wav.length,'Replace file keeps info, like and playlist '+JSON.stringify(rp));
ok(errs.length===0,'no page errors '+JSON.stringify(errs.slice(0,3)));
await c.close();console.log(bad?'FAILURES: '+bad:'ALL PASS');process.exit(bad?1:0);
