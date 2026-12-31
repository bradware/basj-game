// The last round. The scoreboard loses its b and its j, the sun goes down, and the camera man has had enough of being kicked.
import * as T from './v/three.module.js';import {ss} from './actor.js';import {BOSS,NAME,MIC} from './level.js';
const cl=T.MathUtils.clamp,mix=(a,b,t)=>a+(b-a)*t,R=(a,b)=>a+(b-a)*Math.random(),pick=a=>a[Math.random()*a.length|0],heard={};
// everybody goes through all his lines before he repeats one
const yell=n=>{const l=heard[n]?.length?heard[n]:heard[n]=[...BOSS.cheer[n]].sort(()=>Math.random()-.5);return l.pop()};
export const AX=74.4,HP=3;                       // the middle of the ring, and how many kicks it takes
// how lit the b and the j are, copied from the end of the movie (seconds)
const LIT=[[0,1],[.10,1],[.17,.35],[.30,1],[.48,1],[.60,.55],[.68,.15],[.80,.05],[.92,.45],[1.0,.0],[1.45,0],[1.5,.6],[1.56,0],[99,0]];
const lit=t=>{let i=0;while(LIT[i+1][0]<t)i++;const[a,x]=LIT[i],[b,y]=LIT[i+1];return mix(x,y,cl((t-a)/(b-a),0,1))};
// where everybody stands to watch: x from the middle, z, size
const RING={ant:[-3.05,-1.50,1],lac:[-1.72,-1.95,1],rei:[-.30,-2.15,1],dou:[1.58,-1.95,1],tre:[2.72,-1.50,1]};
export function makeFinal(X){
  const{scene,b,v,crew,ui,board,dusk,trees,sky,sfx,puff,I}=X;let ph='',t=0,n=0,k=0,hp=HP,mode='',mt=0,Y=null,wait=.3,turn=[],lit0=1,base=null,swings=0,last='',auto=0,hopT=0,wipe=0;
  const reg=m=>{if(!m.material||m.userData.keep)return;for(const o of[].concat(m.material))if(o.color&&!base.some(z=>z.o===o))base.push({o,c:o.color.clone(),far:m===trees?2:m.renderOrder>=10&&m.renderOrder<140?0:1})};
  // another outfit, if it's here already
  const wear=(n,k)=>{const c=crew.find(c=>c.n===n);if(c&&!c.gone&&c.looks[k]&&c.want!==k){c.want=k;return c}};let tv=0;
  const F={ti:new T.Color,dk:new T.Color(0x201b45).convertLinearToSRGB(),on:0,rate:1,k:0,cam:null,fists:0,want:null,pow:1,
    get phase(){return ph},get hp(){return hp},get mode(){return mode},/* the super move is there for the taking */get ready(){return ph==='fight'&&F.sup===1&&F.ask>0},mic(){if(F.sup!==1||ph!=='fight')return;F.sup=2;ui.near();ui.hint();F.next=null;F.hush();mode='';ph='mic';t=0;X.minute.start()},
    start(a){F.on=1;auto=a;t=0;ph=Math.abs(b.x-AX)>7?'wipe':'look';F.far=ph==='wipe';ui.hint();ui.near();ui.kickoff?.();ui.boss();ui.cine(1);X.fetch()},
    // everything in the picture gets darker and bluer, except the sign, which is where the light comes from
    night(q){if(!base){base=[];scene.traverse(reg)}
      const A=[[.80,.68,.90],[.60,.49,.72],[.30,.23,.34]];for(const z of base){const a=A[z.far];z.o.color.setRGB(z.c.r*mix(1,a[0],q),z.c.g*mix(1,a[1],q),z.c.b*mix(1,a[2],q))}dusk.material.opacity=q;(F.bg??=scene.background.clone());scene.background.copy(F.bg).multiply(F.ti.setRGB(1-.80*q,1-.80*q,1-.55*q)).convertLinearToSRGB().lerp(F.dk,q).convertSRGBToLinear();sky.visible=q<.98;sky.material.color.setRGB(1-.80*q,1-.80*q,1-.55*q);dusk.visible=q>0;board.day(1-q);F.k=q},
    // a drawing that came in after it got dark
    fresh(r){if(base){r.traverse(reg);F.night(F.k)}},
    // Doug is ready to go
    strip(){const c=wear('dou','bare');if(!c||!F.tee)return;sfx('whip');const m=F.tee;m.visible=true;m.position.set(c.x+.05,1.15,c.z+.02);m.rotation.z=.2;m.scale.set(1,1,1);tv=3.6;c.q.hop=1},
    gather(){for(const c of crew){if(c.gone||!RING[c.n])continue;const[x,z]=RING[c.n];c.want='main';c.to=AX+x;c.z=z;X.stand(c,AX+x+(x<0?-3.4:3.0),z)}
      n=1;X.low();
      b.x=AX-.95;b.vx=0;b.fall=0;b.y=0;b.face=1;v.x=AX+.75;v.vx=0;v.fall=0;v.face=-1;v.side=-1},
    // the boys won't let him out: he bounces off them back into the middle
    ring(v){const k=2.35;if(!/fight|ko/.test(ph)){v.x=cl(v.x,AX-4.2,AX+4.2);return}const e=v.x-AX;if(Math.abs(e)>k){v.x=AX+Math.sign(e)*k;if(v.vk*e>0)v.vk*=-.35;if(v.vx*e>0)v.vx*=-.35;const c=crew.filter(c=>c.to!=null&&!c.gone).sort((p,q)=>Math.abs(p.x-v.x)-Math.abs(q.x-v.x))[0];if(c&&t-(F.sh||-9)>.8){F.sh=t;c.q.hop=1;c.nod.v+=6}}},
    // Ryan's own legs: how fast he wants to go right now
    drive(dt){if(ph!=='fight'&&ph!=='ko')return/talk|mic/.test(ph)&&!v.fall?cl((AX+.75-v.x)*2.6,-2,2):0;if(v.fall||ph==='ko')return 0;mt+=dt;const d=b.x-v.x,D=Math.abs(d),s=Math.sign(d)||1,fast=1+(HP-hp)*.16;
      if(mode==='stalk'){const to=2.15,w=(D-to)*1.9*s;if(mt>R(1.0,1.5)/fast&&D<3.2&&!b.fall&&!b.safe){mode='wind';mt=0;if(!X.voiced()&&!F.next)F.next=[0,pick(BOSS.swing),1.0,.45]}return cl(w,-2.5*fast,2.5*fast)+Math.sin(t*5)*.35}
      if(mode==='wind'){if(mt>.52/Math.sqrt(fast)){mode='lunge';mt=0;F.dir=s;sfx('whip')}return-s*.7}
      if(mode==='lunge'){if(D<.52&&b.y<.62&&!b.fall&&!b.safe&&!b.kick){X.knock(F.dir);F.next=[.01,pick(BOSS.hit),2,1.4];mode='rest';mt=0}else if(mt>.62||v.x>AX+2.3&&F.dir>0||v.x<AX-2.3&&F.dir<0){mode='rest';mt=0;puff(5)}return F.dir*5.4*fast}
      if(mt>(b.fall?2.4:1.15)){mode='stalk';mt=0}return 0},
    kicked(){if(ph!=='fight')return;hp--;if(F.sup===1&&F.ask>0)F.ask=99;ui.boss(hp,HP);for(const c of crew)if(!c.gone&&c.q)c.q.hop=1;if(hp<=0){ph='ko';t=0;F.next=null;F.rate=.28;F.pow=2.6;v.vk*=1.5;sfx('ko');puff(16,1.5,0,v.x);X.shake(1.4)}else{if(hp===2&&!F.sup){F.sup=1;F.ask=0;X.minute.make()}mode='rest';mt=0;F.next=[.25,pick(BOSS.hurt),1.8,1.4]}},
    // the boys yell the whole fight, one at a time, and never over Ryan or he over them. Everybody gets a turn before anybody gets two
    crowd(dt){if(Y){Y.t-=dt;if(Y.t>0){X.yell(Y.c,Y.s);return}Y=null;X.yell();wait=R(.12,.35)}else if((wait-=dt)<0&&!F.next&&!X.voiced()){if(!turn.length)turn=crew.filter(c=>!c.gone&&BOSS.cheer[c.n]).sort(()=>Math.random()-.5);if(turn.length>1&&turn.at(-1).n===last)turn.reverse();const c=turn.pop();if(!c)return;last=c.n;const s=yell(c.n);{const h=X.shout?.(c.n,s);Y={c,s,v:!!h,t:Math.max(Array.isArray(s)?2.2:1.7,h?h.len+.25:0)}}c.q.hop=1;c.nod.v+=6}},
    hush(){if(Y){Y=null;X.yell();X.shout?.()}},
    up(v){if(ph==='fight'){mode='stalk';mt=0}},
    say(w,s,len=1.7,c){X.talk({L:[[w,s,{t:len,c}]],i:0,t:0,free:1})},
    skip(){if(ph==='look'&&t>.4)t=Math.max(t,5.3)},
    // plays the fight by itself in Watch mode
    pilot(kick){const d=v.x-b.x,D=Math.abs(d);I.x=0;if(ph!=='fight'||b.fall)return;if(mode==='lunge'&&D<1.7&&b.ground&&!b.kick&&n!==2){I.hit.a=1;I.down.a=1}else if(v.fall)I.x=D<2?-Math.sign(d):0;else if(b.ground&&D<2.7&&(mode==='rest'&&mt>.25||mode==='wind'&&mt>.22&&swings%2))kick();else if(D>2.6)I.x=Math.sign(d)},
    step(dt){if(!F.on)return;t+=dt;if(X.minute.step(dt,X.line_()))F.land=1;if(n)wear('ant','beaver');
      {const m=F.tee;if(m?.visible&&tv){tv-=9*dt;m.position.y+=tv*dt;m.position.x+=.62*dt;m.rotation.z-=5.2*dt;if(m.position.y<.10&&tv<0){m.position.y=.10;tv=0;m.rotation.z=-1.5;m.scale.set(.55,1,1)}}}
      // the boys come running and make a ring
      if(n)for(const c of crew)if(c.to!=null&&!c.gone){const e=c.to-c.x;if(Math.abs(e)>.02){X.stand(c,c.x+Math.sign(e)*Math.min(Math.abs(e),3.1*dt),c.z,Math.abs(Math.sin(t*11+c.z*3))*.07)}else if(e){X.stand(c,c.to,c.z,0)}}
      if(ph==='wipe'){ui.wipe(cl(t/.9,0,1));if(t>.45&&!wipe){wipe=1;v.x=AX-2.6;b.x=AX-1.3;b.vx=0;F.jump=1}if(t>.9){ui.wipe();ph='look';t=0}}
      else if(ph==='look'){const f=t-1.75;F.cam=ss(0,1.25,t)*(1-ss(5.2,6.3,t));const q=f>0?lit(f):1;board.lit(q);if(f>0&&Math.abs(q-lit0)>.3){lit0=q;sfx('buzz')}
        // the daylight goes with the letters: two dips, then down for good
        F.night(f<=0?0:cl((1-q)*.22+ss(1.0,2.9,f),0,1));if(t>3.0&&!n)F.gather();if(t>6.0){ph='down';t=0;F.cam=0}}
      // he puts the camera down first and doesn't say why
      else if(ph==='down'){F.fists=t>.35?1:0;if(t>1.75){ph='talk';t=0;X.talk({n:'boss',L:X.kicks()?BOSS.open:BOSS.never,i:0,t:0,main:1,st:0,at:AX-.95,fx:1});ui.cine(0)}}
      else if(ph==='talk'){if(!X.busy()){ph='strip';t=0}}
      // a moment for Doug before the bell
      else if(ph==='strip'){if(!F.bare&&t>.12){F.bare=1;F.strip()}if(t>(tv||F.bare&&F.tee?.visible?1.3:.12)){ph='go';t=0;ui.boss(hp,HP);ui.banner('Final boss','The camera guy');sfx('bell');X.music('fight')}}
      else if(ph==='go'){if(t>1.7){ph='fight';t=0;mode='stalk';mt=-.4;if(!auto)ui.hint(X.touch?'Tap Kick to kick him. Swipe up to jump when he swings.':'K to kick him. Space to jump over him when he swings.',7)}}
      else if(ph==='fight'){if(Math.abs(b.x-AX)>2.5){b.x=AX+Math.sign(b.x-AX)*2.5;if(b.vx*(b.x-AX)>0)b.vx*=-.3}F.crowd(dt);if(F.next&&(F.next[0]-=dt)<0){if(!X.voiced()&&!Y?.v){F.say('v',F.next[1],F.next[2]);F.next=null}else if(F.next[0]<-F.next[3])F.next=null}if(mode==='wind'&&mt<dt*1.5)swings++;if(v.fall>2.5&&mode==='rest'){mode='stalk';mt=-.2}
        // one kick in, somebody can hand him the mic. If nobody does he takes it himself
        if(F.sup===1&&!v.fall&&!b.fall&&!b.kick&&b.ground){if(!F.ask){ui.near(MIC,1,1);sfx('egg')}F.ask+=dt;if(mode!=='lunge'&&F.ask>(auto?.7:2.6)&&!X.voiced())F.mic()}}
      // nobody laughs
      else if(ph==='mic'){for(const c of crew)if(c.q)c.q.hop=0;if(F.land){F.land=0;hp--;ui.boss(hp,HP);ui.banner('Nobody laughed','');sfx('ko');X.shake(1.1);v.fall=.001;v.fd=1;v.vk=2.6;puff(9,1.2,0,v.x);if(hp<=0){ph='ko';t=0;F.rate=.28;F.pow=2.6;v.vk=4}}else if(!X.minute.on&&!X.busy()&&v.fall>.9||t>16){ph='fight';t=0;mode='rest';mt=0;wait=.4;X.music('fight');sfx('bell')}}
      else if(ph==='ko'){F.rate=t<.42?.28:1;board.lit(t>.42?(t<.55?.6:t<.62?.1:1):0);if(t>.42&&!F.won){F.won=1;sfx('crowd');X.music('win');ui.boss();ui.banner('K.O.','')}if(t>.9)F.crowd(dt);if(t>2.6){F.hush();ph='win';t=0;{const to=AX+(Math.abs(b.x-AX+1)<Math.abs(b.x-AX-2.15)?-1:2.15);X.talk({n:'boss',L:BOSS.win,i:0,t:0,main:1,at:to,fx:v.x<to?-1:1})}}}
      else if(ph==='win'){if(!X.busy()&&!F.over){const c=F.apron&&crew.find(c=>c.n==='dou');if(!F.dressed&&c&&!c.gone&&c.looks.apron){F.dressed=1;F.C=c;ph='windress';t=0;ui.cine(1)}else if(X.trip(t))F.over=1}}
      // nobody flies without a shirt: Doug gets his apron on first, and gives everybody a moment to read it
      else if(ph==='windress'){const c=F.C,a=F.apron,go=.55,LAST=4.7;F.near=ss(0,.6,t)*(1-ss(LAST,LAST+.6,t));F.closer=ss(go+1.3,go+2.3,t);if((I.hit.a||I.hit.b||I.hit.u||I.hit.x)&&t>.4&&t<LAST)t=LAST;I.hit.a=I.hit.b=I.hit.u=I.hit.x=0;
        if(t>go&&!a.did){a.did=1;a.go();sfx('whip')}const e=a.step(dt);if(e==='on'){X.change(c,'apron');sfx('land');c.q.hop=1;c.nod.v+=10}else if(e==='tie'){sfx('whip');c.nod.v+=6}else if(e==='done')sfx('orange')
        if(t>=LAST&&c.look!=='apron'){a.off();X.change(c,'apron')}if(t>LAST+.6){F.near=0;ph='win';t=0}}
      if(F.won){hopT-=dt;if(hopT<0){hopT=.42;const L=crew.filter(c=>!c.gone&&c.q&&(ph!=='windress'||c.n!=='dou'));pick(L).q.hop=1;}}},
    // the shot of the sign, or the ring from the front
    camera(cam,pos,tar,fov,asp){if(F.near){const q=F.near,r=F.C.looks[F.C.look].root.position,d=pos.z-r.z,u=F.closer,hh=mix(Math.max(3.15,2.35/asp),Math.max(1.75,1.30/asp),u);cam.fov=mix(fov,2*Math.atan(hh/2/d)*57.2958,q);cam.position.set(mix(pos.x,F.C.x,q),mix(pos.y,1.45,q),pos.z);cam.lookAt(mix(tar.x,F.C.x,q),mix(tar.y,mix(asp<1.05?1.62:1.50,asp<1.05?1.20:1.24,u),q*q),mix(0,r.z,q));return}
      const q=F.cam||0;if(q){const w=board.w*(asp<1.05?1.10:Math.max(1.25,1.0*asp)),d=pos.z+17,hc=board.h*.60;cam.fov=mix(fov,2*Math.atan(w/asp/2/d)*57.2958,q);cam.position.set(mix(pos.x,AX,q),mix(pos.y,2.1,q),pos.z);cam.lookAt(mix(tar.x,AX,q),mix(tar.y,mix(2.1,hc,pos.z/d),q),0)}}};
  return F}
