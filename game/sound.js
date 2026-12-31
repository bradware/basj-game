// ---------------------------------------------------------------------------------------------
// SONGS AND SOUND EFFECTS. They all live in the folder assets/, next to this file.
//
// assets/songs/
//   song-1.mp3    plays first, from the start screen on
//   song-2.mp3    plays second, then song-1 again, until the last fight
//   fight.mp3     the last fight
//   win.mp3       when you win the fight, and again on the win screen
//   luxury.mp3    the jet
// assets/sounds/
//   the short ones: kicks, cheers, the banjo, the ferry and so on, see REC below
//
// song-1 and song-2 belong to other people, so they are only in this repo while it is private.
// The game also runs without them, there is just no music until the last fight. Two mp3s of your
// own under those names work too. Everything else was made for the game.
// ---------------------------------------------------------------------------------------------
// Music from the movie and small sound effects made on the spot. Most browsers keep it all silent until the first tap or key.
// 'playback' below: an iPhone with its ring switch on silent mutes sound made this way, unless the page says that it plays media, like a video.
import {later,again} from './line.js';const SOON=/kick|down|whip/;
let C=null,out,mus,fx,src=null,bufs={},cur=0,playing=false,token=0;const LIST=['assets/songs/song-1.mp3','assets/songs/song-2.mp3'];
// tunes made for the game: file, where the loop starts and ends in seconds. And what plays if one can't be loaded
const OWN={fight:['assets/songs/fight.mp3',.154,38.554],win:['assets/songs/win.mp3',.154,32.154],lux:['assets/songs/luxury.mp3',.154,21.0236]},OLD={fight:0,win:1};
// recorded effects: files (one is picked, never the same twice in a row) and how loud. Until they are loaded the ones made on the spot below do the job
const REC={kick:[['kick1','kick2','kick3','kick4'],.95],ko:[['ko'],1.1],down:[['fall'],.9],whip:[['whoosh'],.7],crowd:[['cheer'],.8],hooray:[['cheer'],.30],kiss:[['kiss'],.9],clang:[['pan'],.85],bwong:[['twang'],1],jet:[['jet'],.75],touchdown:[['touchdown'],.8],scratch:[['scratch'],.75],ferry:[['ferry'],.75],gull:[['gull'],.9]},rec={},prev={};let hush=0;
// A phone that was away can hand the sound back broken: it says that it runs while its clock stands still, or it never starts again, and no tap helps.
// So somebody looks at that clock. First ask again, then off and on, then throw it away for a new one, and the music goes on where it was.
// lived: this one has made sound. sick: how many looks in a row it stood still. was, quiet: the same for the whole visit. away: the page was gone since it was made.
// tapped: the player has touched something, from then on there has to be sound. redo: how many new ones didn't help either
const got={};let now=null,lived=0,sick=0,clock=-1,was=0,quiet=0,away=0,asked=0,fast=0,lk=0,born=0,tapped=0,redo=0,off=0,trial=null;const TEST=location.search.includes('test'),NOW=()=>performance.now(),
  // an iPhone or iPad
  IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1,
  go=()=>{if(C&&C.state!=='running'&&!document.hidden)try{C.resume()?.catch?.(()=>{})}catch{}},rest=()=>{try{C?.suspend()?.catch?.(()=>{})}catch{}},
  // can there be sound right now? The buttons show it
  tell=()=>{if(document.hidden)return;const v=!!C&&(!!A.nt||C.state==='running'&&quiet<2&&sick<2);if(v!==A.alive){A.alive=v;A.show?.()}},
  K=window.AudioContext||window.webkitAudioContext,
  // n: one that is already there
  make=n=>{if(!K)return;try{navigator.audioSession.type='playback'}catch{}try{C=n||new K}catch{C=null;return}const c=C;out=C.createDynamicsCompressor();out.connect(C.destination);mus=C.createGain();mus.gain.value=0;mus.connect(out);fx=C.createGain();fx.gain.value=A.sfx?.9:0;fx.connect(out);lived=sick=away=asked=0;clock=-1;born=NOW();
    c.addEventListener?.('statechange',()=>{if(c!==C)return;fast=Math.max(fast,4);tell();if(!document.hidden)soon()});soon()},
  renew=c=>{const o=C,t=o.currentTime,f=o.onstatechange,n=now,p=playing,low=A.low;o.onstatechange=null;if(src)src.onended=null;try{o.close()?.catch?.(()=>{})}catch{}make(c);if(!C)return;fast=8;C.onstatechange=f;nb=null;for(const u in bufs)if(!got[u])delete bufs[u];if(A.ready){A.ready=0;A.prep()}
    if(p&&n){const at=src?Math.max(0,t-A.t0):0;src=null;n.q?A.cue(n.q,at):A.play(cur,low,at)}else src=null;A.fresh?.(t);A.level();go();tell()},
  // the same, but the old one plays until the new one runs, and stays if that doesn't happen
  swap=()=>{if(trial)return;let c;try{c=trial=new K}catch{return}const f=()=>{if(trial!==c||c.state!=='running')return;trial=null;c.removeEventListener('statechange',f);renew(c)};c.addEventListener('statechange',f);try{c.resume()?.then?.(f,()=>{})}catch{}
    setTimeout(()=>{if(trial!==c)return;trial=null;try{c.close()?.catch?.(()=>{})}catch{}},1200)},
  goal=()=>A.music?(A.talk?.07:A.duck?.15:A.low?.23:.32):0,
  soon=()=>{clearTimeout(lk);if(!TEST)lk=setTimeout(look,fast>0?300:1000)},
  look=()=>{if(!C||document.hidden)return;fast--;const t=C.currentTime,run=C.state==='running',ok=run&&t>clock&&clock>=0,first=run&&clock<0;clock=t;if(!A.nt&&!first){if(ok){lived=was=1;sick=quiet=asked=redo=0;
        // the song is over and nobody said so, or the volume isn't what the button says
        if(src&&!src.loop&&t-A.t0>src.buffer.duration+1.5){const f=src.onended;src.onended=null;src=null;f?.()}
        off=Math.abs(mus.gain.value-goal())>.03||Math.abs(fx.gain.value-(A.sfx?.9:0))>.05?off+1:0;if(off>3){off=0;for(const g of[mus,fx])g.gain.cancelScheduledValues(0);A.level()}}
      else if(was||tapped){quiet++;if(lived){sick++;if(sick===2&&C.state==='running'||sick===5){const c=C;rest();setTimeout(()=>{if(c===C&&!A.nt&&!document.hidden)try{c.resume()?.catch?.(()=>{})}catch{}},200)}else if(sick>7&&C.state==='running'){renew();return}}
        else if(C.state==='running'&&redo<6&&NOW()-born>4000*2**redo){redo++;renew();return}if(quiet<90||quiet%5===0)go()}
      const n=quiet>4&&(A.music||A.voice);if(n!==A.need){A.need=n;A.asks?.(n)}}tell();soon()},
  back=()=>{if(!C||document.hidden)return;clock=-1;fast=14;go();soon()};
