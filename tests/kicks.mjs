// kick everybody, as a film strip: kicks.mjs OUT w h "ant,lac" [side -1|1] [n=1 which line]
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import http from 'http';import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';
const D='/home/user/build/jam/',M={'.html':'text/html','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};const s=http.createServer((q,r)=>{const f=D+decodeURIComponent(q.url.split('?')[0]).slice(1);fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':M[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(0);
const [,,out,w,h,who='ant,lac,rei,ban,dou,tre,tri',side='1',nth='1']=process.argv,ph=+w<600,b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),c=await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:1,...(ph?{hasTouch:true,isMobile:true}:{})}),p=await c.newPage();p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,400)));p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));
await p.goto(`http://localhost:${s.address().port}/index.html?test`);await p.waitForFunction('globalThis.ready',null,{timeout:60000,polling:100});await p.addStyleTag({content:'*{animation:none!important;transition:none!important}'});
await p.evaluate(a=>{window.ALT=a},process.env.ALT||'');await p.evaluate(()=>{begin(0);g.cue.length=0;g.v.joke=2;g.eggs.vote=g.eggs.prem=g.eggs.kh=1;for(const c of g.crew)c.done=!/ban|tri/.test(c.n)?1:0;I.x=0;g.b.x=5.8;g.v.x=4.6;sim(1/60);I.hit.k=1;for(let i=0;i<260;i++)sim(1/60)});
const F=[],T=[.12,.34,.62,.95,1.25,1.6,2.0,2.5,3.0];for(const n of who.split(',')){console.log(n,await p.evaluate(([n,side])=>{const c=g.crew.find(c=>c.n===n);for(const q of g.crew)if(q!==c)q.done=1;I.x=0;g.b.fall=0;g.b.x=c.x-side*(c.done?1.2:2.3);g.v.x=g.b.x-side*1.5;g.b.face=side;g.b.vx=0;if(window.ALT){c.want=c.n==='ant'?'b':c.n==='dou'?'alt':'main'}for(let i=0;i<20;i++){if(g.st.talk){g.st.talk.t=99}if(c.done)sim(1/60)}g.b.face=side;I.hit.k=1;let i=0;while(!g.kx.on&&i++<200)sim(1/60);globalThis.kt=0;return[i,g.kx.c?.n,g.b.x-c.x]},[n,+side]));
 for(const t of T){await p.evaluate(t=>{while(kt<t-1e-6){sim(1/60);kt+=1/60}draw()},t);const f=`${out}.${F.length}.jpg`;await p.screenshot({path:f,type:'jpeg',quality:86});F.push(f)}
 console.log('  after',await p.evaluate(()=>{for(let i=0;i<90;i++)sim(1/60);const b=g.b;return JSON.stringify({on:g.kx.on,kick:b.kick,fall:b.fall,x:b.x,y:b.y,talk:g.st.talk?.c?.n||g.st.talk?.L?.[0]?.[1],st:g.st.fk,falls:g.st.falls})}));await p.evaluate(()=>{const c=g.st.talk?.c;if(c){I.hit.x=1;sim(1/60);sim(1/60)}})}
await b.close();s.close();execFileSync('/tmp/bv/bin/python',['-c',`
import sys
from PIL import Image
I=[Image.open(f) for f in sys.argv[3:]];ph=sys.argv[2]=='1';w,h=I[0].size
box=(0,int(h*.33),w,int(h*.80)) if ph else (int(w*.08),0,int(w*.92),int(h*.90))
I=[i.crop(box) for i in I];w,h=I[0].size;c=9
o=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)))
for k,i in enumerate(I):o.paste(i,(k%c*w,k//c*h))
if o.width>2600:o=o.resize((2600,o.height*2600//o.width))
o.save(sys.argv[1],quality=88)`,out+'.jpg',ph?'1':'0',...F]);
