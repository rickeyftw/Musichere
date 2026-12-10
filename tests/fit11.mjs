// grok11 regression: iPhone 17 Home Screen app must fill the whole 874pt screen (user report 2026-12-10 08:30, black strip under the tab bar).
// Root cause: iOS starts a standalone web app at 812 of 874pt and only grows it when html/body are taller than that (100vh).
// A root sized 100% / 100dvh / 100svh keeps it short. WebKit in Playwright cannot reproduce the iOS shell itself, so this test
//  (1) checks the cascade: in the installed app the winning html and body height must be a vh/lvh length,
//  (2) checks the geometry at 402x874 with safe areas 62/34: document, body, #main and the background reach 874, tab bar sits above the home indicator once (no double inset),
//  (3) replays the launch: 402x812 on an 874pt screen (letterbox state) then grows to 874; the letterbox mode must switch off.
import {webkit,chromium} from './lib/pw.mjs';import fs from 'fs';
const U=process.env.URL11||('http://localhost:'+(process.env.PORT||8395)+'/Musichere/'),OUT=process.env.OUT||'/workspace/tunes-grok11/';fs.mkdirSync(OUT,{recursive:true});
const BN=process.argv[2]||'webkit',B=BN=='chromium'?chromium:webkit;
let bad=0;const ok=(c,m)=>{console.log((c?'  PASS ':'  FAIL ')+m);if(!c)bad++};
const INIT='(()=>{try{Object.defineProperty(navigator,"standalone",{get:()=>true})}catch(e){}try{Object.defineProperty(Screen.prototype,"height",{get:()=>874});Object.defineProperty(Screen.prototype,"width",{get:()=>402})}catch(e){}const mm=window.matchMedia.bind(window);window.matchMedia=q=>/display-mode:\s*(standalone|fullscreen)/.test(q)?mm("(min-width:0px)"):mm(q);const add=()=>{if(!document.head)return false;const s=document.createElement("style");s.id="safe11";s.textContent=":root{--sat:62px!important;--sab:34px!important}";document.head.appendChild(s);return true};if(!add())new MutationObserver((m,o)=>{if(add())o.disconnect()}).observe(document,{childList:true,subtree:true})})()';
const c=await B.launchPersistentContext('/tmp/fit11-'+Date.now(),{viewport:{width:402,height:874},screen:{width:402,height:874},deviceScaleFactor:3,hasTouch:true,serviceWorkers:'block'});
await c.addInitScript(INIT);await c.addInitScript(()=>{try{localStorage.setItem('tn',JSON.stringify({auto:false,onb:1,theme:'light'}));localStorage.setItem('tn9ob','1');localStorage.setItem('tn10v','1')}catch(e){}});
const pg=c.pages()[0]||await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
const W=ms=>pg.waitForTimeout(ms),ev=(f,a)=>pg.evaluate(f,a);
await pg.goto(U);await W(2200);
// (1) the cascade
const win=await ev(()=>{const spec=s=>{s=s.replace(/::?[a-z-]+\([^)]*\)/g,m=>/^:(not|is)\(/.test(m)?m.slice(m.indexOf('(')+1,-1):':x');const a=(s.match(/#[\w-]+/g)||[]).length,b=(s.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+/g)||[]).length,cc=(s.replace(/#[\w-]+|\.[\w-]+|\[[^\]]+\]|::?[\w-]+/g,' ').match(/(^|[\s>+~])[a-z][\w-]*/gi)||[]).length;return a*1e4+b*100+cc};
 const res={};for(const [k,el] of [['html',document.documentElement],['body',document.body]]){const L=[];let n=0;
  const walk=rules=>{for(const r of rules){if(r.cssRules&&r.media){if(matchMedia(r.media.mediaText).matches)walk(r.cssRules);continue}if(r.cssRules&&!r.selectorText){walk(r.cssRules);continue}if(!r.selectorText||!r.style)continue;const v=r.style.getPropertyValue('height');n++;if(!v)continue;let sp=-1;for(const part of r.selectorText.split(',')){try{if(el.matches(part.trim()))sp=Math.max(sp,spec(part.trim()))}catch(e){}}if(sp<0)continue;L.push({v:v.trim(),imp:r.style.getPropertyPriority('height')=='important',sp,o:n,sel:r.selectorText.slice(0,60)})}};
  for(const ss of document.styleSheets){try{walk(ss.cssRules)}catch(e){}}
  if(el.style.height)L.push({v:el.style.height,imp:el.style.getPropertyPriority('height')=='important',sp:1e6,o:1e9,sel:'inline'});
  L.sort((a,b)=>(a.imp-b.imp)||(a.sp-b.sp)||(a.o-b.o));res[k]=L[L.length-1]||null}return res});
for(const k of ['html','body']){const w=win[k];ok(w&&/^\d+(\.\d+)?l?vh$/.test(w.v),'installed app: winning '+k+' height is a vh length (not %, dvh or svh), got '+JSON.stringify(w))}
// (2) geometry at the full screen
const geo=async()=>ev(()=>{const R=document.documentElement,n=document.getElementById('nav'),nr=n&&n.getBoundingClientRect(),m=document.getElementById('main'),mr=m.getBoundingClientRect(),cs=getComputedStyle(R);
 const tabs=n&&[...n.children].filter(x=>x.getBoundingClientRect().height>20).map(x=>x.getBoundingClientRect().bottom);
 return{ih:innerHeight,html:Math.round(R.getBoundingClientRect().height),body:Math.round(document.body.getBoundingClientRect().height),main:[Math.round(mr.top),Math.round(mr.bottom)],navBottom:tabs&&tabs.length?Math.round(Math.max(...tabs)):null,lbx:R.classList.contains('lbx'),sa11:R.classList.contains('sa11'),sab:getComputedStyle(document.body).getPropertyValue('--sab').trim(),pb:parseFloat(getComputedStyle(m).paddingBottom)||0,scrollPad:(()=>{const l=m.lastElementChild;return l?Math.round(m.scrollHeight):0})()}});
await ev(()=>{D.tab='lib';D.sub='songs';D.v=null;draw()});await W(900);
let g=await geo();console.log('   '+JSON.stringify(g));
ok(g.html>=874&&g.body>=874,'document and body fill 874pt (html '+g.html+', body '+g.body+')');
ok(g.main[0]===0&&g.main[1]===874,'#main runs edge to edge, under the tab bar ('+g.main+')');
ok(!g.lbx,'no letterbox mode at full height');
const gap=874-g.navBottom;ok(gap>=16&&gap<=40,'tab bar sits just above the home indicator, safe area counted once: '+gap+'pt from the bottom edge (double inset would be 60+)');
const png=await pg.screenshot({clip:{x:0,y:870,width:402,height:4}});fs.writeFileSync('/tmp/fit11-bottom.png',png);
const px=await ev(async b64=>{const bm=await createImageBitmap(await (await fetch('data:image/png;base64,'+b64)).blob());const cv=document.createElement('canvas');cv.width=bm.width;cv.height=bm.height;const x=cv.getContext('2d');x.drawImage(bm,0,0);const d=x.getImageData(0,bm.height-2,bm.width,1).data;let dark=0;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]<60)dark++;return{dark,n:d.length/4}},png.toString('base64'));
ok(px.dark/px.n<.05,'light theme: the very last pixel row is app background, not a black strip ('+px.dark+'/'+px.n+' dark)');
await pg.screenshot({path:OUT+'fit11-full-'+BN+'.png'});
// (3) launch replay: short web view, then iOS grows it
await pg.setViewportSize({width:402,height:812});await W(700);
let s=await geo();console.log("   fit9",JSON.stringify(await ev(()=>[D.fit9,D.fit,screen.height])));ok(s.lbx,'launch state (812 of 874): letterbox mode detected '+JSON.stringify({lbx:s.lbx,ih:s.ih}));
await pg.setViewportSize({width:402,height:874});await W(900);
g=await geo();ok(!g.lbx&&874-g.navBottom===gap,'after iOS grows the app: letterbox mode off, tab bar back above the home indicator ('+(874-g.navBottom)+'pt)');
ok(errs.length===0,'no page errors '+JSON.stringify(errs.slice(0,3)));
await c.close();console.log(bad?'FAILURES: '+bad:'ALL PASS');process.exit(bad?1:0);
