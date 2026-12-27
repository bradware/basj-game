// Doug, then Trevor, then back to Doug; and a sharp look at him in the park in each outfit
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import http from 'http';import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';
const [,,D,out]=process.argv,M={'.html':'text/html','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};const s=http.createServer((q,r)=>{const f=D+decodeURIComponent(q.url.split('?')[0]).slice(1);fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':M[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:800,height:450},deviceScaleFactor:2});p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,400)));p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));
await p.goto(`http://localhost:${s.address().port}/index.html?test`);await p.waitForFunction('globalThis.ready',null,{timeout:45000,polling:100});await p.addStyleTag({content:'*{animation:none!important;transition:none!important}'});const F=[],shot=async()=>{await p.evaluate(()=>draw());const f=`${out}.${F.length}.jpg`;await p.screenshot({path:f,type:'jpeg',quality:88});F.push(f)};
await p.evaluate(()=>{begin(0);g.cue.length=0;for(const c of g.crew)if(!/dou|tre/.test(c.n))c.done=1;window.F=k=>{for(let i=0;i<k*60;i++)sim(1/60)};window.K=k=>{I.hit[k]=1;sim(1/60)};window.run=()=>{for(let q=0;q<6000&&g.st.talk&&!g.st.talk.ask;q++){if(!g.S.tw)g.st.talk.t=Math.max(g.st.talk.t,99);sim(1/60)}};window.at=n=>{const c=g.crew.find(c=>c.n===n);g.b.x=c.x-1.5;g.b.vx=0}});
const go=async(n,key)=>{await p.evaluate(([n,key])=>{at(n);F(.4);if(key)K(key);F(.3)},[n,key]);await p.waitForTimeout(2500);await p.evaluate(()=>F(2))};
await go('dou');await p.evaluate(()=>{run();F(.5)});await shot();await p.evaluate(()=>{K('x');F(1.5)});await shot();await go('dou','t');await p.evaluate(()=>{run();K('c');F(2.5);run();F(.4);K('x');F(1.6)});await shot();
await go('tre');await p.evaluate(()=>{run();F(.4)});await shot();await p.evaluate(()=>{K('x');F(1)});await go('dou','t');await shot();await p.evaluate(()=>{F(1.5)});await shot();await p.evaluate(()=>{run();F(.4)});await shot();await p.evaluate(()=>{K('c');F(3)});await shot();
await b.close();s.close();execFileSync('/tmp/bv/bin/python',['-c',`
import sys
from PIL import Image
I=[Image.open(f) for f in sys.argv[2:]];w,h=800,450;c=3
o=Image.new('RGB',(w*c,h*4))
L=[I[0],I[1].crop((750,100,1550,900)).resize((h,h)),I[2].crop((750,100,1550,900)).resize((h,h))]+I[3:]
for k,i in enumerate(L):o.paste(i.resize((w,h)) if i.size!=(h,h) else i,(k%c*w,k//c*h))
o.save(sys.argv[1],quality=88)`,out,...F]);
