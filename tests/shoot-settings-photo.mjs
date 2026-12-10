import {webkit} from './lib/pw.mjs';
const U='http://localhost:8395/Musichere/';
const c=await webkit.launchPersistentContext('/tmp/ssp-'+Date.now(),{viewport:{width:402,height:874},deviceScaleFactor:3,hasTouch:true,serviceWorkers:'block'});
const pg=c.pages()[0]||await c.newPage();await pg.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await pg.addInitScript(()=>{localStorage.setItem('tn',JSON.stringify({auto:false,onb:1,theme:'dark'}));localStorage.setItem('tn9ob','1');localStorage.setItem('tn10v','1')});
await pg.goto(U);await pg.waitForTimeout(1500);
await pg.evaluate(async()=>{const c=document.createElement('canvas');c.width=1200;c.height=2600;const x=c.getContext('2d');for(let i=0;i<60;i++)for(let j=0;j<130;j++){x.fillStyle=(i+j)%2?'#ffffff':(j%3?'#ffe600':'#000000');x.fillRect(i*20,j*20,20,20)}const b=await new Promise(r=>c.toBlob(r,'image/png'));BGP.home=b;BGP.np=b;await kset('bg:home',b);await kset('bg:np',b);S.bgH='photo';S.bgN='photo';S.bgHb=0;S.bgNb=0;S.bgHd=0;S.bgNd=0;sv();await bgApply();D.tab='set';D.v=null;draw()});
await pg.waitForTimeout(1500);await pg.screenshot({path:process.argv[2]});await c.close();
