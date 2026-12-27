// everybody in the game view with the player next to them, one still each: crew.mjs dir out.jpg w h [who]
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import http from 'http';import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';
const [,,dir,out,w,h,who='26']=process.argv,D=dir+'/',M={'.html':'text/html','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};const s=http.createServer((q,r)=>{fs.readFile(D+decodeURIComponent(q.url.split('?')[0]).slice(1),(e,b)=>{r.writeHead(e?404:200,{'content-type':M[path.extname(q.url.split('?')[0])]||'application/octet-stream'});r.end(b)})}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await(await b.newContext({viewport:{width:+w,height:+h}})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,300)));
await p.goto(`http://localhost:${s.address().port}/index.html?test`);await p.waitForFunction('globalThis.ready',null,{timeout:60000});await p.evaluate(async w=>{if(w!==26)await pick(w);begin(0);g.cue.length=0},+who);const F=[];
for(const n of await p.evaluate(()=>g.crew.map(c=>c.n))){await p.evaluate(n=>{for(const c of g.crew)c.done=1;const c=g.crew.find(c=>c.n===n);g.b.x=c.x-1.9;g.b.vx=0;I.x=0;for(let k=0;k<90;k++)sim(1/60);draw()},n);const f=`${out}.${n}.jpg`;await p.screenshot({path:f,type:'jpeg',quality:88});F.push(f)}
await b.close();s.close();execFileSync('/tmp/bv/bin/python',['-c',`
import sys
from PIL import Image
I=[Image.open(f) for f in sys.argv[2:]];w,h=I[0].size;c=3
o=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)))
for k,i in enumerate(I):o.paste(i,(k%c*w,k//c*h))
o.save(sys.argv[1],quality=88)`,out,...F]);process.exit()
