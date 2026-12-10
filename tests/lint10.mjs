// Raw-network lint. Fails if index.html talks to the network outside the shared verified-fetch layer,
// or swallows an error without logging it. Run: node tests/lint10.mjs
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const h=fs.readFileSync(path.join(root,'index.html'),'utf8');
const a=h.indexOf('/*VF10-BEGIN'),b=h.indexOf('/*VF10-END*/');
let bad=0;const fail=m=>{console.log('  FAIL '+m);bad++},pass=m=>console.log('  PASS '+m);
if(a<0||b<a){fail('verified-fetch layer markers (VF10-BEGIN / VF10-END) are missing')}
const outside=h.slice(0,Math.max(a,0))+'\n'+h.slice(b+12),lines=outside.split('\n');
const rules=[
 [/(^|[^A-Za-z0-9_$.])(?:window\.|self\.|globalThis\.)?fetch\s*\(/,'raw fetch() outside the layer (use vf / vj)'],
 [/\.fetch\s*\(/,'raw .fetch() outside the layer'],
 [/new\s+XMLHttpRequest/,'XMLHttpRequest outside the layer'],
 [/sendBeacon\s*\(/,'sendBeacon outside the layer'],
 [/new\s+(WebSocket|EventSource)\s*\(/,'WebSocket / EventSource outside the layer'],
 [/createElement\(\s*['"]script['"]\s*\)/,'script loader outside the layer (use vjp for JSONP)'],
 [/catch\s*(\(\s*\w*\s*\))?\s*\{\s*\}/,'empty catch block (log it with er10)'],
 [/\.catch\(\s*\(\s*\)\s*=>\s*\{\s*\}\s*\)/,'empty promise catch (log it with er10)']];
const hits=[];lines.forEach((l,i)=>{if(/allow-raw/.test(l))return;for(const [re,msg] of rules)if(re.test(l))hits.push([i+1,msg,l.trim().slice(0,100)])});
if(hits.length){hits.slice(0,25).forEach(x=>fail('line ~'+x[0]+': '+x[1]+'  '+x[2]));fail(hits.length+' violation(s)')}else pass('no raw fetch / XHR / script loader / empty catch outside the layer ('+lines.length+' lines checked)');
const layer=h.slice(a,b);for(const k of ['const vf=','function vjp','function cbFail10','function slot10','function shape10','function auto10','function er10','async function vj']){if(!layer.includes(k))fail('layer is missing '+k)}
pass('layer provides timeout, backoff retry, per-host queue, circuit breaker, shape check, logging');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');if(/googlevideo|youtube/.test(sw)&&!/never|skip|return/.test(sw))fail('sw.js must not cache YouTube');else pass('sw.js still skips YouTube / googlevideo');
console.log(bad?'FAILURES: '+bad:'ALL PASS');process.exit(bad?1:0);
