// Leave the page and come back, with the ways an iPhone breaks the sound played after: comeback.mjs dir play|watch|menu w h
// ok: nothing breaks. frozen: it says it runs, the clock stands still, off and on helps. dead: the same, only a new one helps, and that needs a tap.
// asleep: interrupted, starts again with a tap. gone: interrupted, no tap helps, only a new one
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import http from 'http';import fs from 'fs';import path from 'path';
const [,,dir,what='play',w='390',h='664',only]=process.argv,D='/home/user/build/'+dir+'/',M={'.html':'text/html','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.mp3':'audio/mpeg'};
const s=http.createServer((q,r)=>{const f=D+(decodeURIComponent(q.url.split('?')[0]).slice(1)||'index.html');fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':M[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const wait=t=>new Promise(r=>setTimeout(r,t));let bad=0;
for(const mode of only?only.split(','):['ok','frozen','dead','asleep','gone']){
 const p=await(await b.newContext({viewport:{width:+w,height:+h},...(Math.min(+w,+h)<600?{hasTouch:true,isMobile:true}:{})})).newPage();p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});
 await p.addInitScript(()=>{const K=AudioContext,all=globalThis.CTX=[],cn=AudioNode.prototype.connect,P=K.prototype,rs=P.resume,sp=P.suspend,st=Object.getOwnPropertyDescriptor(BaseAudioContext.prototype,'state').get;globalThis.PHONE=0;
  AudioNode.prototype.connect=function(d,...a){if(d===this.context.destination)cn.call(this,this.context.an);return cn.call(this,d,...a)};
  globalThis.AudioContext=function(){const c=new K;c.an=c.createAnalyser();c.an.fftSize=2048;c.br='';c.nr=all.length;all.push(c);if(PHONE)sp.call(c);
   // on this phone a new one starts only with a touch. Until the page was away everything is as usual
   Object.defineProperty(c,'state',{get(){return c.br&&!c.cl?/frozen|dead/.test(c.br)?'running':'interrupted':st.call(c)}});
   c.resume=()=>{if(c.br==='dead'||c.br==='gone')return new Promise(()=>{});if(c.br==='asleep'){if(!tap())return new Promise(()=>{});c.br=''}if(c.br==='frozen'){if(!c.off)return Promise.resolve();c.br=''}if(PHONE&&c.nr&&!tap()&&st.call(c)!=='running')return new Promise(()=>{});return rs.call(c)};
   c.suspend=()=>{c.off=1;return sp.call(c)};const cl=c.close;c.close=()=>{c.cl=1;return cl.call(c)};return c};
  let tp=-9e9;for(const n of['pointerup','click'])addEventListener(n,()=>{tp=performance.now()},true);const tap=()=>performance.now()-tp<250;
  let hid=false;Object.defineProperty(document,'hidden',{get:()=>hid});Object.defineProperty(document,'visibilityState',{get:()=>hid?'hidden':'visible'});
  globalThis.leave=()=>{hid=true;document.dispatchEvent(new Event('visibilitychange'))};globalThis.comeback=m=>{hid=false;PHONE=1;for(const c of all)if(m!=='ok'){c.br=m;c.off=0;sp.call(c)}document.dispatchEvent(new Event('visibilitychange'))};
  // how loud it is right now, all of them together
  globalThis.loud=async(ms=900)=>{let q=0;const f=new Float32Array(2048),t=performance.now();while(performance.now()-t<ms){for(const c of all)if(st.call(c)==='running'){c.an.getFloatTimeDomainData(f);for(const x of f)q=Math.max(q,Math.abs(x))}await new Promise(r=>setTimeout(r,60))}return+q.toFixed(3)}});
 await p.goto(`http://localhost:${s.address().port}/`);await p.waitForFunction(()=>document.querySelector('#load').classList.contains('off'),null,{timeout:60000,polling:200});await wait(500);
 if(what==='menu')await p.mouse.click(+w/2,+h*.45);else await p.locator('#card .go button').nth(what==='watch'?1:0).click();await wait(5000);
 const at=()=>p.evaluate(()=>({n:CTX.filter(c=>!c.cl).length,made:CTX.length,ear:!!document.querySelector('#ear:not([hidden])')}));
 const L0=await p.evaluate(()=>loud(1500));await p.evaluate(()=>leave());await wait(2500);const L1=await p.evaluate(()=>loud(500));await p.evaluate(m=>comeback(m),mode);await wait(3500);const L2=await p.evaluate(()=>loud(1500)),a2=await at();
 if(what==='watch'&&a2.ear)await p.screenshot({path:`/tmp/s/ear-${w}-${mode}.jpg`,type:'jpeg'});
 // a tap on the picture
 let L3='-',a3={};if(!(L2>.01)){await p.mouse.click(+w*.5,+h*.35);await wait(1500);L3=await p.evaluate(()=>loud(1500));a3=await at()}const watching=await p.evaluate(()=>document.querySelector('#btns').hidden);
 // the Sound button, off and on
 await p.locator('#sound').click();await wait(1600);const L4=await p.evaluate(()=>loud(500));await p.locator('#sound').click();await wait(1500);const L5=await p.evaluate(()=>loud(1500)),a5=await at();
 const okay=L0>.01&&L1<.01&&(L2>.01||L3>.01)&&L5>.01;if(!okay)bad++;console.log((okay?'ok  ':'BAD ')+[what,w,mode].join(' ').padEnd(20),'before',L0,'| away',L1,'| back',L2,'| after a tap',L3,'| sound off',L4,'on',L5,'|',JSON.stringify(a2),a3.ear??'','left',a5.n,what==='watch'?'still watching '+watching:'');await p.context().close()}
console.log(bad?bad+' BAD':'all fine');await b.close();s.close();
