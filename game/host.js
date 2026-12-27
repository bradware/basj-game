// The page around the game: loading, title and end cards, controls, speech bubbles.
import {start} from './game.js';import {BRADS,VOICES,PREVIEW} from './level.js';import {A} from './sound.js';import {VO} from './voice.js';import {makeDeals} from './deals.js';
const $=s=>document.querySelector(s),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),TEST=location.search.includes('test'),touch=matchMedia('(pointer:coarse)').matches;
// ---- controls: keys, or fingers anywhere on the picture
const K={},I={x:0,y:0,run:false,touch,hit:{},drag:[0,0],down:{},press(k){const h=I.hit[k];I.hit[k]=0;return!!h}};
const MAP={arrowleft:'l',a:'l',arrowright:'r',d:'r',arrowup:'u',w:'u',shift:'run',' ':'a',enter:'b',e:'b',k:'k',f:'k',x:'x',escape:'x',c:'c',t:'t'};let play=0,watch=0;
const axes=()=>{if(hand||watch)return;I.x=(K.r?1:0)-(K.l?1:0);I.run=!!K.run};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase(),m=MAP[k];if(deals.open){deals.key(m,e);return}if(k==='p'&&play&&!watch&&!e.repeat){deals.premium();return}if(!m||(/^(BUTTON|A)$/.test(e.target.tagName)&&(m==='a'||k==='enter')))return;e.preventDefault();if(!play){if(!e.repeat&&(m==='a'||m==='b'))$('#win:not([hidden]) .go button,#card:not(.off) .go button')?.click();return}if(watch&&'lruk'.includes(m)&&m!=='run')take();if(!e.repeat&&'abukxct'.includes(m))I.hit[m]=1;K[m]=1;I.down[m]=1;axes()});
addEventListener('keyup',e=>{const m=MAP[e.key.toLowerCase()];if(m){K[m]=0;I.down[m]=0;axes()}});addEventListener('blur',()=>{for(const k in K)K[k]=I.down[k]=0;still();axes()});
// ---- fingers: touch ahead of him and he walks, behind him and he goes back, swipe up anywhere and he jumps.
// one tap is a step, holding keeps him going, and a second finger jumps as well
const P=$('#pad'),stage=$('#stage'),has=c=>document.body.classList.contains(c);let hand=null,glide=null,clk=0,shut=-9,was=true,upT=0;
const free=()=>!has('close')&&!has('cine')&&!(game?.st.talk&&!game.st.talk.free),still=()=>{hand=glide=null;I.x=0;I.up=0;P.hidden=true};
const side=(x,d)=>{const q=x-(game?.at()??innerWidth/2);return Math.abs(q)<innerWidth*.04+10?d:Math.sign(q)},hop=()=>{I.hit.u=1;I.up=1;upT=clk+.12};
const ring=()=>{P.style.left=hand.x+'px';P.style.top=hand.y+'px';P.className=hand.d<0?'l':hand.d>0?'r':'';P.hidden=false};
function drag(e){const h=hand,x=e.clientX,y=e.clientY,now=e.timeStamp;
  // he turns round when the finger itself crosses him, never because the camera moved
  if(Math.abs(x-h.tx)>26){h.d=side(x,h.d);h.tx=x}h.x=x;h.y=y;
  // a swipe up, quick or slow. The next one needs the finger to stop or come back down first
  if(!h.arm){if(y<h.min-3){h.min=y;h.mt=now}if(y>h.min+8||now-h.mt>140){h.arm=1;h.q=[];h.low=y}}
  if(h.arm){h.q.push([now,x,y]);while(now-h.q[0][0]>700)h.q.shift();const lo=h.q.reduce((a,b)=>b[2]>a[2]?b:a),up=lo[2]-y,dx=x-lo[1];h.low=Math.max(h.low,y);if(up>24&&up>Math.abs(dx)*.6||h.low-y>55){
    // from standing still behind him: straight up, or the way the swipe leans
    if(!h.go&&h.d<0)h.d=Math.abs(dx)>up*.35?Math.sign(dx):Math.sign(glide?.d||0);h.arm=0;h.min=y;h.mt=now;h.go=h.up=1;hop()}}
  ring()}
