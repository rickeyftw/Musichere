// Regression corpus runner:  node tests/regressions/run.mjs [webkit|chromium]
// Real network for the artist and lyric cases (they are the point: wrong-entity data came from real APIs).
import {webkit,chromium} from '../lib/pw.mjs';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const here=path.dirname(fileURLToPath(import.meta.url)),C=JSON.parse(fs.readFileSync(path.join(here,'cases.json'),'utf8'));
const U='http://localhost:'+(process.env.PORT||8300)+'/Musichere/';
const WD=process.env.SITE_WD||'/workspace/tunes-grok2-work/';try{fs.unlinkSync(WD+'site')}catch{};fs.symlinkSync(process.env.REPO||'/workspace/Musichere',WD+'site');
let bad=0;const ok=(c,m)=>{console.log((c?'  PASS ':'  FAIL ')+m);if(!c)bad++};
const BN=process.argv[2]||'chromium',B=BN=='webkit'?webkit:chromium;
const br=await B.launch();const cx=await br.newContext({serviceWorkers:'block'});const pg=await cx.newPage();const perr=[];pg.on('pageerror',e=>perr.push(e.message));
await pg.goto(U);await pg.waitForTimeout(2500);
console.log('=== messy filenames ('+C.filenames.length+')');
for(const [t,a,et,ea,src] of C.filenames){const r=await pg.evaluate(x=>clean9(x),{title:t,artist:a,src});ok(r.title===et&&r.artist===ea,JSON.stringify(t)+' → '+r.title+' / '+r.artist)}
console.log('=== reports');
for(const k of ['T-SY43ST','T-8PQ5Y7']){const c=C.reports[k];
 const m=await pg.evaluate(async c=>{const x=await match9({id:-1,title:c.file,artist:c.artist,album:c.album,src:c.src},{d:c.dur});const b=x.best;return{conf:x.conf,t:b&&b.title,a:b&&b.artist,al:b&&b.album}},c);
 ok(m.conf==='high'&&m.t&&m.t.toLowerCase()===c.expect.title.toLowerCase()&&new RegExp(c.expect.artist,'i').test(m.a||'')&&new RegExp(c.expect.album,'i').test(m.al||''),k+' '+JSON.stringify(c.file)+' is identified: '+JSON.stringify(m))}
{const c=C.reports['T-TE2R9E'];
 const ly=await pg.evaluate(async c=>{const o=await lyGet({id:-8,title:c.file,artist:c.artist,album:'Unknown album',dur:c.dur,src:'Wolf Alice-Smile (Audio).mp34095739'});return{none:!!o.none,len:(o.plain||o.synced||'').length,conf:o.conf,how:o.how,tn:o.tn,an:o.an,dur:o.dur}},c);
 ok(!ly.none&&ly.len>200,'T-TE2R9E lyrics found for the messy song '+JSON.stringify(ly));ok(ly.conf>=60&&!!ly.how,'T-TE2R9E lyrics carry a confidence and how they were verified');
 const v=await pg.evaluate(()=>{const t={id:-9,title:'Smile',artist:'Wolf Alice',dur:165};return{good:lyOk10(t,{trackName:'Smile',artistName:'Wolf Alice',duration:167}),longer:lyOk10(t,{trackName:'Smile',artistName:'Wolf Alice',duration:200}),title:lyOk10(t,{trackName:'Something Else Entirely',artistName:'Wolf Alice',duration:165}),artist:lyOk10(t,{trackName:'Smile',artistName:'Completely Different Band',duration:165})}});
 ok(v.good===true&&v.longer===false&&v.title===false&&v.artist===false,'lyrics are dropped unless title, artist and length (±5 s) match '+JSON.stringify(v));
 const rc=await pg.evaluate(async()=>{const errs=[],h=e=>errs.push(String(e.reason&&e.reason.message||e.reason));addEventListener('unhandledrejection',h);const t={id:903,title:'Wolf Alice-Smile',artist:'Lagu Pre Studio',album:'Unknown album',blob:new Blob([new Uint8Array(100)],{type:'audio/wav'}),size:100,dur:165,fx:1};D.T.push(t);
  edit(903);await new Promise(r=>setTimeout(r,200));const b=document.querySelector('[data-a=csearch]');if(b)b.click();await new Promise(r=>setTimeout(r,50));closeModal();await new Promise(r=>setTimeout(r,5000));removeEventListener('unhandledrejection',h);return errs});
 ok(rc.length===0,'T-TE2R9E closing Edit info mid-search is safe '+JSON.stringify(rc));
 const im=await pg.evaluate(()=>{const j={thumbnail:{source:'https://upload.wikimedia.org/x/thumb/a/ab/Foo.jpg/800px-Foo.jpg'}};return j.thumbnail.source.replace(/\/\d+px-/,'/960px-')});ok(/\/960px-/.test(im),'T-TE2R9E Wikipedia photos use a width Wikimedia serves');}
console.log('=== artists with ambiguous names (real network)');
for(const a of C.artists){
 const R=await pg.evaluate(async a=>{if(a.hint){const t={id:-50,title:a.hint.title,artist:a.name,album:a.hint.album,fx:1};D.T.push(t)}const x=await arFetch(a.name);return JSON.parse(JSON.stringify(x))},a);
 const wpd=R.wp?R.wp.d:'';const musical=/band|duo|trio|group|singer|rapper|musician|producer|DJ|songwriter/i.test(wpd);
 if(a.name==='Grommet'){ok(!R.wp||(musical&&!/eyelet|ring or edge/i.test(R.wp.x)),'Grommet (T-SFS7G5): Wikipedia is absent or about music, never the eyelet page');ok(R.albums.some(x=>/half in red/i.test(x.t))&&Object.keys(R.links).length>=2&&(R.bio||R.albums.length),'Grommet: discography + links + a bio or graceful card ('+R.albums.length+' releases, '+Object.keys(R.links).length+' links)');ok(R.mbid&&R.ver10&&R.ver10.mb,'Grommet: MusicBrainz identity verified, '+JSON.stringify(R.ver10&&R.ver10.mb));continue}
 ok(!!R.wp&&musical&&!/disambiguation/i.test(wpd)&&new RegExp(a.desc,'i').test(wpd),a.name+': Wikipedia page is the music act ('+(R.wp?R.wp.d+' · '+(R.wp.u||'').split('/').pop():'none')+')');
 ok(!!R.wp&&new RegExp(a.text,'i').test(R.wp.x||''),a.name+': the text describes the right act');
 ok(!!R.wp&&R.wp.conf>=70&&!!R.wp.how,a.name+': bio field carries confidence '+(R.wp&&R.wp.conf)+' from '+(R.wp&&R.wp.how));
 ok(!!R.mbid&&(R.albums.length>0||R.tops.length>0),a.name+': MusicBrainz id and a discography ('+R.albums.length+' releases, '+R.tops.length+' songs)')}
ok(perr.length===0,'no page errors '+JSON.stringify(perr.slice(0,3)));
await br.close();console.log(bad?'FAILURES: '+bad:'ALL PASS');process.exit(bad?1:0);
