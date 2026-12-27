import * as T from './v/three.module.js';
import {Actor,aim,ik,Spring,ss,HANDS} from './actor.js';
// Brad moved by recordings of a real person: a standing take, a walk and a jog, mixed by speed.
// The planted foot is pinned to the ground, so he never skates.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion,cl=T.MathUtils.clamp,mix=(a,b,t)=>a+(b-a)*t,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
const DIR=['thL','shL','uaL','faL','thR','shR','uaR','faR'],QT=['hips','chest','head'];
export function sample(c,u){const x=((u%1)+1)%1*c.n,i=Math.floor(x)%c.n,j=(i+1)%c.n,f=x-Math.floor(x),o={};
  for(const k of DIR)o[k]=V(...c[k].slice(i*3,i*3+3)).lerp(V(...c[k].slice(j*3,j*3+3)),f).normalize();
  for(const k of QT)o[k]=new T.Quaternion(...c[k].slice(i*4,i*4+4)).slerp(new T.Quaternion(...c[k].slice(j*4,j*4+4)),f);
  o.p=V(...c.p.slice(i*3,i*3+3)).lerp(V(...c.p.slice(j*3,j*3+3)),f);
  for(const s of'LR'){o['fp'+s]=mix(c['fp'+s][i],c['fp'+s][j],f);o['fy'+s]=c['fy'+s][i]+wrap(c['fy'+s][j]-c['fy'+s][i])*f;if(c['sp'+s])o['sp'+s]=mix(c['sp'+s][i],c['sp'+s][j],f);o['c'+s]=mix(c['c'+s][i],c['c'+s][j],f)}return o}
