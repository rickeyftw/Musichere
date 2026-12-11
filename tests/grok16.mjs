// grok16: touch response, haptics, scrubber 1:1, artwork carousel, merged Lyrics, lyric engine, bare glyphs, glass layers, palette everywhere, long-task budget.
// node tests/grok16.mjs <webkit|chromium>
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
// Home: bare glyphs, few blur layers
m=0;var m;
await ev(()=>{S.shuf=false;S.rep='all';start([1,2,3,4,5],1)});await W(900);
m=await ev(()=>[...document.querySelectorAll('.qa .qii,.qa .qi,.hero .hplay')].map(e=>getComputedStyle(e).backgroundColor));ok(m.length>0&&m.every(b=>/rgba\(0, 0, 0, 0\)|transparent/.test(b)),'Home: no circles behind the quick-action glyphs or the hero play button');
m=await ev(()=>[...document.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e);const b=s.backdropFilter||s.webkitBackdropFilter;return b&&b!='none'&&e.getClientRects().length}).map(e=>e.id||e.className));ok(m.length<=3,'Home: real blur only on the tab bar / mini player ('+m.length+': '+m.join(', ')+')');
// tab switch on pointerdown, under 50 ms, no tap highlight
m=await ev(async()=>{const b=document.querySelector('#nav button[data-v=lib]');const t0=performance.now();b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:1,button:0}));const dt=performance.now()-t0,pr=b.classList.contains('pd16');await new Promise(r=>setTimeout(r,150));document.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1}));return{dt,pr,tab:D.tab,hl:getComputedStyle(b).webkitTapHighlightColor}});
ok(m.pr&&m.dt<50,'tab shows its pressed state on touch-down in '+m.dt.toFixed(1)+' ms (< 50)');ok(m.tab=='lib','tab switches on touch-down, without waiting for the click');ok(!m.hl||/rgba\(0, 0, 0, 0\)|transparent/.test(m.hl),'no gray tap highlight ('+m.hl+')');
await W(400);
// Now Playing controls
await ev(()=>act('np',{}));await W(900);
ok((await ev(()=>document.querySelectorAll('#np .nbar button').length))==4,'Now Playing bottom row has exactly four items');
m=await ev(async()=>{const b=document.querySelector('#np [data-a=nx]'),c0=D.cur,h0=window.__hap16||0,y0=document.querySelector('#np').scrollTop,ae=document.activeElement;const t0=performance.now();b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:2,button:0}));const dt=performance.now()-t0;await new Promise(r=>setTimeout(r,90));const r={dt,changed:D.cur!==c0,pressed:b.classList.contains('pd16'),hap:(window.__hap16||0)-h0,focus:document.activeElement===ae,scroll:document.querySelector('#np').scrollTop===y0};document.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:2}));return r});
ok(m.changed&&m.pressed,'Next fires on touch-down with a pressed state');ok(m.dt<16||!CH,'touch-down to action in '+m.dt.toFixed(1)+' ms');ok(m.hap==1&&m.focus&&m.scroll,'one haptic tick, no focus or scroll change');
await W(300);m=await ev(()=>{const b=document.querySelector('#np [data-a=nx]');b.click();return 0});
await W(700);ok(await ev(()=>!au.paused),'audio keeps playing through taps and haptics');
m=await ev(async()=>{const c0=D.cur;document.querySelector('#np [data-a=nx]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:3,button:0}));document.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:3}));await new Promise(r=>setTimeout(r,120));const c1=D.cur;document.querySelector('#np [data-a=nx]').dispatchEvent(new MouseEvent('click',{bubbles:true}));return{one:c1!==c0}});ok(m.one,'a tap never skips twice (touch-down + click)');
await ev(()=>{S.rep='one';ui()});await W(200);ok(await ev(()=>document.querySelector('#nrp').classList.contains('one16')),'repeat-one shows its badge');await ev(()=>{S.rep='all';ui()});
// scrubber: thumb follows pointer 1:1, audio seeks only on release, no snap-back
await ev(()=>{start([1,2,3,4,5],1)});await W(900);
const sb=await pg.locator('#ns').boundingBox();const t0=await ev(()=>au.currentTime);
await pg.mouse.move(sb.x+sb.width*.2,sb.y+sb.height/2);await pg.mouse.down();await W(60);
let maxErr=0,grab=false;for(let i=1;i<=12;i++){const fx=.2+i*.05;await pg.mouse.move(sb.x+sb.width*fx,sb.y+sb.height/2);const r=await ev(()=>({v:+document.querySelector('#ns').value,mx:+document.querySelector('#ns').max,g:!!document.querySelector('#np .seek.grab16'),nc:document.querySelector('#nc').textContent,t:au.currentTime}));grab=grab||r.g;maxErr=Math.max(maxErr,Math.abs(r.v/r.mx-fx));if(i==6)m=r}
ok(grab,'track thickens while grabbed');ok(maxErr<0.02,'thumb equals the finger position on every move (max error '+(maxErr*100).toFixed(1)+'%)');
ok(Math.abs(m.t-t0)<2.5,'audio is not seeked while dragging');ok(m.nc==Math.floor(m.v/60)+':'+String(Math.floor(m.v%60)).padStart(2,'0'),'elapsed time updates live during the drag ('+m.nc+')');
await pg.mouse.up();await W(150);m=await ev(()=>({t:au.currentTime,v:+document.querySelector('#ns').value,mx:+document.querySelector('#ns').max}));ok(Math.abs(m.t-m.mx*.8)<1.5,'seeks on release ('+m.t.toFixed(1)+'s)');
await W(1200);m=await ev(()=>({t:au.currentTime,v:+document.querySelector('#ns').value}));ok(m.v>=m.t-1.2&&m.v<=m.t+.5,'no snap-back or jitter after release');
// carousel
m=await ev(async()=>{const el=document.querySelector('#np .artw');car16.move(el,-40);car16.move(el,-150);const r=el.getBoundingClientRect();const nb=[...el.querySelectorAll('.car16')].map(c=>{const q=c.getBoundingClientRect();return Math.round(q.left)});const c0=D.cur;car16.end(el,-150,-1.2);await new Promise(r=>setTimeout(r,700));return{nb,mid:Math.round(r.left),moved:D.cur!==c0,left:[...document.querySelectorAll('.car16')].filter(c=>c.style.visibility!='hidden').length,hold:document.querySelectorAll('.car16h').length,sameEl:document.querySelector('#np .artw img')&&1}});
ok(m.nb.length>=1&&m.nb.some(x=>x>m.mid),'mid-swipe the next artwork is already beside the current one');ok(m.moved&&m.left==0,'fling commits to the next song when settled, strip cleaned up');
await W(900);ok((await ev(()=>document.querySelectorAll('.car16h').length))==0,'hand-off layer removed (no blank artwork frame)');
m=await ev(async()=>{const el=document.querySelector('#np .artw');const c0=D.cur;car16.move(el,60);car16.end(el,60,.05);await new Promise(r=>setTimeout(r,600));return{same:D.cur===c0,tr:el.style.transform,n:[...el.querySelectorAll('.car16')].filter(c=>c.style.visibility!='hidden').length}});ok(m.same&&!m.tr&&m.n==0,'short swipe springs back and stays on the song');
// lyrics: merged tab, enhanced LRC, engine, offset, tap to seek
await ev(()=>{start([1,2,3,4,5],1)});await W(600);
m=await ev(async()=>{const t=byId(1);const m=$('#modal');m.hidden=false;m.innerHTML='<div class="shd"><h2 id="gi14h">x</h2></div><div class="seg gi14seg"></div><div id="gi14b" class="gi14b"></div><p id="gi14src"></p>';D.lyId=t.id;D.gi14=t.id;
 const syn='[00:00.50]<00:00.50>First <00:01.00>line <00:01.50>here\n[00:03.00]Second line\n[00:05.00]Third line\n[00:30.00]Late line';
 gi14Render(t,{synced:syn,plain:''},{g:1,refs:[],about:{x:'This song was written in one afternoon.',src:'Genius'},credits:[{r:'Producer',n:['Someone'],src:'Genius'}],conns:[]});await new Promise(r=>setTimeout(r,50));
 return{h:$('#gi14h').textContent,panes:[...document.querySelectorAll('#gi14b .gi14pane')].filter(p=>!p.hidden).map(p=>p.dataset.p),words:document.querySelectorAll('#lyr .w16').length,raw:/<\d/.test($('#lyr').textContent),fact:/one afternoon/.test($('#gi14b').textContent)}});
ok(m.h=='Lyrics'&&m.panes[0]=='ly'&&m.panes.length>=2,'one Lyrics tab: lyrics first, then song facts ('+m.panes.join(',')+')');ok(m.fact,'fun facts appear below the lyrics');ok(m.words==3&&!m.raw,'enhanced LRC word timing parsed, no raw tags shown');
await ev(()=>P.seek(3.2));await W(500);m=await ev(()=>{const on=document.querySelector('#lyr p.on');return on&&on.textContent});ok(m=='Second line','current line highlighted from the song position ('+m+')');
await ev(()=>{act('lyo16',{v:'0.5'});act('lyo16',{v:'0.5'})});await W(300);m=await ev(()=>document.querySelector('#lyo16v').textContent);ok(/\+1\.0s/.test(m),'±0.5 s nudge works ('+m+')');
await ev(()=>{act('lyo16',{v:'-0.5'});act('lyo16',{v:'-0.5'})});
await ev(()=>{const p=[...document.querySelectorAll('#lyr p')].find(p=>p.textContent=='Late line');p.click()});await W(300);ok(Math.abs((await ev(()=>au.currentTime))-30)<1,'tapping a line jumps there');
await ev(()=>{P.seek(3.2)});await W(400);
m=await ev(async()=>{const md=$('#modal');md.style.height='300px';md.style.overflowY='auto';const lyr=$('#lyr');lyr.style.paddingBottom='2000px';md.dispatchEvent(new WheelEvent('wheel',{bubbles:true,deltaY:400}));md.scrollTop=md.scrollTop+400;await new Promise(r=>setTimeout(r,100));const y=md.scrollTop;await new Promise(r=>setTimeout(r,2000));return{y,y2:md.scrollTop,pill:!!$('#lyb16')}});
ok(m.y==m.y2,'after the user scrolls away, lyrics never pull them back');ok(m.pill,'a "back to current line" pill appears');
m=await ev(async()=>{$('#lyb16').click();await new Promise(r=>setTimeout(r,700));return{pill:!!$('#lyb16'),sus:window.ly16.sus}});ok(!m.pill&&!m.sus,'tapping the pill resumes following');
await ev(()=>{P.pause()});await W(300);const rf=await ev(()=>window.ly16.raf);ok(!rf,'lyrics engine stops when paused (no rAF)');
m=await ev(async()=>{const t=byId(6);const ab=await t.blob.arrayBuffer(),ac=new OfflineAudioContext(1,8000,8000),buf=await ac.decodeAudioData(ab);const x=buf.getChannelData(0);window.__dbg=[buf.sampleRate,x.length,x[1000],x[100000],t.blob.size];return await lyApprox16(t,['one','two','three','four'])});const first=+(m.split('\n')[0].match(/\[(\d+):(\d+\.\d+)\]/)||[0,0,0]).slice(1).reduce((a,b,i)=>i?a+ +b:+b*60,0);ok(m.split('\n').length==4&&first>=9&&first<=11.5,'approximate sync starts the first line where the music starts ('+first.toFixed(1)+'s, music at 10s)');
await ev(()=>act('ecl',{}));await W(400);

// --- Up Next drag on touch: iOS pointercancel after movement commits; hide mid-drag reverts; UI stays interactive ---
await ev(()=>{start([1,2,3,4,5],1);queueView()});await W(700);
const qrows=()=>ev(()=>[...document.querySelectorAll('#modal .r.q b')].map(b=>b.textContent).join(','));
const q0=await qrows();
m=await ev(async()=>{const h=document.querySelectorAll('#modal .qh15')[0],r=h.getBoundingClientRect(),row=h.closest('.r.q'),st=document.querySelectorAll('#modal .r.q')[1].offsetTop-row.offsetTop;const x=r.left+20,y=r.top+20,P=(t,yy,xx)=>document.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:7,pointerType:'touch',clientX:xx,clientY:yy}));
 h.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:7,pointerType:'touch',clientX:x,clientY:y,button:0}));
 for(let i=1;i<=10;i++){P('pointermove',y+st*2.2*i/10,x-30*i/10);await new Promise(r=>requestAnimationFrame(r))}await new Promise(r=>setTimeout(r,200));const fist=getComputedStyle(h.querySelector('.fist16')).opacity;
 const rr=row.getBoundingClientRect(),tr=row.style.transform;P('pointercancel',y+st*2.2,x-30);await new Promise(r=>setTimeout(r,50));
 const t=document.createTouch?0:0;document.querySelector('#modal').dispatchEvent(new Event('touchend',{bubbles:true}));await new Promise(r=>setTimeout(r,500));return{fist,tr,active:qd15.active}});
