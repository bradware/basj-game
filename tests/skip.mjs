// Skip in each shot of the boys trip, then what the win screen's buttons lead to
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import http from 'http';import fs from 'fs';import path from 'path';
const D='/home/user/build/jam/',M={'.html':'text/html','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};const s=http.createServer((q,r)=>{const f=D+decodeURIComponent(q.url.split('?')[0]).slice(1);fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':M[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(0);
const [,,which,how,w='390',h='760']=process.argv;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await(await b.newContext({viewport:{width:+w,height:+h},...(+w<900?{hasTouch:true,isMobile:true}:{})})).newPage();p.on('pageerror',e=>console.log('ERR',e.message,e.stack?.split('\n')[1]));
await p.goto(`http://localhost:${s.address().port}/index.html?test`);await p.waitForFunction(()=>window.ready,null,{timeout:90000});await p.evaluate(async()=>{pick(26);await g.wear(26)});
await p.evaluate(async()=>{begin(0);await g.trip.load();for(const c of g.crew)if(/ban|tri/.test(c.n)){c.gone=9;for(const k in c.looks)c.looks[k].root.visible=false;c.sh.visible=false}g.b.x=74;g.v.x=75.2;g.fin.start(0);
  const F=g.fin;for(let i=0;i<60*40&&F.phase!=='fight';i++){I.hit.a=1;sim(1/60)}for(let k=0;k<3;k++){F.kicked();g.v.fall=.5;g.v.fd=1;for(let i=0;i<30;i++)sim(1/60)}for(let i=0;i<60*20&&!g.trip.on;i++){I.hit.a=1;sim(1/60)}I.hit={}});
await p.evaluate(w=>{for(let i=0;i<60*90&&g.trip.phase!==w;i++)sim(1/60);for(let i=0;i<50;i++)sim(1/60);draw()},which);
const st=()=>p.evaluate(()=>({ph:g.trip.phase,on:g.trip.on,win:!document.querySelector('#win').hidden,skip:document.querySelector('#skip').offsetParent!==null||getComputedStyle(document.querySelector('#skip')).display}));
console.log(which,'before',JSON.stringify(await st()));
if(how==='key')await p.keyboard.press('Escape');else await p.click('#skip',{timeout:8000});
await p.evaluate(()=>{for(let i=0;i<60*6;i++)sim(1/60);draw()});await p.waitForTimeout(800);console.log('after',JSON.stringify(await st()));
await p.screenshot({path:`/tmp/s/sk.${which}.0.jpg`,type:'jpeg'});
const btn=await p.$$eval('#win button',e=>e.map(x=>x.textContent+'|'+x.id));console.log(btn.join(', '));
const want={field:/play again/i,air:/watch/i,gold:/menu/i,isle:/play again/i}[which];for(const el of await p.$$('#win button'))if(want.test(await el.textContent())){await el.click();break}
await p.waitForTimeout(1500);await p.evaluate(()=>{for(let i=0;i<200;i++)sim(1/60);draw()});await p.waitForTimeout(400);
console.log('then',JSON.stringify(await p.evaluate(()=>({...{x:+g.b.x.toFixed(1),on:g.trip.on,ph:g.trip.phase,crew:g.crew.map(c=>c.n+(Object.values(c.looks).some(l=>l.root.visible)?1:0)).join(' '),vis:g.v&&+g.v.x.toFixed(1)},win:!document.querySelector('#win').hidden}))));
await p.screenshot({path:`/tmp/s/sk.${which}.1.jpg`,type:'jpeg'});await b.close();s.close();
