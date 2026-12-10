// tiny static server for the suites: node tests/serve.mjs <dir> <port>   (serves <dir> under /Musichere/)
import http from 'http';import fs from 'fs';import path from 'path';
const dir=process.argv[2],port=+process.argv[3];
const mt={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.png':'image/png','.js.map':'application/json'};
http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);
 if(!u.startsWith('/Musichere/')){s.writeHead(404);return s.end('nf')}
 let p=u.slice('/Musichere/'.length)||'index.html';if(p.endsWith('/'))p+='index.html';
 const f=path.join(dir,p);
 fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);return s.end('404')}s.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});s.end(d)})}).listen(port,()=>console.log('serving',dir,'on',port));
