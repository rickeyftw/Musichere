// grok12 screenshots: node tests/shoot12.mjs <url> <outprefix>
import {webkit} from './lib/pw.mjs';
const U=process.argv[2],P=process.argv[3];
const INIT='(()=>{try{Object.defineProperty(navigator,"standalone",{get:()=>true})}catch(e){}const mm=window.matchMedia.bind(window);window.matchMedia=q=>{if(/display-mode:\s*(standalone|fullscreen)/.test(q)){const r=mm("(min-width:0px)");return r}return mm(q)};const add=()=>{if(!document.head)return false;const s=document.createElement("style");s.textContent=":root{--sat:62px!important;--sab:34px!important}";document.head.appendChild(s);return true};if(!add())new MutationObserver((m,o)=>{if(add())o.disconnect()}).observe(document,{childList:true,subtree:true})})()';
const c=await webkit.launchPersistentContext('/tmp/sh11-'+Date.now(),{viewport:{width:402,height:874},screen:{width:402,height:874},deviceScaleFactor:3,hasTouch:true,serviceWorkers:'block'});
await c.addInitScript(INIT);if(process.env.NP13G)await c.addInitScript(()=>{document.addEventListener('DOMContentLoaded',()=>document.documentElement.classList.add('np13g'))});
const pg=c.pages()[0]||await c.newPage();const W=ms=>pg.waitForTimeout(ms);const ev=(f,a)=>pg.evaluate(f,a);
await pg.route(/youtube|googlevideo|ytimg/,r=>r.abort());
pg.on('pageerror',e=>console.log('PAGEERR',e.message));
await pg.goto(U);await W(1200);if(process.env.NP13G)await ev(()=>document.documentElement.classList.add('np13g'));
const SEED=[['Forty Six & 2','Tool','Ænima'],['Stinkfist','Tool','Ænima'],['Eulogy','Tool','Ænima'],['Manipulation','The Black Angels','Passover'],['The End (Mono)','The Doors','The Doors'],['Half in Red','Grommet','Half in Red - Single'],['Glycerine','Bush','Sixteen Stone'],['Lightning Crashes','Live','Throwing Copper'],['Creep','Radiohead','Pablo Honey'],['Karma Police','Radiohead','OK Computer'],['Everlong','Foo Fighters','The Colour and the Shape'],['Black','Pearl Jam','Ten'],['Zombie','The Cranberries','No Need to Argue'],['Yellow','Coldplay','Parachutes']];
await ev(async L=>{const n=8000*30,b=new ArrayBuffer(44+n*2),v=new DataView(b),Wt=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));Wt(0,'RIFF');v.setUint32(4,36+n*2,true);Wt(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);Wt(36,'data');v.setUint32(40,n*2,true);for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.sin(i/9)*3000,true);const w=new Blob([b],{type:'audio/wav'});
 const cov=async(i)=>{const c=document.createElement('canvas');c.width=c.height=1200;const x=c.getContext('2d');const h=(i*47)%360;const g=x.createLinearGradient(0,0,1200,1200);g.addColorStop(0,'hsl('+h+' 70% 45%)');g.addColorStop(1,'hsl('+((h+80)%360)+' 70% 15%)');x.fillStyle=g;x.fillRect(0,0,1200,1200);x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=3;for(let k=0;k<60;k++){x.beginPath();x.arc(600,600,20+k*14,0,Math.PI*2);x.stroke()}x.fillStyle='#fff';x.font='bold 150px Helvetica';x.textAlign='center';x.fillText(L[i][1].slice(0,8).toUpperCase(),600,640);return await new Promise(r=>c.toBlob(r,'image/jpeg',.95))};
 const db=await new Promise((ok,no)=>{const r=indexedDB.open('tunes',1);r.onupgradeneeded=()=>r.result.createObjectStore('t',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 const C=[];for(let i=0;i<L.length;i++)C.push(await cov(i));
 await new Promise((ok,no)=>{const tx=db.transaction('t','readwrite');L.forEach((x,i)=>tx.objectStore('t').put({id:i+1,title:x[0],artist:x[1],album:x[2],blob:w,size:w.size,fx:1,dur:30,added:Date.now()-i*1000,cover:C[i]}));tx.oncomplete=ok;tx.onerror=()=>no(tx.error)});
 localStorage.setItem('tn',JSON.stringify({auto:false,onb:1,theme:'dark'}));localStorage.setItem('tn9ob','1');localStorage.setItem('tn10v','1')},SEED);
await pg.reload();await W(2500);
await ev(()=>{D.tab='lib';D.sub='songs';D.v=null;draw()});await W(1500);
await ev(()=>{try{play(4)}catch(e){}});await W(1500);
await ev(()=>{const m=document.getElementById('main');m.scrollTop=0});await W(1200);
await pg.screenshot({path:P+'library.png'});
// bottom edge: full-res crop of the lowest 200pt
await pg.screenshot({path:P+'bottom-edge.png',clip:{x:0,y:674,width:402,height:200}});
const geo=await ev(()=>{const n=document.getElementById('nav'),r=n&&n.getBoundingClientRect();return{ih:innerHeight,html:document.documentElement.getBoundingClientRect().height,body:document.body.getBoundingClientRect().height,navBottom:r&&Math.round(r.bottom),lbx:document.documentElement.classList.contains('lbx')}});console.log('GEO',JSON.stringify(geo));
// menu bubble
await pg.locator('#lst .r[data-a=play] [data-a=menu]').nth(1).click();await W(800);await pg.screenshot({path:P+'menu-bubble.png'});await pg.mouse.click(8,40);await W(700);
// now playing
await ev(()=>{const b=document.querySelector('#mini [data-a=np]')||document.querySelector('[data-a=np]');b&&b.click()});await W(1400);await pg.screenshot({path:P+'now-playing.png'});
await ev(()=>{try{act('npc',{},document.body,null)}catch(e){}});await W(900);
// artist page (real network)
await ev(()=>{S.arTour=false;apOpen('Grommet',true)});for(let i=0;i<50&&await ev(()=>!document.querySelector('#ap .apb')||!!document.querySelector('#ap .apb .sk,#ap .lm10'));i++)await W(500);
await W(1500);await pg.screenshot({path:P+'artist.png'});
await ev(()=>{try{apClose()}catch(e){}});await W(700);
await ev(()=>{D.tab='lib';D.sub='songs';D.v=null;draw()});await W(900);
await pg.locator('#lst .r[data-a=play] [data-a=menu]').nth(1).click();await W(700);await pg.locator('#cx10 [data-a=lyr]').click({timeout:3000}).catch(()=>{});await W(1400);await pg.screenshot({path:P+'sheet.png'});
await ev(()=>{try{closeModal()}catch(e){}});await W(700);
await ev(()=>{D.tab='set';D.v=null;draw()});await W(1200);await pg.screenshot({path:P+'settings.png'});
await c.close();console.log('done');
