// film strips of Brad: brad.mjs OUT who "part,part"   parts: idle walk run turn jump slip kick back talk
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import http from 'http';import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';
const D='/home/user/build/jam/',M={'.html':'text/html','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};const s=http.createServer((q,r)=>{const f=D+decodeURIComponent(q.url.split('?')[0]).slice(1);fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':M[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(0);
const [,,out,who='26',parts='idle,walk,run']=process.argv,b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),c=await b.newContext({viewport:{width:900,height:560},deviceScaleFactor:2}),p=await c.newPage();p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,400)));p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));
await p.goto(`http://localhost:${s.address().port}/index.html?test`);await p.waitForFunction('globalThis.ready',null,{timeout:60000,polling:100});await p.addStyleTag({content:'*{animation:none!important;transition:none!important}#hint,#prem,.near{visibility:hidden}'});
await p.evaluate(async who=>{pick(+who);await g.wear(+who);begin(0);g.cue.length=0;g.v.joke=2;g.eggs.vote=g.eggs.prem=g.eggs.kh=1;for(const c of g.crew)c.done=1;g.b.x=28.6;g.v.x=26;window.step=(n,x=0)=>{for(let i=0;i<n;i++){I.x=x;sim(1/60)}};step(60);for(const q of g.O||[])q.x=-99},who);
const F=[];const shot=async(js,wd=300)=>{const at=await p.evaluate(js=>{(0,eval)(js);if(g.st.talk&&g.st.talk.free)g.st.talk.t=99;draw();return g.at()},js);const f=`${out}.${F.length}.jpg`;await p.screenshot({path:f,type:'jpeg',quality:92,clip:{x:Math.max(0,Math.min(900-wd,at-wd/2)),y:150,width:wd,height:330}});F.push(f)};
const R=(q,n)=>Array(n).fill(q);
const S={idle:['step(80)'],walk:['step(40,.4)',...R('step(8,.4)',8)],run:['g.b.x=36.9;g.b.by=1;g.v.x=35;I.run=1;step(34,1)',...R('step(5,1)',8)],back:['I.run=0;step(50,-.4)',...R('step(8,-.4)',5)],turn:['g.b.x=28;g.v.x=26;I.run=0;step(40,1)','step(3,-1)','step(3,-1)','step(3,-1)','step(4,-1)','step(12,-1)'],jump:['g.b.x=38.2;g.v.x=36;step(30,1);I.hit.a=1;I.down.a=1;step(5,1)',...R('step(6,1)',4),'I.down.a=0;step(6,1)','step(4,1)','step(8,1)'],start:['g.b.x=28;g.v.x=26;I.run=0;for(const c of g.crew)c.cool=9;step(60)',...R('step(4,1)',8)],stop:['g.b.x=28;g.v.x=26;I.run=0;step(50,1)',...R('step(4)',8)],
 slip:['step(20,1);g.b.fall=.001;g.b.fd=1;g.b.vx=2.4;g.b.vy=2.5;g.b.ground=false;step(6)','step(7)','step(12)','step(30)','step(24)','step(10)','step(12)','step(40)'],kick:['g.b.x=28;I.run=0;step(30);g.v.x=g.b.x+1.2;g.b.face=1;step(4,.6);I.hit.k=1;step(6)','step(5)','step(5)','step(5)','step(10)','step(30)']};
for(const n of parts.split(','))for(const q of S[n])await shot(q,n==='slip'?330:220);
await b.close();s.close();execFileSync('/tmp/bv/bin/python',['-c',`
import sys
from PIL import Image
I=[Image.open(f) for f in sys.argv[2:]];W=+(3960);rows=[];r=[];x=0
for i in I:
    if x+i.width>W:rows.append(r);r=[];x=0
    r.append(i);x+=i.width
rows.append(r);h=I[0].height;o=Image.new('RGB',(W,h*len(rows)))
for j,r in enumerate(rows):
    x=0
    for i in r:o.paste(i,(x,j*h));x+=i.width
o=o.resize((o.width//2,o.height//2),Image.LANCZOS);o.save(sys.argv[1],quality=90)`,out,...F]);
