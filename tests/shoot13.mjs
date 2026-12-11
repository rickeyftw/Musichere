// grok13 screenshots of empty state, error toast, Help & Feedback: node tests/shoot13.mjs <url> <outprefix>
import {webkit} from './lib/pw.mjs';
const U=process.argv[2],P=process.argv[3];
const INIT='(()=>{try{Object.defineProperty(navigator,"standalone",{get:()=>true})}catch(e){}const mm=window.matchMedia.bind(window);window.matchMedia=q=>/display-mode:\s*(standalone|fullscreen)/.test(q)?mm("(min-width:0px)"):mm(q);const add=()=>{if(!document.head)return false;const s=document.createElement("style");s.textContent=":root{--sat:62px!important;--sab:34px!important}";document.head.appendChild(s);return true};if(!add())new MutationObserver((m,o)=>{if(add())o.disconnect()}).observe(document,{childList:true,subtree:true})})()';
const c=await webkit.launchPersistentContext('/tmp/sh13-'+Date.now(),{viewport:{width:402,height:874},screen:{width:402,height:874},deviceScaleFactor:3,hasTouch:true,serviceWorkers:'block'});
await c.addInitScript(INIT);await c.addInitScript(()=>{try{localStorage.setItem('tn9ob','1');localStorage.setItem('tn10v','1')}catch(e){}});
const pg=c.pages()[0]||await c.newPage();const W=ms=>pg.waitForTimeout(ms),ev=(f,a)=>pg.evaluate(f,a);
await pg.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await pg.goto(U);await W(1800);
await ev(()=>{D.tab='lib';D.sub='songs';draw();ui()});await W(500);
await pg.screenshot({path:P+'empty-state.png'});
await ev(()=>toast(typeof SGD13==='undefined'?'Playback failed':'Couldn’t play that song. Try another one.'));await W(500);
await pg.screenshot({path:P+'error-toast.png'});
await ev(()=>{D.tab='set';D.sgo=null;draw();ui();const m=document.querySelector('#main');m.scrollTop=m.scrollHeight});await W(500);
await pg.screenshot({path:P+'settings-bottom.png'});
await c.close();console.log('done');
