import {chromium,webkit} from '../lib/pw.mjs';import fs from 'fs';
const U='http://localhost:'+(process.env.PORT||8300)+'/Musichere/',OUT=process.env.OUT||'/workspace/tunes-grok10/',FR=OUT+'frames/';fs.mkdirSync(FR,{recursive:true});
const UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
let bad=0;const ok=(c,m)=>{console.log((c?'  PASS ':'  FAIL ')+m);if(!c)bad++};const only=process.argv[2];
const HOOK='(()=>{const o=Element.prototype.animate;window.__kp=new Set();window.__dur=[];Element.prototype.animate=function(k,op){try{(Array.isArray(k)?k:[k]).forEach(f=>Object.keys(f).forEach(p=>{if(!/^(offset|easing|composite)$/.test(p))window.__kp.add(p)}));window.__dur.push(typeof op=="number"?op:(op&&op.duration)||0)}catch(e){}return o.call(this,k,op)};window.__lt=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__lt.push(Math.round(e.duration)))).observe({type:"longtask",buffered:true})}catch(e){}})()';
async function seed(pg){await pg.goto(U);await pg.waitForTimeout(2000);
 await pg.evaluate(async()=>{const mk=(c1,c2)=>new Promise(r=>{const cv=document.createElement('canvas');cv.width=cv.height=600;const x=cv.getContext('2d'),g=x.createLinearGradient(0,0,600,600);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(0,0,600,600);x.fillStyle='rgba(255,255,255,.85)';x.beginPath();x.arc(300,300,120,0,7);x.fill();cv.toBlob(r,'image/jpeg',.9)});
  const n=8000*60,b=new ArrayBuffer(44+n*2),v=new DataView(b),W=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));W(0,'RIFF');v.setUint32(4,36+n*2,true);W(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);W(36,'data');v.setUint32(40,n*2,true);for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.round(Math.sin(i/9)*3000),true);const w=new Blob([b],{type:'audio/wav'});
  const C=[['#ff7a18','#af002d'],['#00c6ff','#0072ff'],['#a8ff78','#2f9e44'],['#f7797d','#6a00f4']],T=[['Golden Hour','Sunset Club','Evenings'],['Blue Lines','Ocean Park','Tides'],['Green Light','Meadow','Fields'],['Violet Sky','Nightjar','Dusk']];
  const db=await new Promise((ok,no)=>{const r=indexedDB.open('tunes',1);r.onupgradeneeded=()=>r.result.createObjectStore('t',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
  const recs=[];for(let i=0;i<4;i++)recs.push({id:i+1,title:T[i][0],artist:T[i][1],album:T[i][2],blob:w,size:w.size,fav:i%2==0,cover:await mk(...C[i]),fx:1});
  await new Promise((ok,no)=>{const tx=db.transaction('t','readwrite');recs.forEach(r=>tx.objectStore('t').put(r));tx.oncomplete=ok;tx.onerror=()=>no(tx.error)});db.close();localStorage.setItem('tn',JSON.stringify({auto:false,onb:1}))});
 await pg.reload();await pg.waitForTimeout(2200)}
const settle=pg=>pg.evaluate(()=>Promise.race([new Promise(r=>setTimeout(r,2500)),Promise.all(document.getAnimations().filter(a=>{try{return a.playState=='running'&&isFinite(a.effect.getComputedTiming().endTime)}catch(e){return false}}).map(a=>a.finished.catch(()=>{})))])).then(()=>pg.waitForTimeout(60));
async function frames(pg,name,code,n=8){
 const L=await pg.evaluate(async c=>{new Function(c)();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const A=document.getAnimations().filter(a=>!(window.CSSAnimation&&a instanceof CSSAnimation)&&!(window.CSSTransition&&a instanceof CSSTransition)&&a.playState!='finished'&&isFinite(a.effect.getComputedTiming().endTime));A.forEach(a=>a.pause());window.__A=A;return{n:A.length,end:Math.max(0,...A.map(a=>a.effect.getComputedTiming().endTime))}},code);
 for(let i=0;i<n;i++){await pg.evaluate(t=>{for(const a of window.__A){try{a.currentTime=Math.min(t,a.effect.getComputedTiming().endTime-0.01)}catch(e){}}},L.end*i/(n-1));await pg.waitForTimeout(60);await pg.screenshot({path:FR+name+'-'+i+'.png'})}
 await pg.evaluate(()=>{for(const a of window.__A){try{a.play()}catch(e){}}});await settle(pg);return L}
