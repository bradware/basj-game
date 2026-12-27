// The guys' own voices: one recording per bubble. Off while VOICES in level.js is 0. A bubble without a recording is silent and keeps its normal timing.
import {A} from './sound.js';import {VOICES,PREVIEW,RYAN_TALKS} from './level.js';
const DIR='vo/',LOUD=[.92,.5],KEEP=14,key=s=>typeof s==='string'?s:s[0];
let index=null,wait=null;const pack={},ready=new Map,live=[null,null],buf=new Uint8Array(512);
const get_=(u,f)=>fetch(DIR+u).then(r=>{if(!r.ok)throw Error(DIR+u);return r[f]()}),grab=(u,f)=>get_(u,f).catch(()=>new Promise(r=>setTimeout(r,1500)).then(()=>get_(u,f)));
const on=()=>VOICES&&index&&A.voice&&A.ctx?.state==='running';
const saved=()=>{try{const n=+(localStorage.getItem('basj-ryan')??RYAN_TALKS);return n>=0&&n<3?n:RYAN_TALKS}catch{return RYAN_TALKS}};
// one line cut out of his pack and unpacked; the last few stay in memory
const cut=(who,s)=>{const k=who+'|'+key(s),l=index?.[who]?.l[key(s)],p=pack[who];if(!l||!p)return null;let r=ready.get(k);if(r)ready.delete(k);else r=A.ctx.decodeAudioData(p.slice(l[0],l[1])).catch(()=>null);ready.set(k,r);if(ready.size>KEEP)ready.delete(ready.keys().next().value);return r};
export const VO={
  // when Ryan is heard, see RYAN_TALKS. The game says who may talk right now
  ryan:PREVIEW?saved():RYAN_TALKS,may:()=>true,
  turn(){VO.ryan=(VO.ryan+1)%3;try{localStorage.setItem('basj-ryan',VO.ryan)}catch{}for(const h of live)if(h&&!VO.may(h.who))VO.stop(h.ch)},
  // the list first, then one guy at a time, in the order you meet them. Ryan is last, unless he is heard before the fight
  load(){if(!VOICES||wait)return wait;return wait=(async()=>{index=await grab('index.json','json');VO.found?.();const left=Object.keys(index);while(left.length){const w=left.splice(VO.ryan?Math.max(0,left.indexOf('vid')):0,1)[0];pack[w]=await grab(index[w].f,'arrayBuffer').catch(()=>null)}})().catch(e=>{wait=null;console.warn('voices',e)})},
  // ch 0 is the conversation, ch 1 is the boys yelling at the fight. Gives back how long it takes, or nothing if there is no recording
  say(who,s,ch=0){VO.stop(ch);if(!on()||!VO.may(who))return null;const r=cut(who,s);if(!r)return null;const h=live[ch]={len:index[who].l[key(s)][2],ch,who};
    r.then(b=>{if(!b||live[ch]!==h)return;const C=A.ctx,n=h.n=C.createBufferSource(),g=h.g=C.createGain(),m=h.m=C.createAnalyser();m.fftSize=512;n.buffer=b;g.gain.value=LOUD[ch];n.connect(m);m.connect(g);g.connect(C.destination);n.onended=()=>{h.over=1;if(live[ch]===h){live[ch]=null;if(!ch){A.talk=0;A.level()}}};n.start()});if(!ch){A.talk=1;A.level()}return h},
  has:(who,s)=>!!(on()&&VO.may(who)&&pack[who]&&index[who]?.l[key(s)]),
  // get the next line ready so it starts on time
  next(who,s){if(on()&&VO.may(who))cut(who,s)},
  // is there sound coming out right now? moves his mouth
  loud(h){if(!h?.m||h.over)return 0;h.m.getByteTimeDomainData(buf);let q=0;for(const x of buf)q=Math.max(q,Math.abs(x-128));return q>7?1:0},
  stop(ch=0){const h=live[ch];if(!h)return;live[ch]=null;if(!ch){A.talk=0;A.level()}if(h.n){const t=A.ctx.currentTime;h.g.gain.setTargetAtTime(0,t,.015);try{h.n.stop(t+.08)}catch{}}},
  // whatever is not being said any more goes quiet
  hold(h){if(live[0]&&live[0]!==h)VO.stop(0)}};