// once a frame
function steer(dt){clk+=dt;const f=free();if(f!==was){was=f;if(!f){shut=clk;if(hand||glide)still()}}if(!play||watch)return;coach();if(I.up&&clk>upT&&game.b.ground)I.up=0;
  if(hand){if(clk-hand.t>.08)hand.go=1;if(hand.go){I.x=hand.d;glide=null}}if(!hand?.go&&glide){I.x=glide.d;if(clk>glide.t&&game.b.ground&&!I.hit.u){glide=null;I.x=0}}}
// holding him down in a close-up does what C does: there is a skin without a button
let hd=0;const unhold=()=>clearTimeout(hd);for(const n of['pointerup','pointercancel'])addEventListener(n,unhold);
stage.addEventListener('pointerdown',e=>{if(!play)return;if(watch)take();unhold();if(has('close'))hd=setTimeout(()=>I.hit.c=1,650);
  // a tap meant for walking must not turn the first page of a talk
  if(!free()){if(clk-shut>.4)I.hit.a=1;return}if(e.pointerType==='mouse'){I.hit.a=1;return}if(hand){hop();return}
  hand={id:e.pointerId,x:e.clientX,y:e.clientY,tx:e.clientX,t:clk,d:side(e.clientX,game.b.face||1),arm:1,low:e.clientY,q:[[e.timeStamp,e.clientX,e.clientY]],go:0};if(hand.d>0)hand.go=1;ring()});
