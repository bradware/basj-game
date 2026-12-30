// The page around the game: loading, title and end cards, controls, speech bubbles.
import {BRADS,VOICES,PREVIEW,BUILT} from './level.js';import {A} from './sound.js';import {VO} from './voice.js';import {makeDeals} from './deals.js';import {arrows,keys} from './arrows.js';
const $=s=>document.querySelector(s),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),TEST=location.search.includes('test'),touch=matchMedia('(pointer:coarse)').matches;
// ---- controls: keys, or fingers anywhere on the picture
const K={},I={x:0,y:0,run:false,touch,hit:{},drag:[0,0],down:{},press(k){const h=I.hit[k];I.hit[k]=0;return!!h}};
const MAP={arrowleft:'l',a:'l',arrowright:'r',d:'r',arrowup:'u',w:'u',shift:'run',' ':'a',enter:'b',e:'b',k:'k',f:'k',x:'x',escape:'x',c:'c',t:'t'};let play=0,watch=0;
const axes=()=>{if(hand||watch)return;I.x=(K.r?1:0)-(K.l?1:0);I.run=!!K.run};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase(),m=MAP[k];if(deals.open||!play){const b=deals.open?arrows(e,document.querySelectorAll('#deal button:not(.x)'),$('#deal [data-main]')):$('#win').hidden?card.classList.contains('off')?0:arrows(e,document.querySelectorAll('#card button,#site,#tog button'),$('#card .go button')):arrows(e,document.querySelectorAll('#win button,#win .book,#tog button'),$('#win .go button'));/* walking along the Brads picks them */if(b?.dataset?.id&&+b.dataset.id!==who)pick(+b.dataset.id);if(b)return;if(k===' '&&keys()&&e.target.tagName==='A'){e.preventDefault();e.target.click();return}}if(deals.open){deals.key(m,e);return}if(k==='p'&&play&&!watch&&!e.repeat){deals.premium();return}if(!m||(/^(BUTTON|A)$/.test(e.target.tagName)&&(m==='a'||k==='enter')))return;e.preventDefault();if(want&&'lr'.includes(m)){/* already leaning on the arrow while the park comes up */K[m]=1;I.down[m]=1;return}if(!play){if(!e.repeat&&(m==='a'||m==='b'))$('#win:not([hidden]) .go button,#card:not(.off) .go button')?.click();return}if(watch&&'lruk'.includes(m)&&m!=='run')take();if(!e.repeat&&'abukxct'.includes(m))I.hit[m]=1;if(k==='enter'&&!e.repeat)I.hit.e=1;K[m]=1;I.down[m]=1;axes()});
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
  // a tap in a scene jumps to the next line. One that was meant for walking doesn't
  if(!free()){if(clk-shut>.4)I.hit.a=1;return}if(e.pointerType==='mouse'){I.hit.a=1;return}if(hand){hop();return}
  hand={id:e.pointerId,x:e.clientX,y:e.clientY,tx:e.clientX,t:clk,d:side(e.clientX,game.b.face||1),arm:1,low:e.clientY,q:[[e.timeStamp,e.clientX,e.clientY]],go:0};if(hand.d>0)hand.go=1;ring()});
