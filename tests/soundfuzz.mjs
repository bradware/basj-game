// The real page, sound measured where it leaves the page, on a pretend iPhone (a new sound needs a tap) or a computer: random switching, leaving and coming back
// with every way the sound can break, calls, no connection, home and in again. After each step: is there music when the button says so, silence when it doesn't,
// are both buttons right. soundfuzz.mjs dir phone|desk seed steps
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import http from 'http';import fs from 'fs';import path from 'path';
const [,,dir,kind='phone',seed='1',steps='30']=process.argv,D='/home/user/build/'+dir+'/',M={'.html':'text/html','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.mp3':'audio/mpeg'};
let sd=+seed*7919+13;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,pick=a=>a[rnd()*a.length|0],phone=kind==='phone',w=phone?390:1000,h=664;
const s=http.createServer((q,r)=>{const f=D+(decodeURIComponent(q.url.split('?')[0]).slice(1)||'index.html');fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':M[path.extname(f)]||'application/octet-stream','cache-control':rnd()<.5?'no-store':'max-age=9'});r.end(b)})}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),wait=t=>new Promise(r=>setTimeout(r,t)),
 cx=await b.newContext({viewport:{width:w,height:h},...(phone?{hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'}:{})}),p=await cx.newPage();let bad=0;p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});
await p.addInitScript(phone=>{const K=AudioContext,all=globalThis.CTX=[],cn=AudioNode.prototype.connect,P=K.prototype,rs=P.resume,sp=P.suspend,st=Object.getOwnPropertyDescriptor(BaseAudioContext.prototype,'state').get;
 AudioNode.prototype.connect=function(d,...a){const c=this.context;if(d===c.destination)return cn.call(this,this instanceof DynamicsCompressorNode?c.am:c.av);return cn.call(this,d,...a)};
 globalThis.AudioContext=function(){const c=new K;for(const k of['am','av']){const a=c[k]=c.createAnalyser();a.fftSize=2048}c.br='';all.push(c);c.fresh=phone;if(phone)sp.call(c);
  Object.defineProperty(c,'state',{get(){return c.cl?'closed':/frozen|dead/.test(c.br)?'running':/asleep|gone/.test(c.br)?'interrupted':st.call(c)}});
  c.resume=()=>{const no=()=>new Promise(()=>{});if(c.br==='dead'||c.br==='gone')return no();if(c.br==='asleep'){if(!tap())return no();c.br=''}if(c.br==='frozen'){if(!c.off)return Promise.resolve();c.br=''}if(c.fresh&&!tap())return no();c.fresh=0;return rs.call(c)};
  c.suspend=()=>{c.off=1;return sp.call(c)};const cl=c.close;c.close=()=>{c.cl=1;return cl.call(c)};return c};
 let tp=-9e9;for(const n of['pointerup','click','keydown'])addEventListener(n,()=>{tp=performance.now()},true);const tap=()=>performance.now()-tp<250;
 let hid=false;Object.defineProperty(document,'hidden',{get:()=>hid});Object.defineProperty(document,'visibilityState',{get:()=>hid?'hidden':'visible'});const say=()=>document.dispatchEvent(new Event('visibilitychange'));
 globalThis.hide=()=>{hid=true;say()};globalThis.brk=m=>{for(const c of all)if(!c.cl&&m!=='ok'){c.br=m;c.off=0;if(m!=='mute')sp.call(c);c.dispatchEvent(new Event('statechange'))}};globalThis.unhide=m=>{hid=false;brk(m);say()};
 // how loud: music and effects, voices
 globalThis.loud=async(ms,till)=>{let m=0,v=0;const f=new Float32Array(2048),t=performance.now(),L=a=>{a.getFloatTimeDomainData(f);let q=0;for(const x of f)q=Math.max(q,Math.abs(x));return q};
  while(performance.now()-t<ms&&!(till&&(till==='v'?v:m)>.004)){for(const c of all)if(!c.cl&&st.call(c)==='running'&&c.br!=='mute'){m=Math.max(m,L(c.am));v=Math.max(v,L(c.av))}await new Promise(r=>setTimeout(r,50))}return[+m.toFixed(4),+v.toFixed(4)]}},phone);
await p.goto(`http://localhost:${s.address().port}/`);await p.waitForFunction(()=>document.querySelector('#load').classList.contains('off'),null,{timeout:60000,polling:200});
const st=()=>p.evaluate(async()=>{const{A}=await import('./sound.js'),B=q=>{const b=document.querySelector(q);return b&&!b.hidden?[b.getAttribute('aria-pressed')==='true',b.classList.contains('wait')]:null};return{m:A.music,x:A.sfx,v:A.voice,al:A.alive,S:B('#sound'),V:B('#voice'),n:CTX.length,open:CTX.filter(c=>!c.cl).length,menu:document.body.classList.contains('menu'),watch:document.querySelector('#btns').hidden,ear:!document.querySelector('#ear')?.hidden}});
const log=[],tapAt=(x,y)=>phone?p.touchscreen.tap(x,y):p.mouse.click(x,y),press=async q=>{const r=await p.evaluate(q=>{const b=document.querySelector(q);if(!b||b.hidden)return null;const r=b.getBoundingClientRect();return r.width?[r.x+r.width/2,r.y+r.height/2]:null},q);if(r)await tapAt(...r);return!!r};
let was=await st();if(phone&&was.S[1]!==true)console.log('note: before the first tap the button does not say that it waits',JSON.stringify(was));
let need=1,off=0;const T0=Date.now();
const check=async(what,wantTap)=>{await wait(1500);let a=await st();if(wantTap||!a.al){if(!wantTap)what+=' (no sound by itself, a tap)';await tapAt(w*.5,h*.42);await wait(2200);a=await st()}
 const e=[];if(a.m!==a.x)e.push('music and effects differ');if(a.S[0]!==a.m)e.push('Sound button wrong');if(a.V&&a.V[0]!==a.v)e.push('Voices button wrong');if(!a.al)e.push('not alive');if(a.S[1]||a.V?.[1])e.push('button still waits');if(a.open!==1)e.push(a.open+' sounds open');
 // effects like 'pop' die away first
 let L=await p.evaluate(m=>loud(m?3500:900,m?'m':0),a.m);if(a.m&&L[0]<.004)e.push('NO MUSIC '+L[0]);if(!a.m&&L[0]>.0009){await wait(700);L=await p.evaluate(()=>loud(700));if(L[0]>.0009)e.push('music though off '+L[0])}
 const now=await st();if(!now.v){const q=await p.evaluate(()=>loud(700));if(q[1]>.0009)e.push('voices though off '+q[1])}else if(now.watch&&!now.menu&&!off&&!wantTap){const q=await p.evaluate(()=>loud(14000,'v'));if(q[1]<.004)e.push('NO VOICE in 14 s')}
 if(e.length)bad++;log.push(what);console.log((e.length?'BAD ':'ok  ')+what.padEnd(34),JSON.stringify([a.m?'S':'-',a.v?'V':'-',L,a.n]),e.join(', '))};
const start=async i=>{await p.locator('#card .go button').nth(i).click();await wait(600)};
for(let i=0;i<+steps;i++){const a=await st(),r=rnd();
 if(a.menu&&r<.5||i===0&&r<.7){const k=pick([0,1,1,2]),n=await p.locator('#card .go button').count();await start(Math.min(k,n-1));await check(['Play','Watch it','To the fight'][Math.min(k,n-1)]);continue}
 if(r<.2){const o=a.m,cold=!a.al;await press('#sound');await wait(200);const z=await st();if(!cold&&z.m===o&&!(a.menu)){bad++;console.log('BAD  one tap on Sound did nothing')}await check('Sound')}
 else if(r<.32){await press('#voice');await check('Voices')}
 else if(r<.38){for(let k=0,n=2+(rnd()*5|0);k<n;k++){await press(pick(['#sound','#voice']));await wait(60+rnd()*250)}await check('many quick taps')}
 else if(r<.72){const m=pick(['ok','ok','frozen','dead','asleep','gone',...(phone?['mute']:[])]);await p.evaluate(()=>hide());await wait(200+rnd()*2500);const L=await p.evaluate(()=>loud(300));if(L[0]>.0009&&!a.al){}else if(L[0]>.002){bad++;console.log('BAD  sound while away',L)}await p.evaluate(m=>unhide(m),m);if(rnd()<.35){await wait(rnd()*1500);await press('#sound');await check('away, '+m+', Sound at once',m==='mute')}else{await wait(3500);await check('away, '+m,m==='mute')}}
 else if(r<.8){const m=pick(['asleep','frozen','dead']);await p.evaluate(m=>brk(m),m);await wait(3500);await check('call, '+m)}
 else if(r<.9){off=!off;await cx.setOffline(off);await check(off?'no connection':'connection back')}
 else{const back=await p.evaluate(()=>{const b=document.querySelector('#over');return!!b&&!b.hidden&&b.getBoundingClientRect().width>0});if(back&&!off){await press('#over button, #over');await wait(600);await p.waitForFunction(()=>document.querySelector('#load').classList.contains('off'),null,{timeout:30000,polling:200}).catch(()=>{});await check('Back')}else await check('nothing')}}
console.log(dir,kind,'seed',seed,log.length,'steps',((Date.now()-T0)/1000).toFixed(0)+' s',bad?bad+' BAD':'all fine');await b.close();s.close();process.exit(0);
