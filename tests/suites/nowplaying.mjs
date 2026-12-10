import {webkit} from '../lib/pw.mjs';import fs from 'fs';
const U='http://localhost:'+(process.env.PORT||8300)+'/Musichere/',WD=process.env.SITE_WD||'/workspace/tunes-grok2-work/',OUT=process.env.OUT||'/workspace/tunes-grok10/';fs.mkdirSync(OUT,{recursive:true});
const link=t=>{try{fs.unlinkSync(WD+'site')}catch{};fs.symlinkSync(t,WD+'site')};
const SAFE='(()=>{const add=()=>{if(!document.head)return false;const s=document.createElement("style");s.textContent=":root{--sat:62px!important;--sab:34px!important}";document.head.appendChild(s);return true};if(!add())new MutationObserver((m,o)=>{if(add())o.disconnect()}).observe(document,{childList:true,subtree:true})})()';
const CASES=[{k:'sky',id:1,title:'Playboi Carti - Sky',artist:'Playboi Carti',album:'Whole Lotta Red',dur:193,c:['#b30000','#111']},{k:'wolfalice',id:2,title:'Wolf Alice-Smile',artist:'Lagu Pre Studio',album:'Unknown album',src:'Wolf Alice-Smile (Audio).mp34095739',dur:165,c:['#334','#c9a']}];
const res={};
for(const [label,site] of [['before','/workspace/tunes-grok9/site'],['after',(process.env.REPO||'/workspace/Musichere')]]){link(site);
 const dir='/tmp/np9-'+label;fs.rmSync(dir,{recursive:true,force:true});
 const c=await webkit.launchPersistentContext(dir,{viewport:{width:402,height:874},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});await c.addInitScript(SAFE);
 const pg=c.pages()[0]||await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto(U);await pg.waitForTimeout(2000);
 await pg.evaluate(async CASES=>{const mk=(c1,c2)=>new Promise(r=>{const cv=document.createElement('canvas');cv.width=cv.height=800;const x=cv.getContext('2d'),g=x.createLinearGradient(0,0,800,800);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(0,0,800,800);cv.toBlob(r,'image/jpeg',.9)});
  const db=await new Promise((ok,no)=>{const r=indexedDB.open('tunes',1);r.onupgradeneeded=()=>r.result.createObjectStore('t',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
  const recs=[];for(const k of CASES){const n=8000*k.dur,b=new ArrayBuffer(44+n*2),v=new DataView(b),W=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));W(0,'RIFF');v.setUint32(4,36+n*2,true);W(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);W(36,'data');v.setUint32(40,n*2,true);const w=new Blob([b],{type:'audio/wav'});
   recs.push({id:k.id,title:k.title,artist:k.artist,album:k.album,src:k.src,blob:w,size:w.size,dur:k.dur,cover:await mk(...k.c),fx:1,added:Date.now()-k.id*1000})}
  await new Promise((ok,no)=>{const tx=db.transaction('t','readwrite');recs.forEach(r=>tx.objectStore('t').put(r));tx.oncomplete=ok;tx.onerror=()=>no(tx.error)});db.close();localStorage.setItem('tn',JSON.stringify({auto:false,onb:1}))},CASES);
 await pg.reload();await pg.waitForTimeout(4500);
 for(const k of CASES){
  await pg.evaluate(id=>{play(id);},k.id);await pg.waitForTimeout(600);
  await pg.evaluate(()=>{const b=document.querySelector('#mini [data-a=np]')||document.querySelector('[data-a=np]');b&&b.click()});await pg.waitForTimeout(1200);
  const shown0=await pg.evaluate(()=>({t:(document.querySelector('#np h2')||{}).textContent,a:(document.querySelector('#np h2+*')||{}).textContent}));
  await pg.screenshot({path:OUT+'np-'+k.k+'-'+label+'-opened.png'});
  await pg.evaluate(id=>{edit(id)},k.id);await pg.waitForTimeout(500);await pg.click('[data-a=fix1]');
  let tt='';for(let i=0;i<50;i++){await pg.waitForTimeout(500);tt=await pg.evaluate(()=>{const e=document.getElementById('toast');return e&&e.classList.contains('on')?e.textContent:''});if(tt&&!/Looking/.test(tt))break}
  await pg.waitForTimeout(400);await pg.screenshot({path:OUT+'np-'+k.k+'-'+label+'.png'});
  const tb=await pg.evaluate(()=>{const e=document.getElementById('toast'),r=e.getBoundingClientRect(),s=document.querySelector('#np input[type=range],#np .seek,#np [class*=seek]');return{toast:[Math.round(r.top),Math.round(r.height)],seek:s?Math.round(s.getBoundingClientRect().top):null}});
  const t=await pg.evaluate(id=>{const t=byId(id);return{title:t.title,artist:t.artist,album:t.album}},k.id);
  res[label+':'+k.k]={opened:shown0,toast:tt,geom:tb,after:t};
  await pg.evaluate(()=>{const b=document.querySelector('#np [data-a=npx],#np [data-a=npc],#np .grab');if(typeof npClose7==='function')npClose7();else b&&b.click()});await pg.waitForTimeout(800)}
 res[label+':errs']=errs;await c.close()}
link((process.env.REPO||'/workspace/Musichere'));console.log(JSON.stringify(res,null,1));