addEventListener('pointermove',e=>{if(e.pointerId===hand?.id)drag(e)});
const lift=e=>{if(e.pointerId!==hand?.id)return;if(e.type==='pointerup')drag(e);const h=hand;hand=null;P.hidden=true;glide={d:h.d,t:Math.max(clk+.05,h.t+(h.up?0:.42))}};addEventListener('pointerup',lift);addEventListener('pointercancel',lift);
// the first time: a finger shows how to walk, then how to jump
let less=null;const teach=k=>{less=k&&{k,x:game.b.x,t:clk};const c=$('#coach');c.hidden=!k;if(k){c.className=k;c.lastChild.textContent=k==='walk'?(innerWidth<innerHeight?'Tap or hold this side to walk':'Tap or hold here to walk'):'Swipe up to jump'}},coach=()=>{if(!less)return;if(less.k==='walk'){if(Math.abs(game.b.x-less.x)>1.3)teach('jump')}else if(game.b.jumped||clk-less.t>14)teach()};
if(touch)document.body.classList.add('touch');
const btns=$('#btns');for(const[n,k]of[['Kick','k'],['Jump','a']]){const b=document.createElement('button');b.textContent=n;b.className=k==='k'?'kick':'jump';const off=()=>{b.classList.remove('on');I.down[k]=0};b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(watch)take();b.classList.add('on');I.hit[k]=1;I.down[k]=1});for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,off);btns.append(b)}
const over=$('#over'),restart=()=>{over.blur();open(0)};over.onclick=restart;addEventListener('keydown',e=>{if(e.key.toLowerCase()==='r'&&play&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)restart()});
// ---- words
// the notch of a phone held sideways eats a strip of the screen, so words stay clear of it
let SL=0,SR=0;const notch=()=>{const c=getComputedStyle($('#safe'));SL=parseFloat(c.paddingLeft)||0;SR=parseFloat(c.paddingRight)||0};notch();
let past=null,bub0=null;const said_=n=>{if(n===bub0)return;bub0?.remove();bub0=n;if(n){n.id='bub0';n.style.animation='none';$('#bub').before(n)}};
const bub=$('#bub'),yb=$('#yell'),card=$('#card'),pl=$('#plate');let ht,pt;
const bump=(el,t)=>{const b=el.querySelector('b');if(b.textContent!==t){b.textContent=t;el.classList.remove('pop');el.offsetWidth;el.classList.add('pop')}};
const ui={
  // the crowd at the fight has a bubble of its own. It stays out of the way of the other one
  yell(who,text,x,y){const o=yb;if(!text){o.hidden=true;o.dataset.k='';return}const two=Array.isArray(text),k=who+text;if(o.dataset.k!==k){o.dataset.k=k;const b=document.createElement('b');b.textContent=who;o.replaceChildren(b,two?text[0]:text);if(two){const e=document.createElement('em');e.textContent=text[1];o.append(e)}o.hidden=false;o.style.animation='none';o.offsetWidth;o.style.animation='';ui.yw=o.offsetWidth;ui.yh=o.offsetHeight}
    const w=ui.yw,h=ui.yh,T0=innerWidth<innerHeight?66:58;let op=1,l=cl(x-w*.35,10+SL,innerWidth-w-10-SR),t=Math.max(T0,y-h-16);if(!bub.hidden){const r=bub.getBoundingClientRect();if(l<r.right+10&&l+w>r.left-10&&t<r.bottom+16&&t+h>r.top-22){if(r.top-h-26>=T0)t=r.top-h-26;else{const L=r.left-w-14,R=r.right+14,a=L>=10+SL,b=R+w<=innerWidth-10-SR;l=a&&(!b||x<(r.left+r.right)/2)?L:b?R:l;op=a||b?1:0}}}o.style.opacity=op;o.style.transform=`translate(${l}px,${t}px)`;o.style.setProperty('--tx',cl(x-l,24,w-24)+'px')},
  // re: the line this one answers. It stays up, with the answer below it
  say(who,text,x,y,far,side,cap,re){const nw=!text||bub.dataset.k!==who+text;if(nw&&!bub.hidden)past=bub.cloneNode(true);if(nw)said_(text&&re&&past?.dataset.k===re?past:null);bub.classList.toggle('far',!!far);bub.classList.toggle('loud',!!ui.loud);bub.classList.toggle('big',!!side);bub.classList.toggle('sl',side==='l');bub.classList.toggle('sr',side==='v');bub.classList.toggle('me',side==='b'||side==='bt');if(!text){bub.hidden=true;bub.dataset.k='';return}const two=Array.isArray(text),k=who+text;if(bub.dataset.k!==k){bub.dataset.k=k;bub.replaceChildren();const b=document.createElement('b');b.textContent=who;bub.append(b,two?text[0]:text);if(two){const e=document.createElement('em');e.textContent=text[1];bub.append(e)}bub.hidden=false;bub.style.animation='none';bub.offsetWidth;bub.style.animation='';bub.style.width='';{const g=document.createRange();g.selectNodeContents(bub);let m=0;const L=bub.getBoundingClientRect().left;for(const n of bub.childNodes){if(n===b)continue;g.selectNodeContents(n);for(const q of g.getClientRects())m=Math.max(m,q.width)}const cs=getComputedStyle(bub),k=bub.offsetWidth/(bub.getBoundingClientRect().width||1);bub.style.width=Math.ceil(m*k+parseFloat(cs.paddingLeft)*2+7)+'px'}ui.w=bub.offsetWidth;ui.h=bub.offsetHeight}
    const w=ui.w,h=ui.h;if(side==='l'){const L=cl(x-w-12,16+SL,innerWidth-w-16-SR),Y=cl(y-h*.85,Math.max(70,innerHeight*.11),innerHeight*.62-h);bub.style.transform=`translate(${L}px,${Y}px)`;bub.style.setProperty('--ty',cl(y-Y,26,h-22)+'px');return}
    // your own words: bottom middle, the tail points back at you. The camera man: off to the left somewhere
    // he is upside down, so your words keep clear of his face
    // never on top of the name plate
    const over_=(y,g=18)=>pl.classList.contains('on')?Math.min(y,pl.getBoundingClientRect().top-h-g):y;
    if(side==='bt'){const T=innerWidth<innerHeight;bub.style.transform=`translate(${T?(innerWidth-w)/2:Math.max(12+SL,innerWidth*.40-w)}px,${T?66:over_(innerHeight*.52)}px)`;bub.style.setProperty('--tx','50%');return}
    if(side==='b'){const T=innerWidth<innerHeight,L=T?(innerWidth-w)/2:innerWidth*.56-w/2;bub.style.transform=`translate(${cl(L,12+SL,innerWidth-w-12-SR)}px,${T?over_(innerHeight-h-Math.max(150,innerHeight*.19)):innerHeight-h-Math.max(84,innerHeight*.155)}px)`;bub.style.setProperty('--tx','50%');
      if(bub0&&!bub0.style.marginTop){const o=bub0.getBoundingClientRect(),t=parseFloat(bub.style.transform.split(',')[1])-24;bub0.style.marginTop=Math.min(0,Math.max(t-o.bottom,10-o.top))+'px'}return}
    if(side==='v'){const T=innerWidth<innerHeight;bub.style.transform=`translate(${SL+(T?22:26)}px,${T?over_(innerHeight-h-Math.max(150,innerHeight*.19)-10,12):over_(innerHeight*.60-h,12)}px)`;bub.style.setProperty('--ty',h*.55+'px');return}
    if(side==='t'){const L=(innerWidth-w)/2;bub.style.transform=`translate(${L}px,${Math.max(cap?74:82,Math.min(innerHeight*.285-h,y-h-innerWidth*.50,cap?cap-h-17:1e4))}px)`;bub.style.setProperty('--tx',cl(x-L,24,w-24)+'px');return}
    const l=cl(x-w*.35,10+SL,innerWidth-w-10-SR);const top=innerWidth<innerHeight?66:l<118+SL||l+w>innerWidth-230-SR?64:12;bub.style.transform=`translate(${l}px,${Math.max(top,y-h-16)}px)`;bub.style.setProperty('--tx',cl(x-l,24,w-24)+'px')},
  hint(t,s=7){const h=$('#hint');clearTimeout(ht);if(!t){h.classList.add('off');return}h.textContent=t;h.classList.remove('off');if(!$('#kickhim').hidden&&s){clearTimeout(ui.kt);ui.kt=setTimeout(ui.kickoff,s*1000+5000)}if(s)ht=setTimeout(()=>h.classList.add('off'),s*1000)},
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
  end({score,TOTAL,hey,n,kicks,falls,who,told,STORIES}){play=0;awake();pl.classList.remove('on');btns.hidden=over.hidden=true;deals.offer(0);ui.bar();ui.near();ui.kickoff();ui.boss();ui.hint();if(A.music)A.cue('win');else A.hit('end');win({score,TOTAL,hey,n,kicks,falls,who,told,STORIES})},
  // the buttons under a close-up
  tip(t){ui.hint(t,0);document.body.classList.add('tip')},
  bar(list){const t=$('#talk');if(document.body.classList.contains('tip')){document.body.classList.remove('tip');ui.hint()}if(!list&&ui.last){clearTimeout(pt);pl.classList.remove('on')}ui.last=list;document.body.classList.toggle('close',!!list);A.level(!!list);t.hidden=!list||watch;/* the same buttons stay the same buttons: a finger may be on one */const id=list&&!watch?JSON.stringify([list,touch]):'';if(id&&id===ui.bars){const n=t.querySelector('.next');if(n)n.getAnimations().forEach(a=>{a.cancel();a.play()});return}ui.bars=id;t.replaceChildren();if(!id)return;for(const[n,k,main,pulse,key]of list){const b=document.createElement('button'),i=document.createElement('kbd');b.textContent=n;b.className=(main?'main':'')+(pulse?' pulse':'')+(key?' next':'');i.textContent=key||{a:'Space',c:'C',x:'Esc'}[k];if(!touch||key)b.append(i);b.onclick=()=>{b.blur();if(watch)take();I.hit[k]=1};t.append(b)}},
  // someone you already met is right here
  near(n,keep,act,more){const b=$('#near');b.hidden=!n;b.className=act?'act':'';if(n){if(!keep)ui.hint();b.textContent=act?n:`${more?'More from':'Talk to'} ${n}`;if(!touch){const i=document.createElement('kbd');i.textContent='E';b.append(i)}}},
  // shown once, right after his joke
  kick(){if(ui.kickd||watch)return;ui.kickd=1;ui.hint();const k=$('#kickhim');k.innerHTML=touch?'Tap <b>Kick</b> to kick him':'Press <b>K</b> to kick him';k.hidden=false;$('#btns .kick')?.classList.add('pulse');clearTimeout(ui.kt);ui.kt=setTimeout(ui.kickoff,7000)},
  kickat(x,y){const k=$('#kickhim');if(k.hidden)return;const w=k.offsetWidth/2+10,X=cl(x,w+(innerWidth>innerHeight?(has('close')?104:ui.tw??=Math.max(104,$('#tog').getBoundingClientRect().right+4)):0),innerWidth-w-(touch||btns.hidden||innerWidth<innerHeight?0:ui.tr??=Math.max(0,innerWidth-btns.getBoundingClientRect().left-4)));if(touch&&innerWidth<innerHeight){k.style.left=k.style.top='';return}k.style.left=X+'px';k.style.top=Math.min(y+18,innerHeight-k.offsetHeight-(innerWidth>innerHeight?12:touch?160:66))+'px';k.style.setProperty('--ax',cl(x-X,30-w,w-30)+'px')},
  kickoff(){$('#kickhim').hidden=true;$('#btns .kick')?.classList.remove('pulse')},kicked(n){ui.kickoff();if(n===1&&!watch)ui.hint('He gets back up. Kick him any time.',5);if(n===10){ui.hint('Ten kicks. The documentary is now about you.',6);A.hit('egg')}},
  premium(){deals.offer(1)},donate(n){deals.donate(n)},
  sfx:n=>A.hit(n),ding(){A.hit('orange')},home(){open(0)},egg(t){ui.hint(t,6);A.hit('egg')},
  // the cartridge: a few seconds of how it used to look
  old(s){if(!game)return;const c=$('#stage canvas');clearTimeout(ui.oldT);game.size(innerWidth,innerHeight,170/innerHeight);if(c){c.style.imageRendering='pixelated';c.style.filter='saturate(1.35) contrast(1.12)'}A.hit('scratch');ui.oldT=setTimeout(()=>{if(c)c.style.imageRendering=c.style.filter='';open.size?.()},s*1000)},
  progress(p){$('#load').style.setProperty('--p',6+94*p+'%')}};