ok(m.fist=='1','the hand closes into a fist while dragging');ok(/translate3d\(-\d/.test(m.tr)&&/rotate/.test(m.tr)&&/scale\(1.04\)/.test(m.tr),'the row floats: follows the finger in X and Y with a tilt ('+m.tr.slice(0,60)+')');
let q1=await qrows();ok(q1!=q0&&!m.active,'iOS-style pointercancel after moving still drops the song where it was ('+q1+')');
m=await ev(async()=>{const h=document.querySelectorAll('#modal .qh15')[0],r=h.getBoundingClientRect(),st=56;h.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:8,pointerType:'touch',clientX:r.left+20,clientY:r.top+20,button:0}));
 for(let i=1;i<=5;i++){document.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,cancelable:true,pointerId:8,pointerType:'touch',clientX:r.left+20,clientY:r.top+20+i*25}));await new Promise(r=>requestAnimationFrame(r))}
 window.__hid=true;Object.defineProperty(document,'hidden',{get:()=>!!window.__hid,configurable:true});document.dispatchEvent(new Event('visibilitychange'));await new Promise(r=>setTimeout(r,100));window.__hid=false;document.dispatchEvent(new Event('visibilitychange'));addEventListener&&dispatchEvent(new Event('pageshow'));await new Promise(r=>setTimeout(r,300));
 return{active:qd15.active,ghost:document.querySelectorAll('.drag15,.car16h').length,raf:qd15.raf}});
