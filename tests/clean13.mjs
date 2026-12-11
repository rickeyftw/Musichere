// grok13: main screens stay clean (no debug/report icons), buttons are symbols with names, empty state is friendly, delete can be undone.
// node tests/clean13.mjs <webkit|chromium>
import {webkit,chromium} from './lib/pw.mjs';
const U=process.env.URL13||('http://localhost:'+(process.env.PORT||8395)+'/Musichere/');
const BN=process.argv[2]||'webkit',B=BN=='chromium'?chromium:webkit;
let bad=0;const ok=(c,m)=>{console.log((c?'  PASS ':'  FAIL ')+m);if(!c)bad++};
async function ctx(seed){const c=await B.launchPersistentContext('/tmp/clean13-'+BN+'-'+Date.now()+Math.random(),{viewport:{width:402,height:874},deviceScaleFactor:2,hasTouch:true,serviceWorkers:'block'});
 await c.addInitScript(()=>{try{localStorage.setItem('tn',JSON.stringify({auto:false,onb:1}));localStorage.setItem('tn9ob','1');localStorage.setItem('tn10v','1')}catch(e){}});
 const pg=c.pages()[0]||await c.newPage();pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));await pg.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 await pg.goto(U);await pg.waitForTimeout(1200);
 if(seed){await pg.evaluate(async()=>{const n=8000*3,b=new ArrayBuffer(44+n*2),v=new DataView(b),Wt=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));Wt(0,'RIFF');v.setUint32(4,36+n*2,true);Wt(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);Wt(36,'data');v.setUint32(40,n*2,true);const w=new Blob([b],{type:'audio/wav'});
   const db=await new Promise((ok,no)=>{const r=indexedDB.open('tunes',1);r.onupgradeneeded=()=>r.result.createObjectStore('t',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
   await new Promise((ok,no)=>{const tx=db.transaction('t','readwrite');for(let i=1;i<=4;i++)tx.objectStore('t').put({id:i,title:'Song '+i,artist:'Artist '+i,album:'Album',blob:w,size:w.size,fx:1,dur:3,added:Date.now()-i*1000});tx.oncomplete=ok;tx.onerror=()=>no(tx.error)})});await pg.reload();await pg.waitForTimeout(1800)}
 return [c,pg]}
const NAMELESS=()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent!==null&&!b.textContent.trim()&&!b.getAttribute('aria-label')).map(b=>(b.className+'|'+(b.dataset.a||'')).slice(0,40));
// 1. empty library
{const [c,pg]=await ctx(false);const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{D.tab='lib';D.sub='songs';draw()});await pg.waitForTimeout(300);
 const e=await ev(()=>{const x=document.querySelector('#main .empty');return x?{h:x.querySelector('h2')&&x.querySelector('h2').textContent,btn:(x.querySelector('.btn')||{}).textContent,hint:(x.querySelector('p')||{}).textContent}:null});
 ok(e&&/add/i.test(e.btn||'')&&/Files/.test(e.hint||''),'empty library: one big Add music action and a hint about Files '+JSON.stringify(e));
 ok(!(await ev(()=>/debug|fingerprint|kbps|API|cache/i.test(document.querySelector('#main').innerText))),'empty library shows no technical words');
 ok(pg.errs.length==0,'no page errors (empty) '+JSON.stringify(pg.errs.slice(0,2)));await c.close()}