const deals=makeDeals({root:document.body,hud:$('#hO'),I,A,ui,touch,game:()=>game,quiet(){still();for(const k in K)K[k]=I.down[k]=0;I.hit={};axes()}});
// Watch it is nine minutes without a touch: keep the phone from going to sleep
let lock=null,rest=0;const awake=async()=>{try{if(!play||rest){lock?.release();lock=null}else if(!lock&&!document.hidden){lock=await navigator.wakeLock?.request('screen');lock?.addEventListener('release',()=>lock=null)}}catch{}};document.addEventListener('visibilitychange',awake);
// nobody there: after a minute without a touch or a key (sooner while another window is in front) the start screen, the end screen and a Brad who just stands there get by on a few pictures a second, and the device may go to sleep. After five minutes the picture stands still and the music fades out. The next touch, key or move of the mouse brings everything back at once. A film, a talk or the fight never rests
let seen=performance.now(),go=null,bit_=false;const rest_=(r,inside)=>{const w=rest;rest=r;document.body.classList.toggle('rest',!!r);awake();if(r>1!==w>1)A.nap(r>1);if(w&&!r&&!inside)go?.()},here=()=>{seen=performance.now();if(rest)rest_(0)},
  tired=g=>{const t=performance.now()-seen;return t<2e4||I.x||deals.open||(play?watch||!g.quiet:0)||t<6e4&&document.hasFocus()?0:t>3e5?2:1};