ok(!m.active&&!m.ghost&&!m.raf,'leaving the app mid-drag clears every drag state (no overlay, no rAF)');ok((await qrows())==q1,'…and the order is unchanged');
m=await ev(async()=>{const row=document.querySelectorAll('#modal .r.q')[2],r=row.getBoundingClientRect();row.querySelector('.g1').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:9,pointerType:'touch',clientX:r.left+120,clientY:r.top+20,button:0}));
 await new Promise(r=>setTimeout(r,150));dispatchEvent(new Event('blur'));await new Promise(r=>setTimeout(r,500));return qd15.active});ok(!m,'a long-press interrupted by an app switch never lifts a row later');
await pg.click('#modal .qh15',{trial:true}).catch(()=>{});m=await ev(()=>{act('ecl',{});return document.querySelector('#modal').hidden});await W(400);ok(await ev(()=>{const b=document.querySelector('#nav button[data-v=home]');b.click();return D.tab=='home'}),'UI responds to taps after the interrupted drags');
// scrubber + carousel survive backgrounding
await ev(()=>act('np',{}));await W(700);
m=await ev(async()=>{const s=document.querySelector('#ns'),r=s.getBoundingClientRect(),t0=au.currentTime;document.querySelector('#np .seek').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:11,pointerType:'touch',clientX:r.left+r.width*.7,clientY:r.top+r.height/2,button:0}));
 dispatchEvent(new Event('pagehide'));await new Promise(r=>setTimeout(r,100));return{on:sc16.on,g:!!document.querySelector('.grab16'),dt:Math.abs(au.currentTime-t0)}});ok(!m.on&&!m.g&&m.dt<1.5,'scrubber grab cancelled cleanly by pagehide (no seek)');
