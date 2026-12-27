// A body from the waist down, moved by recordings of a real person walking and jogging. The camera man wears it as his legs;
// Brad's is never drawn, it only tells his painted legs (legs.js) where to be.
import * as T from './v/three.module.js';
import {loadCharacter,toon} from './character.js';import {Mo,sample,blend} from './mo.js';import {ss} from './actor.js';
const cl=T.MathUtils.clamp,mix=(a,b,t)=>a+(b-a)*t;
export async function lower(clips,look={}){
  // how far a foot tips when you look at it from the side; it goes past straight down when the heel comes up behind him
  for(const k in clips){const c=clips[k];for(const s of'LR')if(c['fp'+s]&&!c['sp'+s]){let p=0;c['sp'+s]=c['fp'+s].map((a,i)=>{const y=c['fy'+s][i],q=Math.atan2(Math.sin(a),Math.cos(y)*Math.cos(a));return p=i?p+Math.atan2(Math.sin(q-p),Math.cos(q-p)):q})}}
  const c=await loadCharacter('brad'),keep={legs:1,socks:1,shorts:1,shoes:1};for(const k in c.parts)c.parts[k].forEach(o=>o.visible=!!keep[k]);
  if(look.jeans){const m=toon({color:0x45434c},{fill:1,rim:.25}),o0=m.onBeforeCompile;
    // charcoal denim: creases behind the knee, at the ankle and across the hip, painted in the shader
    m.onBeforeCompile=q=>{o0(q);q.vertexShader='varying vec3 vP;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');q.fragmentShader='varying vec3 vP;float jh(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float jn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(jh(i),jh(i+vec2(1,0)),f.x),mix(jh(i+vec2(0,1)),jh(i+vec2(1,1)),f.x),f.y);}\n'+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      {float sd=sign(vP.x),a=vP.x*sd*9.+vP.z*7.;float n=jn(vec2(a*1.6+sd*5.,vP.y*9.)),w=vP.y*46.+a*2.2+n*7.;float k=exp(-pow((vP.y-.50)/.075,2.))*.9+exp(-pow((vP.y-.13)/.07,2.))+exp(-pow((vP.y-.84)/.06,2.))*.8+.22;
       float c=sin(w);diffuseColor.rgb*=1.-.40*k*smoothstep(.45,.95,c);diffuseColor.rgb+=vec3(.055,.05,.05)*k*smoothstep(.35,.9,-c);
       diffuseColor.rgb*=.86+.26*jn(vec2(a*5.,vP.y*70.));diffuseColor.rgb*=1.-.35*smoothstep(.02,.0,abs(vP.x*sd-.155))*step(vP.y,.86);}`)};m.customProgramCacheKey=()=>'denim';const hx=Math.abs(c.B.thL.rest.x),crotch=c.B.thL.rest.y-.10;
    const seen=new Set;for(const k of['legs','socks','shorts']){const[s,o]=c.parts[k],g=s.geometry;if(seen.has(g))continue;seen.add(g);const p=g.attributes.position,n=g.attributes.normal,q=new Float32Array(p.array);for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);
          if(k==='shorts'){if(y>=crotch){const q=ss(crotch,crotch+.07,y);x*=mix(1,.80,q);z=(z)*mix(1,.80,q)}if(y<crotch){const sg=x>0?1:-1,B=c.B,kn=B['sh'+(sg>0?'L':'R')].rest,th=B['th'+(sg>0?'L':'R')].rest,u=cl((th.y-y)/(th.y-kn.y),0,1),ax=mix(th.x,kn.x,u),az=mix(th.z,kn.z,u)-.0,r=Math.hypot(x-ax,z-az),lim=mix(.112,.078,u),k2=ss(crotch,crotch-.08,y);if(r>lim){const f=mix(1,lim/r,k2);x=ax+(x-ax)*f;z=az+(z-az)*f}}}
          else{const e=k==='socks'?.030:mix(.020,.013,ss(.5,.8,y));x+=nx*e;z+=nz*e;y+=ny*e*.2}q[i*3]=x;q[i*3+1]=y;q[i*3+2]=z}g.setAttribute('position',new T.BufferAttribute(q,3));if(k==='shorts'){g.deleteAttribute('normal');g.computeVertexNormals()}s.material=m;if(k==='shorts')o.visible=false}
    const[s]=c.parts.shoes;s.material=toon({map:s.material.map,color:look.shoes||0x3a3740},{fill:1})}
  const m=new Mo(c,clips);m.ph=look.ph||0;m.top=new T.Vector3;
  // v: speed along the way he faces, negative means backing up
  m.go=(x,z,y,v,yaw,dt)=>{m.t+=dt;const a=Math.abs(v);m.pos.set(x,0,z);m.y=y;m.yaw=yaw;m.yr=0;m.speed=m.sv=a;m.air.t=y>.02&&m.fly?1:0;m.air.step(dt);m.land_.step(dt);m.acc.t=0;m.acc.step(dt);
    m.wm.t=m.fly?1:ss(.05,.9,a);const w=cl(m.wm.step(dt),0,1);m.j=mix(m.j||0,m.fly?1:ss(1.95,3.2,a),1-Math.exp(-10*dt));const bs=mix(clips.walk.speed,clips.jog.speed,m.j),bd=mix(clips.walk.dur,clips.jog.dur,m.j);let r=w<.02?0:cl(a/bs,.62,1.45)/bd;if(m.fly)r*=.3;m.ph=(m.ph+Math.sign(v||1)*r*dt+1)%1;
    const id=sample(clips.idle,m.t/clips.idle.dur),mo=blend(sample(clips.walk,m.ph),sample(clips.jog,m.ph),m.j),o=blend(id,mo,ss(0,1,w));m.w=w;m.solve2(o,dt);m.hipY=m.B.hips.position.y;m.hipR=o.hips;m.o=o;return o};
  m.ink=k=>{c.ink.value=k};return m}
