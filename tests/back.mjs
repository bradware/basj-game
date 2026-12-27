// leave Doug and go back, in both outfits: back.mjs dir out.jpg w h
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import http from 'http';import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';
const [,,D,out,w,h,who='dou']=process.argv,M={'.html':'text/html','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};const s=http.createServer((q,r)=>{const f=D+decodeURIComponent(q.url.split('?')[0]).slice(1);fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':M[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:+w,height:+h}});p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,400)));p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));
await p.goto(`http://localhost:${s.address().port}/index.html?test`);await p.waitForFunction('globalThis.ready',null,{timeout:45000,polling:100});await p.addStyleTag({content:'*{animation:none!important;transition:none!important}'});const F=[],shot=async()=>{await p.evaluate(()=>draw());const f=`${out}.${F.length}.jpg`;await p.screenshot({path:f,type:'jpeg',quality:86});F.push(f)};
await p.evaluate(async n=>{begin(0);g.cue.length=0;for(const c of g.crew)if(c.n!==n)c.done=1;await g.S.prep([n,...(n==='dou'?['alt']:[])]);const c=g.crew.find(c=>c.n===n);g.b.x=c.x-1.5;window.F=k=>{for(let i=0;i<k*60;i++)sim(1/60)};window.K=k=>{I.hit[k]=1;sim(1/60)};window.run=()=>{for(let q=0;q<6000&&g.st.talk&&!g.st.talk.ask;q++){if(!g.S.tw)g.st.talk.t=Math.max(g.st.talk.t,99);sim(1/60)}};F(2);run();F(1)},who);
const S=async(f)=>{await p.evaluate(f);await shot()};
await shot();await S(()=>{K('x');F(1.5)});await S(()=>{K('t');F(1.2)});await S(()=>{F(1.5)});await S(()=>{run();K('c');F(2.2)});await S(()=>{K('x');F(1.5)});await S(()=>{K('t');F(1)});await S(()=>{F(1)});await S(()=>{K('c');F(2.2);});await S(()=>{run();F(.5);K('c');F(2.5)});await S(()=>{K('x');F(1.5)});await S(()=>{K('t');F(1.6)});
await b.close();s.close();execFileSync('/tmp/bv/bin/python',['-c',`
import sys
from PIL import Image
I=[Image.open(f) for f in sys.argv[2:]];w,h=I[0].size;c=4
o=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)))
for k,i in enumerate(I):o.paste(i,(k%c*w,k//c*h))
o.save(sys.argv[1],quality=88)`,out,...F]);