m=await ev(async()=>{const el=document.querySelector('#np .artw');car16.move(el,-120);dispatchEvent(new Event('blur'));await new Promise(r=>setTimeout(r,100));return{n:[...el.querySelectorAll('.car16')].filter(c=>c.style.visibility!='hidden').length,tr:el.style.transform}});ok(!m.n&&!m.tr,'artwork swipe cancelled cleanly when the app is left');
await ev(()=>act('npc',{}));await W(600);
m=await ev(()=>['#main','#modal','#np'].map(s=>{const e=document.querySelector(s);return e&&getComputedStyle(e).overscrollBehaviorY}));ok(m.every(x=>x&&x!='none'),'scrollers keep the iOS bounce (overscroll-behavior '+m.join('/')+')');
const scan=sel=>pg.evaluate(sel=>{const acc=getComputedStyle(document.documentElement).getPropertyValue('--acc').trim();const cv=document.createElement('canvas').getContext('2d');const rgb=s=>{cv.fillStyle='#000';cv.fillStyle=s;const h=cv.fillStyle;if(h[0]=='#')return[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).concat(1);const n=h.match(/[\d.]+/g).map(Number);return n.length==3?n.concat(1):n};
 const A=rgb(acc),bad=[];const near=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])<60;
 document.querySelectorAll(sel).forEach(root=>[root,...root.querySelectorAll('*')].forEach(e=>{if(e.closest('.sw,img,canvas,.cv,.art,.ph,iframe,#npbg,.npbg,.a,.mesh'))return;const s=getComputedStyle(e);if(s.display=='none'||s.visibility=='hidden')return;for(const p of ['color','backgroundColor','borderTopColor','fill','stroke','backgroundImage']){let v=s[p];if(!v||v=='none'||/^url/.test(v))continue;if(p=='backgroundImage'){const mm=v.match(/rgba?\([^)]*\)|#[0-9a-f]{3,8}/gi);if(!mm)continue;v=mm.find(x=>{const c=rgb(x);return Math.max(c[0],c[1],c[2])-Math.min(c[0],c[1],c[2])>=24&&!near(c,A)&&c[3]>.05});if(!v)continue}let c;try{c=rgb(v)}catch(x){continue}if(c[3]<.05)continue;if(p=='borderTopColor'&&parseFloat(s.borderTopWidth)==0)continue;if(p=='color'&&!e.childNodes.length)continue;
  const sat=Math.max(c[0],c[1],c[2])-Math.min(c[0],c[1],c[2]);if(sat<24||near(c,A))continue;if(c[0]>180&&c[1]<130&&c[2]<130&&(e.closest('.red,[data-a=mdel]')||/delete|erase|remove|reset|clear|wipe/i.test((e.closest('button,a')||e).textContent)))continue;bad.push((e.id?'#'+e.id:'')+String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className||e.tagName).slice(0,24)+' '+p+' '+v)}}));return [...new Set(bad)].slice(0,10)},sel);