// music and sfx: the Sound button. voice: the Voices button. Always on when the page opens. alive: see tell
export const A={music:true,sfx:true,voice:true,alive:false,get ctx(){return C},get heard(){return src&&C?.state==='running'?C.currentTime-A.t0:0},
  // tap: somebody has just touched something, 2: and it counts as a tap or a key. Only then may an iPhone start a new one. It gets one with the first tap after the page was away
  // in any case, because its old one can be silent there although it looks fine
  need:false,wake(tap){if(!C){make();if(!C)return}else if(tap&&!document.hidden&&NOW()-born>1500&&(quiet>2||C.state!=='running'&&asked&&NOW()-asked>1500))renew();else if(tap>1&&IOS&&away&&!TEST&&!document.hidden&&C.state==='running')swap();if(tap&&C){if(tap>1)tapped=1;if(C.state!=='running')asked||=NOW()}go()},
  get(u){return bufs[u]??=(got[u]=0,fetch(u)).then(r=>{if(!r.ok)throw Error(u);return r.arrayBuffer()}).then(b=>C.decodeAudioData(b)).then(b=>{got[u]=1;return b}).catch(e=>{delete bufs[u];throw e})},
  // the effects are small: all of them, as soon as there is sound. The songs for the ending come when the ending is near
  prep(){if(!C||A.ready)return;A.ready=1;const one=(k,n)=>{if(!rec[n])later(SOON.test(k)?1.2:20,()=>A.get(`assets/sounds/${n}.mp3`)).then(b=>rec[n]=b).catch(e=>{console.warn('sound',e);again().then(()=>one(k,n))})};for(const k in REC)for(const n of REC[k][0])one(k,n)},
  songs(){if(C)for(const k in OWN)A.get(OWN[k][0]).catch(()=>{delete bufs[OWN[k][0]]})},
  // the start screen: the same songs, quietly. They begin by themselves where the browser allows it, otherwise with the first tap or key
  menu(){if(!A.music){A.low=1;return}A.play(0,1);if(document.hidden)C?.suspend()?.catch?.(()=>{})},
  // The first song, then the second, then round again. Started right after the start screen came on, the song just gets louder
  async play(from=0,low=0,at=0){A.wake();if(!C)return;if(!low){A.prep();if(A.low&&playing&&!at&&!from&&!cur&&(!src||C.currentTime-A.t0<8)){A.low=0;A.level();return}}A.halt();A.low=low;for(const k in OWN)if(k!=='win')delete bufs[OWN[k][0]];playing=true;cur=from;now={};A.level();const me=++token;const next=async()=>{try{const b=await A.get(LIST[cur]);if(me!==token)return;const s=C.createBufferSource();s.buffer=b;s.connect(mus);s.onended=()=>{if(me===token){cur=(cur+1)%LIST.length;at=0;next()}};at=at<b.duration?at:0;s.start(0,at);src=s;A.t0=C.currentTime-at;/* the next song is a big file: ask for it near the end of this one */clearTimeout(A.nx);A.nx=setTimeout(()=>{if(me===token&&!A.low)later(21,()=>A.get(LIST[(cur+1)%LIST.length])).catch(()=>{})},Math.max(0,b.duration-40-at)*1000)}catch(e){console.warn('music',e);/* no connection: a song that is already here once more, or ask again in a while */if(me!==token)return;const k=LIST.findIndex(u=>got[u]&&bufs[u]);at=0;if(k>=0){cur=k;next()}else{clearTimeout(A.nx);A.nx=setTimeout(()=>{if(me===token)next()},6000)}}};next()},
  // a tune of its own for one part of the game: round and round until the next cue. Without a recording the old songs do the job
  async cue(n,at=0){if(n==null){A.halt();hush=1;return}if(typeof n==='number')return A.play(n);const q=OWN[n];if(!q)return OLD[n]==null?0:A.play(OLD[n]);A.wake();if(!C)return;A.halt();playing=true;now={q:n};A.level();const me=++token;try{const b=await A.get(q[0]);if(me!==token)return;for(const u of LIST)delete bufs[u];const s=C.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=q[1]||0;s.loopEnd=q[2]||b.duration;s.connect(mus);if(at>s.loopEnd)at=s.loopStart+(at-s.loopStart)%(s.loopEnd-s.loopStart);s.start(0,at);src=s;A.t0=C.currentTime-at}catch(e){console.warn('music',e);delete bufs[q[0]];if(me===token)A.play(OLD[n]??0)}},
  halt(){token++;hush=A.low=0;playing=false;try{src?.stop()}catch{}src=null},
  level(duck){if(duck!=null)A.duck=duck;if(!C)return;mus.gain.setTargetAtTime(goal(),C.currentTime,A.music?.25:.08);fx.gain.setTargetAtTime(A.sfx?.9:0,C.currentTime,.02)},
  toggle(k){A[k]=!A[k];/* switched on again after the page was away: always with a new one, some break without a sign */if(A[k]&&away&&C&&!TEST)renew();A.wake();A.level();if(k==='music'){if(A.music&&!playing&&!hush){if(A.want)A.play();else if(A.low)A.menu()}}return A[k]},
  // nobody there for minutes: the music fades and the sound switches itself off until somebody is back
  nap(on){if(!C||on===!!A.nt)return;clearTimeout(A.nt);A.nt=0;if(on){mus.gain.setTargetAtTime(0,C.currentTime,.6);A.nt=setTimeout(rest,3500)}else{clock=-1;fast=8;go();A.level();soon()}},
  hit(n){if(!A.sfx||!C||C.state!=='running')return;const r=REC[n],l=r&&r[0].filter(k=>rec[k]&&(k!==prev[n]||r[0].length<2));if(l?.length){const k=l[Math.random()*l.length|0],s=C.createBufferSource(),v=C.createGain();prev[n]=k;s.buffer=rec[k];v.gain.value=r[1];s.connect(v);v.connect(fx);s.start();return}(FX[n]||(()=>{}))(C.currentTime)}};