addEventListener('pointermove',e=>{if(e.pointerId===hand?.id)drag(e)});
const lift=e=>{if(e.pointerId!==hand?.id)return;if(e.type==='pointerup')drag(e);const h=hand;hand=null;P.hidden=true;glide={d:h.d,t:Math.max(clk+.05,h.t+(h.up?0:.42))}};addEventListener('pointerup',lift);addEventListener('pointercancel',lift);
// the first time: a finger shows how to walk, then how to jump
let less=null;const teach=k=>{less=k&&{k,x:game.b.x,t:clk};const c=$('#coach');c.hidden=!k;if(k){c.className=k;c.lastChild.textContent=k==='walk'?'Tap or hold here to walk':'Swipe up to jump'}},coach=()=>{if(!less)return;if(less.k==='walk'){if(Math.abs(game.b.x-less.x)>1.3)teach('jump')}else if(game.b.jumped||clk-less.t>14)teach()};
if(touch)document.body.classList.add('touch');
const btns=$('#btns');for(const[n,k]of[['Kick','k'],['Jump','a']]){const b=document.createElement('button');b.textContent=n;b.className=k==='k'?'kick':'jump';const off=()=>{b.classList.remove('on');I.down[k]=0};b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(watch)take();b.classList.add('on');I.hit[k]=1;I.down[k]=1});for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,off);btns.append(b)}
const over=$('#over'),restart=()=>{over.blur();open(0)};over.onclick=restart;addEventListener('keydown',e=>{if(e.key.toLowerCase()==='r'&&play&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)restart()});
// ---- words
// the notch of a phone held sideways eats a strip of the screen, so words stay clear of it
let SL=0,SR=0;const notch=()=>{const c=getComputedStyle($('#safe'));SL=parseFloat(c.paddingLeft)||0;SR=parseFloat(c.paddingRight)||0};notch();
const bub=$('#bub'),yb=$('#yell'),card=$('#card'),pl=$('#plate');let ht,pt;
const bump=(el,t)=>{const b=el.querySelector('b');if(b.textContent!==t){b.textContent=t;el.classList.remove('pop');el.offsetWidth;el.classList.add('pop')}};
const ui={
  // the crowd at the fight has a bubble of its own. It stays out of the way of the other one
  yell(who,text,x,y){const o=yb;if(!text){o.hidden=true;o.dataset.k='';return}const two=Array.isArray(text),k=who+text;if(o.dataset.k!==k){o.dataset.k=k;const b=document.createElement('b');b.textContent=who;o.replaceChildren(b,two?text[0]:text);if(two){const e=document.createElement('em');e.textContent=text[1];o.append(e)}o.hidden=false;o.style.animation='none';o.offsetWidth;o.style.animation='';ui.yw=o.offsetWidth;ui.yh=o.offsetHeight}
    const w=ui.yw,h=ui.yh,T0=innerWidth<innerHeight?66:58;let op=1,l=cl(x-w*.35,10+SL,innerWidth-w-10-SR),t=Math.max(T0,y-h-16);if(!bub.hidden){const r=bub.getBoundingClientRect();if(l<r.right+10&&l+w>r.left-10&&t<r.bottom+16&&t+h>r.top-22){if(r.top-h-26>=T0)t=r.top-h-26;else{const L=r.left-w-14,R=r.right+14,a=L>=10+SL,b=R+w<=innerWidth-10-SR;l=a&&(!b||x<(r.left+r.right)/2)?L:b?R:l;op=a||b?1:0}}}o.style.opacity=op;o.style.transform=`translate(${l}px,${t}px)`;o.style.setProperty('--tx',cl(x-l,24,w-24)+'px')},
  say(who,text,x,y,far,side,cap){bub.classList.toggle('far',!!far);bub.classList.toggle('loud',!!ui.loud);bub.classList.toggle('big',!!side);bub.classList.toggle('sl',side==='l');bub.classList.toggle('sr',side==='v');bub.classList.toggle('me',side==='b'||side==='bt');if(!text){bub.hidden=true;bub.dataset.k='';return}const two=Array.isArray(text),k=who+text;if(bub.dataset.k!==k){bub.dataset.k=k;bub.replaceChildren();const b=document.createElement('b');b.textContent=who;bub.append(b,two?text[0]:text);if(two){const e=document.createElement('em');e.textContent=text[1];bub.append(e)}bub.hidden=false;bub.style.animation='none';bub.offsetWidth;bub.style.animation='';bub.style.width='';{const g=document.createRange();g.selectNodeContents(bub);let m=0;const L=bub.getBoundingClientRect().left;for(const n of bub.childNodes){if(n===b)continue;g.selectNodeContents(n);for(const q of g.getClientRects())m=Math.max(m,q.width)}const cs=getComputedStyle(bub),k=bub.offsetWidth/(bub.getBoundingClientRect().width||1);bub.style.width=Math.ceil(m*k+parseFloat(cs.paddingLeft)*2+7)+'px'}ui.w=bub.offsetWidth;ui.h=bub.offsetHeight}
    const w=ui.w,h=ui.h;if(side==='l'){const L=cl(x-w-12,16+SL,innerWidth-w-16-SR),Y=cl(y-h*.85,Math.max(70,innerHeight*.11),innerHeight*.62-h);bub.style.transform=`translate(${L}px,${Y}px)`;bub.style.setProperty('--ty',cl(y-Y,26,h-22)+'px');return}
    // your own words: bottom middle, the tail points back at you. The camera man: off to the left somewhere
    // he is upside down, so your words keep clear of his face
    // never on top of the name plate
    const over_=(y,g=18)=>pl.classList.contains('on')?Math.min(y,pl.getBoundingClientRect().top-h-g):y;
    if(side==='bt'){const T=innerWidth<innerHeight;bub.style.transform=`translate(${T?(innerWidth-w)/2:Math.max(12+SL,innerWidth*.40-w)}px,${T?66:over_(innerHeight*.52)}px)`;bub.style.setProperty('--tx','50%');return}
    if(side==='b'){const T=innerWidth<innerHeight,L=T?(innerWidth-w)/2:innerWidth*.56-w/2;bub.style.transform=`translate(${cl(L,12+SL,innerWidth-w-12-SR)}px,${T?over_(innerHeight-h-Math.max(150,innerHeight*.19)):innerHeight-h-Math.max(84,innerHeight*.155)}px)`;bub.style.setProperty('--tx','50%');return}
    if(side==='v'){const T=innerWidth<innerHeight;bub.style.transform=`translate(${SL+(T?22:26)}px,${T?over_(innerHeight-h-Math.max(150,innerHeight*.19)-10,12):over_(innerHeight*.60-h,12)}px)`;bub.style.setProperty('--ty',h*.55+'px');return}
    if(side==='t'){const L=(innerWidth-w)/2;bub.style.transform=`translate(${L}px,${Math.max(cap?74:82,Math.min(innerHeight*.285-h,y-h-innerWidth*.50,cap?cap-h-17:1e4))}px)`;bub.style.setProperty('--tx',cl(x-L,24,w-24)+'px');return}
    const l=cl(x-w*.35,10+SL,innerWidth-w-10-SR);const top=innerWidth<innerHeight?66:l<118+SL||l+w>innerWidth-230-SR?64:12;bub.style.transform=`translate(${l}px,${Math.max(top,y-h-16)}px)`;bub.style.setProperty('--tx',cl(x-l,24,w-24)+'px')},
  hint(t,s=7){const h=$('#hint');clearTimeout(ht);if(!t){h.classList.add('off');return}h.textContent=t;h.classList.remove('off');if(s)ht=setTimeout(()=>h.classList.add('off'),s*1000)},
  hud(o,n,h,m){bump($('#hO'),`${o}`);bump($('#hH'),`${h}/${m}`)},
  plate(n,s){clearTimeout(pt);pl.replaceChildren();const b=document.createElement('b'),i=document.createElement('i');b.textContent=n;i.textContent=s;pl.append(b,i);pl.classList.add('on');pt=setTimeout(ui.plateoff,3200)},plateoff(){if(document.body.classList.contains('close'))pt=setTimeout(ui.plateoff,900);else pl.classList.remove('on')},
  hey(h,m){const e=$('#hey');e.replaceChildren();const b=document.createElement('b');b.textContent=`Hey ${h}/${m}`;e.append(b);e.classList.remove('on');e.offsetWidth;e.classList.add('on')},
  // the last round: his health, the big words, and the wipe that takes you there
  boss(n,m){const e=$('#boss');e.hidden=n==null;if(n==null)return;e.replaceChildren();const b=document.createElement('b');b.textContent='Videographer';e.append(b);for(let i=0;i<m;i++){const q=document.createElement('i');q.className=i<n?'':'off';e.append(q)}e.setAttribute('aria-label',`Videographer: ${n} of ${m} left`);e.classList.remove('pop');e.offsetWidth;e.classList.add('pop')},
  banner(a,b){const e=$('#banner');e.replaceChildren();const h=document.createElement('b');h.textContent=a;e.append(h);if(b){const i=document.createElement('i');i.textContent=b;e.append(i)}e.classList.remove('on');e.offsetWidth;e.classList.add('on')},
  wipe(k){const e=$('#wipe');e.hidden=k==null;if(k!=null)e.style.transform=`translateX(${(k*2-1)*-130}%) skewX(-12deg)`},
  // the boys trip: gold letters like an ad for something you can't afford, and a way out of it
  lux(s){const e=$('#lux');if(!s){e.classList.remove('on');return}e.textContent=s;e.classList.remove('on');e.offsetWidth;e.classList.add('on')},
  skip(k){const b=$('#skip');b.hidden=!k;if(!k)return;b.textContent='Skip';if(!touch){const i=document.createElement('kbd');i.textContent='Esc';b.append(i)}b.onclick=()=>{b.blur();I.hit.x=1}},
  cine(k){document.body.classList.toggle('cine',!!k)},
  music:n=>A.want&&A.cue(n),songs:()=>A.songs(),voice:VOICES?VO:null,
  end({score,TOTAL,hey,n,kicks,falls,who}){play=0;awake();pl.classList.remove('on');btns.hidden=over.hidden=true;deals.offer(0);ui.bar();ui.near();ui.kickoff();ui.boss();ui.hint();if(A.music)A.cue('win');else A.hit('end');win({score,TOTAL,hey,n,kicks,falls,who})},
  // the buttons under a close-up
  tip(t){ui.hint(t,0);document.body.classList.add('tip')},
  bar(list){const t=$('#talk');if(document.body.classList.contains('tip')){document.body.classList.remove('tip');ui.hint()}if(!list&&ui.last){clearTimeout(pt);pl.classList.remove('on')}ui.last=list;document.body.classList.toggle('close',!!list);A.level(!!list);t.hidden=!list||watch;t.replaceChildren();if(!list||watch)return;for(const[n,k,main,pulse]of list){const b=document.createElement('button'),i=document.createElement('kbd');b.textContent=n;b.className=(main?'main':'')+(pulse?' pulse':'');i.textContent={a:'Space',c:'C',x:'Esc'}[k];if(!touch)b.append(i);b.onclick=()=>{b.blur();if(watch)take();I.hit[k]=1};t.append(b)}},
  // someone you already met is right here
  near(n,keep,act){const b=$('#near');b.hidden=!n;b.className=act?'act':'';if(n){if(!keep)ui.hint();b.textContent=act?n:`Talk to ${n}`;if(!touch){const i=document.createElement('kbd');i.textContent='E';b.append(i)}}},
  // shown once, right after his joke
  kick(){if(ui.kickd||watch)return;ui.kickd=1;ui.hint();const k=$('#kickhim');k.innerHTML=touch?'Tap <b>Kick</b> to kick him':'Press <b>K</b> to kick him';k.hidden=false;$('#btns .kick')?.classList.add('pulse');clearTimeout(ui.kt);ui.kt=setTimeout(ui.kickoff,14000)},
  kickat(x,y){const k=$('#kickhim');if(k.hidden)return;const w=k.offsetWidth/2+10,X=cl(x,w+(innerWidth>innerHeight?(has('close')?104:ui.tw??=Math.max(104,$('#tog').getBoundingClientRect().right+4)):0),innerWidth-w-(touch||btns.hidden?0:ui.tr??=Math.max(0,innerWidth-btns.getBoundingClientRect().left-4)));k.style.left=X+'px';k.style.top=Math.min(y+18,innerHeight-k.offsetHeight-(innerWidth>innerHeight?12:touch?160:66))+'px';k.style.setProperty('--ax',cl(x-X,30-w,w-30)+'px')},
  kickoff(){$('#kickhim').hidden=true;$('#btns .kick')?.classList.remove('pulse')},kicked(n){ui.kickoff();if(n===1&&!watch)ui.hint('He gets back up. Kick him any time.',5);if(n===10){ui.hint('Ten kicks. The documentary is now about you.',6);A.hit('egg')}},
  premium(){deals.offer(1)},donate(n){deals.donate(n)},
  sfx:n=>A.hit(n),ding(){A.hit('orange')},home(){open(0)},egg(t){ui.hint(t,6);A.hit('egg')},
  // the cartridge: a few seconds of how it used to look
  old(s){if(!game)return;const c=$('#stage canvas');clearTimeout(ui.oldT);game.size(innerWidth,innerHeight,170/innerHeight);if(c){c.style.imageRendering='pixelated';c.style.filter='saturate(1.35) contrast(1.12)'}A.hit('scratch');ui.oldT=setTimeout(()=>{if(c)c.style.imageRendering=c.style.filter='';open.size?.()},s*1000)},
  progress(p){$('#load').style.setProperty('--p',6+94*p+'%')}};