async function gaps(pg,code,ms=1000){return pg.evaluate(async({c,ms})=>{const g=[];let last=0,run=true;const loop=t=>{if(last)g.push(t-last);last=t;if(run)requestAnimationFrame(loop)};requestAnimationFrame(loop);await new Promise(r=>setTimeout(r,120));const lt0=window.__lt.length;const t0=performance.now();new Function(c)();const sync=performance.now()-t0;await new Promise(r=>setTimeout(r,ms));run=false;const s=g.slice(6);return{max:Math.round(Math.max(...s)),avg:+(s.reduce((a,b)=>a+b,0)/s.length).toFixed(1),n:s.length,sync:Math.round(sync),lt:window.__lt.slice(lt0)}},{c:code,ms})}
const touch=(pg,x0,y0,pts)=>pg.evaluate(async({x0,y0,pts})=>{const tg=document.elementFromPoint(x0,y0);const fire=(type,x,y)=>{const t=new Touch({identifier:7,target:tg,clientX:x,clientY:y,pageX:x,pageY:y,screenX:x,screenY:y});tg.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,composed:true,touches:type=='touchend'?[]:[t],targetTouches:type=='touchend'?[]:[t],changedTouches:[t]}))};
 fire('touchstart',x0,y0);for(const [x,y] of pts){await new Promise(r=>requestAnimationFrame(r));fire('touchmove',x,y)}const l=pts[pts.length-1]||[x0,y0];fire('touchend',l[0],l[1]);return(tg.id||tg.className||tg.tagName)+''},{x0,y0,pts});
