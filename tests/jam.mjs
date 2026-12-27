// pictures of the real page at given times. usage: jam.mjs out.jpg w h "setup" t1,t2 [cols]
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import http from 'http';import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';
const D='/home/user/build/jam/',M={'.html':'text/html','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};const s=http.createServer((q,r)=>{const f=D+decodeURIComponent(q.url.split('?')[0]).slice(1);fs.readFile(f,(e,b)=>{if(e)console.log('404',q.url);r.writeHead(e?404:200,{'content-type':M[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(0);
const [,,o,w,h,setup,ts,cols]=process.argv,ph=+w<600,b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),c=await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:+(process.env.DPR||1),...(ph?{hasTouch:true,isMobile:true}:{})}),p=await c.newPage();p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,400)));p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));
await p.goto(`http://localhost:${s.address().port}/index.html?test`);await p.waitForFunction('globalThis.ready',null,{timeout:45000,polling:100});await p.waitForTimeout(300);let t=0;const F=[];await p.addStyleTag({content:'*{animation:none!important;transition:none!important}'});await p.evaluate(x=>(0,eval)('(()=>{'+x+'})()'),setup);
for(const x of ts.split(',').map(Number)){await p.evaluate(n=>{for(let k=0;k<n;k++)sim(1/60);draw()},Math.round((x-t)*60));t=x;const f=`${o}.${F.length}.jpg`;await p.screenshot({path:f,type:'jpeg',quality:90});F.push(f)}
console.log(await p.evaluate(()=>JSON.stringify({x:g.b.x,...g.st,talk:!!g.st.talk,LOG:globalThis.LOG})));await b.close();s.close();execFileSync('/tmp/bv/bin/python',['-c',`
import sys
from PIL import Image
I=[Image.open(f) for f in sys.argv[3:]];w,h=I[0].size;c=int(sys.argv[2])
o=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)))
for k,i in enumerate(I):o.paste(i,(k%c*w,k//c*h))
o.save(sys.argv[1],quality=90)`,o,cols||(ph?F.length:2),...F]);