await ev(()=>{start([1,2,3,4,5],1)});await pg.click('#nav button[data-v=lib]',{force:true});await W(600);m=await scan('#main,#nav,#mini');ok(m.length==0,'Library + bars: grayscale and one accent only ('+(m.join(' | ')||'clean')+')');
await ev(()=>act('np',{}));await W(700);m=await scan('#np');ok(m.length==0,'Now Playing: grayscale and one accent only ('+(m.join(' | ')||'clean')+')');
await ev(()=>queueView());await W(400);m=await scan('#modal');ok(m.length==0,'Up Next: grayscale and one accent only ('+(m.join(' | ')||'clean')+')');
await ev(()=>{act('ecl',{});act('npc',{});toast('Saved')});await W(300);m=await scan('#toast');ok(m.length==0,'toasts: grayscale and one accent only');
// long tasks during interactions
await ev(()=>{window.__lt.length=0});for(const v of ['home','lib','set','home']){await pg.click('#nav button[data-v='+v+']',{force:true});await W(250)}await ev(()=>act('np',{}));await W(500);await ev(()=>act('queue',{}));await W(500);await ev(()=>act('ecl',{}));await W(300);
m=await ev(()=>Math.max(0,...window.__lt));ok(!CH||m<50,'no long task over 50 ms while switching tabs and opening sheets (max '+Math.round(m)+' ms)');
ok(errs.length==0,'no page errors'+(errs.length?': '+errs.slice(0,3).join(' | '):''));
await c.close();console.log(bad?'FAILED '+bad:'ALL PASS');process.exit(bad?1:0);
