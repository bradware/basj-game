// Doug puts his apron on: up it goes, open, and down over his head. Then the strings, pulled tight behind his back.
import * as T from './v/three.module.js';import {ss} from './actor.js';
const mix=(a,b,t)=>a+(b-a)*t,cl=T.MathUtils.clamp;
// where p/douA.webp sits in the drawing of Doug, in that drawing's pixels
const BOX=[100,240,520,1030],FOOT=1950,H=1945,CX=317,NX=10,NY=18;
export function makeApron(scene,map,c,back,o=17){
  const k=c.h/H,w=(BOX[2]-BOX[0])*k,h=(BOX[3]-BOX[1])*k,x0=((BOX[0]+BOX[2])/2-CX)*k,y0=(FOOT-(BOX[1]+BOX[3])/2)*k,top=y0+h/2;
  const g=new T.PlaneGeometry(w,h,NX,NY),P=g.attributes.position,B=Float32Array.from(P.array),m=new T.Mesh(g,new T.MeshBasicMaterial({map,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}));m.renderOrder=o;m.frustumCulled=false;
  // two strings from the waist, cloth with an ink line round it. They go behind his back
  const N=14,str=[-1,1].map(s=>{const r=new T.Group;r.s=s;r.l=[[.042,0x160b0c,-.52],[.026,0xb6532c,-.5]].map(([w,c,d])=>{const m=new T.Mesh(new T.PlaneGeometry(1,1,N,1),new T.MeshBasicMaterial({color:c,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}));m.renderOrder=back+d;m.frustumCulled=false;m.w=w;r.add(m);return m});return r});
  const root=new T.Group;root.add(m,...str);root.visible=false;scene.add(root);let t=0,on=0;
  // the time line, in seconds
  const UP=.52,OPEN=.84,ON=1.24,TIE=1.84,LEN=TIE;
  const A={root,get on(){return on},LEN,go(){t=0;on=1;root.visible=true;root.position.set(c.x,0,c.looks[c.look]?.root.position.z??-1.9);A.step(0)},
    // returns what just happened: 'up', 'on', 'tie' or 'done'
    step(dt){if(!on)return'';const t0=t;t+=dt;const at=q=>t0<q&&t>=q||q===0&&t0===0&&dt>0;
      // up from his hand in a turn and a half, open over his head, then down
      const u=cl(t/UP,0,1),f=cl((t-OPEN)/(ON-OPEN),0,1),HI=c.h*.62,hold=ss(UP*.8,OPEN,t),fall=f*f,land=t>ON?t-ON:0;
      const px=mix(-.36,x0,ss(0,1,u)),py=t<OPEN?mix(.75,y0+HI,1-(1-u)*(1-u))+.05*Math.sin(hold*3.14):y0+HI*(1-fall)-(land?Math.exp(-7*land)*Math.sin(land*22)*.022:0);
      const rz=(1-ss(0,OPEN*.95,t))*7.6,open=mix(.24,1,ss(UP*.55,OPEN,t)),len=mix(.42,1,ss(UP*.6,OPEN+.06,t))*(1+.10*Math.sin(fall*3.14)),bil=(1-ss(ON,ON+.5,t));
      root.hop=c.looks[c.look].inner.position.y;m.visible=t<ON;m.position.set(px,py,0);m.rotation.z=rz;
      for(let i=0;i<P.count;i++){const X=B[i*3],Y=B[i*3+1],v=.5-Y/h,wv=Math.sin(v*5.2-t*15+X*3)*v*bil;// the air under it on the way down, and the hem that comes last
        const puff=1+Math.sin(v*3.1)*.20*Math.sin(f*3.14)*(f<1?1:0),sw=land?Math.exp(-4.5*land)*Math.sin(land*13)*.045*v:0;
        P.array[i*3]=X*open*puff+wv*.035*(open>.9?1:2)+sw;P.array[i*3+1]=h/2+(Y-h/2)*len+(f>0&&f<1?Math.sin(f*3.14)*.10*v*v:0)+Math.abs(X/w)*(1-open)*.10*Math.sin(t*20)}
      P.needsUpdate=true;
      // the strings fly out to the sides and get pulled in
      const s=ss(ON+.04,ON+.20,t)*(1-ss(TIE-.20,TIE,t));for(const r of str){r.visible=s>.01;if(!r.visible)continue;const L=.52*s+.1;r.position.set(x0+r.s*w*.30,y0-h*.02+root.hop,0);for(const e of r.l){const a=e.geometry.attributes.position;for(let i=0;i<=N;i++){const z=i/N,q=z*z*s,y=Math.sin(z*6-t*24)*.085*q+.12*q;for(const j of[0,1]){const n=i+j*(N+1);a.array[n*3]=r.s*z*(L+(e.w>.03?.012:0));a.array[n*3+1]=y+(j?-.5:.5)*e.w}}a.needsUpdate=true}}
      if(at(0))return'up';if(at(ON))return'on';if(at(TIE-.20))return'tie';if(t>=LEN){on=0;root.visible=false;return'done'}return''},
    off(){on=0;root.visible=false}};
  return A}