for(const n of['keydown','keyup','pointerdown','pointermove','pointerup','touchstart','wheel','focus'])addEventListener(n,here,{capture:true,passive:true});document.addEventListener('visibilitychange',()=>{if(!document.hidden)here()});
// the home screen: logo, who you are, and the two ways in
let who=26;try{const w=+localStorage.getItem('basj-who');if(BRADS[w])who=w}catch{}
function pick(id){who=id;try{localStorage.setItem('basj-who',id)}catch{}game?.wear(id);for(const b of card.querySelectorAll('.who button'))b.setAttribute('aria-pressed',+b.dataset.id===id)}
// the line at the bottom, the same as on elderlyboy.com
const studio=()=>{const p=document.createElement('p'),a=document.createElement('a');p.className='studio';a.href='https://elderlyboy.com';a.target='_blank';a.rel='noopener';a.textContent='Elderly Boy';const i=new Image,t=document.createElement('span');i.src='s/ebs-bowl.webp';i.alt='';t.append('© 2026 ',a,'. Not many rights reserved.');p.append(i,t);return p};
// the win: the sign's own bulbs, the numbers, orange slices raining down
function win(q){const heard=q.told?` You heard ${q.told} of the boys’ ${q.STORIES} stories.`:'';const e=$('#win');e.replaceChildren();const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n},box=el('div','sign'),all=q.score>=q.TOTAL;box.append(el('h1','','[you win]'));const g=el('div','rows');for(const[k,v]of[['Heys',`${q.hey}/${q.n}`],['Oranges',`${q.score}/${q.TOTAL}`],['Kicks',q.kicks],['Wipeouts',q.falls]]){const d=el('div');d.append(el('i','',k),el('b','',v));g.append(d)}box.append(g);
  const p=el('p','',`Congrats, ${q.who}! You said hey to all the boys and beat up the camera guy. ${q.score>q.TOTAL?'And you have more oranges than exist.':all?'And you saved every single orange slice.':'Sadly, nobody was filming.'}${heard}`),go=el('div','go');for(const[t,f]of[['Play again',()=>open(1)],['Watch it',()=>open(2)],['Main menu',()=>open(0)]]){const b=el('button','',t);b.onclick=()=>{b.blur();f()};go.append(b)}
  // the one ad in the park that is for something real
  const bk=el('a','book','Get Brad’s book');bk.href='https://www.amazon.com/dp/1797222651';bk.target='_blank';bk.rel='noopener';{const i=new Image;i.src='s/book.webp';i.alt='';bk.prepend(i)}
  const rain=el('div','rain');rain.setAttribute('aria-hidden','true');for(let i=0;i<34;i++){const o=el('i',i%3?'or':'bl');o.style.cssText=`left:${Math.random()*100}%;animation-duration:${2.6+Math.random()*2.6}s;animation-delay:${-Math.random()*5}s;--r:${Math.random()*720-360|0}deg;--s:${.7+Math.random()*.8}`;rain.append(o)}
  e.append(rain,box,p,go,bk,studio());e.hidden=false;e.classList.remove('on');e.offsetWidth;e.classList.add('on');document.body.classList.add('won')}
