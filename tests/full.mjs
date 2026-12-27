// the whole Watch run by itself: full.mjs out.jpg w h who [dir]
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import http from 'http';import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';
const [,,out,w,h,who,dir='jam',every='14']=process.argv,D='/home/user/build/'+dir+'/',M={'.html':'text/html','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.mp3':'audio/mpeg'};const s=http.createServer((q,r)=>{const f=D+decodeURIComponent(q.url.split('?')[0]).slice(1);fs.readFile(f,(e,b)=>{if(e)console.log('404',q.url);r.writeHead(e?404:200,{'content-type':M[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(0);
const ph=+w<600,b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),c=await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:1,...(ph?{hasTouch:true,isMobile:true}:{})}),p=await c.newPage();p.on('console',m=>['error','warning'].includes(m.type())&&!/GPU stall|ReadPixels/.test(m.text())&&console.log(m.text().slice(0,400)));p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));
await p.goto(`http://localhost:${s.address().port}/index.html?test`);await p.waitForFunction('globalThis.ready',null,{timeout:45000,polling:100});await p.addStyleTag({content:'*{animation:none!important;transition:none!important}'});
await p.evaluate(async w=>{if(w!==26)await pick(w);begin(1);globalThis.tt=0;globalThis.R={said:0,closed:0,none:0,ov:0,log:[]}},+who);const F=[];let end=0;
for(let k=0;k<60&&!end;k++){end=await p.evaluate(async([n])=>{for(let k=0;k<n*2;k++){for(let i=0;i<30;i++){sim(1/60);tt+=1/60;const T=g.st.talk;if(T&&T.c){R.said++;if(g.S.k>=1)R.closed++;const o=document.querySelector('#bub');if(T!==R.T){R.T=T;R.log.push(T.c.n+' '+tt.toFixed(1))}}if(!g.st.live)return 1}await new Promise(r=>setTimeout(r,4))}draw();return 0},[+every]);const f=`${out}.${F.length}.jpg`;await p.screenshot({path:f,type:'jpeg',quality:80});F.push(f)}
await p.waitForTimeout(300);const f=`${out}.${F.length}.jpg`;await p.screenshot({path:f,type:'jpeg',quality:80});F.push(f);
console.log(who,await p.evaluate(()=>JSON.stringify({t:tt.toFixed(0),...g.st,talk:0,closeShare:(R.closed/R.said).toFixed(2),log:R.log.join(', '),ph:g.fin.phase,card:document.querySelector('#win').innerText.replace(/\n/g,' | ')})));await b.close();s.close();
execFileSync('/tmp/bv/bin/python',['-c',`
import sys
from PIL import Image
I=[Image.open(f) for f in sys.argv[2:]];w,h=I[0].size;c=8 if w<600 else 5;k=.62 if w>600 else .6
w,h=int(w*k),int(h*k);o=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)))
for n,i in enumerate(I):o.paste(i.resize((w,h)),(n%c*w,n//c*h))
o.save(sys.argv[1],quality=86)`,out,...F]);for(const f of F)fs.unlinkSync(f);
