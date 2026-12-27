// Every one of the boys can be kicked, and every one of them has his own answer to it.
import {ss} from './actor.js';import {KICKED,CREW} from './level.js';
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
export function makeKicks(X){
  const{b,v,crew,pic,puff,sfx,tr}=X;let q=null,said=0;const seen=new Set,turn={},P={};
  // the things they answer with, and the noise it makes, in letters
  const mk=(n,w,o)=>{const m=pic(n,w,{o,foot:0});m.visible=false;return P[n]=m};
  mk('pan',.62,60);mk('heart',.24,138);mk('bottle',.15,138);mk('ball',.13,138);for(let i=0;i<3;i++)P['wave'+i]=pic('wave',1,{o:59,foot:0}),P['wave'+i].visible=false;for(let i=0;i<3;i++)P['n'+i]=pic('mnote',.17,{o:138,foot:0}),P['n'+i].visible=false;for(const w of['clang','bwong','bonk','mwah','hiss','gol','uno','dos','tres'])mk('w_'+w,1.0,139);
  let W=null;const word=(n,x,y,s=1)=>{if(W)W.m.visible=false;const m=P['w_'+n];W={m,t:0,x,y,s};m.visible=true},words=dt=>{if(!W)return;const m=W.m;W.t+=dt;const k=cl(W.t/.16,0,1),z=(k<1?mix(.2,1.18,k):mix(1.18,1,cl((W.t-.16)/.12,0,1)))*W.s*X.big();m.scale.setScalar(z);m.position.set(W.x,W.y+W.t*.10,.32);m.material.opacity=1-ss(.75,1.0,W.t);if(W.t>1){m.visible=false;m.material.opacity=1;W=null}};
  const say=(s,t=1.7)=>X.talk({L:[['c',s,{t,c:q.c}]],i:0,t:0,free:1}),once=(k,at,f)=>{if(q.t>=at&&!q.did[k]){q.did[k]=1;f()}},root=()=>q.c.looks[q.c.look].root;
  const line=n=>{const l=KICKED[n],i=turn[n]=((turn[n]??-1)+1)%l.length;return l[i]};
  // Brad ends up on his back, without losing any oranges
  const flat=(dir,vx=2.7,vy=2.8)=>{b.fall=.001;b.fd=dir;b.vx=dir*vx;b.vy=vy;b.ground=false;X.fell();X.shake(1);X.drop(-dir*.5,2.5);puff(6,1.1);sfx('kick')};
  const fly=(m,u,x0,y0,x1,y1,up,spin)=>{m.visible=u>0&&u<1;m.position.set(mix(x0,x1,u),mix(y0,y1,u)+Math.sin(u*Math.PI)*up,.25);m.rotation.z=u*spin};
  const DO={
    // Anthony catches the foot, and is lovely about it
    ant:{len:2.6,step(dt){const t=q.t,R=root();b.kick=t<1.75?b.hit+.2:b.kick;R.rotation.z=q.s*.07*ss(.1,.4,t)*(1-ss(1.7,2,t));once('a',.02,()=>sfx('pop'));once('b',.42,()=>{word('mwah',q.c.x-q.s*.10,2.35);sfx('kiss')});once('c',1.3,()=>say(q.l,1.9));
      const u=(t-.45)/1.5,h=P.heart;h.visible=u>0&&u<1;if(h.visible){h.position.set(q.c.x-q.s*.42+Math.sin(u*9)*.07,1.25+u*.95,.3);h.scale.setScalar(ss(0,.12,u)*(1-ss(.8,1,u)));h.rotation.z=Math.sin(u*7)*.2}return t<1.75?{y:Math.abs(Math.sin(t*8.5))*.05,rot:-q.s*Math.sin(t*8.5+.6)*.05}:null}},
    // Lachie's legs are still cooked. He goes over like a plank, and answers from down there
    lac:{len:3.3,step(dt){const t=q.t,R=root(),A=q.s>0?1.12:1.46,f=t<.5?ss(0,.5,t)**1.6:1+Math.sin(cl((t-.5)/.3,0,1)*Math.PI)*-.07,up=ss(2.45,3.1,t);R.rotation.z=-q.s*A*f*(1-up);R.position.y=Math.sin(up*Math.PI)*.10;once('a',.46,()=>{sfx('thud');X.shake(.7);puff(9,1.2,0,q.c.x+q.s*.9)});once('b',.62,()=>say(q.l,1.9));
      once('w',1.15,()=>sfx('whip'));fly(P.bottle,(t-1.15)/.42,q.c.x+q.s*.7,.75,b.x,1.75,.55,q.s*9);once('c',1.57,()=>{word('bonk',b.x-q.s*.42,2.36);sfx('clack');b.head.v+=11;b.sq.v-=3;X.shake(.5)});return null}},
    // Rei needs a ball. Brad is right there
    rei:{len:3.0,step(dt){const t=q.t,D=.60,n=Math.floor(t/D),u=t/D-n,x=q.c.x-q.s*.30;q.ju=null;if(n<3){q.ju=u;for(let i=0;i<3;i++)once('k'+i,i*D,()=>{sfx('kick');b.sq.v+=4;puff(3,.7);word(KICKED.uno[i],q.c.x+q.s*.80,1.85+i*.12,1.05)});b.kick=0;b.vx=b.vy=0;b.ground=false;b.x=mix(q.x0,x,ss(0,.4,t));const y=.62+(n===0?.88:1.0)*4*u*(1-u);b.y=n===0?mix(0,y,ss(0,.18,t)):y;return{rot:-q.s*6.283*ss(.02,.98,u)}}
      once('g',3*D,()=>{word('gol',q.c.x+q.s*.1,2.55,1.1);sfx('hey');b.y=.9;b.x=x;flat(-q.s,3.6,4.2)});once('l',3*D+.35,()=>say(q.l,1.6));return null}},
    // you do not want to know what that does to a banjo
    ban:{len:2.9,step(dt){const t=q.t,R=root();R.rotation.z=Math.sin(t*46)*.05*Math.exp(-t*5);once('a',.02,()=>{word('bwong',q.c.x-q.s*.1,2.25);sfx('bwong');X.shake(.6);b.sq.v+=4});once('b',.5,()=>say(q.l,1.5));
      once('c',1.35,()=>{sfx('bwong');q.c.nod.v+=14;q.w=1;flat(-q.s,3.4,2.6)});for(let i=0;i<3;i++){const u=(t-1.35-i*.13)/.7,m=P['wave'+i];m.visible=u>0&&u<1;if(m.visible){m.position.set(q.c.x,1.05,-1.2);m.scale.setScalar(.3+u*3.4);m.material.opacity=1-u}const k=(t-1.4-i*.2)/1.1,z=P['n'+i];z.visible=k>0&&k<1;if(z.visible){z.position.set(q.c.x+(i-1)*.35+Math.sin(k*6+i)*.1,1.5+k*.9,.3);z.rotation.z=Math.sin(k*8+i)*.3;z.scale.setScalar(ss(0,.2,k)*(1-ss(.8,1,k)))}}return null}},
    // Doug brought a pan
    dou:{len:2.5,step(dt){const t=q.t,m=P.pan,e=Math.exp(-t*2.6);m.visible=t<2.05;m.position.set(q.c.x-q.s*(.50+Math.sin(t*60)*.02*e),1.02+mix(-.5,0,ss(-.1,.05,t))-ss(1.7,2.0,t)*.5,.2);m.rotation.z=q.s*(.10+Math.sin(t*52)*.10*e);m.scale.setScalar(ss(-.08,.04,t)*(1-ss(1.75,2.05,t))+.001);once('a',0,()=>{word('clang',q.c.x-q.s*.25,2.38);sfx('clang');X.shake(.9)});once('b',.75,()=>say(q.l,1.5));b.kick=t<.5?b.hit+.16:b.kick;return t<1.6?{rot:Math.sin(t*68)*.075*e,x:Math.sin(t*81)*.035*e}:null}},
    // Trevor stays asleep. She doesn't
    tre:{len:3.0,step(dt){const t=q.t,k=ss(.62,.74,t);if(t<.74)q.bx=b.x;q.sn=k*(1-ss(1.0,1.6,t));once('a',.02,()=>{q.c.nod.v+=10;q.c.q.hop=.35});once('b',.12,()=>say(KICKED.zzz,.5));once('w',.60,()=>sfx('hiss'));once('c',.74,()=>{word('hiss',mix(q.c.x,b.x,.62),2.30);flat(-q.s,3.0,3.1)});once('l',1.35,()=>say(q.l,1.6));return null}},
    // Tripp has a ball in his hand and a wedding to get to
    tri:{len:2.7,step(dt){const t=q.t,R=root();R.rotation.z=-q.s*.10*ss(0,.12,t)*(1-ss(.35,.62,t))+q.s*.09*ss(.55,.66,t)*(1-ss(.8,1.1,t));once('w',.62,()=>sfx('whip'));fly(P.ball,(t-.62)/.20,q.c.x-q.s*.3,1.55,b.x+q.s*.05,1.68,.02,q.s*8);once('c',.82,()=>{word('bonk',b.x,2.42);sfx('clack');flat(-q.s,2.8,2.9)});once('l',1.15,()=>say(q.l,1.6));return null}}};
  const end=()=>{const R=root();R.rotation.z=0;R.position.y=0;for(const k in P)if(!k.startsWith('w_'))P[k].visible=false;const n=q.c.n;q=null;if(seen.size===CREW.length&&said<2){said=2;X.egg('You have now kicked everyone you love.')}else if(!said&&!X.busy()){said=1;X.talk({L:[['v',KICKED.ryan,{t:2.4}]],i:0,t:0,free:1})}if(b.kick)b.kick=0;return n};
  return{get on(){return!!q},get c(){return q?.c},get n(){return seen.size},DO,
    // the foot has landed
    hit(c){const s=Math.sign(c.x-b.x)||b.face;q={c,t:0,s,x0:b.x,l:line(c.n),did:{}};b.vx=0;c.nod.v+=6;seen.add(c.n);sfx('kick');{const j=c.looks[c.look]?.jig;if(j){j.boing(1.1);sfx('boing')}}puff(4,.8,0,c.x-s*.3);return DO[c.n].len},
    // Rei's knee keeps Brad's time, not the ball's; the snake gets somewhere to go
    get ju(){return q?.ju},snake(pts,h,look){if(!q?.sn)return pts;const k=q.sn,X0=q.bx-q.c.x+q.s*.10,Y0=1.30,n=pts.length-1;return pts.map((p,i)=>{const u=ss(.45,1,i/n)*k;return[mix(p[0],X0,u),mix(p[1],Y0,u)+Math.sin(cl((i/n-.45)/.55,0,1)*Math.PI)*.20*k]})},get fat(){return 1+1.1*(q?.sn||0)},
    // moves Brad and the other one. What comes back is where to draw Brad
    step(dt){words(dt);if(!q)return null;q.t+=dt;const r=DO[q.c.n].step(dt);if(q&&q.t>=DO[q.c.n].len)end();return r}};
}
