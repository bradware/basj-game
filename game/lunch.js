// Anthony's lunch. Cut in half, he says.
import * as T from './v/three.module.js';import {Spring,ss} from './actor.js';
const mat=map=>new T.MeshBasicMaterial({map,transparent:true,depthTest:false,depthWrite:false}),W=1250,H=1062;
// the board, and his fingers over the edge of it. s: how big a point of the drawing is
const plate=(pic,arm,s,o)=>{const g=new T.Group,b=new T.Mesh(new T.PlaneGeometry(W*s,H*s),mat(pic)),k=s*1.92,h=new T.PlaneGeometry(540*k,1290*k),u=h.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,1-u.getX(i));const a=new T.Mesh(h,mat(arm));a.position.set(W*s/2+42*k,-585*k,0);a.rotation.z=0;b.renderOrder=o;a.renderOrder=o+1;g.add(b,a);g.arm=a;return g};
// in his hand. want: 0 away, 1 held up. F is his face, S the stage
export class Lunch{
  constructor(F,arm,pic,S){this.F=F;this.S=S;const R=this.root=plate(pic,arm,.00058,206);R.visible=false;F.root.add(R);this.k=new Spring(0,9.5,.68);this.t=0;this.reset()}
  reset(){this.want=0;this.wait=0;this.k.snap(0);this.root.visible=false}
  // up after so many seconds
  up(after=0){this.want=1;this.wait=after}
  step(dt){this.t+=dt;if(this.want&&this.wait>0){this.wait-=dt;if(this.wait<=0)this.S.snd?.('whip')}this.k.t=this.want&&this.wait<=0?1:0;const k=this.k.step(dt),R=this.root,F=this.F,t=this.t;R.visible=this.want?this.wait<=0:k>.02;if(!R.visible)return;
    // where the picture ends on the right, in his measure
    const n=F.narrow,end=(this.S.asp/2-F.root.position.x)/F.root.scale.x,z=n?1.175:1,w=W*.00058*z;R.scale.setScalar(z);
    R.position.set(n?.035:Math.min(.55,end-w/2-.05),(n?.455:.86)-1.25*(1-k)+Math.sin(t*1.55)*.004,0);R.rotation.z=-.045+Math.sin(t*1.25)*.012+.22*(1-k)}}
// very close
export function lunchUp(S,pic,arm){const root=new T.Group,g=plate(pic,arm,.001,216);root.add(g);let t=0;
  return S.addProp('lunch',{root,dx:0,dy:0,w:99,on(){t=0},mouth(){return[root.position.x-(S.tall?0:S.asp*.17),S.tall?.80:.62]},step(dt){t+=dt;const ph=S.tall,A=S.asp,z=(ph?A/.86:Math.min(1.14,A/1.22))*(1+.05*ss(0,2.6,t)),r=-.03+Math.sin(t*1.25)*.008+.10*Math.exp(-9*t)*Math.cos(t*20);
    g.scale.setScalar(z);g.rotation.z=r;
    // the middle of the paper, not of the board
    const x=(522-W/2)*.001*z,y=(H/2-518)*.001*z;g.position.set((ph?0:A*.10)-x*Math.cos(r)+y*Math.sin(r),(ph?.47-root.position.y:.5)-y*Math.cos(r)-x*Math.sin(r),0)}})}