const deals=makeDeals({root:document.body,hud:$('#hO'),I,A,ui,touch,game:()=>game,quiet(){still();for(const k in K)K[k]=I.down[k]=0;I.hit={};axes()}});
// Watch it is nine minutes without a touch: keep the phone from going to sleep
let lock=null;const awake=async()=>{try{if(!play){lock?.release();lock=null}else if(!lock&&!document.hidden){lock=await navigator.wakeLock?.request('screen');lock?.addEventListener('release',()=>lock=null)}}catch{}};document.addEventListener('visibilitychange',awake);
// the home screen: logo, who you are, and the two ways in
let who=26;try{const w=+localStorage.getItem('basj-who');if(BRADS[w])who=w}catch{}
function pick(id){who=id;try{localStorage.setItem('basj-who',id)}catch{}game?.wear(id);for(const b of card.querySelectorAll('.who button'))b.setAttribute('aria-pressed',+b.dataset.id===id)}
// the win: the sign's own bulbs, the numbers, orange slices raining down
function win(q){const e=$('#win');e.replaceChildren();const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n},box=el('div','sign'),all=q.score>=q.TOTAL;box.append(el('h1','','[you win]'));const g=el('div','rows');for(const[k,v]of[['Heys',`${q.hey}/${q.n}`],['Oranges',`${q.score}/${q.TOTAL}`],['Kicks',q.kicks],['Wipeouts',q.falls]]){const d=el('div');d.append(el('i','',k),el('b','',v));g.append(d)}box.append(g);
  const p=el('p','',`Congrats, ${q.who}! You said hey to all the boys and beat up the camera guy. ${q.score>q.TOTAL?'And you have more oranges than exist.':all?'And you saved every single orange slice.':'Sadly, nobody was filming.'}`),go=el('div','go');for(const[t,f]of[['Play again',()=>open(1)],['Watch it',()=>open(2)],['Main menu',()=>open(0)]]){const b=el('button','',t);b.onclick=()=>{b.blur();f()};go.append(b)}
  // the one ad in the park that is for something real
  const bk=el('a','book','Get Brad’s book');bk.href='https://www.amazon.com/dp/1797222651';bk.target='_blank';bk.rel='noopener';
  const rain=el('div','rain');rain.setAttribute('aria-hidden','true');for(let i=0;i<34;i++){const o=el('i',i%3?'or':'bl');o.style.cssText=`left:${Math.random()*100}%;animation-duration:${2.6+Math.random()*2.6}s;animation-delay:${-Math.random()*5}s;--r:${Math.random()*720-360|0}deg;--s:${.7+Math.random()*.8}`;rain.append(o)}
  e.append(rain,box,p,go,bk);e.hidden=false;e.classList.remove('on');e.offsetWidth;e.classList.add('on');document.body.classList.add('won')}