// 2. seeded app
{const [c,pg]=await ctx(true);const ev=(f,a)=>pg.evaluate(f,a),W=ms=>pg.waitForTimeout(ms);
 for(const tab of ['home','lib','find','set']){await ev(t=>{D.tab=t;D.sgo=null;D.sub='songs';D.v=null;draw();ui()},tab);await W(300);
  const r=await ev(()=>({bug:document.querySelectorAll('#main .hd .bugb,#main .hd [data-a=bug],#main .sbug,#bfab').length,hd:!!document.querySelector('#main .hd')}));
  ok(r.bug===0,'no report/debug icon on the '+tab+' header');
  const nm=await ev(NAMELESS);ok(nm.length===0,'every icon-only button on '+tab+' has a name '+JSON.stringify(nm.slice(0,4)))}
 await ev(()=>{D.tab='lib';D.sub='songs';draw()});await W(300);
 await ev(()=>{D.q='zzzz';draw()});await W(200);
 ok(await ev(()=>!!document.querySelector('#main .empty [data-a=qx13]')),'search with no results offers Clear search');
 await ev(()=>document.querySelector('#main .empty [data-a=qx13]').click());await W(300);ok(await ev(()=>D.q===''&&document.querySelectorAll('#lst .r').length>=4),'Clear search brings the songs back');
 const la=await ev(()=>[...document.querySelectorAll('#main .lact button')].map(b=>({t:b.textContent.trim(),l:b.getAttribute('aria-label'),svg:!!b.querySelector('svg')})));
 ok(la.length>=3&&la.every(x=>!x.t&&x.l&&x.svg),'Play, Shuffle and Select are symbols with names '+JSON.stringify(la.map(x=>x.l)));
 const dark=await ev(()=>{const b=document.querySelector('#main .lact button'),cs=getComputedStyle(b);const m=cs.backgroundColor.match(/[\d.]+/g).map(Number);return{bg:cs.backgroundColor,bw:cs.borderTopWidth,ow:cs.outlineStyle,lum:(m[0]+m[1]+m[2])/3,a:m[3]}});
 ok(dark.lum<60&&dark.a>0.2&&dark.a<0.9&&parseFloat(dark.bw)==0&&dark.ow=='none','Play/Shuffle/Select are translucent dark glass with no border or outline '+JSON.stringify(dark));
 await ev(()=>{start([1,2,3,4],1)});await W(900);await ev(()=>{const b=document.querySelector('[data-a=np]');b&&b.click()});await W(900);
 ok(await ev(()=>!document.querySelector('#np').hidden),'Now Playing opened');
 ok(await ev(()=>document.querySelectorAll('#np .bugb,#np [data-a=bug],#np .sbug').length===0),'no report/debug icon on the Now Playing header');
 const nm=await ev(NAMELESS);ok(nm.length===0,'every icon-only button in Now Playing has a name '+JSON.stringify(nm.slice(0,4)));
 const row=await ev(()=>[...document.querySelectorAll('#np .nbar button')].map(b=>b.textContent.trim()));ok(['Lyrics','Artist','Output','Up Next'].every(x=>row.includes(x)),'Now Playing bottom row keeps its words '+row.join(','));
 await ev(()=>act('npc',{},document.body,null));await W(500);
 // report lives in Settings > Help & Feedback and in the song menu
 await ev(()=>{D.tab='set';D.sgo='Help & Feedback';draw()});await W(300);ok(await ev(()=>!!document.querySelector('#main [data-a=bug]')),'Settings › Help & Feedback has Report a problem');
 await ev(()=>{D.sgo='Library';draw()});await W(300);ok(await ev(()=>!/kbps/i.test(document.querySelector('#main').innerText)),'Settings › Library shows no kbps');
 await ev(()=>{D.sgo=null;D.tab='lib';draw();menu(2)});await W(600);ok(await ev(()=>/Report a problem/.test((document.querySelector('#cx10')||document.querySelector('#modal')).innerText)),'the ⋯ menu has Report a problem');await ev(()=>{try{cxClose()}catch(e){closeModal()}});await W(300);
 // delete can be undone
 await ev(async()=>{closeModal();snap13([3]);await removeT(3);delToast13(1)});await W(300);
 ok(await ev(()=>!byId(3)&&!!document.querySelector('#toast .ta9')),'deleting a song shows Undo');
 await ev(()=>document.querySelector('#toast .ta9').click());await W(900);
 ok(await ev(()=>!!byId(3)&&byId(3).title=='Song 3'),'Undo brings the song back');
 ok(pg.errs.length==0,'no page errors '+JSON.stringify(pg.errs.slice(0,2)));await c.close()}
console.log(bad?'FAILURES: '+bad:'ALL PASS');process.exit(bad?1:0);
