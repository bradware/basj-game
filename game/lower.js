// Bones from the waist down, moved by recordings of a real person walking and jogging. Never drawn: they only tell
// the painted legs of Brad and the camera man (legs.js) where to be.
import * as T from './v/three.module.js';
import {Mo,sample,blend} from './mo.js';import {ss} from './actor.js';import {json} from './park.js';
const cl=T.MathUtils.clamp,mix=(a,b,t)=>a+(b-a)*t;
// the bones alone: one small file, no model and no textures
let file;const skeleton=async()=>{const meta=await(file??=json('a3/brad.json')),root=new T.Group,bones=[],B={},cv=document.createElement('canvas');cv.width=cv.height=8;
  meta.bones.forEach((b,i)=>{const o=new T.Bone;o.name=b.n;o.rest=new T.Vector3(...b.pos);bones.push(o);B[b.n]=o;const p=b.p<0?new T.Vector3:bones[b.p].rest;o.position.copy(o.rest).sub(p);o.restLocal=o.position.clone();(b.p<0?root:bones[b.p]).add(o)});root.updateMatrixWorld(true);
  return{id:'brad',root,B,bones,meta,parts:{},faceCanvas:cv,faceTex:{},faceImg:cv,cleanImg:cv}};
export async function lower(clips,look={}){
  // how far a foot tips when you look at it from the side; it goes past straight down when the heel comes up behind him
  for(const k in clips){const c=clips[k];for(const s of'LR')if(c['fp'+s]&&!c['sp'+s]){let p=0;c['sp'+s]=c['fp'+s].map((a,i)=>{const y=c['fy'+s][i],q=Math.atan2(Math.sin(a),Math.cos(y)*Math.cos(a));return p=i?p+Math.atan2(Math.sin(q-p),Math.cos(q-p)):q})}}
  const c=await skeleton();
  const m=new Mo(c,clips);m.ph=look.ph||0;m.top=new T.Vector3;
  // v: speed along the way he faces, negative means backing up
  m.go=(x,z,y,v,yaw,dt)=>{m.t+=dt;const a=Math.abs(v);m.pos.set(x,0,z);m.y=y;m.yaw=yaw;m.yr=0;m.speed=m.sv=a;m.air.t=y>.02&&m.fly?1:0;m.air.step(dt);m.land_.step(dt);m.acc.t=0;m.acc.step(dt);
    m.wm.t=m.fly?1:ss(.05,.9,a);const w=cl(m.wm.step(dt),0,1);m.j=mix(m.j||0,m.fly?1:ss(1.95,3.2,a),1-Math.exp(-10*dt));const bs=mix(clips.walk.speed,clips.jog.speed,m.j),bd=mix(clips.walk.dur,clips.jog.dur,m.j);let r=w<.02?0:cl(a/bs,.62,1.45)/bd;if(m.fly)r*=.3;m.ph=(m.ph+Math.sign(v||1)*r*dt+1)%1;
    const id=sample(clips.idle,m.t/clips.idle.dur),mo=blend(sample(clips.walk,m.ph),sample(clips.jog,m.ph),m.j),o=blend(id,mo,ss(0,1,w));m.w=w;m.solve2(o,dt);m.hipY=m.B.hips.position.y;m.hipR=o.hips;m.o=o;return o};
  return m}
