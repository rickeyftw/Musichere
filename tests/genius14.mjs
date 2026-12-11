// grok14: Genius tab with recorded fixtures (no live network). node tests/genius14.mjs <webkit|chromium>   (OUT14=dir saves screenshots)
// Cases: a Genius match with annotations, a near-miss title that must be rejected, a fallback-only song (Wikipedia, MusicBrainz & Discogs), and no data at all.
import {webkit,chromium} from './lib/pw.mjs';import fs from 'fs';
const U=process.env.URL14||('http://localhost:'+(process.env.PORT||8395)+'/Musichere/');const OUT=process.env.OUT14||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});
const BN=process.argv[2]||'webkit',B=BN=='chromium'?chromium:webkit;
let bad=0;const ok=(c,m)=>{console.log((c?'  PASS ':'  FAIL ')+m);if(!c)bad++};
const SONGS=[{id:1,title:'Amazing Grace',artist:'Judy Collins',dur:241},{id:2,title:'Paper Lanterns',artist:'The Example Band',dur:200},{id:3,title:'Morning Field',artist:'Quiet Harbor',dur:215},{id:4,title:'Nothing Here',artist:'Nobody Known',dur:180}];
const LRC='[00:01.00]Amazing grace, how sweet the sound\n[00:08.00]That saved a wretch like me\n[00:15.00]I once was lost, but now am found\n[00:22.00]Was blind, but now I see\n[00:29.00]\n[00:31.00]\'Twas grace that taught my heart to fear\n[00:38.00]And grace my fears relieved\n[00:45.00]How precious did that grace appear\n[00:52.00]The hour I first believed';
const J=(o)=>({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o)});
const NF={status:404,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{}'};
const hit=(id,title,artist)=>({type:'song',result:{id,title,primary_artist:{name:artist},url:'https://genius.com/x'}});
const GEN={
 search:{'amazing grace judy collins':[hit(11,'Amazing Grace (Live)','Judy Collins'),hit(10,'Amazing Grace','Judy Collins'),hit(12,'Amazing Grace','Genius Romanizations')],
  'paper lanterns the example band':[hit(20,'Paper Planes','The Example Band'),hit(21,'Paper Lanterns (Live)','The Example Band'),hit(22,'Paper Lanterns','The Example Bandits Tribute')],
  'morning field quiet harbor':[],'nothing here nobody known':[]},
 song:{10:{id:10,title:'Amazing Grace',url:'https://genius.com/x',primary_artist:{name:'Judy Collins'},description:{plain:'“Amazing Grace” is a Christian hymn with words written in 1772 by the English poet and clergyman John Newton. This recording made it a hit far beyond churches.'},release_date_for_display:'1970',album:{name:'Whales & Nightingales'},writer_artists:[{name:'John Newton'}],producer_artists:[{name:'Mark Abramson'}],featured_artists:[],custom_performances:[{label:'Arranger',artists:[{name:'Judy Collins'}]}],song_relationships:[{relationship_type:'interpolates',songs:[{title:'New Britain',primary_artist:{name:'Traditional'}}]},{relationship_type:'covered_by',songs:[{title:'Amazing Grace',primary_artist:{name:'Aretha Franklin'}}]},{relationship_type:'samples',songs:[]}]}},
 refs:{10:[{fragment:'That saved a wretch like me',annotations:[{verified:false,body:{plain:'Newton is talking about himself here: before he wrote hymns he worked in the slave trade.'}}]},
   {fragment:'I once was lost, but now am found\nWas blind, but now I see',annotations:[{verified:false,body:{plain:'The best-known lines of the hymn, echoing a story from the Gospel of John.'}}]},
   {fragment:'The hour I first believed',annotations:[{verified:true,body:{plain:'Test note marked verified.'}}]},
   {fragment:'a line that is not in these lyrics at all',annotations:[{body:{plain:'Should not attach anywhere.'}}]}]}};
const MB={rec:{'morning field|quiet harbor':[{id:'r-wrong',title:'Morning Field',length:300000,'artist-credit':[{name:'Quiet Harbor'}],score:100},{id:'r3',title:'Morning Field',length:216000,'artist-credit':[{name:'Quiet Harbor'}],score:95,'first-release-date':'2019-04-12',releases:[{title:'Low Tide','release-group':{'primary-type':'Album','secondary-types':[]}}]}],
  'paper lanterns|the example band':[{id:'r2',title:'Paper Planes',length:200000,'artist-credit':[{name:'The Example Band'}],score:100}]},
 r3:{id:'r3',relations:[{'target-type':'artist',type:'producer',artist:{name:'Ana Lund'}},{'target-type':'work',type:'performance',work:{id:'w3'}},{'target-type':'recording',type:'samples material',direction:'forward',recording:{title:'Old Bells','artist-credit':[{name:'The Ringers'}]}}]},
 w3:{id:'w3',relations:[{'target-type':'artist',type:'composer',artist:{name:'Mira Holt'}},{'target-type':'artist',type:'lyricist',artist:{name:'Jon Vale'}},{'target-type':'url',type:'wikidata',url:{resource:'https://www.wikidata.org/wiki/Q999001'}}]}};
const c=await B.launchPersistentContext('/tmp/gn14-'+BN+'-'+Date.now(),{viewport:{width:402,height:874},deviceScaleFactor:OUT?3:2,hasTouch:true,serviceWorkers:'block'});
await c.addInitScript(()=>{try{localStorage.setItem('tn',JSON.stringify({auto:false,onb:1,gnTok:'test-genius-token',dcTok:'test-discogs-token'}));localStorage.setItem('tn9ob','1');localStorage.setItem('tn10v','1');localStorage.setItem('tn13tipq','1')}catch(e){}});
const pg=c.pages()[0]||await c.newPage();const errs=[],seen=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.route(/^https?:\/\/(?!localhost)/,r=>{const u=new URL(r.request().url());seen.push(u.host+u.pathname);const q=u.searchParams;
 if(u.host==='api.genius.com'){if(q.get('access_token')!=='test-genius-token')return r.fulfill({status:401,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"meta":{"status":401}}'});
  if(u.pathname==='/search')return r.fulfill(J({meta:{status:200},response:{hits:GEN.search[(q.get('q')||'').toLowerCase()]||[]}}));
  let m=u.pathname.match(/^\/songs\/(\d+)$/);if(m)return GEN.song[m[1]]?r.fulfill(J({meta:{status:200},response:{song:GEN.song[m[1]]}})):r.fulfill(NF);
  if(u.pathname==='/referents'){const L=GEN.refs[q.get('song_id')]||[];return r.fulfill(J({meta:{status:200},response:{referents:+q.get('page')>1?[]:L}}))}return r.fulfill(NF)}
 if(u.host==='lrclib.net'){if(/\/api\/get/.test(u.pathname)&&(q.get('track_name')||'').toLowerCase()==='amazing grace')return r.fulfill(J({trackName:'Amazing Grace',artistName:'Judy Collins',duration:241,plainLyrics:LRC.replace(/\[[^\]]*\]/g,''),syncedLyrics:LRC}));
  if(/\/api\/get/.test(u.pathname)&&(q.get('track_name')||'').toLowerCase()==='morning field')return r.fulfill(J({trackName:'Morning Field',artistName:'Quiet Harbor',duration:215,plainLyrics:'Light on the morning field\nWe walk until the river\nAnd the river walks with us',syncedLyrics:null}));
  if(/\/api\/search/.test(u.pathname))return r.fulfill(J([]));return r.fulfill(NF)}
 if(u.host==='musicbrainz.org'){if(u.pathname==='/ws/2/recording'){const s=q.get('query')||'';const mm=s.match(/recording:"([^"]*)" AND artist:"([^"]*)"/);const k=mm?(mm[1]+'|'+mm[2]).toLowerCase():'';return r.fulfill(J({recordings:MB.rec[k]||[]}))}
  if(u.pathname==='/ws/2/recording/r3')return r.fulfill(J(MB.r3));if(u.pathname==='/ws/2/work/w3')return r.fulfill(J(MB.w3));return r.fulfill(J({recordings:[],artists:[]}))}
 if(u.host==='www.wikidata.org'){if(q.get('ids')==='Q999001')return r.fulfill(J({entities:{Q999001:{sitelinks:{enwiki:{title:'Morning Field (song)'}}}}}));return r.fulfill(J({entities:{},search:[]}))}
 if(u.host==='en.wikipedia.org'){if(/Morning_Field_\(song\)/.test(decodeURIComponent(u.pathname)))return r.fulfill(J({type:'standard',title:'Morning Field (song)',description:'2019 single by Quiet Harbor',extract:'“Morning Field” is a song by the folk duo Quiet Harbor, released in 2019 as the lead single from their album Low Tide.',content_urls:{desktop:{page:'https://en.wikipedia.org/wiki/Morning_Field_(song)'}}}));return r.fulfill(NF)}
 if(u.host==='api.discogs.com'){if(u.pathname==='/database/search'){if((q.get('track')||'').toLowerCase()==='morning field')return r.fulfill(J({results:[{id:77,title:'Quiet Harbor - Low Tide'}]}));return r.fulfill(J({results:[]}))}
  if(u.pathname==='/releases/77')return r.fulfill(J({id:77,tracklist:[{position:'A1',title:'Morning Field'}],extraartists:[{name:'Mira Holt',role:'Written-By',tracks:'A1'},{name:'Sam Reed (2)',role:'Mixed By',tracks:''}]}));return r.fulfill(NF)}
 return r.fulfill(NF)});
const W=ms=>pg.waitForTimeout(ms),ev=(f,a)=>pg.evaluate(f,a);
await pg.goto(U);await W(1200);
await ev(async L=>{const n=8000*3,b=new ArrayBuffer(44+n*2),v=new DataView(b),Wt=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));Wt(0,'RIFF');v.setUint32(4,36+n*2,true);Wt(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);Wt(36,'data');v.setUint32(40,n*2,true);const w=new Blob([b],{type:'audio/wav'});
 const db=await new Promise((ok,no)=>{const r=indexedDB.open('tunes',1);r.onupgradeneeded=()=>r.result.createObjectStore('t',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 await new Promise((ok,no)=>{const tx=db.transaction('t','readwrite');L.forEach(s=>tx.objectStore('t').put(Object.assign({album:'Album',blob:w,size:w.size,fx:1,added:Date.now()-s.id*1000},s)));tx.oncomplete=ok;tx.onerror=()=>no(tx.error)})},SONGS);
await pg.reload();await W(1800);
// unit: strict entity rules and fragment mapping
const u=await ev(()=>({near:gi14tOK('Paper Lanterns','Paper Planes'),live:gi14tOK('Amazing Grace','Amazing Grace (Live)'),same:gi14tOK('Amazing Grace','Amazing Grace'),feat:gi14tOK('Song (feat. X)','Song'),tr:gi14aOK('Judy Collins',['Genius Romanizations']),art:gi14aOK('The Example Band',['The Example Bandits Tribute']),
 map:gi14Map(['Hello there friend','','We go on and on','Into the night'],[{f:'we go on and on\ninto the night'},{f:'hello there, friend!'},{f:'nothing like it'}])}));
ok(!u.near&&!u.live&&u.same&&u.feat&&!u.tr&&!u.art,'entity rules: near-miss titles, Live versions, translation pages and look-alike artists are rejected '+JSON.stringify(u));
ok(JSON.stringify(u.map)==='[1,-1,0,0]','annotation fragments map onto the right lyric lines (multi-line too) '+JSON.stringify(u.map));
async function openFor(id){await ev(i=>{closeModal();gi14Open(i)},id);for(let i=0;i<60;i++){await W(250);if(await ev(()=>!document.querySelector('#gi14b .gi14ld')))break}await W(400)}
// 1. Genius match with annotations
await openFor(1);
let s=await ev(()=>({h:$('#gi14h').textContent,tabs:[...document.querySelectorAll('#modal .gi14seg .chip')].map(c=>c.textContent),an:[...document.querySelectorAll('#lyr .an14')].map(p=>p.textContent),src:$('#gi14src').textContent,refs:D.gi14R&&D.gi14R.refs.length,id:D.gi14R&&D.gi14R.id}));
ok(s.h==='Genius'&&s.id===10,'Genius match picks song 10, not the Live version or the romanization '+JSON.stringify({h:s.h,id:s.id}));
ok(['Lyrics','About','Credits','Connections'].every(x=>s.tabs.includes(x)),'tabs: Lyrics, About, Credits, Connections '+s.tabs.join(','));
ok(s.an.length===4&&s.an.includes('That saved a wretch like me')&&s.an.includes('Was blind, but now I see')&&s.an.includes('The hour I first believed'),'annotated lines are highlighted (unmatched fragment ignored) '+JSON.stringify(s.an));
ok(/Lyrics from/.test(s.src)&&/Genius/.test(s.src),'sources are named: '+s.src);
if(OUT)await pg.screenshot({path:OUT+'genius-tab.png'});
await pg.click('#lyr .an14[data-i="0"]');await W(500);
const bb=await ev(()=>{const b=$('#gb14');if(!b)return null;const cs=getComputedStyle(b);return{t:b.innerText,op:cs.opacity,bf:cs.backdropFilter||cs.webkitBackdropFilter,bd:cs.borderTopWidth,close:!!b.querySelector('[data-a=gi14x][aria-label]')}});
ok(bb&&/slave trade/.test(bb.t)&&/Note from Genius/.test(bb.t)&&bb.close&&parseFloat(bb.bd||0)===0,'tapping a highlighted line opens the note in a glass bubble '+JSON.stringify(bb&&{op:bb.op,bf:bb.bf}));
if(OUT)await pg.screenshot({path:OUT+'annotation-bubble.png'});
await pg.click('#gb14 [data-a=gi14x]');await W(400);ok(await ev(()=>!document.querySelector('#gb14.on')),'the note closes');
await pg.click('#modal .gi14seg [data-v=ab]');await W(300);
const ab=await ev(()=>document.querySelector('.gi14pane[data-p=ab]').innerText);ok(/John Newton/.test(ab)&&/Released 1970/.test(ab)&&/Whales & Nightingales/.test(ab)&&/From Genius/.test(ab),'About: description, release date and album, attributed');
await pg.click('#modal .gi14seg [data-v=cr]');await W(300);
const cr=await ev(()=>document.querySelector('.gi14pane[data-p=cr]').innerText);ok(/Written by[\s\S]*John Newton/.test(cr)&&/Produced by[\s\S]*Mark Abramson/.test(cr)&&/Arranger/.test(cr),'Credits: writers, producers and other roles');
await pg.click('#modal .gi14seg [data-v=cn]');await W(300);
const cn=await ev(()=>({t:document.querySelector('.gi14pane[data-p=cn]').innerText,yt:document.querySelectorAll('.gi14pane[data-p=cn] [data-a=gi14yt][aria-label]').length}));ok(/Interpolates[\s\S]*New Britain/i.test(cn.t)&&/Covered by[\s\S]*Aretha Franklin/i.test(cn.t)&&!/Samples/i.test(cn.t)&&cn.yt===2,'Connections: interpolations and covers, empty groups hidden, each with a YouTube symbol button');
if(OUT)await pg.screenshot({path:OUT+'genius-connections.png'});
await pg.click('.gi14pane[data-p=cn] [data-a=gi14go]');await W(600);ok(await ev(()=>D.tab==='find'&&/New Britain/.test(D.sqv)&&$('#modal').hidden),'tapping a connection searches for it in the app');
// cached: a second open uses the versioned cache, no new Genius calls
const before=seen.filter(x=>x.startsWith('api.genius.com')).length;await openFor(1);ok(seen.filter(x=>x.startsWith('api.genius.com')).length===before&&await ev(()=>$('#gi14h').textContent==='Genius'),'second open comes from the cache');
ok(await ev(async()=>{const v=await kget0('gn14:amazing grace|judy collins');return !!v&&v.__e===1&&v.sv===SV10&&v.d.g===1}),'cache entry is versioned (gn14:, schema '+'SV10)');
// 2. near miss: Genius only has “Paper Planes” and a Live version; MusicBrainz only “Paper Planes”: nothing may be shown
await openFor(2);
s=await ev(()=>({h:$('#gi14h').textContent,t:$('#gi14b').innerText,g:D.gi14R&&D.gi14R.g}));
ok(s.h==='Song info'&&!s.g&&!/Paper Planes|Live/.test(s.t),'near-miss titles are rejected and never shown '+JSON.stringify(s).slice(0,200));
ok(/Nothing found for this song yet/.test(s.t)&&await ev(()=>!!document.querySelector('#gi14b [data-a=gi14retry]')),'with nothing verified, a friendly empty state with Try again');
// 3. fallback only: Genius has no match; MusicBrainz (duration-checked) + Wikipedia + Discogs
await openFor(3);
s=await ev(()=>({h:$('#gi14h').textContent,tabs:[...document.querySelectorAll('#modal .gi14seg .chip')].map(c=>c.textContent),src:$('#gi14src').textContent,an:document.querySelectorAll('#lyr .an14').length,ly:($('#lyr')||{}).innerText||''}));
ok(s.h==='Song info','fallback is labelled “Song info”');
ok(/From Wikipedia, MusicBrainz & Discogs|From MusicBrainz, Wikipedia & Discogs/.test(s.src),'fallback names its sources: '+s.src);
ok(/Light on the morning field/.test(s.ly)&&s.an===0,'lyrics still show, without annotations');
await pg.click('#modal .gi14seg [data-v=ab]');await W(300);
const ab3=await ev(()=>document.querySelector('.gi14pane[data-p=ab]').innerText);ok(/folk duo Quiet Harbor/.test(ab3)&&/From Wikipedia/.test(ab3)&&/2019/.test(ab3)&&/Low Tide/.test(ab3),'About from the Wikipedia song article (via MusicBrainz → Wikidata), with date and album');
if(OUT)await pg.screenshot({path:OUT+'fallback-view.png'});
await pg.click('#modal .gi14seg [data-v=cr]');await W(300);
const cr3=await ev(()=>document.querySelector('.gi14pane[data-p=cr]').innerText);ok(/Produced by[\s\S]*Ana Lund/.test(cr3)&&/Music by[\s\S]*Mira Holt/.test(cr3)&&/Lyrics by[\s\S]*Jon Vale/.test(cr3)&&/Written by[\s\S]*Mira Holt/.test(cr3)&&/Mixed by[\s\S]*Sam Reed/.test(cr3)&&!/\(2\)/.test(cr3)&&/Discogs/.test(cr3),'Credits from MusicBrainz work + recording and Discogs');
ok(await ev(()=>!!D.gi14R&&!JSON.stringify(D.gi14R).includes('r-wrong')),'MusicBrainz recording with the wrong length is skipped');
const cn3=await ev(()=>(document.querySelector('.gi14pane[data-p=cn]')||{}).innerText||'');ok(/Samples[\s\S]*Old Bells/.test(cn3),'Connections from MusicBrainz relationships');
// 4. no data anywhere
await openFor(4);
s=await ev(()=>({t:$('#gi14b').innerText,seg:document.querySelector('#modal .gi14seg').hidden}));ok(/Nothing found for this song yet/.test(s.t)&&s.seg,'no data at all: empty state, no tabs');
if(OUT)await pg.screenshot({path:OUT+'no-data.png'});
// Now Playing button: only with a current song, labelled from the cache
await ev(()=>{closeModal();start([1,2,3,4],1)});await W(800);await ev(()=>{const b=document.querySelector('[data-a=np]');b&&b.click()});await W(1200);
const nb=await ev(()=>{const b=$('#gi14nb');return b?{t:b.textContent.trim(),l:b.getAttribute('aria-label')}:null});ok(nb&&nb.t==='Genius'&&!!nb.l,'Now Playing shows a “Genius” button for a song with Genius data '+JSON.stringify(nb));
ok(await ev(()=>[...document.querySelectorAll('#np .nbar button')].map(b=>b.textContent.trim()).join(',')).then(x=>/^Lyrics,Genius,/.test(x)),'the button sits next to Lyrics');
if(OUT)await pg.screenshot({path:OUT+'now-playing.png'});
// bad token: Genius answers 401 → fallback, and the sheet says so plainly
await ev(async()=>{S.gnTok='wrong';await kdel('gn14:morning field|quiet harbor')});await openFor(3);
ok(await ev(()=>/Genius key didn’t work/.test($('#gi14src').textContent)),'a rejected Genius key is explained in plain words');
ok(errs.length===0,'no page errors '+JSON.stringify(errs.slice(0,2)));
await c.close();console.log(bad?'FAILURES: '+bad:'ALL PASS');process.exit(bad?1:0);
