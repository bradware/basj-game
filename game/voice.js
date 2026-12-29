// ---------------------------------------------------------------------------------------------
// VOICES. They all live in the folder vo/, next to this file.
//
// None of them are in this repo, because they are made from the voices of real people.
// Without them the game runs the same, with speech bubbles only. The website uses these files:
//   vo/index.json   the list: which file, and which part of it, belongs to which speech bubble
//   Anthony         ant1-c14548.mp3  ant2-d9f80a.mp3  ant3-ecd2f0.mp3
//                   ant4-d58176.mp3  ant5-aa1587.mp3  ant6-674ad1.mp3
//   Lachie          lac1-a340d8.mp3  lac2-5c03e0.mp3  lac3-786815.mp3
//                   lac4-fbd78c.mp3  lac5-f97919.mp3
//   Rei             rei1-e7ff2c.mp3  rei2-f27284.mp3  rei3-402e4d.mp3
//                   rei4-13390b.mp3  rei5-36ab69.mp3
//   Banjo Guy       ban1-9b54b2.mp3  ban2-b5de9c.mp3
//   Doug            dou1-40a207.mp3  dou2-9f88aa.mp3  dou3-4cf585.mp3
//                   dou4-35511e.mp3  dou5-5faf2d.mp3  dou6-736683.mp3
//                   dou7-04a11f.mp3
//   Trevor          tre1-4df21f.mp3  tre2-979d5b.mp3  tre3-2e8f97.mp3
//                   tre4-36f4d3.mp3  tre5-25b803.mp3
//   the camera man  vid1-6278fc.mp3  vid2-fc1a1e.mp3  vid3-07a610.mp3
//                   vid4-025156.mp3  vid5-55fef6.mp3
// Tripp and Brad have no recordings.
//
// Each file holds many lines in a row, the ones you hear first at the front. The letters after
// the dash change whenever a recording does, so that browsers never play an old one.
// ---------------------------------------------------------------------------------------------
// The guys' own voices: one recording per bubble. Off while VOICES in level.js is 0. A bubble without a recording is silent and keeps its normal timing.
import {A} from './sound.js';import {later} from './line.js';import {VOICES,RYAN_TALKS,BRAD_TALKS,CREW} from './level.js';
const DIR='vo/',LOUD=[.92,.5],KEEP=14,key=s=>typeof s==='string'?s:s[0];
let index=null,list=null,wait=null;const pack={},ready=new Map,live=[null,null],buf=new Uint8Array(512);
const get_=(u,f,cache='default')=>fetch(DIR+u,{cache}).then(r=>{if(!r.ok)throw Error(DIR+u);return r[f]()}),grab=(u,f,c)=>get_(u,f,c).catch(()=>new Promise(r=>setTimeout(r,1500)).then(()=>get_(u,f,c)));
// a guy's recordings come in a few files, what he says first at the front, and a line can be used as soon as its part is there.
// p: from byte, to byte, how far it is. k: when it is needed (see line.js), or nothing for right now
const part=(w,i,k)=>{const q=index[w],P=pack[w]??={b:new Uint8Array(Math.max(...Object.values(q.l).map(l=>l[1]))),p:[]};if(P.p[i])return;const[f,s]=q.f[i],e=q.f[i+1]?.[1]??P.b.length,p=P.p[i]=[s,e,s];
  const get=async cache=>{const r=await fetch(DIR+f,{cache});if(!r.ok)throw Error(DIR+f);let n=s;const add=v=>{if(n+v.length>e)throw Error('old file');P.b.set(v,n);n+=v.length;p[2]=Math.max(p[2],n)};
    if(r.body?.getReader){const d=r.body.getReader();for(;;){const{done,value}=await d.read();if(done)break;add(value)}}else add(new Uint8Array(await r.arrayBuffer()));if(n!==e)throw Error('not the whole file')},
    all=()=>get('default').catch(()=>new Promise(r=>setTimeout(r,1500)).then(()=>get('reload')));
  return(k==null?all():later(k,all)).catch(e=>console.warn('voices',e))},
  here=(w,l)=>!!l&&!!pack[w]?.p.some(p=>p&&p[0]<=l[0]&&p[2]>=l[1]);
const on=()=>VOICES&&index&&A.voice&&A.ctx?.state==='running';
// one line cut out of his pack and unpacked; the last few stay in memory
const cut=(who,s)=>{const k=who+'|'+key(s),l=index?.[who]?.l[key(s)],p=pack[who];if(!here(who,l))return null;let r=ready.get(k);if(r)ready.delete(k);else r=A.ctx.decodeAudioData(p.b.slice(l[0],l[1]).buffer).catch(()=>null);ready.set(k,r);if(ready.size>KEEP)ready.delete(ready.keys().next().value);return r};
export const VO={
  on,
  // who may talk
  may:w=>w!=='bra'||!!BRAD_TALKS,
  // the list and the opening joke, while the start screen is up
  first(){if(!VOICES)return null;return list??=(async()=>{index=await grab('index.json','json','no-cache');VO.found?.();if(RYAN_TALKS)part('vid',0)})().catch(e=>{list=null;throw e})},
  // then each guy's a little before you get to him, in the same line as his pictures. Ryan's are spread over the walk, or come last if he isn't heard before the fight
  load(){if(!VOICES||wait)return wait;return wait=(async()=>{await VO.first();await Promise.all(Object.keys(index).filter(VO.may).flatMap(w=>index[w].f.map((_,i)=>part(w,i,w==='vid'?RYAN_TALKS?i*8-6:50+i:(CREW.find(c=>c.n===w)?.x??9)-5.4+i*1.5))))})().catch(e=>{wait=null;console.warn('voices',e)})},
  // ch 0 is the conversation, ch 1 is the boys yelling at the fight. Gives back how long it takes, or nothing if there is no recording
  say(who,s,ch=0){VO.stop(ch);if(!on()||!VO.may(who))return null;const r=cut(who,s);if(!r)return null;const h=live[ch]={len:index[who].l[key(s)][2],ch,who};
    r.then(b=>{if(!b||live[ch]!==h)return;const C=A.ctx,n=h.n=C.createBufferSource(),g=h.g=C.createGain(),m=h.m=C.createAnalyser();m.fftSize=512;n.buffer=b;g.gain.value=LOUD[ch];n.connect(m);m.connect(g);g.connect(C.destination);n.onended=()=>{h.over=1;if(live[ch]===h){live[ch]=null;if(!ch){A.talk=0;A.level()}}};n.start()});if(!ch){A.talk=1;A.level()}return h},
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
