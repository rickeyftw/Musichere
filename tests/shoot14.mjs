// grok14 screenshot of the real-network Song info view: node tests/shoot14.mjs <url> <out.png> [title] [artist] [dur]
import {webkit} from './lib/pw.mjs';
const [U,O,TI,AR,DU]=process.argv.slice(2);
const c=await webkit.launchPersistentContext('/tmp/sh14-'+Date.now(),{viewport:{width:402,height:874},deviceScaleFactor:3,hasTouch:true,serviceWorkers:'block'});
await c.addInitScript(()=>{try{localStorage.setItem('tn',JSON.stringify({auto:false,onb:1}));localStorage.setItem('tn9ob','1')}catch(e){}});
const pg=c.pages()[0]||await c.newPage();await pg.route(/youtube|googlevideo|ytimg/,r=>r.abort());await pg.goto(U);await pg.waitForTimeout(1500);
await pg.evaluate(a=>{D.T.push({id:9914,title:a[0],artist:a[1],album:'',dur:+a[2]||0,fx:1});gi14Open(9914)},[TI||'Yellow',AR||'Coldplay',DU||269]);
for(let i=0;i<120;i++){await pg.waitForTimeout(500);if(await pg.evaluate(()=>!document.querySelector('#gi14b .gi14ld')))break}
await pg.waitForTimeout(600);const tabs=await pg.evaluate(()=>[...document.querySelectorAll('#modal .gi14seg .chip')].map(c=>c.dataset.v));
if(tabs.includes('ab'))await pg.click('#modal .gi14seg [data-v=ab]');await pg.waitForTimeout(400);await pg.screenshot({path:O});
if(tabs.includes('cr')){await pg.click('#modal .gi14seg [data-v=cr]');await pg.waitForTimeout(400);await pg.screenshot({path:O.replace(/\.png$/,'-credits.png')})}
console.log(JSON.stringify({tabs,src:await pg.evaluate(()=>$('#gi14src').textContent)}));await c.close();
