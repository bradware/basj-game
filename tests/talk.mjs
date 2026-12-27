// stills of one conversation: talk.mjs out.jpg w h guy "i,i,i" [who] [more]   i = line number (0 based); 'a' = the question at the end
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import http from 'http';import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';
const D='/home/user/build/jam/',M={'.html':'text/html','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};const s=http.createServer((q,r)=>{const f=D+decodeURIComponent(q.url.split('?')[0]).slice(1);fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':M[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(0);
const [,,out,w,h,jobs,who='26',cols]=process.argv,ph=+w<600,b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),c=await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:1,...(ph?{hasTouch:true,isMobile:true}:{})}),p=await c.newPage();p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,400)));p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));
await p.goto(`http://localhost:${s.address().port}/index.html?test`);await p.waitForFunction('globalThis.ready',null,{timeout:45000,polling:100});await p.waitForTimeout(200);await p.addStyleTag({content:'*{animation:none!important;transition:none!important}'});
await p.evaluate(async w=>{if(w!==26)await pick(w);begin(0);g.cue.length=0},+who);const F=[];
for(const job of jobs.split(';')){const[n,L]=job.split(':');await p.evaluate(async n=>{if(g.st.talk){I.hit.x=1;sim(1/60)}for(const c of g.crew)if(c.n!==n)c.done=1;const c=g.crew.find(c=>c.n===n);await g.S.prep([n,...(n==='dou'?['alt']:[])]);c.done=0;c.cool=0;g.b.x=c.x-1.5;g.b.vx=0;for(let k=0;k<100;k++)sim(1/60)},n);
 for(const i of L.split(',')){await p.evaluate(async i=>{const T=()=>g.st.talk;if(i==='c'){I.hit.c=1;sim(1/60);sim(1/60);i=0}for(let q=0;q<4000&&T()&&(i==='a'?!T().ask:T().i<+i);q++){T().t=Math.max(T().t,99);sim(1/60)}for(let k=0;k<60;k++)sim(1/60);let q=0;while(q++<30&&!(g.S.cur&&g.S.cur.open.x>.55))sim(1/60);draw()},i);const f=`${out}.${F.length}.jpg`;await p.screenshot({path:f,type:'jpeg',quality:88});F.push(f)}}
await b.close();s.close();execFileSync('/tmp/bv/bin/python',['-c',`
import sys
from PIL import Image
I=[Image.open(f) for f in sys.argv[3:]];w,h=I[0].size;c=int(sys.argv[2])
o=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)))
for k,i in enumerate(I):o.paste(i,(k%c*w,k//c*h))
o.save(sys.argv[1],quality=88)`,out,cols||(ph?Math.min(6,F.length):3),...F]);