const line=(x0,y0,x1,y1,n)=>Array.from({length:n},(_,i)=>[x0+(x1-x0)*(i+1)/n,y0+(y1-y0)*(i+1)/n]);
const npOpen='document.querySelector("#mini [data-a=np]").click()';
for(const [nm,B] of [['webkit',webkit],['chromium',chromium]]){if(only&&only!==nm)continue;console.log('=== '+nm);
 const br=nm=='webkit'?null:await B.launch();const mkCtx=async o=>nm=='webkit'?await B.launchPersistentContext(fs.mkdtempSync('/tmp/m8-'),o):await br.newContext(o);const ctx=await mkCtx({viewport:{width:402,height:874},deviceScaleFactor:3,hasTouch:true,isMobile:nm=='chromium',userAgent:nm=='webkit'?UA:undefined,colorScheme:'dark',serviceWorkers:'block'});
 await ctx.addInitScript(HOOK);const pg=ctx.pages()[0]||await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 const ev=(f,a)=>pg.evaluate(f,a);
 await seed(pg);ok(await ev(()=>VER)=='2026-12-10 grok12','grok9 loaded, '+(await ev(()=>T5?0:0),'seeded'));
 // native-feel CSS
 const css=await ev(()=>{const b=getComputedStyle(document.body),h=getComputedStyle(document.documentElement),btn=getComputedStyle(document.querySelector('#nav button'));return{tap:btn.webkitTapHighlightColor,us:b.webkitUserSelect||b.userSelect,ob:h.overscrollBehaviorY||h.overscrollBehavior,ta:h.touchAction,bg:h.backgroundColor,fo:getComputedStyle(document.querySelector('#nav button')).outlineStyle}});
 ok(/rgba\(0, 0, 0, 0\)|transparent/.test(css.tap)&&css.us=='none'&&css.ob=='none'&&/manipulation/.test(css.ta)&&css.bg!='rgba(0, 0, 0, 0)'&&css.bg!='rgb(255, 255, 255)','no tap highlight, no text selection, no overscroll/white rubber band, no double-tap zoom '+JSON.stringify(css));
 await pg.click('#nav button[data-v=lib]');await settle(pg);await pg.click('#lst .r[data-a=play]');await pg.waitForTimeout(900);ok(await ev(()=>D.cur!=null&&!$('#mini').hidden),'playing, mini player shown');

 if(process.env.FLY){await ev(async c=>{new Function(c)();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));window.__A=document.getAnimations().filter(a=>a.constructor===Animation);window.__A.forEach(a=>a.pause())},npOpen);
  for(const t of [0,60,150,300]){console.log(t,JSON.stringify(await ev(t=>{window.__A.forEach(a=>a.currentTime=t);const f=document.querySelector('.fly7');const np=document.getElementById('np');return{A:window.__A.map(a=>(a.effect.target.className||a.effect.target.id)+':'+getComputedStyle(a.effect.target).transform.slice(0,60)),fly:f?{r:JSON.stringify(f.getBoundingClientRect()),vis:getComputedStyle(f).visibility,op:getComputedStyle(f).opacity,par:f.parentNode.tagName,src:(f.src||'').slice(0,30),inner:f.innerHTML.slice(0,200)}:null,np:getComputedStyle(np).transform}},t)))}
  process.exit(0)}
 if(process.env.PERF){const V=[['base','x{}'],['no-npbg-filter','#np .npbg,#np .npbg *{filter:none!important}'],['no-mesh','.mesh{display:none!important}'],['no-backdrop','*{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}'],['no-shadows','*{box-shadow:none!important;text-shadow:none!important}'],['no-npbg','#np .npbg,.npbg{display:none!important}'],['all-off','#np .npbg,.npbg{display:none!important}.mesh{display:none!important}*{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:none!important;filter:none!important}']];
  await ev(c=>new Function(c)(),npOpen);await settle(pg);
  for(const [n,c] of V){const h=await pg.addStyleTag({content:c});await pg.waitForTimeout(300);const g=await gaps(pg,'next()',1000);await settle(pg);const o=await gaps(pg,'',600);console.log(n.padEnd(16),'song change',JSON.stringify(g),' idle',o.max,o.avg);await h.evaluate(e=>e.remove())}
  const ls=await ev(()=>({np:document.querySelector('#np').outerHTML.length,bg:[...document.querySelectorAll('#np *')].filter(e=>{const c=getComputedStyle(e);return c.filter!='none'||c.webkitBackdropFilter&&c.webkitBackdropFilter!='none'}).map(e=>e.className+':'+getComputedStyle(e).filter+'|'+getComputedStyle(e).webkitBackdropFilter)}));console.log(JSON.stringify(ls));
  process.exit(0)}
 await ev(()=>{window.__kp.clear();window.__dur.length=0});
 // NP open shared element
 let L=await frames(pg,'np-open',npOpen,10);ok(L.n>=2,'NP open: '+L.n+' WAAPI animations, '+Math.round(L.end)+' ms');
 ok(await ev(()=>!$('#np').hidden&&!document.querySelector('.fly7')),'NP open finished, artwork clone removed');
 // song change
 L=await frames(pg,'song-change','next()',10);const cur1=await ev(()=>D.cur);ok(L.n>=3,'song change: '+L.n+' animations (art, titles, background), '+Math.round(L.end)+' ms');
 ok(await ev(()=>document.querySelectorAll('#np .ghost7,#np .g7old').length===0&&document.querySelectorAll('body > .ghost7').length===0),'song change leaves no ghosts');
 L=await frames(pg,'np-close','document.querySelector("[data-a=npc]").click()',8);ok(await ev(()=>$('#np').hidden),'NP closed after the animation ('+Math.round(L.end)+' ms)');
 // push / pop
 await pg.click('#nav button[data-v=set]');await settle(pg);
 L=await frames(pg,'push','D.sgo="Playback";draw()',8);ok(L.n>=2&&await ev(()=>!document.querySelector('.navsnap')),'push: '+L.n+' animations, snapshot removed');
 const tb=await ev(async()=>{const m=$('#main');m.scrollTop=220;m.dispatchEvent(new Event('scroll'));await new Promise(r=>setTimeout(r,120));const b=$('#tbar7');return{p:+getComputedStyle(b).getPropertyValue('--p')||+b.style.getPropertyValue('--p'),on:b.classList.contains('on'),t:b.querySelector('.tbt').textContent,bf:getComputedStyle(b).webkitBackdropFilter||getComputedStyle(b).backdropFilter}});
 ok(tb.p>0.9&&tb.on&&tb.t=='Playback'&&/blur/.test(tb.bf)&&/saturate/.test(tb.bf),'large title collapses into a frosted nav bar '+JSON.stringify(tb));
 L=await frames(pg,'pop','document.querySelector("#main .back").click()',8);ok(await ev(()=>D.sgo==null&&!document.querySelector('.navsnap')),'pop back to Settings');
 // tab cross-fade
 L=await frames(pg,'tab','document.querySelector("#nav button[data-v=home]").click()',6);ok(L.n>=1&&await ev(()=>D.tab=='home'),'tab cross-fade ('+L.n+' animations)');
 const ind=await ev(()=>{const i=document.querySelector('#nav .tind'),b=document.querySelector('#nav button.on');if(!i||!b)return null;const a=i.getBoundingClientRect(),c=b.getBoundingClientRect();return Math.abs((a.left+a.width/2)-(c.left+c.width/2))});ok(ind!=null&&ind<3,'sliding tab indicator under the active tab ('+ind+')');
 // sheet
 L=await frames(pg,'sheet-open','queueView()',8);ok(L.n>=2&&await ev(()=>!$('#modal').hidden&&!!document.querySelector('#modal .grab7')&&document.getElementById('scrim7').classList.contains('on')),'bottom sheet slides up with grabber and dimmed scrim');
 const det=await ev(()=>{const m=$('#modal'),r=m.getBoundingClientRect();return{top:Math.round(r.top),h:Math.round(innerHeight)}});ok(det.top>200&&det.top<det.h,'sheet detent top='+det.top+' of '+det.h);
 L=await frames(pg,'sheet-close','closeModal()',6);ok(await ev(()=>$('#modal').hidden&&!document.querySelector('.ghost7')&&!document.getElementById('scrim7').classList.contains('on')),'sheet closes, ghost and scrim removed');
 // only transform/opacity
 const kp=await ev(()=>[...window.__kp]);ok(kp.length>0&&kp.every(p=>/^(transform|opacity)$/.test(p)),'every WAAPI animation uses only transform/opacity '+JSON.stringify(kp));
 // smoothness (real time)
 for(const [lab,c,pre] of [['NP open',npOpen,''],['song change','next()',''],['NP close','document.querySelector("[data-a=npc]").click()',''],['push','D.sgo="Audio";D.tab="set";draw()','document.querySelector("#nav button[data-v=set]").click()'],['pop','document.querySelector("#main .back").click()',''],['sheet','queueView()',''],['sheet close','closeModal()',''],['tab','document.querySelector("#nav button[data-v=lib]").click()','']]){
  if(pre){await ev(c=>new Function(c)(),pre);await settle(pg)}const g=await gaps(pg,c,900);await settle(pg);
  ok(nm=='webkit'?g.sync<50:(g.max<=20&&g.lt.length===0),(nm=='webkit'?'no long task (JS '+g.sync+' ms) ':'smooth ')+lab+': max frame gap '+g.max+' ms, avg '+g.avg+' ms over '+g.n+' frames, sync work '+g.sync+' ms'+(nm=='chromium'?', long tasks '+JSON.stringify(g.lt):''))}
 if(nm=='chromium'){
  // gestures
  await ev(()=>{D.tab='lib';D.v=null;draw()});await settle(pg);await ev(c=>new Function(c)(),npOpen);await settle(pg);
  await touch(pg,200,420,line(200,420,200,460,6));await settle(pg);ok(await ev(()=>!$('#np').hidden&&!$('#np').style.transform),'small drag on Now Playing springs back');
  const c0=await ev(()=>D.cur);const ar=await ev(()=>{const r=document.querySelector('#np .artw').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});
  await touch(pg,ar[0],ar[1],line(ar[0],ar[1],ar[0]-230,ar[1]+6,9));await pg.waitForTimeout(900);ok(await ev(c=>D.cur!==c,c0),'swiping the artwork left skips to the next song');
  const c1=await ev(()=>D.cur);await touch(pg,ar[0],ar[1],line(ar[0],ar[1],ar[0]+230,ar[1],9));await pg.waitForTimeout(900);ok(await ev(c=>D.cur!==c,c1),'swiping right goes back');
  await touch(pg,200,300,line(200,300,200,640,12));await pg.waitForTimeout(900);ok(await ev(()=>$('#np').hidden),'swipe down dismisses Now Playing interactively');
  await ev(()=>queueView());await settle(pg);const sh=await ev(()=>{const r=$('#modal').getBoundingClientRect();return[200,Math.round(r.top)+12]});
  await touch(pg,sh[0],sh[1],line(sh[0],sh[1],sh[0],sh[1]+60,5));await settle(pg);ok(await ev(()=>!$('#modal').hidden),'small sheet drag snaps back to its detent');
  await touch(pg,sh[0],sh[1],line(sh[0],sh[1],sh[0],sh[1]+420,10));await pg.waitForTimeout(800);ok(await ev(()=>$('#modal').hidden),'dragging the sheet down dismisses it');
  await ev(()=>{D.tab='set';D.sgo=null;draw()});await settle(pg);await ev(()=>{D.sgo='Playback';draw()});await settle(pg);
  await touch(pg,8,400,line(8,400,330,404,12));await pg.waitForTimeout(900);ok(await ev(()=>D.sgo==null&&!document.querySelector('.navsnap')),'edge swipe goes back');
  await ev(()=>{D.sgo='Audio';draw()});await settle(pg);await touch(pg,8,400,line(8,400,60,400,24));await pg.waitForTimeout(900);ok(await ev(()=>D.sgo=='Audio'&&!$('#main').style.transform),'short edge swipe cancels and springs back');
  // databases (real network)
  const dz=await ev(async()=>{const r=await rDZ('Here Comes the Sun — The Beatles');return r.slice(0,3).map(c=>[c.title,c.artist,c.conf,!!c.cover])});ok(dz.length>0&&dz.some(c=>/beatles/i.test(c[1])&&c[2]>=70),'Deezer (via lyrics.ovh, no key): '+JSON.stringify(dz));
  const jp=await ev(async()=>{const j=await jsonp('https://api.deezer.com/search?limit=3&output=jsonp&q='+encodeURIComponent('Blinding Lights The Weeknd'));return(j.data||[]).map(x=>x.title+' — '+x.artist.name)});ok(jp.length>0,'Deezer JSONP fallback reachable from the page: '+JSON.stringify(jp));
  const dzl=await ev(async()=>{const r=await rDZ('i got my mind set on you',1);return r.slice(0,3).map(c=>[c.title,c.artist,c.conf])});ok(dzl.length>0&&dzl.every(c=>c[2]<60),'Deezer lyric-text step, low confidence: '+JSON.stringify(dzl));
  await pg.route(/lrclib\.net/,r=>r.fulfill({status:404,body:'[]',contentType:'application/json'}));
  const lo=await ev(async()=>{const o=await lyGet({id:-9,title:'Yesterday',artist:'The Beatles'});return{via:o.via,n:(o.plain||'').length,head:(o.plain||'').slice(0,40)}});ok(lo.via=='lyrics.ovh'&&lo.n>200,'lyrics fallback to lyrics.ovh when LRCLIB has none '+JSON.stringify(lo));await pg.unroute(/lrclib\.net/);
  const keyed=await ev(async()=>{S.gnTok='badtoken123';S.lfKey='badkey12345';S.dcTok='badtoken456';const out={};for(const [k,f] of [['gn',()=>rGN('here comes the sun')],['lf',()=>rLF('Yesterday — The Beatles')],['dc',()=>rDC('Yesterday — The Beatles')]]){try{await f();out[k]='ok?'}catch(e){out[k]=(e.net?'NET ':'')+e.message}}return out});
  ok(/token is wrong/.test(keyed.gn)&&/^Last\.fm 10/.test(keyed.lf)&&/token is wrong/.test(keyed.dc),'Last.fm reachable cross-origin (bad key rejected by the API); Genius/Discogs bad tokens give a clear check-your-token message '+JSON.stringify(keyed));
  const rd=await ev(()=>redact('x badtoken123 badkey12345 badtoken456'));ok(!/bad/.test(rd),'new keys redacted in reports: '+rd);
  const st=await ev(()=>({t:idSteps('text',{q:'a — b'}).map(s=>s[0]),l:idSteps('lyrics',{q:'a b'}).map(s=>s[0])}));ok(st.t.join()=='iTunes,Deezer,MusicBrainz,Last.fm,Discogs'&&st.l.join()=='LRCLIB,Genius,MusicBrainz,Deezer','identification chains '+JSON.stringify(st));
  await ev(()=>{S.gnTok='';S.lfKey='';S.dcTok='';sv();D.tab='set';D.sgo='Identification';draw()});await settle(pg);
  const ui=await ev(()=>({k:[...document.querySelectorAll('.ks[data-s]')].map(e=>e.dataset.s),inp:['gnTok','lfKey','dcTok'].every(k=>document.querySelector('[data-k='+k+'],#'+k+',[name='+k+']'))}));ok(['gn','lf','dc'].every(s=>ui.k.includes(s)),'Settings › Identification has Genius, Last.fm, Discogs rows '+JSON.stringify(ui));
  await ev(()=>document.querySelectorAll('details.idg').forEach(d=>d.open=true));await pg.waitForTimeout(200);const gd=await ev(()=>document.querySelector('#main').innerText);ok(/genius\.com\/api-clients/.test(gd)&&/last\.fm\/api\/account\/create/.test(gd)&&/discogs\.com\/settings\/developers/.test(gd),'setup guides for the new keys');
 }
 if(nm=='webkit'){await ev(()=>{D.tab='set';D.sgo='Identification';draw()});await settle(pg);await pg.screenshot({path:OUT+'settings-identification.png'});
  await ev(()=>{D.tab='lib';D.sgo=null;D.v=null;draw()});await settle(pg);await ev(()=>queueView());await settle(pg);await pg.screenshot({path:OUT+'sheet-up-next.png'});await ev(()=>closeModal());await settle(pg);
  await ev(c=>new Function(c)(),npOpen);await settle(pg);await pg.screenshot({path:OUT+'now-playing.png'});await ev(()=>document.querySelector('[data-a=npc]').click());await settle(pg)}
 console.log('  pageerrors:',errs.length?errs.join(' | '):'none');if(errs.length)bad++;
 await ctx.close();
 // reduced motion
 const c2=await mkCtx({viewport:{width:402,height:874},hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block',colorScheme:'dark'});await c2.addInitScript(HOOK);const p2=c2.pages()[0]||await c2.newPage();
 await seed(p2);await p2.click('#nav button[data-v=lib]');await p2.waitForTimeout(400);await p2.click('#lst .r[data-a=play]');await p2.waitForTimeout(700);await p2.evaluate(()=>{window.__kp.clear();window.__dur.length=0});
 await p2.evaluate(c=>new Function(c)(),npOpen);await p2.waitForTimeout(500);await p2.evaluate(()=>next());await p2.waitForTimeout(500);await p2.evaluate(()=>queueView());await p2.waitForTimeout(400);await p2.evaluate(()=>closeModal());await p2.waitForTimeout(400);
 const rm=await p2.evaluate(()=>({kp:[...window.__kp],max:Math.max(0,...window.__dur),np:!$('#np').hidden}));ok(rm.kp.every(p=>p=='opacity')&&rm.max<=200&&rm.np,'reduced motion: opacity-only fades, no longer than 200 ms '+JSON.stringify(rm));
 await c2.close();if(br)await br.close()}
console.log(bad?'FAILURES: '+bad:'ALL PASS');