function show(title,text,list){card.replaceChildren();card.classList.toggle('home',!title);document.body.classList.add('menu');if(title){const h=document.createElement('h1');h.textContent=title;card.append(h)}else{const i=new Image;i.className='logo';i.src='basj-logo.svg';i.alt='Big Apple Sports Jam';card.append(i)}const p=document.createElement('p');p.textContent=text;card.append(p);
  if(!title){const w=document.createElement('div');w.className='who';w.setAttribute('role','group');w.setAttribute('aria-label','Pick your Brad');for(const id in BRADS){const b=document.createElement('button'),i=new Image,s=document.createElement('span');i.src=`p/pick${id}.webp`;i.alt='';s.textContent=BRADS[id].name;b.dataset.id=id;b.append(i,s);b.onclick=()=>{b.blur();pick(+id);if(keys())$('#card .go button')?.focus({preventScroll:true})};w.append(b)}card.append(w)}
  const g=document.createElement('div');g.className='go';for(const[t,f]of list){const b=document.createElement('button');b.textContent=t;b.onclick=()=>{b.blur();f()};g.append(b)}card.append(g);if(!title){card.append(studio());if(PREVIEW){const v=document.createElement('small');v.className='built';v.textContent='Test version, '+BUILT;card.append(v)}pick(who)}card.classList.remove('off');$('#hud').style.opacity=0}