// a tone that slides from f0 to f1, and a burst of filtered noise
const tone=(t,f0,f1,d,g,type='sine',a=.005)=>{const o=C.createOscillator(),v=C.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+a);v.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(v);v.connect(fx);o.start(t);o.stop(t+d+.03)};
let nb;const noise=(t,f0,f1,d,g,q=1,type='bandpass',a=.004)=>{if(!nb){nb=C.createBuffer(1,C.sampleRate,C.sampleRate);const x=nb.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}const s=C.createBufferSource(),f=C.createBiquadFilter(),v=C.createGain();s.buffer=nb;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+d);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+a);v.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f);f.connect(v);v.connect(fx);s.start(t,Math.random()*.8);s.stop(t+d+.03)};
const bark=(t,k=1)=>{for(const d of[0,.004]){tone(t+d,420*k,210*k,.13,.30,'sawtooth',.008)}noise(t,900*k,500*k,.12,.5,1.2);tone(t,820*k,330*k,.10,.14,'square')};
let run=0,last=0;
const FX={
  orange(t){run=t-last<.8?Math.min(run+1,9):0;last=t;const f=660*Math.pow(2,[0,2,4,7,9,12,14,16,19,21][run]/12);tone(t,f,f,.10,.16,'triangle');tone(t+.06,f*1.5,f*1.5,.20,.13,'triangle')},
  jump(t){tone(t,240,560,.16,.16,'triangle');noise(t,500,1500,.14,.08)},land(t){noise(t,240,90,.14,.5,.8,'lowpass');noise(t,1800,700,.09,.10)},step(t){noise(t,1500,700,.05,.055,.9);noise(t,210,120,.05,.10,.8,'lowpass')},
  kick(t){noise(t,900,200,.12,.9,.8);tone(t,170,55,.18,.6);tone(t+.03,1300,300,.08,.10,'square')},down(t){noise(t,200,60,.28,.9,.7,'lowpass');for(let i=0;i<4;i++)noise(t+.05+i*.07,2600-i*300,1800,.05,.20,5)},
  // an old door for a back, a neck that comes up again, a grocery bag, a big button that clicks
  creak(t){for(let i=0;i<7;i++)noise(t+i*.030+Math.random()*.008,620+i*46,520+i*46,.022,.20,9);tone(t,150,118,.22,.05,'sawtooth',.03)},snap(t){noise(t,1900,900,.03,.34,3);noise(t+.05,2300,1100,.03,.26,3);tone(t+.02,260,620,.13,.12,'triangle')},paper(t){for(let i=0;i<9;i++)noise(t+i*.024+Math.random()*.012,2600+Math.random()*2600,1900+Math.random()*1500,.05,.24*(1-i*.08),1.3)},button(t){noise(t,1500,500,.05,.5,1.4);tone(t,190,110,.09,.34,'square');noise(t+.11,2200,1200,.03,.22,2)},
  // his stomach. Then something sad on a violin, that long
  hunger(t){for(const[d,a,b,l]of[[0,92,64,.34],[.30,70,120,.30],[.58,130,58,.55]]){tone(t+d,a,b,l,.24,'sawtooth',.06);noise(t+d,240,150,l,.30,3,'bandpass',.06)}},
  violin(t){[[0,587,.62],[.60,554,.55],[1.14,494,.55],[1.68,466,1.0],[2.70,440,.60],[3.32,494,.55],[3.88,392,1.35]].forEach(([d,f,l])=>{const v=C.createGain(),q=C.createBiquadFilter(),b=C.createOscillator(),w=C.createGain();q.type='lowpass';q.frequency.value=2300;b.frequency.value=5.6;w.gain.value=f*.011;b.connect(w);v.gain.setValueAtTime(0,t+d);v.gain.linearRampToValueAtTime(.09,t+d+.10);v.gain.setValueAtTime(.09,t+d+l-.12);v.gain.linearRampToValueAtTime(0,t+d+l);for(const k of[1,1.004]){const o=C.createOscillator();o.type='sawtooth';o.frequency.value=f*k;w.connect(o.frequency);o.connect(q);o.start(t+d);o.stop(t+d+l+.02)}q.connect(v);v.connect(fx);b.start(t+d);b.stop(t+d+l+.02)})},
  // nobody laughs. Somebody coughs
  crickets(t){for(let k=0;k<4;k++)for(let i=0;i<4;i++)for(const[f,g]of[[4300,.05],[4650,.028]])tone(t+k*.62+i*.052+(f>4500?.31:0),f,f*.985,.036,g,'sine',.006)},cough(t){noise(t,700,420,.12,.45,1.4);noise(t+.24,760,380,.16,.38,1.3);tone(t,190,130,.10,.10,'sawtooth');tone(t+.24,180,110,.13,.09,'sawtooth')},lamp(t){tone(t,95,60,.18,.4,'square');noise(t,1400,500,.05,.4,1.2)},
  slip(t){tone(t,1500,300,.42,.16,'sine',.01);tone(t+.02,1540,310,.42,.06,'triangle')},thud(t){noise(t,190,55,.3,1,.7,'lowpass');tone(t,110,45,.25,.6)},clack(t){tone(t,1100,900,.05,.3,'square');noise(t,2400,1500,.05,.5,4)},
  say(t){tone(t,520,700,.06,.075,'sine')},crunch(t){for(const[d,g]of[[.10,.16],[.42,.12],[.74,.09],[1.06,.06]])for(let i=0;i<4;i++)noise(t+d+i*.022,2600-i*260+Math.random()*500,1500,.028,g,2.4)},gulp(t){tone(t,150,330,.085,.30,'sine',.012);tone(t+.085,300,120,.11,.24,'sine',.008);noise(t+.02,240,520,.13,.09,2.2)},pop(t){tone(t,420,980,.09,.18,'sine')},whip(t){noise(t,500,3400,.20,.30,.9,'bandpass',.09)},in(t){noise(t,300,2400,.30,.22,.8,'bandpass',.16)},out(t){noise(t,2200,300,.24,.20,.8,'bandpass',.02)},
  hey(t){[523,659,784,1047].forEach((f,i)=>{tone(t+i*.075,f,f,.26,.15,'triangle');tone(t+i*.075,f/2,f/2,.2,.09,'square')})},wow(t){[392,494,587,784,988].forEach((f,i)=>tone(t+i*.05,f,f,.6,.08,'triangle'));tone(t+.28,1568,1568,.7,.05)},
  twirl(t){noise(t,260,3600,.66,.34,1.1,'bandpass',.30);for(let i=0;i<9;i++){const u=Math.pow(i/9,.6)*.6;tone(t+u,420*Math.pow(1.13,i),470*Math.pow(1.13,i),.09,.07,'triangle')}},
  change(t){noise(t,3800,500,.35,.5,.7,'bandpass',.004);tone(t,150,60,.22,.4);[784,988,1175,1568,1976,2349].forEach((f,i)=>tone(t+.04+i*.045,f,f,.5,.09,'triangle'))},
  bark(t){bark(t);bark(t+.22,1.08)},/* a goose, and a car that can't find somebody */honk(t){for(const[d,k]of[[0,1],[.17,.93]]){tone(t+d,330*k,470*k,.05,.12,'sawtooth',.006);tone(t+d+.05,470*k,300*k,.13,.16,'sawtooth',.004);tone(t+d+.02,940*k,640*k,.14,.05,'square');noise(t+d,1300*k,900*k,.15,.14,3)}},horn(t){for(const[d,l]of[[0,.13],[.24,.46]])for(const f of[349,440])tone(t+d,f,f*.995,l,.085,'sawtooth',.012)},/* somebody arrives in a tree */crunch(t){for(const[d,f,a]of[[0,2100,.62],[.07,1500,.5],[.16,2500,.4],[.29,1800,.28],[.46,2300,.16]])noise(t+d,f,f*.6,.16,a,1.1);for(const[d,f]of[[.02,900],[.11,700],[.24,820]])tone(t+d,f,f*.55,.045,.20,'square');noise(t+.03,240,60,.3,.8,.7,'lowpass');tone(t+.03,120,48,.24,.35)},run(t){for(let i=0;i<6;i++)noise(t+i*.11,300,120,.07,.32,.8,'lowpass')},ring(t){tone(t,3136,3120,.55,.10,'sine');tone(t,4699,4680,.35,.05,'sine')},egg(t){[784,988,1175,1568,1976].forEach((f,i)=>tone(t+i*.06,f,f,.3,.12,'triangle'))},
  buzz(t){for(let i=0;i<5;i++)noise(t+i*.03,3200,2400,.035,.26,6);tone(t,118,60,.20,.20,'sawtooth')},bell(t){for(const d of[0,.26,.52]){tone(t+d,1240,1220,.55,.18,'square',.002);tone(t+d,1866,1840,.4,.10,'sine',.002)}},
  crowd(t){for(let i=0;i<9;i++)noise(t+i*.16,700+Math.random()*500,1100,.5,.16,.7,'bandpass',.12);for(let i=0;i<30;i++)noise(t+.2+Math.random()*1.8,1700,1300,.05,.16,1.6)},
  clang(t){for(const[f,g,d]of[[612,.30,1.3],[987,.22,1.1],[1540,.18,.9],[2390,.12,.6],[3310,.07,.4]])tone(t,f,f*.994,d,g,'triangle',.001);noise(t,5200,2600,.06,.7,1.2)},bwong(t){for(const[f,g]of[[146,.34],[220,.22],[294,.16],[437,.12]]){tone(t,f*1.05,f*.94,.85,g,'sawtooth',.002)}noise(t,1800,700,.05,.5,2)},hiss(t){noise(t,5200,7400,.55,.42,.8,'bandpass',.05);noise(t,8200,6000,.5,.2,.7,'highpass',.04)},
  jet(t){noise(t,180,900,1.5,.5,.6,'bandpass',.9);noise(t+1.3,900,120,2.2,.6,.6,'bandpass',.1);tone(t,300,520,1.4,.05,'sawtooth',.8);tone(t+1.35,520,140,1.9,.06,'sawtooth',.05)},touchdown(t){noise(t,3400,2100,.16,.34,5);noise(t+.10,2900,1700,.22,.26,5);noise(t,160,60,.35,.7,.7,'lowpass')},
  scratch(t){noise(t,700,4200,.13,.55,2.2,'bandpass',.02);noise(t+.15,3800,500,.20,.6,2.2,'bandpass',.02);tone(t+.02,240,1300,.12,.12,'sawtooth');tone(t+.15,1200,120,.2,.14,'sawtooth')},
  gull(t){for(const[d,k]of[[0,1],[.30,1.06],[.56,.98]]){tone(t+d,1500*k,980*k,.24,.13,'sawtooth',.03);tone(t+d,2250*k,1480*k,.2,.05,'square',.03)}},ferry(t){for(const f of[98,123.5,147])tone(t,f,f*.985,1.7,.17,'sawtooth',.12);noise(t,300,200,1.5,.12,.7,'lowpass',.2)},
  // a doorstop spring: the wobble in the pitch dies out as it settles. The second one is smaller and ends on a glint
  boing(t,k=1){for(const[type,m,g]of[['triangle',1,.30],['sawtooth',2,.05]]){const o=C.createOscillator(),v=C.createGain(),d=.95*k+.1,N=160,f=new Float32Array(N);for(let i=0;i<N;i++){const u=i/(N-1);f[i]=m*(k<1?205:150)*(1+.75*u)*(1+.42*Math.exp(-2.6*u)*Math.sin(u*d*2*Math.PI*11))}o.type=type;o.frequency.setValueCurveAtTime(f,t,d);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g*k,t+.012);v.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(v);v.connect(fx);o.start(t);o.stop(t+d+.02)}},
  boing2(t){FX.boing(t,.6);tone(t+.16,2637,2637,.5,.07,'sine',.004);tone(t+.24,3520,3520,.6,.06,'sine',.004)},
  ko(t){FX.wow(t)},kiss(t){FX.say(t)},
  end(t){[523,523,523,698,880,1047].forEach((f,i)=>{const d=[0,.13,.26,.39,.58,.78][i];tone(t+d,f,f,i===5?.9:.22,.17,'triangle');tone(t+d,f/2,f/2,i===5?.8:.2,.10,'sawtooth')});for(let i=0;i<14;i++)noise(t+.7+i*.06+Math.random()*.05,1500,1200,.09,.10,1.4)}};
// quiet while the page is in the background, and back when the page is. A phone may also cut the sound for a call
document.addEventListener('visibilitychange',()=>{if(!C)return;if(document.hidden){away=1;asked=0;clearTimeout(lk);rest()}else back()});for(const n of['pageshow','focus'])addEventListener(n,back);try{navigator.audioSession.addEventListener('statechange',back)}catch{}
