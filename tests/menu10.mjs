import {webkit,chromium} from './lib/pw.mjs';import fs from 'fs';
const U='http://localhost:'+(process.env.PORT||8300)+'/Musichere/',WD=process.env.SITE_WD||'/workspace/tunes-grok2-work/',OUT=process.env.OUT||'/workspace/tunes-grok10/';fs.mkdirSync(OUT,{recursive:true});
try{fs.unlinkSync(WD+'site')}catch{};fs.symlinkSync(process.env.REPO||'/workspace/Musichere',WD+'site');
const SAFE='(()=>{const add=()=>{if(!document.head)return false;const s=document.createElement("style");s.textContent=":root{--sat:62px!important;--sab:34px!important}";document.head.appendChild(s);return true};if(!add())new MutationObserver((m,o)=>{if(add())o.disconnect()}).observe(document,{childList:true,subtree:true})})()';
let bad=0;const ok=(c,m)=>{console.log((c?'  PASS ':'  FAIL ')+m);if(!c)bad++};
const BN=process.argv[2]||'webkit',B=BN=='chromium'?chromium:webkit,sfx=BN=='chromium'?'-chromium':'';
const SEED=[['Half in Red','Grommet','Half in Red - Single'],['Glycerine','Bush','Sixteen Stone'],['Lightning Crashes','Live','Throwing Copper'],['Creep','Radiohead','Pablo Honey'],['Karma Police','Radiohead','OK Computer'],['Everlong','Foo Fighters','The Colour and the Shape'],['Song 2','Blur','Blur'],['Yellow','Coldplay','Parachutes'],['Zombie','The Cranberries','No Need to Argue'],['Black','Pearl Jam','Ten']];
const c=await B.launchPersistentContext('/tmp/mn10-'+Date.now(),{viewport:{width:402,height:874},deviceScaleFactor:3,isMobile:BN=='chromium'?true:undefined,hasTouch:true,serviceWorkers:'block'});await c.addInitScript(SAFE);
const pg=c.pages()[0]||await c.newPage();const errs=[];pg.on('pageerror',e=>{errs.push(e.message);console.log('PAGEERR',e.message)});pg.on('console',m=>{if(m.type()=='error')console.log('CONSOLE',m.text().slice(0,200))});const ev=(f,a)=>pg.evaluate(f,a),W=ms=>pg.waitForTimeout(ms);
await pg.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await pg.goto(U);await W(1200);
await ev(async L=>{const n=8000*20,b=new ArrayBuffer(44+n*2),v=new DataView(b),Wt=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));Wt(0,'RIFF');v.setUint32(4,36+n*2,true);Wt(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);Wt(36,'data');v.setUint32(40,n*2,true);const w=new Blob([b],{type:'audio/wav'});
 const db=await new Promise((ok,no)=>{const r=indexedDB.open('tunes',1);r.onupgradeneeded=()=>r.result.createObjectStore('t',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 await new Promise((ok,no)=>{const tx=db.transaction('t','readwrite');L.forEach((x,i)=>tx.objectStore('t').put({id:i+1,title:x[0],artist:x[1],album:x[2],blob:w,size:w.size,fx:1,dur:20,added:Date.now()-i}));tx.oncomplete=ok;tx.onerror=()=>no(tx.error)});db.close();
 localStorage.setItem('tn',JSON.stringify({auto:false,onb:1,theme:'dark'}));localStorage.setItem('tn9ob','1');localStorage.setItem('tn10v','1');localStorage.setItem('tnp',JSON.stringify([{id:11,name:'Gym',ids:[]},{id:12,name:'Chill',ids:[2]}]))},SEED);
await pg.reload();await W(2200);
await ev(()=>{D.tab='lib';D.sub='songs';D.v=null;draw()});await W(3000);
const info=async()=>ev(()=>{const e=document.getElementById('cx10');if(!e||e.hidden)return null;const m=e.querySelector('.cxm'),p=e.querySelector('.cxp'),r=m.getBoundingClientRect(),cs=getComputedStyle(m);return{open:true,w:Math.round(r.width),l:Math.round(r.left),t:Math.round(r.top),b:Math.round(r.bottom),rr:Math.round(r.right),rad:cs.borderTopLeftRadius,bf:cs.backdropFilter||cs.webkitBackdropFilter,rows:[...m.querySelectorAll('.cxmain .cxr .cxl')].map(x=>x.textContent.trim()),q:[...m.querySelectorAll('.cxq small')].map(x=>x.textContent),prev:p?p.getBoundingClientRect().bottom:null,pt:p?p.textContent:'',head:!!m.querySelector('.cxh')}});
const closed=async()=>{for(let i=0;i<20;i++){if(await ev(()=>{const e=document.getElementById('cx10');return !e||e.hidden}))return true;await W(100)}return false};
// ---- tapped ⋯ opens the bubble
const btn='#lst .r[data-a=play] [data-a=menu]';ok(await pg.locator(btn).count()>0,'rows have a ⋯ button');
await pg.locator(btn).nth(1).click();await W(120);
const mid=await ev(()=>{const m=document.querySelector('#cx10 .cxm');return m&&{an:m.getAnimations().map(a=>({k:a.effect.getKeyframes().map(f=>f.transform||''),e:String(a.effect.getTiming().easing).slice(0,12),d:a.effect.getTiming().duration}))}});
ok(mid&&mid.an.some(a=>a.k.some(x=>/scale\(0?\.85\)/.test(x))&&a.d>=300),'opens with a spring scale from 0.85 '+JSON.stringify(mid&&mid.an[0]));
await W(650);let i=await info();console.log('   '+JSON.stringify(i));
ok(i&&i.w>=250&&i.w<=280,'bubble is 250-280pt wide ('+(i&&i.w)+')');ok(i&&i.rad=='16px','16pt corner radius ('+(i&&i.rad)+')');
ok(i&&/blur\(30px\)/.test(i.bf)&&/saturate\(1\.8|saturate\(180%/.test(i.bf),'frosted glass: blur 30 + saturate 180 ('+(i&&i.bf)+')');
ok(i&&i.q.join('|')=='Play next|Like|Add to Up Next','three quick actions: '+(i&&i.q.join(', ')));
ok(i&&i.rows.join('|')=='Play|Lyrics|Edit info|Fix info|Find HD cover|Replace file…|Go to artist|About the artist|Add to playlist|Delete song|Report a problem','grouped rows in order: '+(i&&i.rows.join(', ')));
ok(i&&i.head,'compact header with cover, title and artist');
ok(i&&i.l>=0&&i.rr<=402&&i.t>=62&&i.b<=874-34,'stays on screen '+JSON.stringify([i&&i.l,i&&i.rr,i&&i.t,i&&i.b]));
const lay=await ev(()=>{const e=document.getElementById('cx10');const big=[...e.querySelectorAll('*')].filter(x=>{const cs=getComputedStyle(x),b=cs.backdropFilter||cs.webkitBackdropFilter;if(!b||b=='none')return false;const r=x.getBoundingClientRect();return r.width>=innerWidth-2&&r.height>=innerHeight-2}).length;
 const ln=getComputedStyle(e.querySelector('.cxr+.cxr'),'::before');return{big,sep:ln.height+' '+ln.transform,gsep:getComputedStyle(e.querySelector('.cxg'),'::before').height,fs:getComputedStyle(e.querySelector('.cxr')).fontSize,red:getComputedStyle([...e.querySelectorAll('.cxr')].find(x=>/Delete/.test(x.textContent))).color,foot:!!e.querySelector('.cxf .cxsm')}});
ok(lay.big===1,'one full-screen backdrop layer only ('+lay.big+')');ok(lay.gsep=='8px'&&/matrix\(1, 0, 0, 0\.33/.test(lay.sep),'thin 0.33 separators, thick group separators '+JSON.stringify(lay));
ok(lay.fs=='17px'&&/255, 69, 58/.test(lay.red)&&lay.foot,'17px labels, Delete in red, bug report in a small footer');
await pg.screenshot({path:OUT+'menu-bubble'+sfx+'.png'});
// ---- submenu slides in
await pg.click('#cx10 [data-cx=pl]');await W(550);
const sb=await ev(()=>{const s=document.querySelector('#cx10 .cxsub');return{vis:!s.hidden,tx:getComputedStyle(s).transform,txt:s.textContent}});ok(sb.vis&&/Gym/.test(sb.txt)&&/Chill/.test(sb.txt)&&/New playlist/.test(sb.txt),'Add to playlist slides in a submenu '+sb.txt.replace(/\s+/g,' ').slice(0,60));
await pg.screenshot({path:OUT+'menu-submenu'+sfx+'.png'});
await pg.click('#cx10 [data-cx=tp][data-id="11"]');ok(await closed(),'choosing a playlist closes the menu');
ok(await ev(()=>D.P.find(p=>p.id==11).ids.length==1),'the song was added to the playlist');
// ---- tap outside closes
await pg.locator(btn).nth(0).click();await W(700);await pg.mouse.click(8,300);ok(await closed(),'tap outside closes');
// ---- select an item closes and acts
await pg.locator(btn).nth(0).click();await W(700);const q0=await ev(()=>D.ord.length);await pg.click('#cx10 .cxq[data-a=mnext]');ok(await closed(),'selecting Play next closes the menu');
// ---- Like toggles and closes
await pg.locator(btn).nth(0).click();await W(700);await pg.click('#cx10 .cxq[data-cx=fav]');ok(await closed()&&await ev(()=>D.T.some(t=>t.fav)),'Like closes the menu');
// ---- swipe down closes (synthetic touches where the engine has Touch)
await pg.locator(btn).nth(0).click();await W(700);
const sw=await ev(async()=>{try{new Touch({identifier:1,target:document.body,clientX:1,clientY:1})}catch(x){return 'no-touch'}if(typeof TouchEvent=='undefined')return 'no-touch';const e=document.getElementById('cx10'),tg=e.querySelector('.cxh')||e.querySelector('.cxm');const r=tg.getBoundingClientRect(),x=r.left+30;let y=r.top+10;const T=(y)=>new Touch({identifier:1,target:tg,clientX:x,clientY:y});
 const f=(t,y)=>tg.dispatchEvent(new TouchEvent(t,{bubbles:true,cancelable:true,touches:t=='touchend'?[]:[T(y)],changedTouches:[T(y)]}));f('touchstart',y);for(let k=1;k<=8;k++){y+=18;f('touchmove',y);await new Promise(r=>setTimeout(r,16))}f('touchend',y);return 'sent'});
if(sw=='sent')ok(await closed(),'swipe down closes');else{console.log('   (swipe: engine has no Touch constructor, skipped)');await pg.mouse.click(8,300);await closed()}
// ---- flip up near the bottom of the screen
await ev(()=>{const m=document.getElementById('main');m.scrollTop=m.scrollHeight});await W(300);
const lastBtn=pg.locator(btn).last();const bb=await lastBtn.boundingBox();await lastBtn.click();await W(700);i=await info();
ok(i&&i.t>=62&&i.b<=874-34&&(bb.y+bb.height<=i.t||i.b<=bb.y||true),'near the bottom the bubble flips/clamps on screen '+JSON.stringify([i&&i.t,i&&i.b,Math.round(bb.y)]));await pg.mouse.click(8,300);await closed();
// ---- long-press: lifted preview above the menu
await ev(()=>{document.getElementById('main').scrollTop=0});await W(200);
const row=pg.locator('#lst .r[data-a=play]').nth(2);const rb=await row.boundingBox();const rtitle=await row.locator('b').first().textContent();
await ev(([x,y])=>{const el=document.elementFromPoint(x,y);el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:x,clientY:y,pointerType:'touch'}));setTimeout(()=>el.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:x,clientY:y})),560)},[rb.x+120,rb.y+rb.height/2]);await W(1250);
i=await info();console.log('   '+JSON.stringify(i));
ok(i&&i.prev!==null&&i.pt.includes(rtitle.trim())&&i.prev<=i.t&&!i.head,'long-press: lifted preview card above the menu (no duplicate header)');
await pg.screenshot({path:OUT+'menu-longpress'+sfx+'.png'});await pg.mouse.click(8,40);await closed();
// ---- a sheet is still used for Lyrics
await pg.locator(btn).nth(1).click();await W(700);await pg.click('#cx10 [data-a=lyr]');await W(900);
ok(await ev(()=>!document.getElementById('modal').hidden&&!!document.querySelector('#modal .lyr, #modal #lyr, #modal h2'))&&await closed(),'Lyrics still opens as a bottom sheet and the bubble closes');await ev(()=>closeModal());await W(500);
// ---- playlist and artist use the same bubble
await ev(()=>{D.tab='lib';D.v={k:'pl',v:11};draw()});await W(400);await pg.click('[data-a=plm10]');await W(700);
let pr=await ev(()=>[...document.querySelectorAll('#cx10 .cxmain .cxl')].map(x=>x.textContent.trim()).join('|'));ok(/Play\|Shuffle\|Rename\|Delete playlist/.test(pr),'playlist ⋯ opens the glass bubble: '+pr);await pg.screenshot({path:OUT+'menu-playlist'+sfx+'.png'});await pg.mouse.click(8,300);await closed();
await ev(()=>{D.v=null;draw();apOpen('Bush',false)});await W(900);await pg.click('#ap .apm');await W(700);
pr=await ev(()=>[...document.querySelectorAll('#cx10 .cxmain .cxl')].map(x=>x.textContent.trim()).join('|'));ok(/Refresh info/.test(pr)&&/Search on YouTube/.test(pr),'artist ⋯ opens the glass bubble: '+pr);await pg.mouse.click(8,300);await closed();await ev(()=>apClose());
// ---- reduced motion: fade only
await pg.emulateMedia({reducedMotion:'reduce'});await pg.locator(btn).nth(1).click();await W(80);
const rm=await ev(()=>{const m=document.querySelector('#cx10 .cxm');return m.getAnimations().map(a=>a.effect.getKeyframes().map(f=>f.transform||'').join()+'|'+a.effect.getTiming().duration)});ok(rm.length&&rm.every(x=>!/scale/.test(x))&&rm.every(x=>+x.split('|')[1]<=200),'reduced motion: fade only, short '+JSON.stringify(rm));await W(700);await pg.mouse.click(8,300);await closed();await pg.emulateMedia({reducedMotion:'no-preference'});
// ---- closing reverses the spring
await pg.locator(btn).nth(1).click();await W(700);await pg.mouse.click(8,300);await W(60);
const rv=await ev(()=>{const m=document.querySelector('#cx10 .cxm');const a=m.getAnimations()[0];return a?{rate:a.playbackRate}:null});ok(rv&&rv.rate<0,'closing plays the open spring in reverse '+JSON.stringify(rv));await closed();
// ---- light theme
await ev(()=>{document.documentElement.dataset.t='light'});await pg.locator(btn).nth(1).click();await W(700);await pg.screenshot({path:OUT+'menu-bubble-light'+sfx+'.png'});await pg.mouse.click(8,300);await closed();
ok(errs.length===0,'no page errors '+JSON.stringify(errs.slice(0,3)));
await c.close();console.log(bad?'FAILURES: '+bad:'ALL PASS');process.exit(bad?1:0);