// Play before the park is ready: the bar over the picture, and off he goes as soon as it is
let want=null;const go_=f=>{if(game&&!want){f();return}want=f;card.classList.add('off');document.body.classList.remove('menu');$('#load').classList.add('thin');$('#load').classList.remove('off')};
function begin(w){play=1;try{window.focus()}catch{}document.body.classList.remove('kb');awake();document.body.classList.remove('menu');watch=w;A.want=1;ui.kickd=0;A.play();card.classList.add('off');over.hidden=false;$('#hud').style.opacity=1;I.hit={};I.x=0;axes();VO.load();game.go(w);btns.hidden=!!w;if(touch&&!w)teach('walk');else ui.hint(w?(touch?'Tap to take over':'Press an arrow key to take over'):'Arrow keys to walk. Hold to run. Space to jump.',9)}
// private version only: everybody has been said hey to, the last fight is next
function ending(){const g=game;begin(0);teach();g.cue.length=0;for(const c of g.crew)if(/ban|tri/.test(c.n)){c.gone=9;for(const k in c.looks)c.looks[k].root.visible=false;c.sh.visible=false}g.b.x=74;g.v.x=75.2;g.fin.start(0)}
function take(){watch=0;btns.hidden=false;if(ui.last)ui.bar(ui.last);I.x=0;I.down={};game.go(0);ui.hint(touch?'Tap ahead to walk, behind to go back. Swipe up to jump.':'Arrow keys to walk. Hold to run. Space to jump.',6)}
// the arrow is down and he doesn't move although nothing holds him: let go of whatever it is, and leave a note about it
let mx_=0,mt_=0;function moves(g,dt){const k=play&&!watch&&!deals.open&&I.x?g.walk:0;if(!k||Math.abs(g.b.x-mx_)>.04){mx_=g.b.x;mt_=0;return}if((mt_+=Math.min(dt,.3))>k){mt_=0;const q=JSON.stringify(g.stuck());console.warn('stuck',q);try{localStorage.setItem('basj-stuck',BUILT+' '+q)}catch{}}}
// the keys go to whatever was clicked last. If that isn't the game any more, say so
const lost=$('#lost'),away=()=>{lost.hidden=touch||TEST||!play||!!watch||document.hidden||document.hasFocus()};addEventListener('blur',()=>setTimeout(away,350));addEventListener('focus',away);addEventListener('keydown',()=>{lost.hidden=true},{capture:true,passive:true});document.addEventListener('visibilitychange',away);
// ---- one run of the game
// on the website the start screen has a way back to the front page
if(/^\/game(\/|$)/.test(location.pathname))$('#site').hidden=false;
let game=null,token=0,raf=0;
// the game's own files, all asked for in one go once the start screen is there
const FILES='v/three.core v/three.module game character world park actor puppet lower mo legs jelly stage face gags pint huh lunch final ads sheet folk kicks trip trip-sheet apron judge eat own-sheet far far-sheet loops loop-sheet geese show-sheet'.split(' ');let code=null;const fetch_=()=>{for(const f of FILES){const l=document.createElement('link');l.rel='modulepreload';l.href=f+'.js';document.head.append(l)}return import('./game.js')};
// the opening: the logo lands, and the screen stays for three seconds at least, longer if the start screen isn't ready. Everything loads behind it. A tap or a key only wakes the sound
let intro=0,fail=0;const wait_=t=>new Promise(r=>setTimeout(r,t));for(const n of['keydown','keyup'])addEventListener(n,e=>{if(intro&&!e.ctrlKey&&!e.metaKey&&!e.altKey){if(n==='keydown')A.wake();e.preventDefault();e.stopImmediatePropagation()}},true);
const opening=TEST?null:(async()=>{const L=$('#load');intro=1;await Promise.race([L.querySelector('img').decode().catch(()=>{}),wait_(4000)]);L.classList.add('go');const t=performance.now();setTimeout(()=>{A.wake();A.hit('thud')},640);return()=>wait_(Math.max(0,3000-(performance.now()-t)))})();
async function curtain(){const L=$('#load');if(!L.classList.contains('show'))return;if(opening){await(await opening)();L.classList.add('bye');await wait_(170)}intro=0;if(!fail)L.classList.add('off');await wait_(opening?450:0);for(const e of L.querySelectorAll('.rays,.ring,.pow,.bar,b'))e.remove();L.classList.remove('show','go','bye')}
async function open(mode=0){const me=++token;cancelAnimationFrame(raf);$('#load').classList.remove('off');ui.progress(0);ui.say();ui.yell();ui.hint();card.classList.add('off');pl.classList.remove('on');btns.hidden=over.hidden=true;$('#hud').style.opacity=0;still();teach();deals.reset();hush.stop();for(const k in K)K[k]=0;I.down={};play=0;awake();want=null;A.want=0;A.halt();VO.stop(0);VO.stop(1);ui.bar();ui.near();ui.kickoff();ui.boss();ui.wipe();ui.lux();ui.skip();ui.cine(0);$('#win').hidden=true;document.body.classList.remove('won');$('#banner').classList.remove('on');$('#hey').classList.remove('on');try{game?.stop?.()}catch{}game=null;stage.replaceChildren();
  // the start screen first, over a still of the park. The park itself comes up behind it
  const menu=()=>show('','Say hey to the boys. Grab oranges. Watch your step.',[['Play',()=>go_(()=>begin(0))],['Watch it',()=>go_(()=>begin(1))],...(PREVIEW?[['Skip to the fight',()=>go_(ending)]]:[])]),up=()=>Promise.race([Promise.all([...card.querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,2500))]);
  $('#load').classList.remove('thin');if(!mode&&!TEST){menu();await up();if(me!==token)return;if(intro)curtain();else $('#load').classList.add('off');VO.first()?.catch(()=>{});
  // the music comes with the first touch or key, also when the park isn't there yet. Or right away, where the browser allows it
  A.wake();const tune=()=>{if(me===token&&!play&&!A.want&&!A.low&&A.ctx?.state==='running')A.menu()};if(A.ctx){A.ctx.onstatechange=tune;tune()}}
  const cv=document.createElement('canvas');stage.append(cv);let g;try{const{start}=await(code??=fetch_());g=await start({cv,I,ui,TEST,who})}catch(e){console.error(e);code=null;if(me===token){fail=1;$('#load').classList.remove('off');$('#load').append('The game did not load. Try reloading the page.')}return}
  if(me!==token){g.stop?.();return}game=g;let q=1;const size=()=>g.size(innerWidth,innerHeight,(devicePixelRatio||1)*q);size();open.size=size;g.sim(1/60);g.draw();
  // somebody else picked in the meantime
  if(g.who()!==who){await g.wear(who).catch(()=>{});if(me!==token)return;g.sim(1/60);g.draw()}cv.classList.add('on');
  if(mode)begin(mode-1);else if(TEST){menu();await up();if(me!==token)return}
  if(!intro){if(TEST)curtain();$('#load').classList.add('off')}if(want){const f=want;want=null;f()}else if(!mode&&!A.low)A.menu();if(VOICES&&PREVIEW)VO.load();
  if(TEST){Object.assign(globalThis,{sim:g.sim,draw:g.draw,g,I,K,begin,pick,steer,ui,hush,A,ready:true});return}
  // if the computer can't keep up, draw a little softer instead of stuttering
  // Safari holds some pages at 30 pictures a second (low power mode, a page inside a page). Softer doesn't help there, so it's tried for a moment first
  // the clock is the real one, also when a picture takes long: the voices don't wait for it either
  let last=performance.now(),slow=0,cnt=0,bad=0,was=0,q0=1,fine=0,soft=0,lag=0,nt=0;here();go=()=>{if(me!==token)return;clearTimeout(nt);cancelAnimationFrame(raf);last=performance.now();slow=cnt=lag=0;raf=requestAnimationFrame(loop)};
  const loop=n=>{if(me!==token)return;{const r=tired(g);if(r!==rest){if(was){q=q0;was=0;size()}slow=cnt=lag=0;rest_(r,1)}}const raw=(n-last)/1000,dt=Math.min(.3,Math.max(.001,raw));last=n;
    // far too slow: don't try things out, go down right away
    if(rest);else if(raw>.06&&raw<1.5){if(++lag>7&&q>.35){q=Math.max(.35,q*.7);lag=was=0;slow=cnt=0;size()}}else lag=Math.max(0,lag-.5);if(!rest&&raw>0&&raw<.25){slow+=raw;if(++cnt===(was?25:50)){const a=slow/cnt;if(was){const ok=a<was*.85;fine=ok?0:60;soft=ok;q=ok?Math.max(.5,q0*.8):q0;was=0;size()}else if(fine>0)fine--;else if(a>.0225&&q>.5){if(soft)q=Math.max(.5,q*.8);else{was=a;q0=q;q=.5}size()}slow=cnt=0}}const s=Math.max(1,Math.ceil(dt/.0175));// one bad moment must not freeze the whole game
    try{steer(dt);for(let k=0;k<s;k++)g.sim(dt/s);g.draw();moves(g,raw);hush.tick(g,raw);if(!!g.bit!==bit_)document.body.classList.toggle('bit',bit_=!!g.bit)}catch(e){if(bad++<5)console.error(e)}if(!rest)raf=requestAnimationFrame(loop);else if(rest<2)nt=setTimeout(()=>{raf=requestAnimationFrame(loop)},70)};raf=requestAnimationFrame(loop)}
