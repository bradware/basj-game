// His legs when he moves: the painted side view, one leg used twice, bent by bones. The recorded walk inside lower.js only says where hips, feet and toes go.
import {Spring,clamp} from './puppet.js';import {ss} from './actor.js';
const mix=(a,b,t)=>a+(b-a)*t,H0=.975;       // how high the recorded hips sit when he stands tall
// KM: painted pixels for a metre of the recording. PX: for a metre of the park. G: the ground. CX: the middle of the drawing. HIP: where the hips are, in metres. STAND: where his ankles are when he stands, sideways from the hip: relaxed, and squared up for a fight. UP: how much taller he is painted than the recording needs
// the bottom of the shoe, seen from the ankle; the last two belong to the toes
// LIE, flat on his back: one leg out, the other knee up. Ankle from the hip, and how the foot points
export const BRAD={KM:984,PX:984,G:1920,CX:750,HIP:.93,SOLE:[[-76,64],[-49,85],[60,88],[128,91],[192,84],[217,71]],BALL:[135,57],LIE:{L:[-30,872,-.15],R:[-52,560,.62]},far:[.60,.57,.64]};
// Ryan's shoe is painted from the front corner, so it is shorter
export const RYAN={UP:17,STAND:{F:[72,118],N:[-12,-78],down:16},KM:936,PX:1055,G:1925,CX:409,HIP:.93,SOLE:[[-54,43],[-38,60],[0,95],[52,98],[104,93],[122,78]],BALL:[69,70],LIE:{L:[-24,800,-.10],R:[-44,520,.55]}};
export const hipDrop=(L,k=BRAD,sq=0)=>-(L.hipY-H0)*k.KM*(k.STAND?L.w:1)-(k.UP||0)+(k.STAND?k.STAND.down*sq*(1-L.w):0);
export class Legs{
  constructor(mk,order,k=BRAD){this.k=k;this.v=['F','N'].map((n,i)=>{const p=(mk[i]||mk)(0);p.parts.forEach((m,k)=>{m.mesh.renderOrder=order+i*.003+k*.001;m.mesh.material.depthTest=false;if(!i&&k.far)m.mesh.material.color.setRGB(...k.far)});const B=p.B,d=(a,b)=>[Math.hypot(B[b].x-B[a].x,B[b].y-B[a].y),Math.atan2(B[b].y-B[a].y,B[b].x-B[a].x)];return{p,far:!i,s:i?'R':'L',hem:new Spring(0,17,.5),a:d('th','kn'),b:d('kn','ft')}})}
  show(on,mir=1){for(const l of this.v){l.p.root.visible=on;l.p.inner.scale.x=mir}}
  // fall: how he is tipped over (turn, height of his middle, how flat he lies); nothing when he is on his feet
  step(L,hipR,dt,fall){const{KM,PX,G,CX,HIP,SOLE,BALL,LIE,STAND,UP=0}=this.k,q=STAND?1-L.w:0,sq=this.sq||0;L.root.updateMatrixWorld(true);const z0=L.pos.z,at=n=>{const e=L.B[n].matrixWorld.elements;return[(e[14]-z0)*KM,G-e[13]*KM]};
    for(const l of this.v){const B=l.p.B,s=l.s,h=at('th'+s),f=at('ft'+s);const kn=at('sh'+s),tip=Math.atan2(kn[0]-f[0],f[1]-kn[1]),a=mix(L.o['sp'+s],.35,clamp(L.air.x,0,1)*.6)-tip;
      // an ankle only gives so much either way
      let pitch=L.kicking&&s==='R'?tip+.25:tip+.06+.40*Math.tanh((a-.06)/.40)
      // heel up, toes still down: the shoe bends over the ball
      l.on=(l.on||0)+((L.lock[s==='L'?0:1]?1:0)-(l.on||0))*(1-Math.exp(-26*dt));let toe=-clamp(pitch,0,.8)*l.on;
      B.hips.r=hipR;B.hips.ty=hipDrop(L,this.k,sq);const hx=h[0]*.9*(1-q),hy=B.th.y+(h[1]-(G-H0*KM))*(1-q)-UP+(q?STAND.down*sq*q:0);B.th.tx=hx;B.th.ty=hy-B.th.y;
      // the ball of the foot stays where it was put, and the shoe never goes into the ground
      let low=-1e9;for(let i=0;i<6;i++){let[x,y]=SOLE[i],r=pitch;if(i>3){const c=Math.cos(toe),n=Math.sin(toe),u=x-BALL[0],w=y-BALL[1];x=BALL[0]+u*c-w*n;y=BALL[1]+u*n+w*c}low=Math.max(low,x*Math.sin(r)+y*Math.cos(r))}
      let tx=B.th.x+f[0],ty=f[1];if(l.on>.01&&!L.kicking){const r=a+tip,u=BALL[0],w=BALL[1]+33;tx+=l.on*(u*(Math.cos(r)-Math.cos(pitch))-w*(Math.sin(r)-Math.sin(pitch)));ty+=l.on*(u*(Math.sin(r)-Math.sin(pitch))+w*(Math.cos(r)-Math.cos(pitch)))}ty=Math.min(ty,G-low);if(q){const o=STAND[l.far?'F':'N'];tx=mix(tx,B.th.x+mix(o[0],o[1],sq),q);ty=mix(ty,G-low,q)}
      if(fall){const{rot,y,flat}=fall,[lx,ly,lp]=LIE[s],k=ss(0,1,flat);tx=mix(tx,B.th.x+hx+lx,k);ty=mix(ty,hy+ly,k);pitch=mix(pitch,lp,k);toe*=1-k;
        // tipped over, the ground is somewhere else: lift the foot straight up out of it
        const c=Math.cos(rot),n=Math.sin(rot),up=y+(tx-CX)/PX*n+((G-ty)/PX-HIP)*c,d=Math.max(0,.10-up)*PX;tx+=d*n;ty-=d*c}
      // hip to ankle, with the knee always forward
      const dx=tx-B.th.x-hx,dy=ty-hy,[l1,r1]=l.a,[l2,r2]=l.b,D0=Math.hypot(dx,dy),L0=l1+l2,e=L0*.035,
        // the last bit before the leg is straight comes slowly, or the knee would snap
        k=D0>L0-e?clamp(D0/(L0-e*Math.exp((L0-e-D0)/e)),1,1.05):1,A=l1*k,C=l2*k,D=Math.min(D0,(A+C)*.9995),c=clamp((A*A+D*D-C*C)/(2*A*D),-1,1),th=Math.atan2(dy,dx)-Math.acos(c),kx=Math.cos(th)*A,ky=Math.sin(th)*A,sh=Math.atan2(dy-ky,dx-kx);
      B.th.r=th-r1;B.th.sy=k;B.sh.r=sh-r2-B.th.r;B.kn.r=B.sh.r*.5;B.ft.r=pitch-B.th.r-B.sh.r;B.ft.sy=1/k;B.to.r=toe;
      // the cloth comes a moment later than the leg
      if(l.o===undefined)l.hem.snap(B.th.r);l.o=1;l.hem.t=B.th.r;l.hem.step(dt);B.hm.r=clamp((l.hem.x-B.th.r)*.45,-.16,.16);l.p.show()}}
}
