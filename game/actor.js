import * as T from './v/three.module.js';
import {Face,visemeOf} from './face.js';
// Procedural acting: planted feet, two-bone IK, eyes before head before body, springs on everything that is loose.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion,cl=T.MathUtils.clamp,mix=(a,b,t)=>a+(b-a)*t;
export const ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
export class Spring{constructor(v=0,w=10,z=1){this.x=v;this.v=0;this.t=v;this.w=w;this.z=z}step(dt){for(let n=Math.ceil(dt/.012),h=dt/n;n--;){this.v+=((this.t-this.x)*this.w*this.w-2*this.z*this.w*this.v)*h;this.x+=this.v*h}return this.x}snap(v){this.x=this.t=v;this.v=0}}
export class VSpring{constructor(v,w=10,z=.85){this.x=v.clone();this.t=v.clone();this.v=V();this.w=w;this.z=z}step(dt){for(let n=Math.ceil(dt/.012),h=dt/n;n--;){for(const k of'xyz'){this.v[k]+=((this.t[k]-this.x[k])*this.w*this.w-2*this.z*this.w*this.v[k])*h;this.x[k]+=this.v[k]*h}}return this.x}}
const mA=new T.Matrix4,mB=new T.Matrix4;
export function basis(m,a,b){const f=a.clone().normalize(),s=b.clone().addScaledVector(f,-b.dot(f)).normalize();return m.makeBasis(f,s,f.clone().cross(s))}
export function aim(r1,r2,a,b){basis(mA,r1,r2).transpose();basis(mB,a,b).multiply(mA);return Q().setFromRotationMatrix(mB)}
export function ik(S,E,l1,l2,pole){const d=E.clone().sub(S);let L=d.length();const mx=(l1+l2)*.9985;if(L>mx){d.multiplyScalar(mx/L);L=mx}L=Math.max(L,Math.abs(l1-l2)+.01);d.normalize();const a=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-a*a)),p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();return{k:S.clone().addScaledVector(d,a).addScaledVector(p,h),e:S.clone().addScaledVector(d,L)}}
export const HANDS={relax:[.28,.34,.42,.52,.18],open:[.03,.02,.04,.08,-.05],flat:[.0,.0,.0,.03,.15],fist:[1.45,1.5,1.5,1.5,.75],hold:[.85,.9,.95,1.0,.55],phone:[.55,.6,.65,.75,.35],point:[.02,1.45,1.5,1.5,.7],pinch:[.95,.6,.45,.4,.75],bat:[1.25,1.3,1.32,1.35,.8],cam:[.75,.95,1.05,1.1,.5],ok:[1.05,.15,.08,.05,.85],camL:[.45,.5,.6,.7,.35]};
let uid=0;
export class Actor{
  constructor(c){this.c=c;this.id=c.id;this.root=c.root;const d=c.meta.dim;this.d=d;this.B=c.B;this.pos=V();this.yaw=0;this.wantYaw=null;this.vel=V();this.goal=V();this.speed=0;this.phase=0;this.moving=false;this.t=Math.random()*50;this.seed=uid++*13.7;
    const r=n=>c.B[n].rest;this.r=r;this.hipx=r('thL').x;this.l1=r('thL').distanceTo(r('shL'));this.l2=r('shL').distanceTo(r('ftL'));
    this.feet=[0,1].map(i=>({p:V(),yaw:0,pitch:0,sw:null,from:V(),fy:0,fp:0,t:0,cool:0}));this.footOv=[null,null];this.stance=1.08;this.turnout=.13;
    this.lean=new Spring(0,7,.8);this.side=new Spring(0,7,.8);this.twist=new Spring(0,8,.85);this.crouch=new Spring(0,8,.8);this.hx=new Spring(0,11,.85);this.hy=new Spring(0,11,.85);this.hz=new Spring(0,8,.8);this.shrug=new Spring(0,11,.7);this.turnV=new Spring(0,9,1);this.weight=new Spring(0,3.2,1);
    this.pose={lean:0,side:0,twist:0,crouch:0,tilt:0,nod:0,shrug:0,weight:0};this.look=null;this.eyeOnly=0;
    this.arm={};for(const s of'LR'){const g=s=='L'?1:-1,m=V(g,1,1);this.arm[s]={g,ad:V(...d.ad).multiply(m),med:V(...d.med).multiply(m),w:new Spring(0,9,1),pos:new VSpring(V(g*.25,-.5,.1),11,.78),pole:V(g*.6,-.4,-1),q:Q(),tgt:null,cur:[...HANDS.relax],hand:'relax',wp:V(),wq:Q()}}
    this.hem=[new Spring(0,13,.38),new Spring(0,13,.38)];this.ry=r('hips').y;this.face=new Face(c);this.gaze=[0,0];this.blink=2;this.blinkT=0;this.faceSet={};this.say=null;this.jaw=new Spring(0,28,.8);this.prev=V();this.pv=V();this.brow=[new Spring(0,16,.7),new Spring(0,16,.7)];this.fclock=0;this.shY=r('uaL').y;this.speedMax=1.55;this.heading=true}
  place(x,z,yaw){this.pos.set(x,0,z);this.yaw=yaw;this.vel.set(0,0,0);this.goal.set(0,0,0);this.wantYaw=null;this.moving=false;this.path=null;this.feet.forEach((f,i)=>{const h=this.home(i);f.p.copy(h);f.yaw=yaw+(i?-1:1)*this.turnout;f.sw=null;f.pitch=0;if(this.footOv[i])f.pitch=this.footOv[i].pitch||0});this.prev.copy(this.pos);this.pv.set(0,0,0);return this}
  fwd(){return V(Math.sin(this.yaw),0,Math.cos(this.yaw))}
  toWorld(x,y,z){const c=Math.cos(this.yaw),s=Math.sin(this.yaw);return V(this.pos.x+x*c+z*s,y,this.pos.z-x*s+z*c)}
  home(i){const o=this.footOv[i],g=i?-1:1;return o?this.toWorld(o.x,o.y||0,o.z):this.toWorld(g*this.hipx*this.stance,0,this.stagger?this.stagger*g:0)}
  face_(o){Object.assign(this.faceSet,o);return this}
  armTo(s,o){const a=this.arm[s];if(!o){a.tgt=null;a.hand='relax';return this}a.tgt=o;a.hand=o.hand||'relax';if(a.w.x<.02)a.pos.x.copy(a.free||a.pos.x),a.pos.v.set(0,0,0);return this}
  walkTo(x,z,o={}){return new Promise(r=>{this.path={x,z,sp:o.speed||1.3,yaw:o.yaw??null,r,near:o.near||.05,back:o.back}})}
  headPos(){return this.B.head.getWorldPosition(V()).add(V(0,.12,0))}
  update(dt){dt=Math.min(dt,.05);this.t+=dt;this.steer(dt);this.steps(dt);this.solve(dt);this.acting(dt)}
  steer(dt){
    if(this.path){const p=this.path,d=V(p.x-this.pos.x,0,p.z-this.pos.z),L=d.length();if(L<p.near){const q=this.path;this.path=null;this.goal.set(0,0,0);if(q.yaw!==null)this.wantYaw=q.yaw;q.r()}else{const sp=Math.min(p.sp,.45+L*1.7);this.goal.copy(d.multiplyScalar(sp/L));if(p.back)this.wantYaw=Math.atan2(-d.x,-d.z)}}
    const ac=(this.goal.lengthSq()>.01?6.5:7.5)*(this.soft||1);this.vel.lerp(this.goal,1-Math.exp(-ac*dt));if(this.vel.length()<.03&&this.goal.lengthSq()<.001)this.vel.set(0,0,0);this.pos.addScaledVector(this.vel,dt);this.speed=this.vel.length();
    let want=this.wantYaw;if(want===null&&this.speed>.25&&this.heading)want=Math.atan2(this.vel.x,this.vel.z);const e=want===null?0:wrap(want-this.yaw);this.turnV.t=cl(e*5.5,-5.2,5.2);this.turnV.step(dt);this.yaw+=this.turnV.x*dt;if(this.path?.back)this.wantYaw=null}
  steps(dt){const s=this.speed,run=ss(1.9,2.65,s),T_=mix(mix(1.18,.98,ss(.5,1.6,s)),.66,run),duty=mix(.62,.38,run),k=Math.min(1,s/1.1);this.run=run;this.duty=duty;this.k=k;
    if(s>.14){if(!this.moving){this.moving=true;const f=this.fwd().dot(this.vel)>=0?1:-1,a=this.feet.map(o=>o.p.clone().sub(this.pos).dot(this.vel));const b=this.feet[0].sw?0:this.feet[1].sw?1:a[0]<a[1]?0:1;this.phase=duty+(this.feet[b].sw?this.feet[b].t*(1-duty):0)-b*.5;this.phase=(this.phase+1)%1}// a planted foot left too far behind (a sudden stop or turn) hurries the step along instead of dragging the hips down
      let far=0;this.feet.forEach((f,i)=>{if(!f.sw){const h=this.toWorld((i?-1:1)*this.hipx,0,0);far=Math.max(far,Math.hypot(f.p.x-h.x,f.p.z-h.z)-s*.17)}});this.rush=1+3.2*ss(.24,.46,far);this.phase=(this.phase+dt/T_*this.rush)%1}else this.moving=false;
    this.feet.forEach((f,i)=>{const g=i?-1:1;f.cool-=dt;const fx=this.footFix?.[i];if(fx){f.p.lerp(this.toWorld(fx.x,fx.y,fx.z),1-Math.exp(-(fx.k||30)*dt));f.pitch=mix(f.pitch,fx.pitch||0,1-Math.exp(-20*dt));f.yaw+=wrap(this.yaw+(fx.yaw||0)-f.yaw)*(1-Math.exp(-20*dt));f.sw=null;f.cool=.05;return}
      if(this.moving){const u=(this.phase+i*.5)%1;f.u=u;if(u<duty){if(f.sw)this.land(f,i);const st=u/duty;f.pitch=(-.24*(1-ss(0,.16,st))*(1-run)+.80*Math.pow(ss(.5,1,st),1.4))*k;f.st=st}
        else{const t=(u-duty)/(1-duty);if(!f.sw){f.sw='walk';f.from.copy(f.p);f.fy=f.yaw;f.fp=f.pitch}f.t=t;f.st=-1;const left=(1-t)*(1-duty)*T_/(this.rush||1),h=this.toWorld(g*this.hipx*mix(.92,.6,run),0,0).addScaledVector(this.vel,left+duty*T_*.5);const e=ss(0,1,t*.92+.08*t);f.p.lerpVectors(f.from,h,e);f.p.y=mix(f.from.y,0,e)+Math.sin(Math.PI*Math.pow(t,.85))*mix(.055,.20,run)*mix(.6,1,k);f.yaw=f.fy+wrap(this.yaw+g*this.turnout*.6-f.fy)*ss(0,.8,t);f.pitch=mix(f.fp,-.26*k*(1-run*.8),ss(0,.72,t))+run*.7*Math.sin(Math.PI*t)*(1-t)}}
      else{const h=this.home(i),wy=this.yaw+g*this.turnout+(this.footOv[i]?.yaw||0),wp=this.footOv[i]?.pitch||0,err=f.p.distanceTo(h)+Math.abs(wrap(wy-f.yaw))*.16+Math.abs(f.pitch-wp)*.02,other=this.feet[1-i];
        if(!f.sw&&err>(this.footOv[i]?.tight?.02:.065)&&!other.sw&&f.cool<=0&&other.cool<=.0){f.sw='step';f.t=0;f.from.copy(f.p);f.fy=f.yaw;f.fp=f.pitch}
        if(f.sw){const d=f.from.distanceTo(h);f.t=Math.min(1,f.t+dt/((this.stepDur||.34)*(1-.42*ss(.22,.55,d))));const e=ss(0,1,f.t);f.p.lerpVectors(f.from,h,e);f.p.y+=Math.sin(Math.PI*f.t)*Math.min(.09,.03+d*.16);f.yaw=f.fy+wrap(wy-f.fy)*e;f.pitch=mix(f.fp,wp,e)+.30*Math.sin(Math.PI*f.t)*(1-f.t);if(f.t>=1){this.land(f,i);f.cool=.06}}
        else f.pitch=mix(f.pitch,wp,1-Math.exp(-14*dt))}})}
  land(f,i){f.sw=null;f.t=0;this.onStep?.(f.p,i)}
  solve(dt){const B=this.B,d=this.d,r=this.r,k=this.k,run=this.run,ph=this.phase*Math.PI*2,mid=this.duty*Math.PI,mv=this.moving?1:0;this.mvS=mix(this.mvS||0,mv,1-Math.exp(-9*dt));const m=this.mvS*k,t=this.t+this.seed;
    const inv=(v)=>{const c=Math.cos(-this.yaw),s=Math.sin(-this.yaw),x=v.x-this.pos.x,z=v.z-this.pos.z;return V(x*c+z*s,v.y,-x*s+z*c)};
    const fl=this.feet.map(f=>inv(f.p)),P=this.pose;
    this.lean.t=P.lean+m*mix(.05,.25,run)+cl(this.goal.length()-this.speed,-1,1)*.05;this.side.t=P.side;this.twist.t=P.twist;this.crouch.t=P.crouch;this.shrug.t=P.shrug;this.weight.t=P.weight+(mv?0:Math.sin(t*.23)*.35);for(const o of[this.lean,this.side,this.twist,this.crouch,this.shrug,this.weight])o.step(dt);
    // pelvis rides over the feet
    const cx=(fl[0].x+fl[1].x)/2,cz=(fl[0].z+fl[1].z)/2,br=Math.sin(t*1.55),hp=V(mix(cx*.7+this.weight.x*.035,Math.cos(ph-mid)*.024*(1-run*.5),m)+Math.sin(t*.61)*.004*(1-m),0,mix(cz*.55-this.lean.x*.10,.0,m));
    let hy=d.hip-.012-this.crouch.x-m*mix(.012,.020,run)+m*mix(.017,-.028,run)*Math.cos(2*(ph-mid))+br*.0016*(1-m);
    const ank=V(...d.ank),an=[],hipJ=V(this.hipx,-.0,0);const tw=cl(fl[0].z-fl[1].z,-.8,.8)*(this.moving||this.mvS>.05?.24*this.mvS:.10);
    this.feet.forEach((f,i)=>{const g=i?-1:1,fy=wrap(f.yaw-this.yaw),q=Q().setFromAxisAngle(Y,fy).multiply(Q().setFromAxisAngle(X,f.pitch)),pv=f.pitch>0?V(0,-ank.y+.012,.150):V(0,-ank.y,-.040);const o=pv.clone().negate().applyQuaternion(q).add(pv.applyQuaternion(Q().setFromAxisAngle(Y,fy)));const a=fl[i].clone();a.y=f.p.y+ank.y;a.add(o);an.push({a,q,fy});
      const hx=hp.x+g*this.hipx,mx=(this.l1+this.l2)*.996,h2=(a.x-hx)**2+(a.z-hp.z)**2;hy=Math.min(hy,a.y+Math.sqrt(Math.max(.05,mx*mx-h2)))});
    hy=Math.max(hy,d.hip-.115-Math.max(0,this.crouch.x));this.hyS=this.hyS===undefined?hy:mix(this.hyS,hy,1-Math.exp(-38*dt));hp.y=Math.min(hy,this.hyS);
    const up0=(this.feet[0].p.y-this.feet[1].p.y);const roll=m*Math.cos(ph-mid)*.045*(1-run*.4)+this.weight.x*.05*(1-m)-cl(up0,-.3,.3)*.22*(1-m);
    const qh=Q().setFromEuler(new T.Euler(m*.03+this.lean.x*.35,-tw+this.twist.x*.18,roll,'YXZ'));
    const qs=Q().setFromEuler(new T.Euler(this.lean.x*.75,tw*.15+this.twist.x*.5,-roll*.35+this.side.x*.6,'YXZ'));
    const brc=br*.010,qc=Q().setFromEuler(new T.Euler(this.lean.x+brc*-1+m*.02,tw*.85+this.twist.x,-roll*.6+this.side.x,'YXZ'));
    const set=(n,q,pq)=>{B[n].quaternion.copy(pq).invert().multiply(q)};const off=(a,b)=>r(b).clone().sub(r(a));
    B.hips.position.copy(hp);B.hips.quaternion.copy(qh);const ps=off('hips','spine').applyQuaternion(qh).add(hp);set('spine',qs,qh);const pc=off('spine','chest').applyQuaternion(qs).add(ps);set('chest',qc,qs);
    // loose hem
    const ac=V(this.vel.x-this.pv.x,0,this.vel.z-this.pv.z).divideScalar(Math.max(dt,.004));this.pv.copy(this.vel);const c_=Math.cos(this.yaw),s_=Math.sin(this.yaw),lz=ac.x*s_+ac.z*c_,lx=ac.x*c_-ac.z*s_,lift=Math.max(0,...an.map(a=>(a.a.y-.35)))*.5;
    this.hem[0].t=cl(lz*.022,-.2,.2)+m*.05*Math.sin(2*ph)-lift*.5;this.hem[1].t=cl(-lx*.022,-.2,.2)+m*.04*Math.sin(ph)+this.turnV.x*.02;this.hem.forEach(o=>o.step(dt));set('hem',qh.clone().slerp(qs,.4).multiply(Q().setFromEuler(new T.Euler(this.hem[0].x,0,this.hem[1].x))),qs);
    // legs
    for(const i of[0,1]){const s=i?'R':'L',S=hipJ.clone();S.x*=i?-1:1;S.y=0;S.applyQuaternion(qh).add(hp);const {a,q,fy}=an[i],fw=V(Math.sin(fy*.7),0,Math.cos(fy*.7)),ov=this.footOv[i]?.knee;if(ov&&!mv)fw.add(V(ov*(i?-1:1),0,0));const R=ik(S,a,this.l1,this.l2,fw);const u=R.k.clone().sub(S),l=R.e.clone().sub(R.k);const rt=r('sh'+s).clone().sub(r('th'+s)),rl=r('ft'+s).clone().sub(r('sh'+s));const q1=aim(rt,Z,u,fw),q2=aim(rl,Z,l,fw);set('th'+s,q1,qh);set('sh'+s,q2,q1);set('ft'+s,q,q2);const f=this.feet[i];B['toe'+s].quaternion.setFromAxisAngle(X,f.pitch>0?-Math.min(.75,f.pitch)*(f.sw?Math.max(0,1-f.t*2.5):1):0)}
    // head: absolute, so it stays steady while the body works
    let gy=0,gp=.0;const hw=this.root.position.clone();if(this.look){const L=typeof this.look==='function'?this.look():this.look,h=off('hips','head').applyQuaternion(qc).add(hp).add(V(0,.12,0));const l=inv(L);const dx=l.x-h.x,dy=l.y-h.y,dz=l.z-h.z;gy=Math.atan2(dx,dz);gp=-Math.atan2(dy,Math.hypot(dx,dz))}else{gy=Math.sin(t*.37)*.12*(1-m)}
    if(Math.abs(gy)>2.2)gy=2.2*Math.sign(gy)*.5;const wy=cl(gy,-1.15,1.15);this.hx.t=wy*(1-this.eyeOnly);this.hy.t=cl(gp,-.6,.65)*(1-this.eyeOnly*.8)+P.nod;this.hz.t=P.tilt;this.hx.step(dt);this.hy.step(dt);this.hz.step(dt);
    const talk=this.talkA||0,qhd=Q().setFromEuler(new T.Euler(this.hy.x+Math.sin(t*9)*.012*talk+Math.sin(t*3.1)*.03*talk+Math.sin(2*ph)*.010*m,this.hx.x+Math.sin(t*2.3)*.03*talk,this.hz.x+Math.sin(t*.9)*.012,'YXZ')),qn=qc.clone().slerp(qhd,.45);set('neck',qn,qc);set('head',qhd,qn);
    const gx=cl((wrap(gy)-this.hx.x)*2.0,-1,1),gv=cl((gp-this.hy.x+P.nod)*2.6,-1,1);this.eyeT=[gx,gv];
    // arms
    for(const s of'LR'){const a=this.arm[s],g=a.g,cq=qc.clone().multiply(Q().setFromAxisAngle(Z,g*(this.shrug.x*.55+.02)));set('clav'+s,cq,qc);const pcl=off('chest','clav'+s).applyQuaternion(qc).add(pc),S=off('clav'+s,'ua'+s).applyQuaternion(cq).add(pcl);
      const o=(s=='L'?fl[1].z-fl[0].z:fl[0].z-fl[1].z),sw=cl(o*mix(.95,1.25,run),-1,1)*m,idl=Math.sin(t*.9+g)*.012;const th=sw*mix(.62,.50,run)+.05-run*.16+idl-.05*m,out=.20+(this.armOut||0)-.05*m+idl,fx=mix(.24,.34,m)+run*1.75+Math.max(0,sw)*mix(.45,.12,run);const U=V(g*Math.sin(out),-Math.cos(out)*Math.cos(th),Math.sin(th)).normalize();const F=U.clone().applyAxisAngle(V(1,0,0),-fx);F.x-=g*.10*(1+run*1.6);F.normalize();
      const free=U.clone().multiplyScalar(d.ua).addScaledVector(F,d.fa);a.free=free.clone();a.w.t=a.tgt?1:0;a.w.step(dt);let H=free,pole=V(g*.35,0,-1);const w=ss(0,1,a.w.x);
      if(a.tgt){const p=typeof a.tgt.pos==='function'?a.tgt.pos(this.t):a.tgt.pos;a.pos.t.set(p[0],p[1],p[2]);a.pos.w=a.tgt.w||11;a.pos.z=a.tgt.z||.78;a.pole.lerp(V(...(a.tgt.pole||[g*.6,-.5,-.8])),1-Math.exp(-10*dt))}
      a.pos.step(dt);
      // targets are measured from the middle of the shoulders in the chest's frame
      const cs=V(0,this.shY,0).sub(r('chest'));cs.z=0;const TW=a.pos.x.clone().add(cs).applyQuaternion(qc).add(pc);const FW_=free.clone().applyQuaternion(qc).add(S);H=FW_.lerp(TW,w);pole=V(g*.35,0,-1).applyQuaternion(qc).lerp(a.pole.clone().applyQuaternion(qc),w);
      const R=ik(S,H,d.ua,d.fa,pole),u=R.k.clone().sub(S),l=R.e.clone().sub(R.k).normalize(),un=u.clone().normalize();let fd=l.clone().addScaledVector(un,-l.dot(un));if(fd.length()<.12)fd.lerp(pole.clone().negate(),.6);fd.normalize();
      const qu=aim(a.ad,Z,u,fd);const tdef=fd.clone().addScaledVector(l,-fd.dot(l));if(tdef.length()<.05)tdef.copy(pole).negate();tdef.normalize();
      let qhand;const palmDef=aim(a.ad,Z,l,V(-g*.35,0,1).applyQuaternion(qc).addScaledVector(l,-l.z*.0));const nat=palmDef.multiply(Q().setFromAxisAngle(a.med,0));
      if(a.tgt?.fing){const fi=V(...a.tgt.fing).applyQuaternion(qc),pa=V(...a.tgt.palm).applyQuaternion(qc);qhand=aim(a.ad,a.med,fi,pa)}else qhand=nat;a.q.slerp(qhand,1-Math.exp(-16*dt));qhand=nat.clone().slerp(a.q,w);
      const th2=Z.clone().applyQuaternion(qhand),t2=tdef.clone().lerp(th2.addScaledVector(l,-th2.dot(l)).normalize(),.55);const qf=aim(a.ad,Z,l,t2);set('ua'+s,qu,cq);set('fa'+s,qf,qu);set('ha'+s,qhand,qf);
      const cu=HANDS[a.hand]||HANDS.relax,ax=a.ad.clone().cross(a.med).normalize();for(let i=0;i<5;i++)a.cur[i]=mix(a.cur[i],cu[i],1-Math.exp(-(13-i)*dt));'imrp'.split('').forEach((f,i)=>{const v=a.cur[i];B[f+'1'+s].quaternion.setFromAxisAngle(ax,v).multiply(Q().setFromAxisAngle(a.med,g*(i-1.4)*.045*(1-Math.min(1,v*1.4))));B[f+'2'+s].quaternion.setFromAxisAngle(ax,v*1.12)});
      B['t1'+s].quaternion.setFromAxisAngle(ax,a.cur[4]*.55).multiply(Q().setFromAxisAngle(a.med,g*-a.cur[4]*.5));B['t2'+s].quaternion.setFromAxisAngle(a.med,g*-a.cur[4]*.8)}
    this.root.position.copy(this.pos);this.root.rotation.y=this.yaw;this.root.updateMatrixWorld(true)}
  speak(text,dur){this.say={text,t:0,dur};this.said=0}
  hush(){this.say=null}
  acting(dt){const f=this.face.s,F=this.faceSet;this.fclock+=dt;
    this.gaze[0]=mix(this.gaze[0],this.eyeT[0]+(F.gx||0),1-Math.exp(-30*dt));this.gaze[1]=mix(this.gaze[1],this.eyeT[1]+(F.gy||0),1-Math.exp(-30*dt));
    this.blink-=dt;if(this.blink<0){this.blink=1.8+Math.random()*3.4;this.blinkT=.15}this.blinkT-=dt;const b=this.blinkT>0?1:0;
    let vis=null,talk=0;if(this.say){const s=this.say;s.t+=dt;const i=Math.floor(s.t/s.dur*s.text.length);if(i<s.text.length){talk=1;const q=Math.floor(s.t*11);if(q!==this.vq){this.vq=q;this.vis=visemeOf(s.text[i])||visemeOf(s.text[i+1]||' ')||(/[.,?!…]/.test(s.text[i])?null:this.vis)}vis=this.vis}else{this.vis=null}}
    this.talkA=mix(this.talkA||0,talk,1-Math.exp(-8*dt));const open={A:1,O:.9,E:.55,L:.5,U:.5,I:.35,F:.2,M:0}[vis]||0;this.jaw.t=open*.13+(F.jaw||0);this.jaw.step(dt);this.B.jaw.quaternion.setFromAxisAngle(X,Math.max(0,this.jaw.x));
    const bl=[F.browL??F.brow??0,F.browR??F.brow??0],em=talk*Math.max(0,Math.sin(this.t*2.7))*1.4;this.brow.forEach((s,i)=>{s.t=bl[i]+em;s.step(dt)});
    if(this.fclock<1/24)return;this.fclock=0;f.vis=vis;f.mouth=F.mouth||'paint';f.browL=this.brow[0].x;f.browR=this.brow[1].x;f.tilt=F.tilt||0;f.lid=b?1:(F.lid||0)+Math.max(0,this.gaze[1])*.35;f.gx=this.gaze[0];f.gy=this.gaze[1];f.paintEyes=!!F.paint;this.face.update()}
  // pose prop in a hand: offset is (along fingers, toward palm, toward thumb)
  grip(s,o,off=[.07,.03,0],rot=[0,0,0]){const b=this.B['ha'+s],a=this.arm[s];b.add(o);const g=new T.Matrix4;basis(g,a.ad,a.med);o.position.copy(a.ad.clone().multiplyScalar(off[0]).addScaledVector(a.med,off[1]).add(V(0,0,off[2])));o.quaternion.setFromRotationMatrix(g).multiply(Q().setFromEuler(new T.Euler(...rot)));o.visible=true;return o}}