// a third sound button for the voices, only once there are any
if(VOICES){const b=document.createElement('button');b.id='voice';b.hidden=true;b.title='Voices';b.setAttribute('aria-label','Voices');b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="#221619" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><circle cx="8.6" cy="8" r="4.1" fill="#221619"/><path d="M2 20.6c.5-4 2.9-5.9 6.6-5.9s6.1 1.9 6.6 5.9z" fill="#221619"/><path d="M15.7 5.4c1 1.6 1 3.7 0 5.3M19.3 3c2 3.1 2 7 0 10.1"/><path class="no" d="M3 3l18 18" stroke="#c23a2a" stroke-width="3"/></svg><b>Voices</b>';$('#sound').after(b);VO.found=()=>{b.hidden=false;ui.tw=null}}
// the very first tap only wakes the sound. If it lands on the sound button, or nothing has really been heard yet, the sound stays on
let cold=0;for(const n of['pointerdown','keydown'])addEventListener(n,()=>{cold=A.ctx?.state!=='running'},{capture:true,passive:true});
for(const[id,ks]of[['#sound',['music','sfx']],['#voice',['voice']]]){const b=$(id);if(!b)continue;const on=()=>ks.some(k=>A[k]),f=()=>{const o=on();b.setAttribute('aria-pressed',o);b.title=(ks[1]?'Sound':'Voices')+(o?' off':' on')+(ks[1]?' (M)':'');};f();b.onclick=()=>{if(ks[1]&&A.music&&!play&&(cold||A.heard<1.5)){cold=0;if(!keys())b.blur();return}const o=on();for(const k of ks)if(A[k]===o)A.toggle(k);if(!ks[1]&&!A.voice){VO.stop(0);VO.stop(1)}f();if(ks[1])hush.off();if(!keys()||play)b.blur();A.hit('pop')}}addEventListener('keydown',e=>{if(e.key.toLowerCase()==='m'&&!e.repeat&&!e.ctrlKey&&!e.metaKey)$('#sound').click()});for(const n of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(n,()=>A.wake(),{capture:true,passive:true});
// sound off: the cameraman has a question. Once per visit, out in the park only, never over a talk, a pop-up or a button
const hush=(()=>{let s=0,t=0,i=null,an=null,now=0;const mute=()=>!A.music&&!A.sfx,calm=g=>{const q=g.st,b=g.b;return q.live&&(!q.talk||q.talk.free)&&!g.fin.on&&!g.trip.on&&!g.kx.on&&!b.kick&&!b.fall&&!g.v.fall&&!['menu','close','cine','won','deal'].some(has)},
 free=g=>$('#kickhim').hidden&&$('#prem').matches('[hidden],.mini')&&g.crew.every(c=>c.done||c.x-g.b.x>4.5||g.b.x-c.x>1),go=(k,ms,e)=>i.animate(k,{duration:ms,easing:e||'linear',fill:'both'}),X=(x,y,r)=>({transform:`translate(${x}%,${y}%) rotate(${r}deg)`,easing:'ease-in-out'});
 return{off(){if(!s&&mute()){s=1;t=0;now=!has('menu');if(!i){i=new Image;i.id='ask';i.alt='';i.onerror=()=>{s=4};i.src='s/mute.webp'}}},
 tick(g,dt){if(!s||s>3)return;const v=g.v,T=g.st.talk;
  // pressed out in the park, small talk stops after the line that is running; pressed on the start screen, he lets the opening play
  if(s===1){if(!mute()){s=v.ask=0;return}v.ask=i.naturalWidth&&calm(g)&&free(g)&&(now||!T||v.ask)?1:0;t=v.ask&&!T?.on?t+dt:0;if(t<.25)return;s=2;t=0;v.off=1;document.body.append(i);
   an=go([{...X(108,6,16),easing:'cubic-bezier(.2,.8,.3,1)'},{...X(-2,0,-3.5),offset:.12},{...X(0,0,0),offset:.18},{...X(0,0,0),offset:.42},{...X(-2.5,1.5,-2.5),offset:.46},{...X(0,0,0),offset:.5},{...X(-2.5,1.5,-2.5),offset:.54},{...X(0,0,0),offset:.58},X(0,0,0)],3600);return}
  t+=dt;if(s===2){const on=!mute(),no=!calm(g);if(!on&&!no&&t<3.6)return;const f=getComputedStyle(i).transform;s=3;an.cancel();an=go([{transform:f==='none'?'translate(0,0)':f},{transform:'translate(112%,8%) rotate(14deg)'}],no?170:340,'ease-in');if(no)v.off=v.ask=0;i.seen=t>1.5||on;t=0;return}
  if(t<.36)return;i.remove();v.off=v.ask=0;t=0;s=i.seen?4:1},stop(){if(s===2||s===3){i.remove();s=t>1.5||i.seen?4:1;t=0}}}})();
$('#near').onclick=e=>{e.currentTarget.blur();I.hit.t=1};
addEventListener('resize',()=>{ui.tw=ui.tr=null;notch();open.size?.()});open(0);