export function blend(a,b,t){if(t<=0)return a;if(t>=1)return b;for(const k of DIR)a[k].lerp(b[k],t).normalize();for(const k of QT)a[k].slerp(b[k],t);a.p.lerp(b.p,t);for(const s of'LR'){for(const k of['fp','sp','c'])a[k+s]=mix(a[k+s],b[k+s],t);a['fy'+s]+=wrap(b['fy'+s]-a['fy'+s])*t}return a}
export class Mo extends Actor{
  constructor(c,clips){super(c);this.clips=clips;this.ph=0;this.wm=new Spring(0,9,1);this.sp=new Spring(0,6,1);this.bank=new Spring(0,7,.9);this.acc=new Spring(0,7,.8);this.lock=[null,null];this.off=[V(),V()];this.jump=0;this.vy=0;this.y=0;this.goalV=V();this.air=new Spring(0,16,.9);this.land_=new Spring(0,13,.55);this.kickT=9}
  // go: wanted velocity on the ground
  steer(dt){const w=this.goalV.length(),v0=this.speed;
    if(w>.05){const want=Math.atan2(this.goalV.x,this.goalV.z),e=wrap(want-this.yaw),R=mix(9,4.6,ss(.5,3.2,this.speed));this.yr=mix(this.yr||0,cl(e*R,-9,9),1-Math.exp(-14*dt));this.yaw+=this.yr*dt;
      const al=Math.max(0,Math.cos(e));this.sv=mix(this.sv||0,w*mix(.15,1,al*al),1-Math.exp(-(w>v0?4.2:6)*dt))}
    else{this.yr=mix(this.yr||0,0,1-Math.exp(-12*dt));this.yaw+=this.yr*dt;this.sv=mix(this.sv||0,0,1-Math.exp(-7.5*dt));if(this.sv<.04)this.sv=0}
    this.vel.set(Math.sin(this.yaw)*this.sv,0,Math.cos(this.yaw)*this.sv);this.pos.addScaledVector(this.vel,dt);this.speed=this.sv;
    this.acc.t=cl((this.speed-v0)/Math.max(dt,.004)*.030,-.16,.16);this.acc.step(dt);this.bank.t=cl(-(this.yr||0)*this.speed*.022,-.22,.22);this.bank.step(dt)}
  hop(){if(this.y<=0&&this.vy<=0){this.vy=3.5;this.y=.001}}
  update(dt){dt=Math.min(dt,.05);this.t+=dt;this.steer(dt);const C=this.clips,v=this.speed,turn=Math.abs(this.yr||0);
    if(this.y>0||this.vy>0){this.vy-=11.5*dt;this.y+=this.vy*dt;if(this.y<=0){this.y=0;this.vy=0;this.land_.v=2.6;this.lock=[null,null];this.onStep?.(this.pos,0)}}this.air.t=this.y>0?1:0;this.air.step(dt);this.land_.step(dt);
    const mv=Math.max(ss(.05,1.0,v),ss(1.2,5,turn)*.45);this.wm.t=mv;const w=cl(this.wm.step(dt),0,1),j=ss(1.55,3.1,v);this.j=mix(this.j||0,j,1-Math.exp(-10*dt));
    // one stride takes as long as the recording says for this speed
    const bs=mix(C.walk.speed,C.jog.speed,this.j),bd=mix(C.walk.dur,C.jog.dur,this.j);let rate=w<.02?0:cl(v/bs,.62,1.35)/bd;if(this.y>0)rate*=.35;if(w<.02)this.ph=mix(this.ph,this.ph,1);this.ph=(this.ph+rate*dt)%1;
    const id=sample(C.idle,this.t/C.idle.dur),mo=blend(sample(C.walk,this.ph),sample(C.jog,this.ph),this.j),o=blend(id,mo,ss(0,1,w));this.w=w;this.solve2(o,dt);this.acting(dt)}
  solve2(o,dt){const B=this.B,r=this.r,d=this.d,P=this.pose,off=(a,b)=>r(b).clone().sub(r(a)),set=(n,q,pq)=>B[n].quaternion.copy(pq).invert().multiply(q),w=this.w,t=this.t;
    const inv=v=>{const c=Math.cos(-this.yaw),s=Math.sin(-this.yaw),x=v.x-this.pos.x,z=v.z-this.pos.z;return V(x*c+z*s,v.y-this.y,-x*s+z*c)},out=v=>this.toWorld(v.x,v.y,v.z);
    const E=(x,y,z)=>Q().setFromEuler(new T.Euler(x,y,z,'YXZ')),lean=this.acc.x+P.lean,bank=this.bank.x,air=cl(this.air.x,0,1);
    const qh=E(lean*.4,P.twist*.25,bank*.6).multiply(o.hips),qc=E(lean,P.twist,bank).multiply(o.chest),qs=qh.clone().slerp(qc,.5);
    const hp=o.p.clone();hp.y-=Math.max(0,this.land_.x)*.5;hp.y=Math.max(hp.y,.70);
    // legs: the recorded directions first, then the planted foot is pinned
    const J=[];['L','R'].forEach((s,i)=>{const g=i?-1:1,S=V(g*this.hipx,0,0).applyQuaternion(qh).add(hp),th=o['th'+s],sh=o['sh'+s],K=S.clone().addScaledVector(th,this.l1),A=K.clone().addScaledVector(sh,this.l2),pt=mix(o['fp'+s],.35,air*.6),fy=o['fy'+s]*mix(1,.8,w);
      const q=Q().setFromAxisAngle(Y,fy).multiply(Q().setFromAxisAngle(X,pt)),ba=off('ft'+s,'toe'+s),ball=ba.clone().applyQuaternion(q).add(A);
      const on=o['c'+s]>.5&&this.y<=0,W=out(ball);if(on){if(!this.lock[i]){this.lock[i]=W.clone().add(this.off[i]);this.lock[i].y=.03;if(w>.3)this.onStep?.(this.lock[i],i)}const e=this.lock[i].clone().sub(W);e.y=0;const L=e.length(),mx=.17;if(L>mx){e.multiplyScalar(mx/L);this.lock[i].copy(W).add(e);this.lock[i].y=.03;if(w<.25&&L>.24)this.lock[i]=null}this.off[i].copy(e)}
      else{this.lock[i]=null;this.off[i].multiplyScalar(Math.exp(-13*dt))}
      const T_=W.add(this.off[i]);const a=inv(T_).sub(ba.clone().applyQuaternion(q));let kn=th.clone().sub(sh);if(kn.length()<.04)kn=V(Math.sin(fy),0,Math.cos(fy));kn.addScaledVector(V(Math.sin(fy*.6),0,Math.cos(fy*.6)),.12);J.push({s,S,a,q,kn,pt,g})});
    // never let the ground come through a shoe
    for(const l of J){const c=Math.cos(l.pt),s=Math.sin(l.pt),lo=Math.min(-.088*c+.045*s,-.058*c-.137*s-.028);if(l.a.y+lo<0)l.a.y=-lo}
    for(const l of J){const L=(this.l1+this.l2)*.9975,h2=(l.a.x-l.S.x)**2+(l.a.z-l.S.z)**2,top=l.a.y+Math.sqrt(Math.max(.04,L*L-h2));if(l.S.y>top&&o['c'+l.s]>.4)hp.y=Math.min(hp.y,hp.y-(l.S.y-top))}
    this.hy_=this.hy_===undefined?hp.y:mix(this.hy_,hp.y,1-Math.exp(-45*dt));hp.y=Math.min(hp.y,this.hy_+.004);
    B.hips.position.copy(hp);B.hips.quaternion.copy(qh);const ps=off('hips','spine').applyQuaternion(qh).add(hp);set('spine',qs,qh);const pc=off('spine','chest').applyQuaternion(qs).add(ps);set('chest',qc,qs);
    this.hem[0].t=cl(-this.acc.x*.8,-.25,.25)+w*.05*Math.sin(this.ph*12.57);this.hem[1].t=bank*.5+w*.04*Math.sin(this.ph*6.28);this.hem.forEach(h=>h.step(dt));set('hem',qh.clone().slerp(qs,.4).multiply(E(this.hem[0].x,0,this.hem[1].x)),qs);
    for(const l of J){const s=l.s,S=V(l.g*this.hipx,0,0).applyQuaternion(qh).add(hp),R=ik(S,l.a,this.l1,this.l2,l.kn),u=R.k.clone().sub(S),v=R.e.clone().sub(R.k),f=l.kn.clone().normalize(),q1=aim(off('th'+s,'sh'+s),Z,u,f),q2=aim(off('sh'+s,'ft'+s),Z,v,f);set('th'+s,q1,qh);set('sh'+s,q2,q1);set('ft'+s,l.q,q2);B['toe'+s].quaternion.setFromAxisAngle(X,l.pt>0&&this.lock[l.g>0?0:1]?-Math.min(.8,l.pt):0)}
    // head: steadier than the chest, and it looks where he is headed
    let gy=cl((this.yr||0)*.10,-.5,.5),gp=0;if(this.look){const L=typeof this.look==='function'?this.look():this.look;if(L){const h=V(0,r('head').y+.12,0),l=inv(L);gy=Math.atan2(l.x-h.x,l.z-h.z);gp=-Math.atan2(l.y-h.y,Math.hypot(l.x-h.x,l.z-h.z));if(Math.abs(gy)>1.9)gy=0}}
    this.hx.t=cl(gy,-1.1,1.1);this.hy.t=cl(gp,-.6,.65)+P.nod;this.hz.t=P.tilt;this.hx.step(dt);this.hy.step(dt);this.hz.step(dt);const talk=this.talkA||0,e=new T.Euler().setFromQuaternion(o.head,'YXZ');
    const qd=E(this.hy.x+cl(e.x-.12,-.2,.2)*.35+Math.sin(t*3.1)*.03*talk,this.hx.x+e.y*.5,this.hz.x+e.z*.5+bank*.3),qn=qc.clone().slerp(qd,.45);set('neck',qn,qc);set('head',qd,qn);this.eyeT=[cl((wrap(gy)-this.hx.x)*2,-1,1),cl((gp-this.hy.x)*2.6,-1,1)];
    // arms
    for(const s of'LR'){const a=this.arm[s],g=a.g,cq=qc.clone().multiply(Q().setFromAxisAngle(Z,g*(this.shrug.x*.55+.02+air*.12)));set('clav'+s,cq,qc);const S=off('clav'+s,'ua'+s).applyQuaternion(cq).add(off('chest','clav'+s).applyQuaternion(qc).add(pc));
      const u0=o['ua'+s].clone(),f0=o['fa'+s].clone();u0.x+=g*mix(.12,.10,w)+g*air*.5;u0.y+=air*.25;u0.normalize();f0.x+=g*.03;f0.normalize();const free=u0.clone().multiplyScalar(d.ua).addScaledVector(f0,d.fa).add(S);
      a.w.t=a.tgt?1:0;a.w.step(dt);const k=ss(0,1,a.w.x);let bend=f0.clone().addScaledVector(u0,-f0.dot(u0));if(bend.length()<.08)bend=Z.clone();let pole=bend.clone().negate().normalize(),H=free;
      if(a.tgt){const p=typeof a.tgt.pos==='function'?a.tgt.pos(t):a.tgt.pos;a.pos.t.set(...p);a.pos.w=a.tgt.w||11;a.pos.z=a.tgt.z||.78;a.pole.lerp(V(...(a.tgt.pole||[g*.6,-.5,-.8])),1-Math.exp(-10*dt))}else if(k<.01){a.pos.x.copy(free.clone().sub(pc).applyQuaternion(qc.clone().invert()).sub(V(0,this.shY,0).sub(r('chest')).setZ(0)));a.pos.v.set(0,0,0)}
      a.pos.step(dt);const cs=V(0,this.shY,0).sub(r('chest'));cs.z=0;const TW=a.pos.x.clone().add(cs).applyQuaternion(qc).add(pc);H=free.clone().lerp(TW,k);pole.lerp(a.pole.clone().applyQuaternion(qc).normalize(),k).normalize();
      const R=ik(S,H,d.ua,d.fa,pole),u=R.k.clone().sub(S),l=R.e.clone().sub(R.k).normalize(),un=u.clone().normalize();let fd=l.clone().addScaledVector(un,-l.dot(un));if(fd.length()<.12)fd.lerp(pole.clone().negate(),.6);fd.normalize();
      const qu=aim(a.ad,Z,u,fd),nat=aim(a.ad,Z,l,V(-g*.35,0,1).applyQuaternion(qc));let qhand=nat;if(a.tgt?.fing)qhand=aim(a.ad,a.med,V(...a.tgt.fing).applyQuaternion(qc),V(...a.tgt.palm).applyQuaternion(qc));a.q.slerp(qhand,1-Math.exp(-16*dt));qhand=nat.clone().slerp(a.q,k);
      const tdef=fd.clone().addScaledVector(l,-fd.dot(l)).normalize(),th2=Z.clone().applyQuaternion(qhand),t2=tdef.lerp(th2.addScaledVector(l,-th2.dot(l)).normalize(),.55),qf=aim(a.ad,Z,l,t2);set('ua'+s,qu,cq);set('fa'+s,qf,qu);set('ha'+s,qhand,qf);
      const cu=HANDS[a.hand==='relax'&&this.j>.5?'fist':a.hand]||HANDS.relax,ax=a.ad.clone().cross(a.med).normalize(),m=a.hand==='relax'&&this.j>.5?.75:1;for(let i=0;i<5;i++)a.cur[i]=mix(a.cur[i],cu[i]*m,1-Math.exp(-(13-i)*dt));'imrp'.split('').forEach((f,i)=>{const v=a.cur[i];B[f+'1'+s].quaternion.setFromAxisAngle(ax,v).multiply(Q().setFromAxisAngle(a.med,g*(i-1.4)*.045*(1-Math.min(1,v*1.4))));B[f+'2'+s].quaternion.setFromAxisAngle(ax,v*1.12)});
      B['t1'+s].quaternion.setFromAxisAngle(ax,a.cur[4]*.55).multiply(Q().setFromAxisAngle(a.med,g*-a.cur[4]*.5));B['t2'+s].quaternion.setFromAxisAngle(a.med,g*-a.cur[4]*.8)}
    this.root.position.set(this.pos.x,this.y,this.pos.z);this.root.rotation.y=this.yaw;this.root.updateMatrixWorld(true)}
}
