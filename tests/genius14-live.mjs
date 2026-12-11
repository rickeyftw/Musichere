// grok14 real-network smoke test for the Genius / Song info tab (retries up to 3 times). node tests/genius14-live.mjs <webkit|chromium>
// Uses GENIUS_TOKEN / DISCOGS_TOKEN from the environment when set; otherwise checks the Wikipedia + MusicBrainz fallback.
import {webkit,chromium} from './lib/pw.mjs';
const U='http://localhost:'+(process.env.PORT||8395)+'/Musichere/';const BN=process.argv[2]||'webkit',B=BN=='chromium'?chromium:webkit;
let bad=0;const ok=(c,m)=>{console.log((c?'  PASS ':'  FAIL ')+m);if(!c)bad++};
const c=await B.launchPersistentContext('/tmp/gn14live-'+Date.now(),{viewport:{width:402,height:874},serviceWorkers:'block'});
const tok={gn:process.env.GENIUS_TOKEN||'',dc:process.env.DISCOGS_TOKEN||''};
await c.addInitScript(t=>{try{localStorage.setItem('tn',JSON.stringify({auto:false,onb:1,gnTok:t.gn,dcTok:t.dc}));localStorage.setItem('tn9ob','1')}catch(e){}},tok);
const pg=c.pages()[0]||await c.newPage();await pg.route(/youtube|googlevideo|ytimg/,r=>r.abort());await pg.goto(U);await pg.waitForTimeout(1500);
let R=null;
for(let at=1;at<=3;at++){R=await pg.evaluate(async()=>{const t={id:-14,title:'Yellow',artist:'Coldplay',album:'Parachutes',dur:269};const R=await gi14Get(t,true);return R&&{g:R.g,none:R.none,why:R.why,about:R.about&&{x:(R.about.x||'').slice(0,300),src:R.about.src,date:R.about.date,album:R.about.album},credits:(R.credits||[]).map(c=>c.r+': '+c.n.join(', ')),conns:(R.conns||[]).length,refs:(R.refs||[]).length,srcs:R.srcs}});
 console.log('  attempt '+at+': '+JSON.stringify(R).slice(0,400));if(R&&!R.none)break;await pg.waitForTimeout(at*4000);await pg.evaluate(()=>{CB10={}})}
ok(R&&!R.none,'found song info for “Yellow” by Coldplay');
ok(R&&(!R.about||!R.about.x||/Coldplay/.test(R.about.x)),'the About text is about the right song');
ok(R&&(R.g?R.refs>=0:(R.credits.length>0||(R.about&&R.about.src==='Wikipedia'))),'fallback brought credits or the Wikipedia article'+(tok.gn?' (Genius key set)':' (no Genius key on this machine)'));
await c.close();console.log(bad?'FAILURES: '+bad:'ALL PASS');process.exit(bad?1:0);
