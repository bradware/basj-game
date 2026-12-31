// ---------------------------------------------------------------------------------------------
// VOICES. They all live in the folder assets/voices/, next to this file, named after who talks.
//
//   index.json      the list: which file, and which part of it, belongs to which speech bubble
//   Anthony         anthony-1.mp3 to 6
//   Lachie          lachie-1.mp3 to 5
//   Rei             rei-1.mp3 to 5
//   Banjo Guy       banjo-guy-1.mp3 to 2
//   Doug            doug-1.mp3 to 7
//   Trevor          trevor-1.mp3 to 6
//   Ryan            ryan-1.mp3 to 5
//
// Tripp and Brad have no recordings. Ryan is the camera man, his voice is made up.
// Each file holds many lines in a row, the ones you hear first at the front.
//
// The others are the voices of real people, so all of them are only in this repo while it is private.
// The game also runs without them, with speech bubbles only.
// ---------------------------------------------------------------------------------------------
// The guys' own voices: one recording per bubble. Off while VOICES in level.js is 0. A bubble without a recording is silent and keeps its normal timing.
import {A} from './sound.js';import {later,again} from './line.js';import {VOICES,RYAN_TALKS,BRAD_TALKS,CREW} from './level.js';
const DIR='assets/voices/',LOUD=[.92,.5],KEEP=14,key=s=>typeof s==='string'?s:s[0];
let index=null,list=null,wait=null;const pack={},ready=new Map,live=[null,null],buf=new Uint8Array(512);
const get_=(u,f,cache='default')=>fetch(DIR+u,{cache}).then(r=>{if(!r.ok)throw Error(DIR+u);return r[f]()}),grab=(u,f,c)=>get_(u,f,c).catch(()=>new Promise(r=>setTimeout(r,1500)).then(()=>get_(u,f,c)));
// a guy's recordings come in a few files, what he says first at the front, and a line can be used as soon as its part is there.
// p: from byte, to byte, how far it is. k: when it is needed (see line.js), or nothing for right now
const part=(w,i,k)=>{const q=index[w],P=pack[w]??={b:new Uint8Array(Math.max(...Object.values(q.l).map(l=>l[1]))),p:[]};if(P.p[i]&&!P.p[i].bad)return;const[f,s]=q.f[i],e=q.f[i+1]?.[1]??P.b.length,p=P.p[i]??=[s,e,s];p.bad=0;
  const get=async cache=>{const r=await fetch(DIR+f,{cache});if(!r.ok)throw Error(DIR+f);let n=s;const add=v=>{if(n+v.length>e)throw Error('old file');P.b.set(v,n);n+=v.length;p[2]=Math.max(p[2],n)};
    if(r.body?.getReader){const d=r.body.getReader();for(;;){const{done,value}=await d.read();if(done)break;add(value)}}else add(new Uint8Array(await r.arrayBuffer()));if(n!==e)throw Error('not the whole file')},
    all=()=>get('default').catch(()=>new Promise(r=>setTimeout(r,1500)).then(()=>get('reload')));
  /* no connection: again when there is one */return(k==null?all():later(k,all)).catch(e=>{console.warn('voices',e);p.bad=1;again().then(()=>part(w,i,k??0))})},
  here=(w,l)=>!!l&&!!pack[w]?.p.some(p=>p&&p[0]<=l[0]&&p[2]>=l[1]);
const on=()=>VOICES&&index&&A.voice&&A.ctx?.state==='running';
// one line cut out of his pack and unpacked; the last few stay in memory
const cut=(who,s)=>{const k=who+'|'+key(s),l=index?.[who]?.l[key(s)],p=pack[who];if(!here(who,l))return null;let r=ready.get(k);if(r)ready.delete(k);else r=A.ctx.decodeAudioData(p.b.slice(l[0],l[1]).buffer).catch(()=>null);ready.set(k,r);if(ready.size>KEEP)ready.delete(ready.keys().next().value);return r};
const start=(h,b,at=0)=>{const C=A.ctx,ch=h.ch,n=h.n=C.createBufferSource(),g=h.g=C.createGain(),m=h.m=C.createAnalyser();m.fftSize=512;h.b=b;h.at=C.currentTime-at;n.buffer=b;g.gain.value=LOUD[ch];n.connect(m);m.connect(g);g.connect(C.destination);n.onended=()=>{h.over=1;if(live[ch]===h){live[ch]=null;if(!ch){A.talk=0;A.level()}}};n.start(0,at)};
// the sound had to be made new (see sound.js): whoever was talking goes on in the middle of his word. t: the old clock
A.fresh=t=>{ready.clear();for(const h of[...live]){if(!h)continue;const at=h.b?t-h.at:0;if(h.n)h.n.onended=null;if(h.b&&at<h.b.duration-.1)start(h,h.b,Math.max(0,at));else{h.over=1;live[h.ch]=null;if(!h.ch){A.talk=0;A.level()}}}};
export const VO={
  on,
  // who may talk
  may:w=>w!=='bra'||!!BRAD_TALKS,
  // the list and the opening joke, while the start screen is up
  first(){if(!VOICES)return null;return list??=(async()=>{index=await grab('index.json','json','no-cache');VO.found?.();if(RYAN_TALKS)part('vid',0)})().catch(e=>{list=null;throw e})},
  // then each guy's a little before you get to him, in the same line as his pictures. Ryan's are spread over the walk, or come last if he isn't heard before the fight
  load(){if(!VOICES||wait)return wait;return wait=(async()=>{await VO.first();await Promise.all(Object.keys(index).filter(VO.may).flatMap(w=>index[w].f.map((_,i)=>part(w,i,w==='vid'?RYAN_TALKS?i*8-6:50+i:(CREW.find(c=>c.n===w)?.x??9)-5.4+i*1.5))))})().catch(e=>{wait=null;console.warn('voices',e);again().then(()=>VO.load())})},
  // ch 0 is the conversation, ch 1 is the boys yelling at the fight. Gives back how long it takes, or nothing if there is no recording
  say(who,s,ch=0){VO.stop(ch);if(!on()||!VO.may(who))return null;const r=cut(who,s);if(!r)return null;const h=live[ch]={len:index[who].l[key(s)][2],ch,who};
    r.then(b=>{if(live[ch]!==h)return;if(b)start(h,b);else{h.over=1;live[ch]=null;if(!ch){A.talk=0;A.level()}}});if(!ch){A.talk=1;A.level()}return h},
  has:(who,s)=>!!(on()&&VO.may(who)&&here(who,index[who]?.l[key(s)])),
  // get the next line ready so it starts on time
  next(who,s){if(on()&&VO.may(who))cut(who,s)},
  // is there sound coming out right now? moves his mouth
  loud(h){if(!h?.m||h.over)return 0;h.m.getByteTimeDomainData(buf);let q=0;for(const x of buf)q=Math.max(q,Math.abs(x-128));return q>7?1:0},
  stop(ch=0){const h=live[ch];if(!h)return;live[ch]=null;if(!ch){A.talk=0;A.level()}if(h.n){const t=A.ctx.currentTime;h.g.gain.setTargetAtTime(0,t,.015);try{h.n.stop(t+.08)}catch{}}},
  // still talking?
  busy:h=>live[h?.ch]===h&&!!h&&!h.over,
  // whatever is not being said any more goes quiet
  hold(h){if(live[0]&&live[0]!==h)VO.stop(0)}};
