// Cartoon Anthony's big round behind is made of jelly: a push sends it off, it swings past, squashes, and settles by itself.
// Works on the finished drawing: the corners of the picture that lie on the ball are moved along, more the further they are from where it hangs on to him.
import * as T from './v/three.module.js';import {Spring,ss} from './actor.js';
// in pixels of the drawing: the middle and size of the ball, from where to where it gets loose sideways (l) and downwards (u), and where the glint sits
const BALL={antA:{x:698,y:1120,r:180,l:[555,705],u:[925,1005],g:[800,1015]},antB:{x:542,y:1290,r:172,l:[520,625],u:[1085,1165],g:[652,1180]}};
const pic=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t},INK='#221619';let art;
const paint=()=>art??={star:pic(128,128,x=>{x.translate(64,64);x.lineJoin='round';x.beginPath();for(let i=0;i<8;i++){const a=i/4*Math.PI,r=i%2?13:54;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.lineWidth=11;x.strokeStyle=INK;x.stroke();x.fillStyle='#fff';x.fill()}),
  arcs:pic(128,256,x=>{x.strokeStyle=INK;x.lineCap='round';for(const[r,w,a]of[[150,9,.62],[196,7,.46]]){x.lineWidth=w;x.beginPath();x.arc(-104,128,r,-a,a);x.stroke()}})};
export function jelly(p,name,show){const b=BALL[name],q=p.parts[0],v=q.v,o=q.o,L=[];
  for(let i=0;i<v.length;i+=2){const x=v[i],y=v[i+1],d=Math.hypot(x-b.x,y-b.y),w=ss(b.l[0],b.l[1],x)*ss(b.u[0],b.u[1],y)*(1-ss(b.r*1.15,b.r*1.5,d));if(w>.002)L.push([i,w,ss(b.l[0],b.x+b.r,x),(x-b.x)/b.r,(y-b.y)/b.r])}
  // near him, at the tip, sideways, and how flat it is
  const A=new Spring(0,15.5,.072),B=new Spring(0,14,.075),H=new Spring(0,18.5,.08),K=new Spring(0,23,.08),all=[A,B,H,K];let t=0,gl=9;
  const skin=p.skin.bind(p);p.skin=()=>{skin();for(const[i,w,u,rx,ry]of L){o[i]+=w*(H.x*(.35+.65*u)+rx*K.x*b.r);o[i+1]+=w*(A.x+(B.x-A.x)*u-ry*K.x*b.r)}};
  let star,arcs;if(show){const mk=(m,z)=>{const g=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:m,transparent:true,depthTest:false,depthWrite:false}));g.renderOrder=z;g.visible=false;p.root.add(g);return g},a=paint();star=mk(a.star,215);arcs=mk(a.arcs,214)}
  return p.jig={
    // s: how hard. Down first, then everywhere
    boing(s=1){A.v+=930*s;B.v+=1260*s;H.v+=640*s;K.v+=4.4*s},
    glint(){gl=0},
    get amp(){return Math.min(1,(Math.abs(B.x)+Math.abs(B.v)/14)/85)},
    step(dt,idle=0){t+=dt;gl+=dt;A.t=Math.sin(t*9)*idle;B.t=Math.sin(t*9-.9)*idle*1.6;for(const s of all)s.step(dt);
      if(!show)return;const[x,y]=p.pt(...b.g),k=gl<.7?ss(0,.16,gl)*(1-ss(.34,.7,gl)):0;star.visible=k>.01;star.position.set(x,y,0);star.rotation.z=gl*1.6;star.scale.setScalar(.15*k*(1+.12*Math.sin(gl*30)));
      const m=(this.amp-.28)/.5,[ax,ay]=p.pt(b.x+b.r,b.y);arcs.visible=m>.02;arcs.material.opacity=Math.min(1,m);arcs.position.set(ax+.055+H.x/1791,ay-B.x/1791,0);arcs.scale.set(.10,.20,1)}}}