function show(title,text,list){card.replaceChildren();card.classList.toggle('home',!title);document.body.classList.add('menu');if(title){const h=document.createElement('h1');h.textContent=title;card.append(h)}else{const i=new Image;i.className='logo';i.src='basj-logo.svg';i.alt='Big Apple Sports Jam';card.append(i)}const p=document.createElement('p');p.textContent=text;card.append(p);
  if(!title){const w=document.createElement('div');w.className='who';w.setAttribute('role','group');w.setAttribute('aria-label','Pick your Brad');for(const id in BRADS){const b=document.createElement('button'),i=new Image,s=document.createElement('span');i.src=`p/pick${id}.webp`;i.alt='';s.textContent=BRADS[id].name;b.dataset.id=id;b.append(i,s);b.onclick=()=>{b.blur();pick(+id)};w.append(b)}card.append(w)}
  const g=document.createElement('div');g.className='go';for(const[t,f]of list){const b=document.createElement('button');b.textContent=t;b.onclick=()=>{b.blur();f()};g.append(b)}card.append(g);if(!title)pick(who);card.classList.remove('off');$('#hud').style.opacity=0}
function begin(w){play=1;awake();document.body.classList.remove('menu');watch=w;A.want=1;ui.kickd=0;A.play();card.classList.add('off');over.hidden=false;$('#hud').style.opacity=1;I.hit={};I.x=0;VO.load();game.go(w);btns.hidden=!!w;if(touch&&!w)teach('walk');else ui.hint(w?(touch?'Tap to take over':'Press an arrow key to take over'):'Arrow keys to walk. Hold to run. Space to jump.',9)}
// private version only: everybody has been said hey to, the last fight is next
function ending(){const g=game;begin(0);teach();g.cue.length=0;for(const c of g.crew)if(/ban|tri/.test(c.n)){c.gone=9;for(const k in c.looks)c.looks[k].root.visible=false;c.sh.visible=false}g.b.x=74;g.v.x=75.2;g.fin.start(0)}
function take(){watch=0;btns.hidden=false;if(ui.last)ui.bar(ui.last);I.x=0;I.down={};game.go(0);ui.hint(touch?'Tap ahead to walk, behind to go back. Swipe up to jump.':'Arrow keys to walk. Hold to run. Space to jump.',6)}
// ---- one run of the game
// on the website the start screen has a way back to the front page
if(/^\/game(\/|$)/.test(location.pathname))$('#site').hidden=false;
let game=null,token=0,raf=0;for(const id in BRADS)new Image().src=`p/pick${id}.webp`;
async function open(mode=0){const me=++token;cancelAnimationFrame(raf);$('#load').classList.remove('off');ui.progress(0);ui.say();ui.yell();ui.hint();card.classList.add('off');pl.classList.remove('on');btns.hidden=over.hidden=true;$('#hud').style.opacity=0;still();teach();deals.reset();for(const k in K)K[k]=0;I.down={};play=0;awake();A.want=0;A.halt();VO.stop(0);VO.stop(1);ui.bar();ui.near();ui.kickoff();ui.boss();ui.wipe();ui.lux();ui.skip();ui.cine(0);$('#win').hidden=true;document.body.classList.remove('won');$('#banner').classList.remove('on');$('#hey').classList.remove('on');try{game?.stop?.()}catch{}game=null;stage.replaceChildren();
  const cv=document.createElement('canvas');stage.append(cv);let g;try{g=await start({cv,I,ui,TEST,who})}catch(e){console.error(e);if(me===token)$('#load').append('The game did not load. Try reloading the page.');return}
  if(me!==token){g.stop?.();return}game=g;let q=1;const size=()=>g.size(innerWidth,innerHeight,(devicePixelRatio||1)*q);size();open.size=size;g.sim(1/60);g.draw();
  if(mode)begin(mode-1);else show('','Say hey to the boys. Grab oranges. Watch your step.',[['Play',()=>begin(0)],['Watch it',()=>begin(1)],...(PREVIEW?[['Skip to the fight',ending]]:[])]);if(!mode){await Promise.race([Promise.all([...card.querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,2500))]);if(me!==token)return}$('#load').classList.add('off');if(VOICES&&PREVIEW)VO.load();
  if(TEST){Object.assign(globalThis,{sim:g.sim,draw:g.draw,g,I,K,begin,pick,steer,ui,ready:true});return}
  // if the computer can't keep up, draw a little softer instead of stuttering
  // Safari holds some pages at 30 pictures a second (low power mode, a page inside a page). Softer doesn't help there, so it's tried for a moment first
  let last=performance.now(),slow=0,cnt=0,bad=0,was=0,q0=1,fine=0,soft=0;const loop=n=>{if(me!==token)return;const raw=(n-last)/1000,dt=Math.min(.05,Math.max(.001,raw));last=n;if(raw>0&&raw<.25){slow+=raw;if(++cnt===(was?25:50)){const a=slow/cnt;if(was){const ok=a<was*.85;fine=ok?0:60;soft=ok;q=ok?Math.max(.5,q0*.8):q0;was=0;size()}else if(fine>0)fine--;else if(a>.0225&&q>.5){if(soft)q=Math.max(.5,q*.8);else{was=a;q0=q;q=.5}size()}slow=cnt=0}}const s=Math.max(1,Math.ceil(dt/.0175));// one bad moment must not freeze the whole game
    try{steer(dt);for(let k=0;k<s;k++)g.sim(dt/s);g.draw()}catch(e){if(bad++<5)console.error(e)}raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop)}
