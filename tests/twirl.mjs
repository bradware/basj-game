// frames of a change of outfit: twirl.mjs out.jpg w h who t1,t2,.. [back] [cols]
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import http from 'http';import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';
const D='/home/user/build/jam/',M={'.html':'text/html','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};const s=http.createServer((q,r)=>{const f=D+decodeURIComponent(q.url.split('?')[0]).slice(1);fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':M[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(0);
const [,,out,w,h,who,ts,back,cols]=process.argv,ph=+w<600,b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),c=await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:1,...(ph?{hasTouch:true,isMobile:true}:{})}),p=await c.newPage();p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,400)));p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));
await p.goto(`http://localhost:${s.address().port}/index.html?test`);await p.waitForFunction('globalThis.ready',null,{timeout:45000,polling:100});await p.addStyleTag({content:'*{animation:none!important;transition:none!important}'});
await p.evaluate(async([n,back])=>{begin(0);g.cue.length=0;for(const c of g.crew)if(c.n!==n)c.done=1;const c=g.crew.find(c=>c.n===n);await g.S.prep([n,...(n==='dou'?['alt']:[])]);g.b.x=c.x-1.5;for(let k=0;k<100;k++)sim(1/60);const T=()=>g.st.talk;const run=()=>{for(let q=0;q<5000&&!T().ask;q++){if(!g.S.tw)T().t=Math.max(T().t,99);sim(1/60)}};run();if(back){I.hit.c=1;sim(1/60);for(let k=0;k<200;k++)sim(1/60);run()}for(let k=0;k<60;k++)sim(1/60);I.hit.c=1;sim(1/60)},[who,back==='back']);
const F=[];let t=0;for(const x of ts.split(',')){await p.evaluate(n=>{for(let i=0;i<n;i++)sim(1/60);draw()},Math.max(0,Math.round((+x-t)*60)));t=+x;const f=`${out}.${F.length}.jpg`;await p.screenshot({path:f,type:'jpeg',quality:86});F.push(f)}
await b.close();s.close();execFileSync('/tmp/bv/bin/python',['-c',`
import sys
from PIL import Image
I=[Image.open(f) for f in sys.argv[3:]];w,h=I[0].size;c=int(sys.argv[2])
o=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)))
for k,i in enumerate(I):o.paste(i,(k%c*w,k//c*h))
o.save(sys.argv[1],quality=88)`,out,cols||4,...F]);