// a third sound button for the voices, only once there are any
if(VOICES){const b=document.createElement('button');b.id='voice';b.hidden=true;b.title='Voices';b.setAttribute('aria-label','Voices');b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="#221619" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 4.5h16v11h-8.5L7 20v-4.5H4z"/><path d="M8.5 10h.01M12 10h.01M15.5 10h.01" stroke-width="3"/><path class="no" d="M3 3l18 18" stroke="#c23a2a" stroke-width="3"/></svg>';$('#sfx').after(b);VO.found=()=>{b.hidden=false;const r=$('#ryan');if(r)r.hidden=false;ui.tw=null}}
// private version only: when Ryan talks out loud, so the three ways can be compared
if(VOICES&&PREVIEW){const b=document.createElement('button');b.id='ryan';b.hidden=true;const f=()=>b.innerHTML='Ryan talks<b>'+['at the end','in focus mode','all the time'][VO.ryan]+'</b>';f();b.onclick=()=>{VO.turn();f();b.blur();A.hit('pop')};$('#voice').after(b)}
for(const[id,k]of[['#music','music'],['#sfx','sfx'],['#voice','voice']]){const b=$(id);if(!b)continue;const f=()=>b.setAttribute('aria-pressed',A[k]);f();b.onclick=()=>{A.toggle(k);if(k==='voice'&&!A.voice){VO.stop(0);VO.stop(1)}f();b.blur();A.hit('pop')}}addEventListener('keydown',e=>{if(e.key.toLowerCase()==='m'&&!e.repeat&&!e.ctrlKey&&!e.metaKey)$('#music').click()});for(const n of['pointerdown','pointerup','touchend','keydown'])addEventListener(n,()=>A.wake(),{capture:true,passive:true});
$('#near').onclick=e=>{e.currentTarget.blur();I.hit.t=1};
addEventListener('resize',()=>{ui.tw=ui.tr=null;notch();open.size?.()});open(0);
